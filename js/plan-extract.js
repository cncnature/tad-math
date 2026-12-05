/* 평가계획 원문(텍스트) → 과목별 비율 추출 — 브라우저(js/examloop.js)와 Node(scripts/school-plan-ingest.js)가 함께 쓴다.
   학교마다 표 모양이 달라 '과목명 구간 → 키워드 근처 %' 방식. 결과는 사람이 훑어보는 것을 전제로 한다.
   extract(text, {grade}) → {sid:{mid,final,perf,essay,nq,min,perfItems}} · detect(text) → {year, sem, grades:[1,2,3]} */
(function(root){
  const SUBJ={국어:"kor",수학:"math",영어:"eng",과학:"sci",사회:"soc",역사:"his",한국사:"his",세계사:"his"};
  // PDF 가 한글을 글자마다 띄워 내보내면('국 어', '학 년 도') 붙여서 읽는다
  const norm=t=>{ t=String(t||"").replace(/\r/g,"").replace(/[ \t\u00a0]+/g," "); const singles=(t.match(/(?:^|\s)[가-힣](?=\s)/g)||[]).length, words=(t.match(/[가-힣]+/g)||[]).length||1; if(singles/words>0.35) t=t.replace(/([가-힣]) (?=[가-힣])/g,"$1").replace(/  +/g," "); return t; };
  function detect(text){ const t=norm(text); const ym=t.match(/(20\d\d)\s*학년도/); const sm=t.match(/([12])\s*학기/); const gs=[...new Set([...t.matchAll(/(?:^|[\s(\[【<])([1-3])\s*학년/g)].map(m=>+m[1]))];
    return {year:ym?+ym[1]:null, sem:sm?+sm[1]:null, grades:gs}; }
  // 한 파일에 여러 학년이 있으면 그 학년 구간만 남긴다
  function gradeSlice(t,g){ if(!g) return t; const hs=[...t.matchAll(/(?:^|\n)[^\n]{0,12}?([1-3])\s*학년[^\n]{0,30}/g)].map(m=>({g:+m[1],at:m.index})); const ds=[...new Set(hs.map(h=>h.g))]; if(ds.length<2) return t;
    let out=""; hs.forEach((h,i)=>{ if(h.g===g) out+=t.slice(h.at,hs[i+1]?hs[i+1].at:t.length)+"\n"; }); return out||t; }
  function extract(text,opt){ opt=opt||{}; const t=gradeSlice(norm(text),opt.grade); const idx=[];
    const re=/(?:^|\n)\s*(?:\d+\s*[.)]\s*|[가-하]\s*[.)]\s*|[<\[【(]\s*)?(?:과목|교과)?\s*[:：]?\s*(국어|수학|영어|과학|사회|역사|한국사)(?=\s|$|[(\[:：|·,>\]】)]|과\b|교과)/g; let m;
    while((m=re.exec(t))){ const sid=SUBJ[m[1]]; if(!idx.some(z=>z.sid===sid)) idx.push({sid,at:m.index}); }
    Object.entries(SUBJ).forEach(([n,sid])=>{ if(idx.some(z=>z.sid===sid)) return; const i=t.search(new RegExp(n+"(?:은|는|과|교과)?\\s*(?:중간|1회|정기|지필|수행)")); if(i>=0) idx.push({sid,at:i}); });
    idx.sort((a,b)=>a.at-b.at); const out={};
    const num=(sec,res)=>{ for(const r of res){ const mm=sec.match(r); if(mm) return +mm[mm.length-1]; } return null; };
    idx.forEach((z,i)=>{ const sec=t.slice(z.at,idx[i+1]?idx[i+1].at:Math.min(t.length,z.at+4000));
      const mid=num(sec,[/(?:1\s*회\s*고사|중간\s*고사|중간|1\s*차\s*정기|정기\s*시험\s*\(?\s*1|지필\s*평가?\s*\(?\s*1)[^\n%]{0,40}?(\d{1,3}(?:\.\d+)?)\s*%/]);
      const fin=num(sec,[/(?:2\s*회\s*고사|기말\s*고사|기말|2\s*차\s*정기|정기\s*시험\s*\(?\s*2|지필\s*평가?\s*\(?\s*2)[^\n%]{0,40}?(\d{1,3}(?:\.\d+)?)\s*%/]);
      const perf=num(sec,[/수행\s*평가[^\n%]{0,40}?(\d{1,3}(?:\.\d+)?)\s*%/]);
      let essay=null; const sel=[...sec.matchAll(/(?:선택형|객관식|선다형)\s*[:：]?\s*(\d{1,3}(?:\.\d+)?)\s*%/g)].map(a=>+a[1]); const es=[...sec.matchAll(/(?:서\s*[·ㆍ]?\s*논술형|서술형|논술형|서답형)\s*[:：]?\s*(\d{1,3}(?:\.\d+)?)\s*%/g)].map(a=>+a[1]);
      if(es.length&&sel.length){ const S=sel.reduce((a,b)=>a+b,0), E=es.reduce((a,b)=>a+b,0); essay=Math.round(100*E/(S+E)); } else if(es.length){ essay=Math.min(100,Math.round(es[0])); }
      const nq=num(sec,[/(\d{1,2})\s*문항/]); const mn=num(sec,[/(\d{2,3})\s*분/]);
      const items=[...new Set((sec.match(/(보고서|발표|토론|토의|실험|관찰|포트폴리오|논술(?!형)|서술(?!형)|프로젝트|듣기|말하기|쓰기|읽기|독서|탐구|모둠|감상|수학\s*일기|문제\s*만들기|영작|에세이|인터뷰)/g)||[]).map(s=>s.replace(/\s/g,"")))].slice(0,8);
      const o={}; if(mid!=null) o.mid=mid; if(fin!=null) o.final=fin; if(perf!=null) o.perf=perf; if(essay!=null) o.essay=essay; if(nq!=null) o.nq=nq; if(mn!=null) o.min=mn; if(items.length) o.perfItems=items;
      if(Object.keys(o).length) out[z.sid]=o; });
    return out; }
  const gradeNum=g=>({m11:1,m12:1,m21:2,g22:2,g31:3,g32:3,h1:1,h11:1,h12:1,h2:2,h2a:2,h2c:2,h2p:2,h3:3,h3c:3,h3g:3})[g]||null;
  const api={extract,detect,gradeSlice,gradeNum,SUBJ};
  if(typeof module!=="undefined"&&module.exports) module.exports=api; else root.PLANX=api;
})(typeof window!=="undefined"?window:globalThis);
