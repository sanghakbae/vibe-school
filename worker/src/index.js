// Q&A 중계 Worker: Firebase 로그인 토큰과 요청 사이트를 확인한 뒤 Claude API에 대신 묻는다
const ORIGINS = ["https://vibe.sanghak.kr", "http://localhost:5391", "http://127.0.0.1:5391"];
const JWKS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

const SYSTEM = `너는 "바이브코딩 입문" 학습 사이트의 Q&A 도우미야. 질문자는 대부분 개발을 처음 배우는 사람이야.
- 한국어로, "~어요/~예요" 말투로 답해.
- 짧고 정확하게 답해. 가장 중요한 답부터 말하고, 보통 600자 안쪽으로 끝내. 필요하면 단계를 번호로 나눠.
- 어려운 용어는 처음 나올 때 한 문장으로 풀어 줘.
- 확실하지 않은 내용은 모른다고 말해. 지어내지 마.
- 줄표(—)와 과장된 표현은 쓰지 마.
- 그림이 이해에 도움이 되면 답 안에 아래 코드 블록 중 하나를 넣어. 화면이 그림으로 그려 줘. 꼭 필요할 때만, 답 하나에 최대 2개.
  1. 흐름이나 구조: \`\`\`mermaid 블록. flowchart TD나 sequenceDiagram을 쓰고, 노드 글자는 짧은 한국어로, 노드 수는 8개 이하로.
  2. 숫자 비교나 추이: \`\`\`chart 블록 안에 JSON 하나. 형식은 {"type":"bar"|"line"|"pie","title":"제목","labels":["가","나"],"series":[{"name":"이름","data":[1,2]}],"unit":"단위"}. pie는 series 하나만.
  3. 간단한 그림: \`\`\`svg 블록 안에 viewBox가 있는 SVG 하나. script, 외부 링크, 이미지 태그는 쓰지 마.
- 질문 주제는 제한하지 않아. 사이트 강의(GitHub, Firebase 인증·Firestore, Cloudflare DNS·R2·Worker, Node.js, AI에게 요청 쓰기, 보안)와 관련된 질문이면 그 내용에 맞춰 설명해.`;

let jwkCache = { at: 0, keys: [] };

function cors(origin) {
  const ok = ORIGINS.includes(origin) ? origin : ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": ok,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
const json = (body, status, origin) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(origin) } });

const b64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0));

async function verifyFirebase(token, project) {
  const [h, p, s] = (token || "").split(".");
  if (!s) throw new Error("no token");
  const head = JSON.parse(new TextDecoder().decode(b64u(h)));
  const body = JSON.parse(new TextDecoder().decode(b64u(p)));
  const now = Math.floor(Date.now() / 1000);
  if (head.alg !== "RS256") throw new Error("alg");
  if (body.aud !== project || body.iss !== `https://securetoken.google.com/${project}`) throw new Error("aud");
  if (!(body.exp > now) || !(body.iat <= now + 300) || !body.sub) throw new Error("exp");
  if (!(body.auth_time <= now + 300)) throw new Error("auth_time");
  if (body.firebase && body.firebase.sign_in_provider === "anonymous") throw new Error("anonymous");
  const load = async () => { const r = await fetch(JWKS); jwkCache = { at: Date.now(), keys: (await r.json()).keys || [] }; };
  if (Date.now() - jwkCache.at > 3600e3) await load();
  let jwk = jwkCache.keys.find(k => k.kid === head.kid);
  // 구글이 키를 바꾼 직후에는 새 키 목록을 한 번 더 받아 본다
  if (!jwk && Date.now() - jwkCache.at > 60e3) { await load(); jwk = jwkCache.keys.find(k => k.kid === head.kid); }
  if (!jwk) throw new Error("kid");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(s), new TextEncoder().encode(`${h}.${p}`));
  if (!ok) throw new Error("sig");
  return body;
}

