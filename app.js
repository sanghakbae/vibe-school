// 화면 동작: 해시 라우팅, 강의 읽기 → 문제 풀이 → 완료 기록(localStorage)
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const LV=['','기초','중급','고급','전문가'];
const KEY='vibe-school-v1';
const st=JSON.parse(localStorage.getItem(KEY)||'{"done":{},"best":{}}');
const save=()=>localStorage.setItem(KEY,JSON.stringify(st));

function side(cur){
  const tabs=[['home','','강의','#/'],['projects','','프로젝트','#/projects'],['final','','종합문제','#/final'],['pdf','','원본자료','assets/architecture.pdf']];
  $('#side').innerHTML=tabs.map(t=>`<a href="${t[3]}" ${t[0]==='pdf'?'target="_blank"':''} class="${(cur===t[0]||(t[0]==='home'&&LESSONS.some(l=>l.id===cur)))?'on':''}">${t[2]}</a>`).join('');
  const n=LESSONS.filter(l=>st.done[l.id]).length+(st.done.final?1:0),t=LESSONS.length+1;
  $('#progText').textContent=n+'/'+t;$('#progBar').style.width=(n/t*100)+'%';
}
const cmp=b=>`<table><tr>${b.head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${b.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table>`;
function block(b){
  switch(b.t){
    case 'h':return `<h2>${esc(b.x)}</h2>`;
    case 'p':return `<p>${esc(b.x)}</p>`;
    case 'tip':return `<div class="tip">${esc(b.x)}</div>`;
    case 'warn':return `<div class="warn">${esc(b.x)}</div>`;
    case 'ok':return `<div class="ok">${esc(b.x)}</div>`;
    case 'list':return `<ul class="l">${b.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`;
    case 'cmp':return cmp(b);
    case 'flow':return `<div class="flow">${b.items.map((n,i)=>(i?'<span class="arrow">→</span>':'')+`<div class="node"><div class="n">${esc(n.n)}</div><div class="s">${esc(n.s)}</div></div>`).join('')}</div>`;
    case 'prompt':return `<div class="prompt"><button data-copy>복사</button><b>${esc(b.l||'AI에게 이렇게 말해요')}</b>${esc(b.x)}</div>`;
    case 'trace':return traceHtml();
  }return '';
}
const TRACES={
 '사이트 열기':[['','사용자가 baseball.sanghak.kr 을 입력해요','chip'],['','Cloudflare DNS가 "GitHub Pages로 가세요"라고 알려요','dns'],['','GitHub Pages가 화면 파일을 보내요','gh'],['','브라우저에 화면이 그려져요','end']],
 '로그인하기':[['','Google 로그인 버튼을 눌러요',''],['','Firebase Auth가 신원을 확인하고 증표(토큰)를 줘요','auth'],['','앱이 로그인 상태로 바뀌어요',''],['','Firestore가 증표를 보고 "내 기록"만 열어 줘요','db']],
 'AI 점검 받기':[['','풀이를 쓰고 "점검" 버튼을 눌러요',''],['','Worker가 요청을 받아요(앱에는 AI 키가 없어요)','worker'],['','Worker가 비밀 금고에서 키를 꺼내 AI에게 대신 물어요','worker'],['','AI가 답을 주고, Worker가 결과만 앱에 돌려줘요','worker']],
 '사진 올리기':[['','관리자가 사진을 골라 올려요',''],['','Node 서버(또는 Worker)가 관리자인지 확인해요','node'],['','사진 파일은 R2 창고에 들어가요','r2'],['','파일 이름·위치는 Firestore 목록표에 적혀요','db']]
};
function traceHtml(){
  return `<div class="sim"><div class="chips">${Object.keys(TRACES).map((k,i)=>`<button class="chip ${i?'':'on'}" data-trace="${k}">${k}</button>`).join('')}</div><div id="traceBox"></div><button class="btn ghost" id="traceNext">다음 단계</button></div>`;
}
function bindTrace(){
  const box=$('#traceBox');if(!box)return;let key=Object.keys(TRACES)[0],i=0;
  const draw=()=>{box.innerHTML=TRACES[key].slice(0,i+1).map((s,n)=>`<div class="step"><div><b>${n+1}.</b> ${esc(s[1])}</div></div>`).join('');$('#traceNext').textContent=i>=TRACES[key].length-1?'처음부터 ↺':'다음 단계'};
  document.querySelectorAll('[data-trace]').forEach(b=>b.onclick=()=>{key=b.dataset.trace;i=0;document.querySelectorAll('[data-trace]').forEach(x=>x.classList.toggle('on',x===b));draw()});
  $('#traceNext').onclick=()=>{i=i>=TRACES[key].length-1?0:i+1;draw()};draw();
}
function home(){
  const first=LESSONS.find(l=>!st.done[l.id])||LESSONS[0];
  $('#main').innerHTML=`<div class="wrap"><div class="hero"><h1>코딩을 몰라도, 말로 서비스를 만들어요</h1><p>AI에게 시키는 방식(바이브코딩)으로 만든 실제 프로젝트를 보며 배워요. 각 강의는 <b>읽은 뒤 문제 풀이</b> 순서예요. 문제를 70% 이상 맞히면 완료돼요.</p><a class="btn" style="background:#fff;color:#4f46e5" href="#/l/${first.id}">${st.done[first.id]?'다시 보기':'지금 시작하기'}</a></div>
  ${[...new Set(LESSONS.map(l=>l.g))].map(g=>`<h2>${esc(g)}</h2><div class="grid">${LESSONS.filter(l=>l.g===g).map(l=>`<a class="card" href="#/l/${l.id}"><div class="t">${esc(l.title)}</div><div class="d">${l.min}분 · 문제 ${l.q.length}개 ${st.done[l.id]?'· 완료, 최고 '+st.best[l.id]+'점':''}</div></a>`).join('')}</div>`).join('')}
  <h2>이 사이트가 쓰는 도구</h2><p>GitHub(코드·배포), Firebase(인증·데이터), Cloudflare(DNS·R2·Worker), 그리고 Node 서버. 모두 내가 만든 프로젝트 ${PROJECTS.length}개를 사례로 설명해요.</p></div>`;
}
function lesson(id){
  const i=LESSONS.findIndex(l=>l.id===id),l=LESSONS[i];if(!l)return home();
  $('#main').innerHTML=`<div class="wrap"><div class="meta">${esc(l.g)} · 읽는 시간 ${l.min}분 ${st.done[id]?'· 완료':''}</div><h1>${esc(l.title)}</h1>${l.b.map(block).join('')}
  <div class="quiz"><b>읽었으면 문제로 확인해요</b><p class="meta">${l.q.length}문제 · 70% 이상 맞히면 완료</p><a class="btn" href="#/q/${id}">문제 풀기</a></div>
  <div class="nav">${i?`<a class="btn ghost" href="#/l/${LESSONS[i-1].id}">이전</a>`:'<span></span>'}${i<LESSONS.length-1?`<a class="btn ghost" href="#/l/${LESSONS[i+1].id}">다음</a>`:'<a class="btn ghost" href="#/projects">프로젝트 둘러보기</a>'}</div></div>`;
  bindTrace();
}
function quiz(id){
  const l=id==='final'?{id:'final',title:'종합 문제',q:FINAL,e:''}:LESSONS.find(x=>x.id===id);if(!l)return home();
  l.q=l.q.slice().sort((x,y)=>(x.d||1)-(y.d||1));let n=0,ok=0,wrong=[];
  const draw=()=>{
    if(n>=l.q.length){
      const pct=Math.round(ok/l.q.length*100),pass=pct>=70;
      if(pass){st.done[id]=1}st.best[id]=Math.max(st.best[id]||0,pct);save();side(id);
      $('#main').innerHTML=`<div class="wrap"><h1>${pass?'완료했어요':'한 번 더 도전해요'}</h1><div class="${pass?'ok':'warn'}">${ok}/${l.q.length} 정답 (${pct}점). ${pass?'이 강의를 완료로 기록했어요.':'70점부터 완료예요. 강의를 다시 읽고 도전해요.'}</div>${wrong.length?`<h2>틀린 문제 다시 보기</h2>${wrong.map(w=>`<div class="quiz"><b>${esc(w.q)}</b><p>정답: ${esc(ansText(w))}</p><p class="meta">${esc(w.e)}</p></div>`).join('')}`:''}
      <div class="nav"><a class="btn ghost" href="#/${id==='final'?'':'l/'+id}">${id==='final'?'처음으로':'강의 다시 읽기'}</a>${pass?nextLink(id):`<a class="btn" href="#/q/${id}" onclick="location.reload()">다시 풀기</a>`}</div></div>`;return}
    const q=l.q[n],k=q.k||'mc',tag={mc:'객관식',ox:'OX',blank:'빈칸 쓰기',order:'순서 맞추기',match:'짝 맞추기'}[k];
    let body='';
    if(k==='mc')body=`<div id="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
    if(k==='ox')body=`<div id="opts" class="oxrow"><button class="opt ox" data-i="0">맞아요</button><button class="opt ox" data-i="1">틀려요</button></div>`;
    if(k==='blank')body=`<input id="ans" class="inp" placeholder="정답을 입력해요" autocomplete="off"><p class="meta">힌트: ${esc(q.hint)}</p><button class="btn" id="chk" style="width:100%">확인</button>`;
    if(k==='order'){const sh=q.items.map((t,i)=>[t,i]).sort(()=>Math.random()-.5);body=`<p class="meta">순서대로 눌러요. 잘못 눌렀으면 아래 목록에서 다시 눌러 빼요.</p><div id="picked" class="picked"></div><div id="pool">${sh.map(([t,i])=>`<button class="opt" data-o="${i}">${esc(t)}</button>`).join('')}</div><button class="btn" id="chk" style="width:100%">확인</button>`}
    if(k==='match'){const rs=q.pairs.map(p=>p[1]).sort(()=>Math.random()-.5);body=`${q.pairs.map((p,i)=>`<div class="mrow"><b>${esc(p[0])}</b><select data-m="${i}"><option value="">고르기</option>${rs.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>`).join('')}<button class="btn" id="chk" style="width:100%;margin-top:8px">확인</button>`}
    $('#main').innerHTML=`<div class="wrap"><div class="meta">${esc(l.title)} · 문제 ${n+1}/${l.q.length} · <span class="tag">${tag}</span> <span class="tag lv${q.d||1}">${LV[q.d||1]}</span></div><div class="bar" style="width:100%;margin:8px 0"><i style="width:${n/l.q.length*100}%"></i></div><h1 style="font-size:20px">${esc(q.q)}</h1>${body}<div id="fb"></div></div>`;
    const finish=(right)=>{
      if(right)ok++;else wrong.push(q);
      const ans=k==='mc'?'':ansText(q);
      $('#fb').innerHTML=`<div class="${right?'ok':'warn'}">${right?'정답이에요! ':'아쉬워요. '}${!right&&ans?'정답: '+esc(ans)+'. ':''}${esc(q.e)}</div><button class="btn" id="nx">${n+1>=l.q.length?'결과 보기':'다음 문제'}</button>`;
      document.querySelectorAll('#main button,#main select,#main input').forEach(x=>{if(x.id!=='nx')x.disabled=true});
      $('#nx').onclick=()=>{n++;draw()};
    };
    if(k==='mc'||k==='ox')document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i,right=i===q.a;
      document.querySelectorAll('.opt').forEach(x=>{if(+x.dataset.i===q.a)x.classList.add('right')});if(!right)b.classList.add('wrong');finish(right)});
    if(k==='blank')$('#chk').onclick=()=>{const v=$('#ans').value.trim().toLowerCase().replace(/\s/g,'');if(!v)return;finish(q.ans.some(x=>x.toLowerCase().replace(/\s/g,'')===v))};
    if(k==='order'){const seq=[];const drawP=()=>{$('#picked').innerHTML=seq.map((i,x)=>`<button class="opt right" data-p="${x}">${x+1}. ${esc(q.items[i])}</button>`).join('');
      document.querySelectorAll('[data-o]').forEach(b=>b.style.display=seq.includes(+b.dataset.o)?'none':'block');
      document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{seq.splice(+b.dataset.p,1);drawP()})};
      document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{seq.push(+b.dataset.o);drawP()});drawP();
      $('#chk').onclick=()=>{if(seq.length<q.items.length)return;finish(seq.every((v,i)=>v===i))}}
    if(k==='match')$('#chk').onclick=()=>{const sel=[...document.querySelectorAll('[data-m]')];if(sel.some(s=>!s.value))return;finish(sel.every(s=>s.value===q.pairs[+s.dataset.m][1]))};
    document.querySelectorAll('.opt,.btn').forEach(()=>{});
  };draw();
}
function ansText(q){const k=q.k||'mc';return k==='order'?q.items.join(', '):k==='match'?q.pairs.map(p=>p[0]+' = '+p[1]).join(' / '):k==='blank'?q.ans[0]:k==='ox'?(q.a===0?'맞아요':'틀려요'):q.o[q.a]}
function nextLink(id){
  const i=LESSONS.findIndex(l=>l.id===id);
  if(id==='final')return '<a class="btn" href="#/">처음으로</a>';
  if(i>=0&&i<LESSONS.length-1)return `<a class="btn" href="#/l/${LESSONS[i+1].id}">다음 강의</a>`;
  return '<a class="btn" href="#/projects">프로젝트 둘러보기</a>';
}
function projects(sel){
  let f=sessionStorage.getItem('pf')||'';
  const draw=()=>{
    const list=PROJECTS.filter(p=>!f||p.t.includes(f));
    $('#main').innerHTML=`<div class="wrap"><h1> 내가 만든 프로젝트로 배우기</h1><p>같은 도구가 어떻게 조합되는지 실제 사례로 봐요. 태그를 눌러 도구별로 모아 봐요.</p>
    <div class="chips"><button class="chip ${f?'':'on'}" data-f="">전체 ${PROJECTS.length}</button>${Object.entries(TAGS).map(([k,v])=>`<button class="chip ${f===k?'on':''}" data-f="${k}">${v}</button>`).join('')}</div>
    <div class="grid">${list.map(p=>`<a class="card" href="#/p/${PROJECTS.indexOf(p)}"><div class="t">${esc(p.n)}</div><div class="d">${esc(p.d)}</div><div class="tags">${p.t.map(t=>`<span class="tag">${TAGS[t]}</span>`).join('')}</div></a>`).join('')}</div>
    <p class="meta" style="margin-top:16px">전체 82개 서비스는 <a href="assets/architecture.pdf" target="_blank">원본 자료(PDF)</a>에서 볼 수 있어요.</p></div>`;
    document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=b.dataset.f;sessionStorage.setItem('pf',f);draw()});
  };draw();
}
function project(i){
  const p=PROJECTS[i];if(!p)return projects();
  $('#main').innerHTML=`<div class="wrap proj"><div class="meta">${esc(p.cat)} · ${esc(p.st)}</div><h1>${esc(p.n)}</h1><p>${esc(p.d)}</p>
  <div class="stack"><div><small>눈에 보이는 부분</small>${esc(p.s[0])}</div><div><small>뒤에서 일하는 부분</small>${esc(p.s[1])}</div><div><small>기록 보관함</small>${esc(p.s[2])}</div></div>
  <div class="tags">${p.t.map(t=>`<span class="tag">${TAGS[t]}</span>`).join('')}</div>
  <div class="ok" style="margin-top:16px"> 만들면서 배운 점: ${esc(p.l)}</div>
  <div class="nav"><a class="btn ghost" href="#/projects">목록</a><a class="btn ghost" href="#/final">종합 문제 풀기</a></div></div>`;
}
function route(){
  const [,a,b]=(location.hash||'#/').split('/');side(a==='l'||a==='q'?b:a==='projects'||a==='p'?'projects':a==='final'?'final':'home');
  $('#main').scrollTop=0;
  if(a==='l')lesson(b);else if(a==='q')quiz(b);else if(a==='projects')projects();else if(a==='p')project(+b);else if(a==='final')quiz('final');else home();
}
document.addEventListener('click',e=>{const c=e.target.closest('[data-copy]');if(c){navigator.clipboard.writeText(c.parentElement.innerText.replace(/^복사\s*/,'').replace(/^.*\n/,''));c.textContent='복사됨';setTimeout(()=>c.textContent='복사',1200)}});
addEventListener('hashchange',route);route();
