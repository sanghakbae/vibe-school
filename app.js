// 화면 동작: 학습 지도, 카드형 강의, 게임형 문제 풀이, XP와 연속 학습 기록(localStorage)
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 본문용: '예:', '예를 들어'로 시작하는 예시는 항상 새 줄로
const tx=s=>esc(s).replace(/[,.]?\s*(예:|예시:|예를 들어|예컨대)\s*/g,(m,w)=>`<span class="ex"><b>${w.replace(/:$/,'')}</b> `).replace(/(<span class="ex">[\s\S]*)$/,'$1</span>');
const LV=['','기초','중급','고급','전문가'];
const TITLES=['견습 드라이버','신입 드라이버','주행 드라이버','범퍼 마스터','서킷 챔피언','전설의 드라이버'];
const KEY='vibe-school-v2';
const st=Object.assign({done:{},best:{},stars:{},tries:{},xp:0,days:0,last:'',sound:1},JSON.parse(localStorage.getItem(KEY)||'{}'));
const saveLocal=()=>localStorage.setItem(KEY,JSON.stringify(st));
const save=()=>{saveLocal();window.VIBE_AUTH&&window.VIBE_AUTH.queue()};
const CHARS={raccoon:'너구리',fox:'여우',rabbit:'토끼',penguin:'펭귄',owl:'부엉이',lion:'사자',elephant:'코끼리',hedgehog:'고슴도치',sheep:'양',crocodile:'악어'};
const me_=()=>CHARS[st.char]?st.char:'raccoon';
const charImg=(mood='')=>`<img class="chr ${mood}" src="assets/chars/${me_()}.webp" alt="${CHARS[me_()]}">`;
const art=(g,k)=>(typeof ART!=='undefined'&&ART[g]&&ART[g][k])||'';
const level=()=>Math.floor(st.xp/100)+1;
const title=()=>TITLES[Math.min(TITLES.length-1,Math.floor((level()-1)/2))];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function touchDay(){
  const t=today();if(st.last===t)return;
  const y=new Date();y.setDate(y.getDate()-1);const ys=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();
  st.days=st.last===ys?st.days+1:1;st.last=t;save();
}
const streakNow=()=>{const y=new Date();y.setDate(y.getDate()-1);const ys=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();return(st.last===today()||st.last===ys)?st.days:0};

