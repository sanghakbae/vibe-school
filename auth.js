// Google 로그인(Firebase Auth)과 학습 기록 동기화(Firestore vibeProgress), 관리자 화면
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyAUnFzRrdNWkbiXE0YC1DVEWgT343ittGM",
  authDomain: "vibecoding-edu-sanghak.firebaseapp.com",
  projectId: "vibecoding-edu-sanghak",
  appId: "1:460995745117:web:9beb72ec9883356e6984b4"
});
const auth = getAuth(app), db = getFirestore(app);
const ADMIN = "totoriverce@gmail.com";
let timer = null;

// 기기 기록과 서버 기록을 합친다: 완료는 합집합, 점수·별·XP·푼 문제 수는 큰 값, 연속 학습은 더 최근 날짜 쪽
const N = v => Number.isFinite(+v) ? Math.max(0, Math.min(1e6, Math.floor(+v))) : 0;
const dayNum = s => { const [y, m, d] = String(s || "0-0-0").split("-").map(Number); return (y || 0) * 372 + (m || 0) * 31 + (d || 0); };
function mergeInto(st, r) {
  if (!r) return;
  st.xp = Math.max(N(st.xp), N(r.xp));
  st.done = Object.assign({}, r.done || {}, st.done || {});
  st.qdone = Object.assign({}, r.qdone || {}, st.qdone || {});
  for (const k of Object.keys(r.best || {})) st.best[k] = Math.max(N(st.best[k]), N(r.best[k]));
  for (const k of Object.keys(r.stars || {})) st.stars[k] = Math.min(3, Math.max(N(st.stars[k]), N(r.stars[k])));
  const rl = dayNum(r.last), sl = dayNum(st.last);
  if (rl > sl || (rl === sl && N(r.days) > N(st.days))) { st.days = N(r.days); st.last = r.last || ""; }
  st.wrong = st.wrong || {};
  for (const k of Object.keys(r.wrong || {})) { const v = Number(r.wrong[k]) || 0; if (Math.abs(v) > Math.abs(Number(st.wrong[k]) || 0)) st.wrong[k] = v; }
  st.tries = st.tries || {};
  for (const k of Object.keys(r.tries || {})) { const a = st.tries[k] || {}, b = r.tries[k] || {}; st.tries[k] = { a: Math.max(N(a.a), N(b.a)), c: Math.max(N(a.c), N(b.c)) }; }
}
// 카카오톡·인스타그램·네이버 같은 앱 안 브라우저는 구글이 로그인을 막아서 바깥 브라우저로 연다
function inAppBrowser() {
  const ua = navigator.userAgent || "";
  if (/KAKAOTALK/i.test(ua)) return "kakao";
  if (/Line\//i.test(ua)) return "line";
  if (/Instagram|FBAN|FBAV|NAVER\(inapp|DaumApps|everytimeApp|Whale\/.*inapp/i.test(ua)) return /Android/i.test(ua) ? "android" : "ios";
  return "";
}
function openExternal(kind) {
  const url = location.href;
  if (kind === "kakao") { location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(url); return; }
  if (kind === "line") { const u = new URL(url); u.searchParams.set("openExternalBrowser", "1"); location.href = u.toString(); return; }
  if (kind === "android") { location.href = "intent://" + url.replace(/^https?:\/\//, "") + "#Intent;scheme=https;package=com.android.chrome;end"; return; }
  alert("이 앱 안에서는 구글 로그인이 막혀 있어요. 오른쪽 위 메뉴에서 \"Safari로 열기\"를 눌러 주세요.");
}
// 서버를 처음 읽어 합치기 전에는 올리지 않는다(다른 기기 기록을 덮어쓰지 않게)
let synced = false;
async function push(force = false) {
  const u = auth.currentUser; if (!u || !synced) return;
  const ref = doc(db, "vibeProgress", u.uid), s = window.VIBE.st;
  // 오래 열어 둔 창이 다른 기기의 새 기록을 덮지 않도록, 올리기 직전에 서버 기록을 한 번 더 합친다
  if (!force) { try { const r = await getDoc(ref); if (r.exists()) { mergeInto(s, r.data()); window.VIBE.saveLocal(); } } catch (e) { console.warn("sync read", e); return; } }
  await setDoc(ref, {
    name: (u.displayName || "").slice(0, 100), email: u.email, photo: (u.photoURL || "").slice(0, 500),
    xp: N(s.xp), done: s.done || {}, best: s.best || {}, stars: s.stars || {}, tries: s.tries || {}, qdone: s.qdone || {}, wrong: s.wrong || {},
    days: N(s.days), last: s.last || "", updatedAt: serverTimestamp()
  });
}
// 가입 신청 확인: 문서가 없으면 승인 전 상태로 만든다. 승인은 관리자만 할 수 있다
async function checkMember(u) {
  const ref = doc(db, "vibeMembers", u.uid);
  let r = await getDoc(ref);
  if (!r.exists()) {
    await setDoc(ref, { email: u.email, name: (u.displayName || "").slice(0, 100), photo: (u.photoURL || "").slice(0, 500), approved: false, requestedAt: serverTimestamp() });
    r = await getDoc(ref);
    // 관리자에게 새 신청 메일을 보낸다(실패해도 신청은 그대로 남는다)
    u.getIdToken().then(t => fetch("https://vibe-qa.totoriverce.workers.dev/signup", { method: "POST", headers: { "Authorization": "Bearer " + t, "Content-Type": "application/json" }, body: "{}" })).catch(() => {});
  }
  return r.data() || {};
}
window.VIBE_AUTH = {
  user: null,
  isAdmin: false,
  ready: false,
  approved: false,
  member: null,
  // 승인 대기 화면의 "다시 확인" 버튼
  async recheck() { const u = auth.currentUser; if (!u) return; await startSession(u); window.VIBE.refresh(); },
  async members() {
    const snap = await getDocs(collection(db, "vibeMembers"));
    return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
  },
  async setApproved(uid, v) { await updateDoc(doc(db, "vibeMembers", uid), { approved: !!v, approvedAt: serverTimestamp() }); },
  // 리디렉션 로그인은 Safari·앱 안 브라우저에서 "missing initial state" 오류가 나서 쓰지 않는다. 팝업만 쓴다
  async login() {
    const inApp = inAppBrowser();
    if (inApp) { openExternal(inApp); return; }
    const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
    try { await signInWithPopup(auth, p); }
    catch (e) {
      const c = e.code || "";
      if (/popup-closed|cancelled-popup/i.test(c)) return; // 사용자가 창을 닫은 경우
      if (/popup-blocked/i.test(c)) { alert("팝업이 막혔어요. 브라우저 주소창 옆의 팝업 차단을 풀고 다시 눌러 주세요."); return; }
      if (/operation-not-supported|web-storage-unsupported/i.test(c)) { alert("이 브라우저에서는 로그인할 수 없어요. Safari나 Chrome에서 vibe.sanghak.kr 을 열어 주세요."); return; }
      alert("로그인하지 못했어요. " + c);
    }
  },
  // 로그아웃하면 이 기기의 기록을 지워, 다음에 로그인한 다른 계정에 섞이지 않게 한다
  async logout() { clearTimeout(timer); timer = null; await push().catch(() => {}); synced = false; await signOut(auth); localStorage.removeItem("vibe-school-v2"); location.reload(); },
  // 기록 지우기: 서버 기록도 빈 값으로 덮어쓴다
  async reset() { clearTimeout(timer); timer = null; if (auth.currentUser && synced) await push(true).catch(e => console.warn("reset", e)); },
  async token() { return auth.currentUser ? auth.currentUser.getIdToken() : ''; },
  // app.js의 save()가 부를 때마다 1.2초 뒤 한 번만 올린다
  queue() { if (!auth.currentUser) return; clearTimeout(timer); timer = setTimeout(() => { timer = null; push().catch(e => console.warn('sync', e)); }, 1200); },
  flush() { if (!auth.currentUser) return; clearTimeout(timer); timer = null; push().catch(e => console.warn('sync', e)); },
  async list() {
    const snap = await getDocs(collection(db, "vibeProgress"));
    return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
  }
};
// 로그인한 사람의 승인 여부를 확인하고, 승인된 사람만 기록을 합치고 올린다
async function startSession(u) {
  const A = window.VIBE_AUTH;
  synced = false; A.approved = false; A.member = null;
  try { A.member = await checkMember(u); } catch (e) { console.warn("member", e); }
  A.approved = A.isAdmin || !!(A.member && A.member.approved === true);
  if (!A.approved) return;
  try { const r = await getDoc(doc(db, "vibeProgress", u.uid)); mergeInto(window.VIBE.st, r.exists() ? r.data() : null); window.VIBE.saveLocal(); synced = true; await push(true); }
  catch (e) { console.warn("sync", e); }
}
onAuthStateChanged(auth, async u => {
  const A = window.VIBE_AUTH;
  A.user = u; A.isAdmin = !!(u && u.email === ADMIN && u.emailVerified);
  synced = false; A.approved = false;
  if (u) await startSession(u);
  A.ready = true;
  window.VIBE.refresh();
  if (u && window.VIBE.afterLogin) window.VIBE.afterLogin();
});
// 창을 닫거나 다른 앱으로 넘어갈 때 기다리던 기록을 바로 올린다
const flushIfPending = () => { if (timer) window.VIBE_AUTH.flush(); };
addEventListener("pagehide", flushIfPending);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushIfPending(); });
