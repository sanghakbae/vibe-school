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

// 기기 기록과 서버 기록을 합친다: 완료는 합집합, 점수·별·XP는 큰 값
function mergeInto(st, r) {
  if (!r) return;
  st.xp = Math.max(st.xp || 0, r.xp || 0);
  st.done = Object.assign({}, r.done || {}, st.done || {});
  for (const k of Object.keys(r.best || {})) st.best[k] = Math.max(st.best[k] || 0, r.best[k]);
  for (const k of Object.keys(r.stars || {})) st.stars[k] = Math.max(st.stars[k] || 0, r.stars[k]);
  if ((r.days || 0) > (st.days || 0)) { st.days = r.days; st.last = r.last || st.last; }
  st.tries = st.tries || {};
  for (const k of Object.keys(r.tries || {})) { const a = st.tries[k] || { a: 0, c: 0 }, b = r.tries[k]; st.tries[k] = { a: Math.max(a.a || 0, b.a || 0), c: Math.max(a.c || 0, b.c || 0) }; }
}
async function push() {
  const u = auth.currentUser; if (!u) return;
  const s = window.VIBE.st;
  await setDoc(doc(db, "vibeProgress", u.uid), {
    name: (u.displayName || "").slice(0, 100), email: u.email, photo: (u.photoURL || "").slice(0, 500),
    xp: Math.round(s.xp || 0), done: s.done || {}, best: s.best || {}, stars: s.stars || {}, tries: s.tries || {},
    days: s.days || 0, last: s.last || "", updatedAt: serverTimestamp()
  });
}
window.VIBE_AUTH = {
  user: null,
  isAdmin: false,
  async login() {
    const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
    try { await signInWithPopup(auth, p); }
    catch (e) { if (/popup|cancelled-popup|operation-not-supported/i.test(e.code || "")) await signInWithRedirect(auth, p); else alert("로그인하지 못했어요. " + (e.code || "")); }
  },
  async logout() { await signOut(auth); },
  async token() { return auth.currentUser ? auth.currentUser.getIdToken() : ''; },
  // app.js의 save()가 부를 때마다 3초 뒤 한 번만 올린다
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
  if (u) {
    try { const r = await getDoc(doc(db, "vibeProgress", u.uid)); mergeInto(window.VIBE.st, r.exists() ? r.data() : null); window.VIBE.saveLocal(); await push(); }
    catch (e) { console.warn("sync", e); }
  }
  window.VIBE.refresh();
});
// 창을 닫거나 다른 앱으로 넘어갈 때 기다리던 기록을 바로 올린다
const flushIfPending = () => { if (timer) window.VIBE_AUTH.flush(); };
addEventListener("pagehide", flushIfPending);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushIfPending(); });
