// Google 로그인(Firebase Auth)과 학습 기록 동기화(Firestore vibeProgress), 관리자 화면
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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
  st.tries = st.tries || {};
  for (const k of Object.keys(r.tries || {})) { const a = st.tries[k] || {}, b = r.tries[k] || {}; st.tries[k] = { a: Math.max(N(a.a), N(b.a)), c: Math.max(N(a.c), N(b.c)) }; }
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
    xp: N(s.xp), done: s.done || {}, best: s.best || {}, stars: s.stars || {}, tries: s.tries || {}, qdone: s.qdone || {},
    days: N(s.days), last: s.last || "", updatedAt: serverTimestamp()
  });
}
window.VIBE_AUTH = {
  user: null,
  isAdmin: false,
  async login() {
    const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
    try { await signInWithPopup(auth, p); }
    catch (e) {
      const c = e.code || "";
      if (/popup-closed|cancelled-popup/i.test(c)) return; // 사용자가 창을 닫은 경우
      if (/popup-blocked|operation-not-supported/i.test(c)) await signInWithRedirect(auth, p);
      else alert("로그인하지 못했어요. " + c);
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
getRedirectResult(auth).catch(() => {});
onAuthStateChanged(auth, async u => {
  const A = window.VIBE_AUTH;
  A.user = u; A.isAdmin = !!(u && u.email === ADMIN && u.emailVerified);
  synced = false;
  if (u) {
    try { const r = await getDoc(doc(db, "vibeProgress", u.uid)); mergeInto(window.VIBE.st, r.exists() ? r.data() : null); window.VIBE.saveLocal(); synced = true; await push(true); }
    catch (e) { console.warn("sync", e); }
  }
  window.VIBE.refresh();
});
// 창을 닫거나 다른 앱으로 넘어갈 때 기다리던 기록을 바로 올린다
const flushIfPending = () => { if (timer) window.VIBE_AUTH.flush(); };
addEventListener("pagehide", flushIfPending);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushIfPending(); });