/* 효과음과 진동 */
let AC;
function beep(f,d,type='sine',v=.08,at=0){if(!st.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(AC.destination);const t=AC.currentTime+at;g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={ok(){beep(660,.12,'triangle');beep(880,.16,'triangle',.08,.1)},bad(){beep(160,.22,'sawtooth',.06);navigator.vibrate&&navigator.vibrate(60)},win(){[523,659,784,1046].forEach((f,i)=>beep(f,.18,'triangle',.08,i*.12))},tap(){beep(440,.05,'sine',.04)}};
function confetti(n=36){
  const box=document.createElement('div');box.className='confetti';
  const cols=['#22d3ee','#f472b6','#fde047','#a78bfa','#a3e635','#fb923c'];
  for(let i=0;i<n;i++){const s=document.createElement('i');s.style.cssText=`left:${Math.random()*100}%;background:${cols[i%6]};animation-delay:${Math.random()*.3}s;animation-duration:${1+Math.random()*1.2}s;transform:rotate(${Math.random()*360}deg)`;box.appendChild(s)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),2600);
}


/* 음성으로 읽기: 브라우저 내장 한국어 음성(Web Speech API) */
const TTS={on:false,q:[],i:0,voice:null,
  ok:()=>'speechSynthesis' in window,
  // 장난용 음성(Eddy, Grandpa 등)은 빼고 자연스러운 음성부터 고른다
  list(){const bad=/Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Bad News|Bubbles|Jester|Organ|Whisper|Zarvox|Trinoids|Albert|Bells|Boing|Cellos|Wobble|Superstar|Ralph|Fred|Junior|Kathy/i;
    const score=x=>(/Google/i.test(x.name)?50:0)+(/Premium|Enhanced|고품질|향상/i.test(x.name)?40:0)+(/Natural|Neural|Online/i.test(x.name)?45:0)+(/Yuna|유나|SunHi|InJoon|Hyunsu/i.test(x.name)?20:0)+(x.localService?0:5);
    return speechSynthesis.getVoices().filter(x=>/^ko/i.test(x.lang)&&!bad.test(x.name)).sort((p,q)=>score(q)-score(p))},
  pick(){const v=this.list();this.voice=v.find(x=>x.voiceURI===st.voice)||v[0]||null},
  g:0,
  stop(){this.g++;this.on=false;try{speechSynthesis.cancel()}catch(e){}document.querySelectorAll('.reading').forEach(e=>e.classList.remove('reading'));const b=$('#tts');if(b){b.classList.remove('on');b.textContent='듣기'}},
  play(items){this.stop();if(!this.ok()||!items.length)return;this.pick();this.q=items;this.i=0;this.on=true;const b=$('#tts');if(b){b.classList.add('on');b.textContent='멈춤'}this.next()},
  next(){if(!this.on)return;
    if(this.q[this.i]&&this.q[this.i].keep){}else document.querySelectorAll('.reading').forEach(e=>e.classList.remove('reading'));
    if(this.i>=this.q.length){const nx=$('#next');if(nx&&this.on){st.autoread=1;nx.click();return}this.stop();return}
    const it=this.q[this.i++];if(it.el){it.el.classList.add('reading');it.el.scrollIntoView({block:'nearest',behavior:'smooth'})}
    const parts=it.t.replace(/[→]/g,', ').replace(/\bvs\b/g,'대').replace(/([.?!요다])\s+/g,'$1\u0001').split('\u0001').filter(Boolean);
    if(parts.length>1){this.q.splice(this.i,0,...parts.slice(1).map(t=>({el:it.el,t,keep:1})));}
    const u=new SpeechSynthesisUtterance(parts[0]||it.t);u.lang='ko-KR';if(this.voice)u.voice=this.voice;u.rate=st.rate||1;
    const g=this.g;u.onend=u.onerror=()=>{if(g===this.g)this.next()};speechSynthesis.speak(u)}
};
if(TTS.ok()&&speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=()=>TTS.pick();
function readable(root){
  const out=[];
  root.querySelectorAll('.lhero h1,.slide>h2,.slide>p,.slide>ul.l>li,.slide>.call,.slide>.flow>.node,.slide>.prompt,.slide>.tbl,.slide>figure.dg,.slide>.sim').forEach(el=>{
    let t;
    if(el.matches('figure.dg'))t=(el.querySelector('figcaption')?.textContent||'')+'. 그림이에요. '+[...el.querySelectorAll('.dn b')].map(b=>b.textContent).join(', ')+'. '+(el.querySelector('.dgnote')?.textContent||'');
    else if(el.matches('.tbl'))t=[...el.querySelectorAll('tr')].slice(1).map(tr=>{const h=[...el.querySelectorAll('th')].map(x=>x.textContent);return [...tr.children].map((td,i)=>(i&&h[i]?h[i]+', ':'')+td.textContent).join(', ')}).join('. ');
    else if(el.matches('.prompt'))t='예시 요청이에요. '+el.innerText.replace(/^복사\s*/,'');
    else if(el.matches('.sim'))t='실습이에요. 상황을 고르고 다음 단계 버튼을 누르면 한 단계씩 보여요.';
    else t=el.innerText;
    t=t.replace(/\s+/g,' ').trim();if(t)out.push({el,t});
  });return out;
}
const ttsBtn=()=>TTS.ok()?`<button class="ttsb" id="tts">듣기</button><button class="ttsb rate" id="voice">목소리</button><button class="ttsb rate" id="rate">${(st.rate||1).toFixed(2).replace(/0$/,'')}배</button>`:'';
function bindTts(get){
  const b=$('#tts');if(!b)return;b.onclick=()=>{if(TTS.on)TTS.stop();else TTS.play(get())};
  const vb=$('#voice');if(vb)vb.onclick=()=>{const v=TTS.list();if(!v.length){alert('이 기기에 한국어 음성이 없어요.');return}const i=(v.findIndex(x=>x.voiceURI===(TTS.voice&&TTS.voice.voiceURI))+1)%v.length;st.voice=v[i].voiceURI;save();TTS.voice=v[i];vb.textContent=v[i].name.replace(/\s*\(.*\)/,'').slice(0,8);const s=new SpeechSynthesisUtterance('이 목소리로 읽어요.');s.lang='ko-KR';s.voice=v[i];s.rate=st.rate||1;speechSynthesis.cancel();speechSynthesis.speak(s)};
  const r=$('#rate');if(r)r.onclick=()=>{const R=[1,1.25,1.5,0.8];st.rate=R[(R.indexOf(st.rate||1)+1)%R.length];save();r.textContent=st.rate.toFixed(2).replace(/0$/,'')+'배';if(TTS.on){TTS.play(get().slice(Math.max(0,TTS.i-1)))}};
}

/* 상단 바와 하단 탭 */
function chrome(cur){
  const L=level(),into=st.xp%100;
  $('#top').innerHTML=`<a class="brand" href="#/">바이브코딩 입문</a><div class="hud"><span class="chip-s">연속 ${streakNow()}일</span><span class="lvl">Lv.${L}</span><div class="xpbar"><i style="width:${into}%"></i></div></div>`;
  const tabs=[['home','강의','#/'],['projects','프로젝트','#/projects'],['qa','Q&A','#/qa'],['final','종합문제','#/final'],['me','내 기록','#/me']];
  if(window.VIBE_AUTH&&VIBE_AUTH.isAdmin)tabs.push(['admin','관리','#/admin']);
  $('#side').innerHTML=tabs.map(t=>`<a href="${t[2]}" class="${(cur===t[0]||(t[0]==='home'&&LESSONS.some(l=>l.id===cur)))?'on':''}">${t[1]}</a>`).join('');
}

/* 블록 렌더링 */
const cmp=b=>`<div class="tbl"><table><tr>${b.head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${b.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
function block(b){
  switch(b.t){
    case 'h':return `<h2>${esc(b.x)}</h2>`;
    case 'p':return `<p>${tx(b.x)}</p>`;
    case 'tip':return `<div class="call tip"><b>알아 두기</b>${tx(b.x)}</div>`;
    case 'warn':return `<div class="call warn"><b>주의</b>${tx(b.x)}</div>`;
    case 'ok':return `<div class="call ok"><b>이렇게 해요</b>${tx(b.x)}</div>`;
    case 'list':return `<ul class="l">${b.items.map(i=>`<li>${tx(i)}</li>`).join('')}</ul>`;
    case 'cmp':return cmp(b);
    case 'flow':return `<div class="flow">${b.items.map((n,i)=>`<div class="node"><span class="num">${i+1}</span><div><div class="n">${esc(n.n)}</div><div class="s">${esc(n.s)}</div></div></div>`).join('')}</div>`;
    case 'prompt':return `<div class="prompt"><button data-copy>복사</button><b>${esc(b.l||'AI에게 이렇게 말해요')}</b>${esc(b.x)}</div>`;
    case 'trace':return traceHtml();
    case 'diagram':return diagramHtml(b);
  }return '';
}

/* 다이어그램: 노드는 HTML, 화살표는 측정한 위치 위에 SVG로 그린다 */
let DG=0;
function diagramHtml(d){
  const id='dg'+(++DG);
  return `<figure class="dg" id="${id}" data-d='${esc(JSON.stringify({e:d.edges}))}'><figcaption>${esc(d.title)}</figcaption><div class="dgbox">${d.lanes.map(l=>`<div class="lane">${l.map(n=>`<div class="dn k-${n.k||'app'}" data-id="${esc(n.id)}"><b>${esc(n.n)}</b><small>${esc(n.s||'')}</small></div>`).join('')}</div>`).join('')}<svg class="dgsvg"></svg></div>${d.note?`<p class="dgnote">${tx(d.note)}</p>`:''}</figure>`;
}
function layoutDiagrams(root=document){
  root.querySelectorAll('figure.dg').forEach(fig=>{
    const box=fig.querySelector('.dgbox'),svg=fig.querySelector('svg'),edges=JSON.parse(fig.dataset.d||'{}').e||[];
    const br=box.getBoundingClientRect();if(!br.width)return;
    svg.setAttribute('viewBox',`0 0 ${br.width} ${br.height}`);svg.setAttribute('width',br.width);svg.setAttribute('height',br.height);
    const pos=id=>{const n=box.querySelector(`[data-id="${CSS.escape(id)}"]`);if(!n)return null;const r=n.getBoundingClientRect();return{x:r.left-br.left,y:r.top-br.top,w:r.width,h:r.height}};
    let out=`<defs><marker id="ah${fig.id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#22d3ee"/></marker></defs>`;
    const outN={},inN={},outI={},inI={};
    edges.forEach(e=>{outN[e.f]=(outN[e.f]||0)+1;inN[e.t]=(inN[e.t]||0)+1});
    const labels=[];
    edges.forEach((e,i)=>{
      const a=pos(e.f),b=pos(e.t);if(!a||!b)return;
      const ko=outI[e.f]=(outI[e.f]||0)+1,ki=inI[e.t]=(inI[e.t]||0)+1;
      const so=a.x+a.w*ko/(outN[e.f]+1),si=b.x+b.w*ki/(inN[e.t]+1);
      let x1,y1,x2,y2,c1,c2;
      if(b.y>a.y+a.h-4){x1=so;y1=a.y+a.h;x2=si;y2=b.y;const m=(y2-y1)/2;c1=[x1,y1+m];c2=[x2,y2-m]}
      else if(b.y+b.h<a.y+4){x1=so;y1=a.y;x2=si;y2=b.y+b.h;const m=(y1-y2)/2;c1=[x1,y1-m];c2=[x2,y2+m]}
      else{const right=b.x>a.x;x1=right?a.x+a.w:a.x;y1=a.y+a.h/2;x2=right?b.x:b.x+b.w;y2=b.y+b.h/2;const m=Math.abs(x2-x1)/2;c1=[x1+(right?m:-m),y1];c2=[x2+(right?-m:m),y2]}
      out+=`<path class="ed" d="M${x1} ${y1} C${c1[0]} ${c1[1]},${c2[0]} ${c2[1]},${x2} ${y2}" marker-end="url(#ah${fig.id})"/>`;
      if(e.l){const t=.5,mt=1-t;let mx=mt**3*x1+3*mt*mt*t*c1[0]+3*mt*t*t*c2[0]+t**3*x2,my=mt**3*y1+3*mt*mt*t*c1[1]+3*mt*t*t*c2[1]+t**3*y2;const w=Math.max(18,e.l.length*11+10);
        mx=Math.max(w/2+1,Math.min(br.width-w/2-1,mx));
        for(const L of labels){if(Math.abs(L.x-mx)<(L.w+w)/2+2&&Math.abs(L.y-my)<20){mx=L.x+(mx>=L.x?1:-1)*((L.w+w)/2+4);mx=Math.max(w/2+1,Math.min(br.width-w/2-1,mx))}}
        labels.push({x:mx,y:my,w,l:e.l})}
    });
    labels.forEach(L=>{out+=`<g class="el"><rect x="${L.x-L.w/2}" y="${L.y-10}" width="${L.w}" height="20" rx="6"/><text x="${L.x}" y="${L.y+4}" text-anchor="middle">${esc(L.l)}</text></g>`});
    svg.innerHTML=out;
  });
}
addEventListener('resize',()=>layoutDiagrams());

const TRACES={
 '사이트 열기':['사용자가 vibe.sanghak.kr 같은 주소를 입력해요','Cloudflare DNS가 "GitHub Pages로 가세요"라고 알려요','GitHub Pages가 화면 파일을 보내요','브라우저에 화면이 그려져요'],
 '로그인하기':['Google 로그인 버튼을 눌러요','Firebase Auth가 신원을 확인하고 증표(토큰)를 줘요','앱이 로그인 상태로 바뀌어요','Firestore가 증표를 보고 내 기록만 열어 줘요'],
 'AI 점검 받기':['풀이를 쓰고 점검 버튼을 눌러요','Worker가 요청을 받아요. 앱에는 AI 키가 없어요','Worker가 비밀 금고에서 키를 꺼내 AI에게 대신 물어요','AI가 답을 주고 Worker가 결과만 앱에 돌려줘요'],
 '사진 올리기':['관리자가 사진을 골라 올려요','Node 서버나 Worker가 관리자인지 확인해요','사진 파일은 R2 창고에 들어가요','파일 이름과 위치는 Firestore 목록표에 적혀요']
};
function traceHtml(){return `<div class="sim"><div class="chips">${Object.keys(TRACES).map((k,i)=>`<button class="chip ${i?'':'on'}" data-trace="${k}">${k}</button>`).join('')}</div><div id="traceBox"></div><button class="btn ghost" id="traceNext">다음 단계</button></div>`}
function bindTrace(){
  const box=$('#traceBox');if(!box)return;let key=Object.keys(TRACES)[0],i=0;
  const draw=()=>{box.innerHTML=TRACES[key].slice(0,i+1).map((s,n)=>`<div class="step ${n===i?'now':''}"><span class="num">${n+1}</span><div>${esc(s)}</div></div>`).join('');$('#traceNext').textContent=i>=TRACES[key].length-1?'처음부터':'다음 단계'};
  document.querySelectorAll('[data-trace]').forEach(b=>b.onclick=()=>{key=b.dataset.trace;i=0;document.querySelectorAll('[data-trace]').forEach(x=>x.classList.toggle('on',x===b));draw()});
  $('#traceNext').onclick=()=>{i=i>=TRACES[key].length-1?0:i+1;sfx.tap();draw()};draw();
}

/* 홈: 학습 지도 */
function nextLesson(){return LESSONS.find(l=>!st.done[l.id])||LESSONS[LESSONS.length-1]}
function home(){
  const nx=nextLesson(),doneN=LESSONS.filter(l=>st.done[l.id]).length;
  const msg=!doneN?'첫 강의부터 시작해요.':streakNow()>1?`${streakNow()}일 연속으로 공부했어요.`:doneN===LESSONS.length?'모든 강의를 끝냈어요. 종합 문제가 남았어요.':'지난번에 멈춘 강의부터 이어서 해요.';
  let h=`<div class="wrap"><section class="hero"><div class="mascot"><img class="heroimg" src="assets/chars/hero.webp" alt="범퍼카를 탄 너구리"></div><div class="hbody"><div class="say">${esc(msg)}</div><div class="who">${esc(title())} · Lv.${level()} · ${st.xp}XP</div><a class="btn go" href="#/l/${nx.id}">${doneN?'이어서 배우기':'시작하기'}<small>${esc(nx.title)}</small></a></div></section>${wrongCard()}${acct()}`;
  const groups=[...new Set(LESSONS.map(l=>l.g))];
  groups.forEach(g=>{
    const ls=LESSONS.filter(l=>l.g===g),dn=ls.filter(l=>st.done[l.id]).length;
    h+=`<section class="zone"><div class="zbanner"><div class="zart">${art('zone',g)}</div><div class="zt"><b>${esc(g)}</b><span>${dn}/${ls.length} 완료</span></div></div><div class="path">`;
    ls.forEach((l,i)=>{
      const state=st.done[l.id]?'done':(l.id===nx.id?'cur':'todo'),pos=['l','c','r','c'][i%4],stars=st.stars[l.id]||0;
      h+=`<a class="pn ${state} p-${pos}" href="#/l/${l.id}"><span class="orb">${art('lesson',l.id)||''}${state==='done'?`<span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span>`:''}</span><span class="pt"><b>${esc(l.title)}</b><small>${l.min}분 · 문제 ${l.q.length}개</small>${st.done[l.id]&&l.adv&&l.adv.length?`<span class="advl ${st.done[l.id+':adv']?'on':''}" data-adv="${l.id}">${st.done[l.id+':adv']?'심화 통과 '+'★'.repeat(st.stars[l.id+':adv']||0):'심화 도전'}</span>`:''}</span></a>`;
    });
    h+=`</div></section>`;
  });
  h+=`</div>`;$('#main').innerHTML=h;bindAcct();
  document.querySelectorAll('[data-adv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();location.hash='#/q/'+b.dataset.adv+'/adv'});
}

/* 강의: 카드 넘기기 */
function slides(l){
  const out=[];let cur=[],len=0;
  l.b.forEach(b=>{
    const size=(b.x||'').length+(b.items?b.items.join('').length:0)+(b.rows?b.rows.length*40:0);
    if(cur.length&&(b.t==='h'||len+size>520||cur.length>=4)){out.push(cur);cur=[];len=0}
    cur.push(b);len+=size;
  });
  if(cur.length)out.push(cur);return out;
}
function lesson(id,step=0){
  const i=LESSONS.findIndex(l=>l.id===id),l=LESSONS[i];if(!l)return home();
  const S=slides(l);step=Math.max(0,Math.min(step,S.length-1));const last=step===S.length-1;
  $('#main').innerHTML=`<div class="wrap lessonwrap"><div class="lhead"><a class="back" href="#/">나가기</a><div class="dots">${S.map((_,k)=>`<i class="${k<step?'d':k===step?'n':''}"></i>`).join('')}</div><span class="cnt">${step+1}/${S.length}</span>${ttsBtn()}</div>
  <article class="slide" id="slide">${step===0?`<div class="lhero"><div class="lart">${art('lesson',id)}</div><div><div class="meta">${esc(l.g)} · 읽는 시간 ${l.min}분</div><h1>${esc(l.title)}</h1></div></div>`:''}${S[step].map(block).join('')}</article>
  <div class="bar2"><button class="btn ghost" id="prev" ${step?'':'disabled'}>이전</button>${last?`<a class="btn go2" href="#/q/${id}">문제 풀기</a>`:`<button class="btn" id="next">다음</button>`}</div></div>`;
  $('#prev').onclick=()=>{sfx.tap();st.autoread=TTS.on?1:0;lesson(id,step-1)};
  if(!last)$('#next').onclick=()=>{sfx.tap();st.autoread=TTS.on?1:0;lesson(id,step+1)};
  bindTrace();layoutDiagrams($('#slide'));
  const wasOn=TTS.on;TTS.stop();bindTts(()=>readable($('#slide')));if(wasOn&&st.autoread)TTS.play(readable($('#slide')));
  let x0=null;const sl=$('#slide');
  sl.ontouchstart=e=>{x0=e.touches[0].clientX};sl.ontouchend=e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;st.autoread=TTS.on?1:0;if(dx<-70&&!last)lesson(id,step+1);if(dx>70&&step)lesson(id,step-1)};
  history.replaceState(null,'','#/l/'+id+'/'+step);
  $('#main').scrollTop=0;
}

/* 문제 풀이 */
// 빈칸 문제의 ○ 개수는 첫 정답 글자 수에 맞춘다(○ 묶음이 하나일 때)
function qText(q){if(q.k!=='blank'||!q.ans)return q.q;const runs=q.q.match(/○+/g)||[];if(runs.length!==1)return q.q;const n=[...String(q.ans[0]).replace(/\s/g,'')].length;return q.q.replace(/○+/,'○'.repeat(n))}
function ansText(q){const k=q.k||'mc';return k==='order'?q.items.join(', '):k==='match'?q.pairs.map(p=>p[0]+' = '+p[1]).join(' / '):k==='blank'?q.ans[0]:k==='ox'?(q.a===0?'맞아요':'틀려요'):q.o[q.a]}
function quiz(id,adv){
  const l=id==='final'?{id:'final',title:'종합 문제',q:FINAL}:id==='wrong'?{id:'wrong',title:'틀린 문제',q:wrongList()}:LESSONS.find(x=>x.id===id);if(!l)return home();
  if(id==='wrong'&&!l.q.length)return me();
  if(adv&&!(l.adv&&l.adv.length))return quiz(id);
  // 심화 문제는 기록을 "강의id:adv" 칸에 따로 남긴다
  const K=adv?id+':adv':id;
  const Q=(adv?l.adv:l.q).slice().sort((x,y)=>(x.d||1)-(y.d||1));let n=0,ok=0,wrong=[],combo=0,best=0,gain=0;
  const draw=()=>{
    if(n>=Q.length)return result();
    let q=Q[n];const k=q.k||'mc';
    // 객관식은 풀 때마다 선택지 순서를 섞어 정답 위치를 외우지 못하게 한다
    if(k==='mc'&&!q._sh){const ord=q.o.map((_,i)=>i).sort(()=>Math.random()-.5);q=Q[n]={...q,o:ord.map(i=>q.o[i]),a:ord.indexOf(q.a),_sh:1}}
    const tag={mc:'객관식',ox:'OX',blank:'빈칸 쓰기',order:'순서 맞추기',match:'짝 맞추기'}[k];
    let body='';
    if(k==='mc')body=`<div id="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
    if(k==='ox')body=`<div id="opts" class="oxrow"><button class="opt ox o" data-i="0">맞아요</button><button class="opt ox x" data-i="1">틀려요</button></div>`;
    if(k==='blank')body=`<input id="ans" class="inp" placeholder="정답을 입력해요" autocomplete="off"><p class="meta">힌트: ${esc(q.hint)}</p><button class="btn full" id="chk">확인</button>`;
    if(k==='order'){const sh=q.items.map((t,i)=>[t,i]).sort(()=>Math.random()-.5);body=`<p class="meta">순서대로 눌러요. 잘못 눌렀으면 위 목록에서 눌러 빼요.</p><div id="picked" class="picked"></div><div id="pool">${sh.map(([t,i])=>`<button class="opt" data-o="${i}">${esc(t)}</button>`).join('')}</div><button class="btn full" id="chk">확인</button>`}
    if(k==='match'){const rs=q.pairs.map(p=>p[1]).sort(()=>Math.random()-.5);body=`${q.pairs.map((p,i)=>`<div class="mrow"><b>${esc(p[0])}</b><select data-m="${i}"><option value="">고르기</option>${rs.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>`).join('')}<button class="btn full" id="chk">확인</button>`}
    $('#main').innerHTML=`<div class="wrap qwrap"><div class="qtop"><a class="back" href="${id==='wrong'?'#/me':'#/l/'+id}">나가기</a><div class="seg">${Q.map((_,j)=>`<i class="${j<n?'d':j===n?'n':''}"></i>`).join('')}</div>${ttsBtn()}<button class="snd" id="snd">${st.sound?'소리 켬':'소리 끔'}</button></div>
    <div class="qmeta"><span class="tag">${tag}</span><span class="tag lv${q.d||1}">${LV[q.d||1]}</span>${combo>1?`<span class="combo">${combo}연속</span>`:''}<span class="meta">${n+1}/${Q.length}</span></div>
    <h1 class="qq">${esc(qText(q))}</h1>${body}<div id="fb"></div></div>`;
    TTS.stop();bindTts(()=>{const o=[{el:$('.qq'),t:$('.qq').innerText}];document.querySelectorAll('#opts .opt,#pool .opt,.mrow b').forEach((e,i)=>o.push({el:e,t:(e.matches('.mrow b')?'':(i+1)+'번, ')+e.innerText}));if(k==='blank')o.push({el:$('.meta'),t:$('#main .meta:not(.qmeta .meta)')?.innerText||''});return o});
    $('#snd').onclick=e=>{st.sound=st.sound?0:1;save();e.target.textContent=st.sound?'소리 켬':'소리 끔'};
    const finish=right=>{
      touchDay();
      if(right){ok++;combo++;best=Math.max(best,combo);const g=10*(q.d||1)+Math.min(combo-1,5)*2;st.qdone=st.qdone||{};const qk=(q._k||K)+':'+String(q.q).slice(0,60);if(!st.qdone[qk]){st.qdone[qk]=1;gain+=g;st.xp+=g}sfx.ok()}else{wrong.push(q);combo=0;sfx.bad()}
      // 틀린 문제 노트: 틀리면 +시각, 다시 맞히면 -시각(여러 기기에서 더 최근 것이 이긴다)
      {st.wrong=st.wrong||{};const wk=(q._k||K)+':'+String(q.q).slice(0,60),now=Math.floor(Date.now()/1000);if(!right)st.wrong[wk]=now;else if(st.wrong[wk]>0)st.wrong[wk]=-now}
      // 문제 하나를 풀 때마다 바로 기록하고 서버에 올린다
      const T=st.tries[q._k||K]=st.tries[q._k||K]||{a:0,c:0};T.a++;if(right)T.c++;save();chrome(id);
      TTS.stop();const ans=k==='mc'?'':ansText(q);
      $('#main').querySelector('.qwrap').classList.add(right?'flashok':'flashbad');
      $('#fb').innerHTML=`<div class="fbk ${right?'ok':'bad'}"><div class="fm">${charImg(right?'yay':'oops')}</div><div><b>${right?'정답':'오답'}</b>${!right&&ans?`<div class="ans">정답: ${esc(ans)}</div>`:''}<div>${tx(q.e)}</div></div></div><button class="btn full go2" id="nx">${n+1>=Q.length?'결과 보기':'다음 문제'}</button>`;
      
      document.querySelectorAll('#main button,#main select,#main input').forEach(x=>{if(x.id!=='nx'&&x.id!=='snd')x.disabled=true});
      $('#fb').scrollIntoView({block:'end',behavior:'smooth'});
      $('#nx').onclick=()=>{n++;draw()};
    };
    if(k==='mc'||k==='ox')document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i,right=i===q.a;
      document.querySelectorAll('.opt').forEach(x=>{if(+x.dataset.i===q.a)x.classList.add('right')});if(!right)b.classList.add('wrong');finish(right)});
    if(k==='blank')$('#chk').onclick=()=>{const v=$('#ans').value.trim().toLowerCase().replace(/\s/g,'');if(!v)return;finish(q.ans.some(x=>x.toLowerCase().replace(/\s/g,'')===v))};
    if(k==='order'){const seq=[];const drawP=()=>{$('#picked').innerHTML=seq.map((i,x)=>`<button class="opt right" data-p="${x}">${x+1}. ${esc(q.items[i])}</button>`).join('');
      document.querySelectorAll('[data-o]').forEach(b=>b.style.display=seq.includes(+b.dataset.o)?'none':'flex');
      document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{seq.splice(+b.dataset.p,1);drawP()})};
      document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{sfx.tap();seq.push(+b.dataset.o);drawP()});drawP();
      $('#chk').onclick=()=>{if(seq.length<q.items.length)return;finish(seq.every((v,i)=>v===i))}}
    if(k==='match')$('#chk').onclick=()=>{const sel=[...document.querySelectorAll('[data-m]')];if(sel.some(s=>!s.value))return;finish(sel.every(s=>s.value===q.pairs[+s.dataset.m][1]))};
  };
  const result=()=>{
    if(id==='wrong')return wrongResult();
    const pct=Math.round(ok/Q.length*100),pass=pct>=70,stars=pct>=95?3:pct>=85?2:pct>=70?1:0;
    const before=level();
    const firstPass=pass&&!st.done[K];
    if(pass){st.done[K]=1;st.stars[K]=Math.max(st.stars[K]||0,stars)}
    st.best[K]=Math.max(st.best[K]||0,pct);const bonus=firstPass?30:0;st.xp+=bonus;touchDay();save();window.VIBE_AUTH&&VIBE_AUTH.flush&&VIBE_AUTH.flush();chrome(id);
    const up=level()>before;
    if(pass){sfx.win();confetti(24)}
    $('#main').innerHTML=`<div class="wrap result"><div class="rm">${charImg(pass?'yay':'oops')}</div><h1>${adv?(pass?'심화 문제 통과':'심화 문제 다시 도전'):pass?'완료했어요':'다시 풀어 봐요'}</h1>
    <div class="rstars">${[1,2,3].map(s=>`<span class="${s<=stars?'on':''}">★</span>`).join('')}</div>
    <div class="rgrid"><div><b>${ok}/${Q.length}</b><small>정답</small></div><div><b>${best}</b><small>최고 연속</small></div><div><b>+${gain+bonus}</b><small>XP</small></div></div>
    ${up?`<div class="call ok"><b>레벨 업</b>Lv.${level()} ${esc(title())}이 됐어요.</div>`:''}
    <p class="meta">${adv?(pass?'심화 문제까지 통과했어요.':'심화 문제는 70점부터 통과예요.'):pass?'이 강의를 완료로 기록했어요.':'70점부터 완료예요. 강의를 다시 읽고 풀어 봐요.'} (${pct}점)</p>
    ${!adv&&pass&&l.adv&&l.adv.length?`<a class="btn full go adv" href="#/q/${id}/adv">심화 문제 도전<small>더 어려운 문제 ${l.adv.length}개</small></a>`:''}
    ${wrong.length?`<h2>틀린 문제 다시 보기</h2>${wrong.map(w=>`<div class="rev"><b>${esc(w.q)}</b><p>정답: ${esc(ansText(w))}</p><p class="meta">${tx(w.e)}</p></div>`).join('')}`:''}
    <div class="nav"><a class="btn ghost" href="#/${id==='final'?'':'l/'+id}">${id==='final'?'처음으로':'강의 다시 읽기'}</a>${pass?nextLink(id):`<a class="btn" href="#/q/${id}${adv?'/adv':''}" onclick="setTimeout(()=>location.reload(),0)">다시 풀기</a>`}</div></div>`;
  };
  const wrongResult=()=>{
    touchDay();save();window.VIBE_AUTH&&VIBE_AUTH.flush&&VIBE_AUTH.flush();chrome('me');
    const left=wrongList().length;if(ok)sfx.win();
    $('#main').innerHTML=`<div class="wrap result"><div class="rm">${charImg(ok===Q.length?'yay':'oops')}</div><h1>${left?'조금만 더 해 봐요':'틀린 문제를 다 풀었어요'}</h1>
    <div class="rgrid"><div><b>${ok}/${Q.length}</b><small>이번에 맞힘</small></div><div><b>${left}</b><small>남은 틀린 문제</small></div><div><b>+${gain}</b><small>XP</small></div></div>
    <p class="meta">맞힌 문제는 목록에서 빠지고, 틀린 문제는 다음에 다시 나와요.</p>
    ${wrong.length?`<h2>이번에도 틀린 문제</h2>${wrong.map(w=>`<div class="rev"><b>${esc(w.q)}</b><p>정답: ${esc(ansText(w))}</p><p class="meta">${tx(w.e)}</p></div>`).join('')}`:''}
    <div class="nav"><a class="btn ghost" href="#/me">내 기록</a>${left?`<a class="btn go2" href="#/wrong" onclick="setTimeout(()=>location.reload(),0)">남은 ${left}개 다시 풀기</a>`:'<a class="btn go2" href="#/">강의로</a>'}</div></div>`;
  };
  draw();
}
/* 틀린 문제 노트: 기록된 키로 문제를 다시 찾는다. 문제 문구가 바뀌어 못 찾는 것은 빼 둔다 */
function allQs(){const m={};const add=(k,arr)=>(arr||[]).forEach(q=>{m[k+':'+String(q.q).slice(0,60)]={...q,_k:k}});LESSONS.forEach(l=>{add(l.id,l.q);add(l.id+':adv',l.adv)});add('final',FINAL);return m}
function wrongList(){const m=allQs(),w=st.wrong||{};return Object.keys(w).filter(k=>w[k]>0&&m[k]).sort((a,b)=>w[a]-w[b]).map(k=>m[k])}
function wrongCard(){const n=wrongList().length;return n?`<a class="btn full go wrongbtn" href="#/wrong">틀린 문제 다시 풀기<small>${n}개 남았어요</small></a>`:''}
function nextLink(id){
  const i=LESSONS.findIndex(l=>l.id===id);
  if(id==='final')return '<a class="btn" href="#/">처음으로</a>';
  if(i>=0&&i<LESSONS.length-1)return `<a class="btn go2" href="#/l/${LESSONS[i+1].id}">다음 강의</a>`;
  return '<a class="btn go2" href="#/projects">프로젝트 둘러보기</a>';
}

