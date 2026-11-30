// 분산 작성된 추가 문제와 심화 강의를 하나로 합치고, 난이도 기본값을 채운다
[typeof EXTRA_A!=='undefined'&&EXTRA_A,typeof EXTRA_B!=='undefined'&&EXTRA_B,typeof EXTRA_C!=='undefined'&&EXTRA_C,typeof EXTRA_D!=='undefined'&&EXTRA_D].filter(Boolean).forEach(X=>{
  Object.keys(X).forEach(id=>{if(id==='final')FINAL.push(...X[id]);else{const l=LESSONS.find(z=>z.id===id);if(l)l.q.push(...X[id])}});
});
[typeof LESSONS_A!=='undefined'&&LESSONS_A,typeof LESSONS_B!=='undefined'&&LESSONS_B,typeof LESSONS_C!=='undefined'&&LESSONS_C,typeof LESSONS_D!=='undefined'&&LESSONS_D].filter(Boolean).forEach(a=>LESSONS.push(...a));
const ORDER=['arch','cicd','rules','data','realtime','ops','agent','privacy'];
LESSONS.sort((a,b)=>{const ia=ORDER.indexOf(a.id),ib=ORDER.indexOf(b.id);return (ia<0?-1:ia)-(ib<0?-1:ib)===0?0:(ia<0?-1:ia)-(ib<0?-1:ib)});
LESSONS.forEach(l=>l.q.forEach((q,i)=>{if(!q.d)q.d=1}));
FINAL.forEach(q=>{if(!q.d)q.d=1});
// 심화 문제를 강의에 붙인다
if(typeof ADVANCED!=='undefined')LESSONS.forEach(l=>{if(ADVANCED[l.id])l.adv=ADVANCED[l.id]});

// 프로젝트 소개 카드 이미지(원본 PDF의 쪽)
const PROJECT_IMG={"오늘 어땠어?": 9, "한 개비": 10, "Math Arena": 11, "바름": 12, "갈래 (Gallae)": 18, "찌릿 범퍼 (Zap Bumpers)": 25, "Eldoria": 44, "포트폴리오 사이트": 28, "개인 블로그": 29, "사진 갤러리": 39, "MLB 타율왕 예측": 41, "Datum-X": 47, "웹훅 알림 허브": 62, "내 도메인 메일 시스템": 60, "캐릭터 아틀리에": 75, "로컬 LLM 에이전트 서버": 74};
// 다이어그램을 강의 블록 사이에 끼워 넣는다
if(typeof DIAGRAMS!=='undefined'){
  Object.keys(DIAGRAMS).forEach(id=>{const l=LESSONS.find(z=>z.id===id);if(!l)return;
    DIAGRAMS[id].slice().sort((a,b)=>b.at-a.at).forEach(d=>l.b.splice(Math.min(d.at+1,l.b.length),0,{t:'diagram',...d}))});
}
