// vibe.sanghak.kr/__/auth/* 요청을 Firebase 로그인 처리 주소로 넘긴다(같은 도메인에서 리디렉션 로그인이 되게)
const TARGET = "vibecoding-edu-sanghak.firebaseapp.com";
export default {
  async fetch(req) {
    const u = new URL(req.url);
    u.hostname = TARGET;
    const r = new Request(u.toString(), req);
    const res = await fetch(r, { redirect: "manual" });
    return new Response(res.body, res);
  }
};