/* 프로젝트 */
function projects(){
  let f=sessionStorage.getItem('pf')||'';
  const draw=()=>{
    const list=PROJECTS.filter(p=>!f||p.t.includes(f));
    $('#main').innerHTML=`<div class="wrap"><h1>내가 만든 프로젝트로 배우기</h1><p class="meta">실제 프로젝트가 어떤 도구를 함께 쓰는지 봐요. 태그를 누르면 그 도구를 쓴 프로젝트만 보여요.</p>
    <div class="chips"><button class="chip ${f?'':'on'}" data-f="">전체 ${PROJECTS.length}</button>${Object.entries(TAGS).map(([k,v])=>`<button class="chip ${f===k?'on':''}" data-f="${k}">${v}</button>`).join('')}</div>
    <div class="grid">${list.map(p=>{const i=PROJECTS.indexOf(p),im=PROJECT_IMG[p.n];return `<a class="card pc" href="#/p/${i}">${im?`<div class="pimg" style="background-image:url(assets/projects/p${im}.jpg)"></div>`:''}<div class="t">${esc(p.n)}</div><div class="d">${esc(p.d)}</div><div class="tags">${p.t.map(t=>`<span class="tag">${TAGS[t]}</span>`).join('')}</div></a>`}).join('')}</div>
    <p class="meta" style="margin-top:12px">전체 82개 서비스는 <a href="assets/architecture.pdf" target="_blank">원본 자료(PDF)</a>에서 볼 수 있어요.</p></div>`;
    document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=b.dataset.f;sessionStorage.setItem('pf',f);draw()});
  };draw();
}
function project(i){
  const p=PROJECTS[i];if(!p)return projects();const im=PROJECT_IMG[p.n];
  $('#main').innerHTML=`<div class="wrap proj"><a class="back" href="#/projects">목록</a><div class="meta">${esc(p.cat)} · ${esc(p.st)}</div><h1>${esc(p.n)}</h1><p>${esc(p.d)}</p>
  <figure class="dg"><figcaption>이 서비스의 구조</figcaption><div class="dgbox"><div class="lane"><div class="dn k-app" data-id="a"><b>화면</b><small>${esc(p.s[0])}</small></div></div><div class="lane"><div class="dn k-svc" data-id="b"><b>뒤에서 일하는 곳</b><small>${esc(p.s[1])}</small></div></div><div class="lane"><div class="dn k-db" data-id="c"><b>기록 보관함</b><small>${esc(p.s[2])}</small></div></div><svg class="dgsvg"></svg></div></figure>
  ${im?`<a href="assets/projects/p${im}.jpg" target="_blank"><img class="pfull" src="assets/projects/p${im}.jpg" alt="${esc(p.n)} 소개 카드"></a>`:''}
  <div class="tags">${p.t.map(t=>`<span class="tag">${TAGS[t]}</span>`).join('')}</div>
  <div class="call ok"><b>만들면서 배운 점</b>${esc(p.l)}</div>
  <div class="nav"><a class="btn ghost" href="#/projects">목록</a><a class="btn go2" href="#/final">종합 문제 풀기</a></div></div>`;
  const fig=document.querySelector('figure.dg');fig.id='dgp';fig.dataset.d=JSON.stringify({e:[{f:'a',t:'b',l:'요청'},{f:'b',t:'c',l:'저장'}]});layoutDiagrams($('#main'));
}

