// 분산 작성된 추가 문제와 심화 강의를 하나로 합치고, 난이도 기본값을 채운다
[typeof EXTRA_A!=='undefined'&&EXTRA_A,typeof EXTRA_B!=='undefined'&&EXTRA_B,typeof EXTRA_C!=='undefined'&&EXTRA_C,typeof EXTRA_D!=='undefined'&&EXTRA_D].filter(Boolean).forEach(X=>{
  Object.keys(X).forEach(id=>{if(id==='final')FINAL.push(...X[id]);else{const l=LESSONS.find(z=>z.id===id);if(l)l.q.push(...X[id])}});
});
[typeof LESSONS_A!=='undefined'&&LESSONS_A,typeof LESSONS_B!=='undefined'&&LESSONS_B,typeof LESSONS_C!=='undefined'&&LESSONS_C,typeof LESSONS_D!=='undefined'&&LESSONS_D].filter(Boolean).forEach(a=>LESSONS.push(...a));
const ORDER=['arch','cicd','rules','data','realtime','ops','agent','privacy'];
LESSONS.sort((a,b)=>{const ia=ORDER.indexOf(a.id),ib=ORDER.indexOf(b.id);return (ia<0?-1:ia)-(ib<0?-1:ib)===0?0:(ia<0?-1:ia)-(ib<0?-1:ib)});
LESSONS.forEach(l=>l.q.forEach((q,i)=>{if(!q.d)q.d=1}));
FINAL.forEach(q=>{if(!q.d)q.d=1});