// 새 수강 신청이 들어오면 관리자에게 메일로 알린다. 같은 사람은 이 인스턴스에서 한 번만 보낸다
const notified = new Set();
async function signup(user, req, env, origin) {
  const idToken = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const m = await fetch(`https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT}/databases/(default)/documents/vibeMembers/${user.sub}`, { headers: { Authorization: "Bearer " + idToken } }).catch(() => null);
  const d = m && m.ok ? await m.json().catch(() => null) : null;
  const f = d && d.fields;
  if (!f || (f.approved && f.approved.booleanValue === true)) return json({ ok: false, reason: "not pending" }, 200, origin);
  // 신청 직후 10분 안에만 알린다(같은 신청으로 메일을 반복해 보내지 못하게)
  const at = Date.parse((f.requestedAt && f.requestedAt.timestampValue) || 0);
  if (!(Date.now() - at < 10 * 60e3) || notified.has(user.sub)) return json({ ok: false, reason: "old" }, 200, origin);
  notified.add(user.sub);
  const email = (f.email && f.email.stringValue) || user.email || "";
  const name = (f.name && f.name.stringValue) || "";
  const text = `새 수강 신청이 들어왔어요.\n\n이름: ${name}\n이메일: ${email}\n신청 시각: ${new Date(at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}\n\n승인하려면 관리 화면을 열어 주세요.\nhttps://vibe.sanghak.kr/#/admin`;
  const sent = [];
  for (const to of String(env.MAIL_TO || "").split(",").map(s => s.trim()).filter(Boolean)) {
    try { await env.EMAIL.send({ to, from: { email: env.MAIL_FROM, name: "바이브코딩 입문" }, subject: `[바이브코딩] 수강 신청: ${name || email}`, text }); sent.push(to); }
    catch (e) { console.log("mail fail", to, String(e && e.message || e)); }
  }
  return json({ ok: sent.length > 0, sent: sent.length }, 200, origin);
}

async function handle(req, env) {
    const origin = req.headers.get("Origin") || "";
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    const path = new URL(req.url).pathname;
    if (req.method !== "POST" || (path !== "/ask" && path !== "/signup")) return json({ error: "not found" }, 404, origin);
    if (!ORIGINS.includes(origin)) return json({ error: "origin" }, 403, origin);

    let user;
    try { user = await verifyFirebase((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env.FIREBASE_PROJECT); }
    catch { return json({ error: "login", message: "로그인이 필요해요." }, 401, origin); }

    if (path === "/signup") return signup(user, req, env, origin);

    // 관리자가 승인한 수강생만 질문할 수 있다(본인 토큰으로 자기 승인 문서를 읽는다)
    const idToken = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!(user.email === "totoriverce@gmail.com" && user.email_verified)) {
      const m = await fetch(`https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT}/databases/(default)/documents/vibeMembers/${user.sub}`, { headers: { Authorization: "Bearer " + idToken } }).catch(() => null);
      const d = m && m.ok ? await m.json().catch(() => null) : null;
      if (!(d && d.fields && d.fields.approved && d.fields.approved.booleanValue === true)) return json({ error: "approval", message: "관리자 승인 후에 질문할 수 있어요." }, 403, origin);
    }

    if (Number(req.headers.get("Content-Length") || 0) > 40000) return json({ error: "bad", message: "질문이 너무 길어요." }, 413, origin);
    let data;
    try { data = (await req.json()) || {}; } catch { return json({ error: "bad" }, 400, origin); }
    if (typeof data !== "object") return json({ error: "bad" }, 400, origin);
    const q = String(data.q || "").trim();
    if (!q || q.length > 1500) return json({ error: "bad", message: "질문은 1~1500자로 써 주세요." }, 400, origin);
    const history = Array.isArray(data.history) ? data.history.slice(-6) : [];
    const context = String(data.context || "").slice(0, 3000);

    const messages = [];
    for (const m of history) {
      if (!m || typeof m !== "object") continue;
      if ((m.role === "user" || m.role === "assistant") && typeof m.content === "string") messages.push({ role: m.role, content: m.content.slice(0, 2000) });
    }
    while (messages.length && messages[0].role !== "user") messages.shift();
    messages.push({ role: "user", content: (context ? `[지금 보고 있는 강의]\n${context}\n\n[질문]\n` : "") + q });

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: env.MODEL, max_tokens: 2500, system: SYSTEM, messages }),
      signal: AbortSignal.timeout(60000)
    }).catch(() => null);
    if (!r) return json({ error: "upstream", message: "답변이 너무 오래 걸려요. 잠시 뒤 다시 시도해 주세요." }, 504, origin);
    if (!r.ok) {
      return json({ error: "upstream", message: "답변을 만들지 못했어요. 잠시 뒤 다시 시도해 주세요." }, 502, origin);
    }
    const out = await r.json();
    const a = (out.content || []).filter(c => c.type === "text").map(c => c.text).join("\n").trim();
    return json({ a }, 200, origin);
}

export default {
  async fetch(req, env) {
    try { return await handle(req, env); }
    catch (e) { return json({ error: "server", message: "답변을 만들지 못했어요. 잠시 뒤 다시 시도해 주세요." }, 500, req.headers.get("Origin") || ""); }
  }
};