/* 내 기록 */
function me(){
  const done=LESSONS.filter(l=>st.done[l.id]).length,stars=Object.values(st.stars).reduce((a,b)=>a+b,0);
  $('#main').innerHTML=`<div class="wrap"><section class="hero"><div class="mascot">${charImg()}</div><div class="hbody"><div class="say">${esc(title())}</div><div class="who">Lv.${level()} · ${st.xp}XP</div><div class="xpbar big"><i style="width:${st.xp%100}%"></i></div><small>다음 레벨까지 ${100-st.xp%100}XP</small></div></section>
  ${wrongCard()||'<p class="meta">틀린 문제가 생기면 여기서 모아 다시 풀 수 있어요.</p>'}
  ${acct()}
  <div class="rgrid"><div><b>${done}/${LESSONS.length}</b><small>완료한 강의</small></div><div><b>${stars}</b><small>모은 별</small></div><div><b>${streakNow()}일</b><small>연속 학습</small></div></div>
  <h2>함께 공부할 친구</h2><div class="pick">${Object.entries(CHARS).map(([k,v])=>`<button class="pc2 ${me_()===k?'on':''}" data-c="${k}"><img src="assets/chars/${k}.webp" alt=""><span>${v}</span></button>`).join('')}</div>
  <h2>강의별 기록</h2>${LESSONS.map(l=>`<a class="rowl" href="#/l/${l.id}"><span>${esc(l.title)}</span><span class="rs">${'★'.repeat(st.stars[l.id]||0)}${'☆'.repeat(3-(st.stars[l.id]||0))} ${st.best[l.id]!=null?st.best[l.id]+'점':''}</span></a>${st.done[l.id]&&l.adv&&l.adv.length?`<a class="rowl sub" href="#/q/${l.id}/adv"><span>└ 심화 문제</span><span class="rs">${st.best[l.id+':adv']!=null?'★'.repeat(st.stars[l.id+':adv']||0)+'☆'.repeat(3-(st.stars[l.id+':adv']||0))+' '+st.best[l.id+':adv']+'점':'도전하기'}</span></a>`:''}`).join('')}
  ${standalone()?'':'<button class="btn ghost full" id="install" style="margin:10px 0 0">홈 화면에 앱으로 설치</button>'}
  <div class="nav"><a class="btn ghost" href="assets/architecture.pdf" target="_blank">원본 자료(PDF)</a><button class="btn ghost" id="reset">기록 지우기</button></div></div>`;
  bindAcct();const ib=$('#install');if(ib)ib.onclick=()=>installPrompt(true);
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{st.char=b.dataset.c;save();sfx.tap();me()});
  $('#reset').onclick=async()=>{if(!confirm('모든 학습 기록을 지울까요?'))return;Object.assign(st,{done:{},best:{},stars:{},tries:{},qdone:{},wrong:{},xp:0,days:0,last:''});saveLocal();if(window.VIBE_AUTH)await VIBE_AUTH.reset();localStorage.removeItem(KEY);location.reload()};
}


/* 계정: Google 로그인 카드 */
function acct(){
  const A=window.VIBE_AUTH,u=A&&A.user;
  if(!A)return `<div class="acct"><span class="meta">로그인 기능을 불러오는 중이에요.</span></div>`;
  if(!u)return `<div class="acct"><div><b>기록을 계정에 저장해요</b><small>다른 기기에서 로그인해도 같은 기록이 보여요.</small></div><button class="btn gbtn" id="login">Google로 로그인</button></div>`;
  return `<div class="acct">${u.photoURL?`<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`:''}<div><b>${esc(u.displayName||'')}</b><small>${esc(u.email)}${A.isAdmin?' · 관리자':''}</small></div><button class="btn ghost sm" id="logout">로그아웃</button></div>`;
}
function bindAcct(){const i=$('#login'),o=$('#logout');if(i)i.onclick=()=>VIBE_AUTH.login();if(o)o.onclick=()=>VIBE_AUTH.logout()}

/* 관리자: 학습자별 진도와 점수 */
async function admin(){
  const A=window.VIBE_AUTH;
  if(!A||!A.isAdmin){$('#main').innerHTML=`<div class="wrap"><h1>관리</h1><p class="meta">관리자 계정으로 로그인해야 볼 수 있어요.</p>${acct()}</div>`;bindAcct();return}
  $('#main').innerHTML=`<div class="wrap"><h1>학습자 현황</h1><p class="meta">불러오는 중이에요.</p></div>`;
  let mem=[];try{mem=await A.members()}catch(e){}
  let rows;try{rows=await A.list()}catch(e){$('#main').innerHTML=`<div class="wrap"><h1>학습자 현황</h1><div class="call warn"><b>불러오지 못했어요</b>${esc(e.code||e.message)}</div></div>`;return}
  const total=LESSONS.length,sort=sessionStorage.getItem('as')||'xp';
  const ts=r=>r.updatedAt&&r.updatedAt.toDate?r.updatedAt.toDate():null;
  const NN=v=>Number.isFinite(+v)?Math.max(0,Math.min(1e6,Math.floor(+v))):0;
  rows.forEach(r=>{r.tries=Object.fromEntries(Object.entries(r.tries||{}).map(([k,t])=>[k,{a:NN(t&&t.a),c:NN(t&&t.c)}]));r.best=Object.fromEntries(Object.entries(r.best||{}).map(([k,v])=>[k,NN(v)]));r.stars=Object.fromEntries(Object.entries(r.stars||{}).map(([k,v])=>[k,Math.min(3,NN(v))]));r.xp=NN(r.xp);r.done=r.done&&typeof r.done==='object'?r.done:{};r.ans=Object.values(r.tries).reduce((s,t)=>s+(t.a||0),0);r.cor=Object.values(r.tries).reduce((s,t)=>s+(t.c||0),0);r.n=LESSONS.filter(l=>r.done&&r.done[l.id]).length;const sc=Object.values(r.best||{});r.avg=sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):0;r.t=ts(r)});
  rows.sort((a,b)=>sort==='name'?(a.name||'').localeCompare(b.name||''):sort==='recent'?((b.t||0)-(a.t||0)):sort==='done'?b.n-a.n:(b.xp||0)-(a.xp||0));
  const fmt=d=>d?`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`:'';
  const avgDone=rows.length?Math.round(rows.reduce((a,r)=>a+r.n,0)/rows.length*10)/10:0;
  const pend=mem.filter(m=>m.approved!==true),ok=mem.filter(m=>m.approved===true);
  const mrow=(m,on)=>`<div class="mrow2"><span class="who2"><b>${esc(m.name||m.email)}</b><small>${esc(m.email||'')}</small></span>${on?`<button class="btn ghost sm" data-ap="${esc(m.uid)}" data-v="0">승인 취소</button>`:`<button class="btn sm go2" data-ap="${esc(m.uid)}" data-v="1">승인</button>`}</div>`;
  $('#main').innerHTML=`<div class="wrap"><h1>수강 신청</h1>
  ${pend.length?pend.map(m=>mrow(m,false)).join(''):'<p class="meta">기다리는 신청이 없어요.</p>'}
  <details class="lrn"><summary><b>승인된 수강생 ${ok.length}명</b></summary>${ok.map(m=>mrow(m,true)).join('')}</details>
  <h1>학습자 현황</h1>
  <div class="rgrid"><div><b>${rows.length}</b><small>학습자</small></div><div><b>${rows.reduce((s,r)=>s+r.ans,0)}</b><small>푼 문제 합계</small></div><div><b>${avgDone}</b><small>평균 완료 강의</small></div></div>
  <button class="btn full" id="scoreall" style="margin:4px 0 8px">전체 수강생 점수표 보기</button>
  <div class="chips">${[['xp','XP순'],['done','진도순'],['recent','최근순'],['name','이름순']].map(([k,v])=>`<button class="chip ${sort===k?'on':''}" data-s="${k}">${v}</button>`).join('')}</div>
  ${rows.map((r,i)=>`<details class="lrn"><summary><span class="who2"><b>${esc(r.name||r.email)}</b><small>${esc(r.email||'')} · ${fmt(r.t)}</small></span><span class="sc"><b>${r.n}/${total}</b><small>Lv.${Math.floor((r.xp||0)/100)+1} · 푼 문제 ${r.ans} · 정답률 ${r.ans?Math.round(r.cor/r.ans*100):0}%</small></span></summary>
   <div class="pbar"><i style="width:${r.n/total*100}%"></i></div>
   <table class="mini"><tr><th>강의</th><th>푼 문제</th><th>최고</th><th>별</th></tr>${[...LESSONS.flatMap(l=>[[l.id,l.title],...(l.adv&&l.adv.length?[[l.id+':adv','└ 심화']]:[])]),['final','종합 문제']].map(([k,t])=>{const T=r.tries[k];if(k.endsWith(':adv')&&!T&&!(r.best&&r.best[k]!=null))return '';return `<tr class="${(r.done&&r.done[k])||T?'':'dim'}"><td>${esc(t)}</td><td>${T?`${T.c}/${T.a}`:'-'}</td><td>${r.best&&r.best[k]!=null?r.best[k]+'점':'-'}</td><td>${'★'.repeat((r.stars||{})[k]||0)}</td></tr>`}).join('')}</table></details>`).join('')||'<p class="meta">아직 로그인한 학습자가 없어요.</p>'}
  </div>`;
  document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sessionStorage.setItem('as',b.dataset.s);admin()});
  $('#scoreall').onclick=()=>{
    const cols=[...LESSONS.flatMap(l=>[[l.id,l.title],...(l.adv&&l.adv.length?[[l.id+':adv',l.title+' 심화']]:[])]),['final','종합']];let ln=0;
    const cell=(r,k)=>{const v=r.best&&r.best[k];const T=r.tries&&r.tries[k];if(v==null&&!T)return '<td class="sc0">-</td>';const cls=v>=85?'sc3':v>=70?'sc2':v!=null?'sc1':'sc0';return `<td class="${cls}">${v!=null?v:'-'}${T?`<small>${T.c}/${T.a}</small>`:''}</td>`};
    const body=rows.map(r=>`<tr><th>${esc(r.name||r.email)}<small>${r.ans?Math.round(r.cor/r.ans*100):0}% · ${r.n}/${total}</small></th>${cols.map(([k])=>cell(r,k)).join('')}</tr>`).join('');
    const head=`<tr><th>수강생</th>${cols.map(([k,t])=>`<th title="${esc(t)}">${k==='final'?'종합':k.endsWith(':adv')?ln+'+':++ln}<small>${esc(k.endsWith(':adv')?'심화':t.slice(0,6))}</small></th>`).join('')}</tr>`;
    popup({title:`전체 수강생 점수표 (${rows.length}명)`,wide:true,ok:'닫기',html:rows.length?`<p class="meta">숫자는 강의별 최고 점수, 아래 작은 숫자는 맞힌 문제/푼 문제예요. 70점 이상이 완료예요.</p><div class="sctbl"><table>${head}${body}</table></div>`:'<p>아직 기록이 있는 수강생이 없어요.</p>'});
  };
  document.querySelectorAll('[data-ap]').forEach(b=>b.onclick=async()=>{const v=b.dataset.v==='1';if(!v&&!confirm('승인을 취소하면 이 사람은 강의를 볼 수 없어요. 취소할까요?'))return;b.disabled=true;try{await A.setApproved(b.dataset.ap,v);admin()}catch(e){alert('바꾸지 못했어요. '+(e.code||e.message));b.disabled=false}});
}

/* Q&A: Worker가 로그인 토큰을 확인하고 Claude에게 대신 묻는다 */
const QA_URL='https://vibe-qa.totoriverce.workers.dev/ask';
const qaLog=JSON.parse(sessionStorage.getItem('qa')||'[]');
const saveQa=()=>sessionStorage.setItem('qa',JSON.stringify(qaLog.slice(-30)));
function md(s){
  // 답변의 간단한 마크다운과 그림 블록(mermaid, chart, svg)을 HTML로
  const blocks=[];
  s=String(s).replace(/```(mermaid|chart|svg)\s*\n([\s\S]*?)```/g,(m,lang,body)=>{blocks.push({lang,body:body.trim()});return `\u0000B${blocks.length-1}\u0000`});
  const lines=esc(s).split('\n');let out='',inCode=false,list=null;
  const inline=t=>t.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
  const close=()=>{if(list){out+=`</${list}>`;list=null}};
  for(const L of lines){
    const bm=L.match(/^\u0000B(\d+)\u0000$/);
    if(bm){close();const b=blocks[+bm[1]];out+=`<figure class="qfig" data-lang="${b.lang}" data-body="${esc(b.body)}"><div class="qfig-in">그림을 그리는 중이에요</div></figure>`;continue}
    if(/^```/.test(L)){close();out+=inCode?'</pre>':'<pre>';inCode=!inCode;continue}
    if(inCode){out+=L+'\n';continue}
    let m;
    if(m=L.match(/^\s*[-*]\s+(.*)/)){if(list!=='ul'){close();out+='<ul>';list='ul'}out+=`<li>${inline(m[1])}</li>`;continue}
    if(m=L.match(/^\s*\d+[.)]\s+(.*)/)){if(list!=='ol'){close();out+='<ol>';list='ol'}out+=`<li>${inline(m[1])}</li>`;continue}
    close();
    if(m=L.match(/^#{1,4}\s+(.*)/)){out+=`<p><b>${inline(m[1])}</b></p>`;continue}
    if(L.trim())out+=`<p>${inline(L)}</p>`;
  }
  close();if(inCode)out+='</pre>';return out;
}
/* 그림 블록 그리기: mermaid는 필요할 때만 불러오고, 차트는 직접 SVG로, SVG는 img 안에서만 */
let mermaidP=null;
const unesc=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const COLS=['#22d3ee','#f472b6','#fde047','#a78bfa','#a3e635','#fb923c'];
function chartSvg(c){
  const W=340,H=200,P={l:34,r:8,t:24,b:34},labels=(c.labels||[]).map(String),series=(c.series||[]).filter(x=>Array.isArray(x.data));
  if(!labels.length||!series.length)throw new Error('empty');
  const t=s=>esc(String(s).slice(0,24));
  let g=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H+ (series.length>1?16:0)}" font-family="LevelUp,system-ui" font-size="10">`;
  if(c.title)g+=`<text x="${W/2}" y="13" text-anchor="middle" fill="#ecebf7" font-size="12" font-weight="700">${t(c.title)}</text>`;
  if(c.type==='pie'){
    const d=series[0].data.map(Number),sum=d.reduce((a,b)=>a+(b>0?b:0),0)||1;let a0=-Math.PI/2;const cx=110,cy=H/2+8,r=70;
    d.forEach((v,i)=>{const a1=a0+Math.max(0,v)/sum*Math.PI*2,large=a1-a0>Math.PI?1:0;
      if(v>0&&v>=sum-1e-9)g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${COLS[i%6]}"/>`;else if(v>0)g+=`<path d="M${cx} ${cy}L${cx+r*Math.cos(a0)} ${cy+r*Math.sin(a0)}A${r} ${r} 0 ${large} 1 ${cx+r*Math.cos(a1)} ${cy+r*Math.sin(a1)}Z" fill="${COLS[i%6]}" stroke="#14122b"/>`;
      g+=`<rect x="200" y="${40+i*18}" width="10" height="10" rx="2" fill="${COLS[i%6]}"/><text x="215" y="${49+i*18}" fill="#ecebf7">${t(labels[i]||'')} ${Math.round(v/sum*100)}%</text>`;a0=a1});
    return g+'</svg>';
  }
  const all=series.flatMap(s=>s.data.map(Number)).filter(Number.isFinite),max=Math.max(0,...all)||1,min=Math.min(0,...all);
  const iw=W-P.l-P.r,ih=H-P.t-P.b,y=v=>P.t+ih-(v-min)/(max-min||1)*ih,step=iw/labels.length;
  for(let k=0;k<=4;k++){const v=min+(max-min)*k/4,yy=y(v);g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${yy}" y2="${yy}" stroke="#33305f"/><text x="${P.l-4}" y="${yy+3}" text-anchor="end" fill="#a3a1c4">${Math.round(v*10)/10}</text>`}
  labels.forEach((l,i)=>g+=`<text x="${P.l+step*i+step/2}" y="${H-P.b+14}" text-anchor="middle" fill="#a3a1c4">${t(l).slice(0,10)}</text>`);
  series.forEach((s,si)=>{const col=COLS[si%6];
    if(c.type==='line'){const pts=s.data.map((v,i)=>`${P.l+step*i+step/2},${y(+v)}`).join(' ');g+=`<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.5"/>`+s.data.map((v,i)=>`<circle cx="${P.l+step*i+step/2}" cy="${y(+v)}" r="3" fill="${col}"/>`).join('')}
    else{const bw=step*.7/series.length;s.data.forEach((v,i)=>{const x=P.l+step*i+step*.15+bw*si,yy=y(Math.max(+v,0)),h=Math.abs(y(+v)-y(0));g+=`<rect x="${x}" y="${+v>=0?yy:y(0)}" width="${bw-1}" height="${h}" rx="2" fill="${col}"/>`})}
  });
  if(series.length>1)series.forEach((s,si)=>g+=`<rect x="${P.l+si*90}" y="${H+3}" width="10" height="10" rx="2" fill="${COLS[si%6]}"/><text x="${P.l+si*90+14}" y="${H+12}" fill="#ecebf7">${t(s.name||'')}</text>`);
  if(c.unit)g+=`<text x="${P.l}" y="${P.t-6}" fill="#a3a1c4">${t(c.unit)}</text>`;
  return g+'</svg>';
}
const svgImg=svg=>`<img alt="그림" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">`;
async function renderFigs(root){
  for(const f of root.querySelectorAll('figure.qfig:not([data-done])')){
    f.dataset.done=1;const lang=f.dataset.lang,body=unesc(f.dataset.body),box=f.querySelector('.qfig-in');
    try{
      if(lang==='chart')box.innerHTML=svgImg(chartSvg(JSON.parse(body)));
      else if(lang==='svg'){if(!/^<svg[\s>]/i.test(body)||/<script|on\w+=|href=|<image|<foreignObject/i.test(body))throw new Error('unsafe');const sv=body.includes('xmlns')?body:body.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');box.innerHTML=svgImg(sv)}
      else if(lang==='mermaid'){
        mermaidP=mermaidP||import('https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.esm.min.mjs').then(m=>{m.default.initialize({startOnLoad:false,securityLevel:'strict',htmlLabels:false,flowchart:{htmlLabels:false},theme:'dark',fontFamily:'LevelUp,system-ui',themeVariables:{primaryColor:'#24224a',primaryBorderColor:'#22d3ee',primaryTextColor:'#ecebf7',lineColor:'#7dd3fc',fontSize:'14px'}});return m.default});
        const M=await mermaidP;const {svg}=await M.render('mm'+Math.random().toString(36).slice(2),body);box.innerHTML=svgImg(svg);
      }
    }catch(e){box.innerHTML=`<pre>${esc(body)}</pre>`}
  }
}
function qa(){
  const A=window.VIBE_AUTH,u=A&&A.user;
  const ex=['Firebase랑 Firestore는 뭐가 달라요?','GitHub Pages가 안 열려요. 뭘 확인해야 해요?','AI 키는 왜 화면 코드에 넣으면 안 돼요?','Worker와 Node 서버 중 뭘 써야 해요?'];
  $('#main').innerHTML=`<div class="wrap qawrap"><h1>Q&A</h1><p class="meta">궁금한 것을 물어보면 Claude가 답해요. 강의와 관계없는 질문도 돼요.</p>
  ${u?'':acct()}
  <div id="qalist" class="qalist">${qaLog.length?'':`<div class="qaex">${ex.map(e=>`<button class="chip" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div>`}${qaLog.map(m=>`<div class="msg ${m.role}">${m.role==='user'?esc(m.content).replace(/\n/g,'<br>'):md(m.content)}</div>`).join('')}</div>
  <form id="qaf" class="qaf"><textarea id="qin" rows="2" maxlength="1500" placeholder="${u?'질문을 입력해요':'로그인하면 질문할 수 있어요'}" ${u?'':'disabled'}></textarea><button class="btn" id="qsend" ${u?'':'disabled'}>보내기</button></form>
  ${qaLog.length?'<button class="back" id="qclear">대화 지우기</button>':''}</div>`;
  bindAcct();renderFigs($('#qalist'));
  const list=$('#qalist');list.scrollTop=list.scrollHeight;$('#main').scrollTop=$('#main').scrollHeight;
  document.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{if(!u){VIBE_AUTH.login();return}$('#qin').value=b.dataset.ex;$('#qin').focus()});
  const c=$('#qclear');if(c)c.onclick=()=>{qaLog.length=0;saveQa();qa()};
  const inp=$('#qin');if(inp)inp.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#qaf').dispatchEvent(new Event('submit',{cancelable:true}))}};
  $('#qaf').onsubmit=async e=>{
    e.preventDefault();const q=$('#qin').value.trim();if(!q||!u)return;
    const history=qaLog.slice(-6);qaLog.push({role:'user',content:q});saveQa();qa();
    const box=$('#qalist');box.insertAdjacentHTML('beforeend','<div class="msg assistant wait">답변을 만드는 중이에요</div>');$('#main').scrollTop=$('#main').scrollHeight;
    $('#qin').disabled=true;$('#qsend').disabled=true;
    let ans;
    try{
      const tok=await VIBE_AUTH.token();
      const r=await fetch(QA_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tok},body:JSON.stringify({q,history})});
      const d=await r.json();ans=r.ok?d.a:(d.message||'답변을 받지 못했어요.');
      if(!r.ok)throw new Error(ans);
    }catch(err){qaLog.pop();saveQa();if(location.hash==='#/qa'){qa();$('#qin').value=q;const w=$('#qalist');w.insertAdjacentHTML('beforeend',`<div class="msg assistant err">${esc(err.message&&err.message!=='Failed to fetch'?err.message:'연결하지 못했어요. 인터넷 연결을 확인하고 다시 보내 주세요.')}</div>`)}return}
    qaLog.push({role:'assistant',content:ans});saveQa();if(location.hash==='#/qa'){qa();const i=$('#qin');if(i&&matchMedia('(pointer:fine)').matches)i.focus()}
  };
}

/* 승인제: 로그인하고 관리자가 승인한 사람만 강의를 볼 수 있다 */
let gateSlow=false;setTimeout(()=>{gateSlow=true;if(!(window.VIBE_AUTH&&VIBE_AUTH.ready))gate()},8000);
function gate(){
  const A=window.VIBE_AUTH;
  document.body.classList.add('gated');
  if(!A||!A.ready){$('#main').innerHTML=`<div class="wrap gatewrap"><div class="gatecard"><h1>바이브코딩 입문</h1><p class="meta">${gateSlow?'로그인 기능을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.':'불러오는 중이에요.'}</p></div></div>`;return}
  if(!A.user){$('#main').innerHTML=`<div class="wrap gatewrap"><div class="gatecard"><img class="heroimg" src="assets/chars/hero.webp" alt=""><h1>바이브코딩 입문</h1><p>코딩을 몰라도 AI에게 말로 시켜서 서비스를 만드는 법을 배워요.</p><p class="meta">승인된 수강생만 들어올 수 있어요. Google로 로그인하면 수강 신청이 접수되고, 관리자가 승인하면 바로 시작할 수 있어요.</p><button class="btn gbtn full" id="login">Google로 로그인</button></div></div>`;bindAcct();return}
  $('#main').innerHTML=`<div class="wrap gatewrap"><div class="gatecard">${A.user.photoURL?`<img class="gatephoto" src="${esc(A.user.photoURL)}" alt="" referrerpolicy="no-referrer">`:''}<h1>승인을 기다리고 있어요</h1><p>${esc(A.user.email)} 계정으로 수강 신청이 접수됐어요. 관리자가 승인하면 강의를 볼 수 있어요.</p><button class="btn full" id="recheck">승인됐는지 다시 확인</button><button class="btn ghost full" id="logout" style="margin-top:8px">다른 계정으로 로그인</button></div></div>`;
  bindAcct();$('#recheck').onclick=async e=>{e.target.disabled=true;e.target.textContent='확인하는 중이에요';await VIBE_AUTH.recheck()};
}

function route(){
  if(!/^#\/l\//.test(location.hash))TTS.stop();
  const [,a,b,c]=(location.hash||'#/').split('/');
  const A=window.VIBE_AUTH;
  if(!A||!A.ready||!A.user||!A.approved){TTS.stop();return gate()}
  document.body.classList.remove('gated');
  chrome(a==='l'||a==='q'?b:a==='projects'||a==='p'?'projects':a==='final'?'final':a==='me'||a==='wrong'?'me':a==='admin'?'admin':a==='qa'?'qa':'home');
  document.body.classList.toggle('focus',a==='l'||a==='q'||a==='wrong');
  $('#main').scrollTop=0;
  if(a==='l')lesson(b,+c||0);else if(a==='q')quiz(b,c==='adv');else if(a==='projects')projects();else if(a==='p')project(+b);else if(a==='final')quiz('final');else if(a==='me')me();else if(a==='wrong')quiz('wrong');else if(a==='admin')admin();else if(a==='qa')qa();else home();
}
document.addEventListener('click',e=>{const c=e.target.closest('[data-copy]');if(c){navigator.clipboard.writeText(c.parentElement.innerText.replace(/^복사\s*/,'').replace(/^.*\n/,''));c.textContent='복사됨';setTimeout(()=>c.textContent='복사',1200)}});

/* 팝업 창 하나: 업데이트 알림과 홈 화면 설치 안내에 쓴다 */
function popup({title,body,ok,cancel,onOk,onCancel,html,wide}){
  document.querySelectorAll('.popwrap').forEach(e=>e.remove());
  const w=document.createElement('div');w.className='popwrap';
  w.innerHTML=`<div class="popcard${wide?' wide':''}" role="dialog" aria-modal="true"><h2>${esc(title)}</h2>${html||`<p>${esc(body)}</p>`}<div class="popbtns">${cancel?`<button class="btn ghost" data-pc>${esc(cancel)}</button>`:''}<button class="btn go2" data-po>${esc(ok)}</button></div></div>`;
  document.body.appendChild(w);
  const close=()=>w.remove();
  w.querySelector('[data-po]').onclick=()=>{close();onOk&&onOk()};
  const c=w.querySelector('[data-pc]');if(c)c.onclick=()=>{close();onCancel&&onCancel()};
}
/* 웹앱(홈 화면) 설치 안내: 로그인한 뒤 한 번 띄운다. 이미 설치해서 연 경우와 "다시 보지 않기"를 고른 경우는 띄우지 않는다 */
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installPrompt(force){
  if(standalone())return;
  if(!force&&localStorage.getItem('vibe-install-hide'))return;
  const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);
  const hide=()=>localStorage.setItem('vibe-install-hide','1');
  if(installEvt){popup({title:'앱처럼 설치해서 써요',body:'홈 화면에 바이브코딩 아이콘을 만들면 주소를 칠 필요 없이 바로 열려요.',ok:'설치하기',cancel:'다음에',onOk:async()=>{installEvt.prompt();const r=await installEvt.userChoice.catch(()=>null);installEvt=null;if(r&&r.outcome==='accepted')hide()},onCancel:hide});return}
  if(ios){popup({title:'홈 화면에 추가해요',html:`<p>앱처럼 바로 열 수 있게 아이콘을 만들어요.</p><ol class="steps"><li>화면 아래(또는 위)의 <b>공유</b> 버튼을 눌러요.</li><li><b>홈 화면에 추가</b>를 눌러요.</li><li>오른쪽 위의 <b>추가</b>를 눌러요.</li></ol><p class="meta">Safari에서만 돼요. 다른 앱 안에서 열었다면 Safari로 열어 주세요.</p>`,ok:'알겠어요',cancel:'다시 보지 않기',onOk:hide,onCancel:hide});return}
  popup({title:'홈 화면에 추가해요',html:`<p>브라우저 메뉴(⋮)에서 <b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 누르면 앱처럼 열 수 있어요.</p>`,ok:'알겠어요',cancel:'다시 보지 않기',onOk:hide,onCancel:hide});
}

/* 새 버전 알림: 배포 때 만든 version.json과 지금 불러온 버전이 다르면 업데이트 버튼을 띄운다 */
const BUILD=((document.querySelector('script[src*="app.js"]')||{}).src||'').match(/[?&]v=([^&]+)/)?.[1]||'';
let updShown=false;
async function checkUpdate(){
  if(updShown||!BUILD)return;
  try{
    const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;
    const {v}=await r.json();
    if(v&&v!==BUILD){updShown=true;popup({title:'새 버전이 나왔어요',body:'문제와 화면이 고쳐졌어요. 업데이트하면 바로 새 버전으로 열려요. 지금까지의 학습 기록은 그대로 남아요.',ok:'지금 업데이트',cancel:'나중에',onOk:()=>{const u=new URL(location.href);u.searchParams.set('u',Date.now());location.replace(u.toString())},onCancel:()=>{updShown=false;setTimeout(checkUpdate,10*60e3)}})}
  }catch(e){}
}
setInterval(checkUpdate,60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate()});
setTimeout(checkUpdate,3000);
window.VIBE={st,saveLocal,afterLogin(){setTimeout(()=>installPrompt(false),1200)},refresh(){const h=location.hash;if(!/^#\/(l|q)\/|^#\/wrong/.test(h))route();else chrome(h.split('/')[2])}};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
addEventListener('hashchange',route);route();
