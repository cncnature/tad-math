/* TAD 공부방 — 시험 피드백 루프 (#/exam-loop)
   지난 중간·기말고사 시험지를 올리면 → 문항을 나누고 단원에 자동 연결 → 틀린 이유·공부법(시험 돌아보기)을 기록 →
   ① 공부법별 성공률(연구 사전값 + 내 시험 결과로 베이지안 갱신) ② 우리 학교 출제 DNA ③ 사이트 목표율↔실제 점수 보정식을 계산하고
   ④ 다음 시험의 D-day 플랜·시험 대비 카드·if-then 규칙을 스스로 바꾼다. 바뀐 내용은 '학습 방향 갱신 기록'에 남는다.
   개인정보·저작권: 시험지 원본(파일)은 이 기기 IndexedDB 에만 저장하고 동기화·내보내기 하지 않는다. 기록(점수·문항 태그)은 localStorage imm:xl (로그인 시 동기화).
   학교 공유용 내보내기는 문항 본문 없이 비율(유형·출처·난이도·원인)만 담는다 → data/exam-insights.js.
   근거: Exam wrapper(Lovett 2013; Ambrose 외 2010), 학습 기법 효용 평가(Dunlosky 외 2013), 분산 학습(Cepeda 외 2006),
   시험 효과(Roediger & Karpicke 2006), 확신도 보정(Koriat 2012), 실행 의도(Gollwitzer 1999), 자기조절학습 순환(Zimmerman 2002). */
window.EXAMLOOP_INIT=function(A,R){
  const {D,store,render,esc,profile,setup,dayDiff,byLesson,subLesson,mastery,typeset,notFound,earnTok,nextExam,schedGet}=A;
  const {SUBJECTS,unitsOf,bandOf,subMastery,rangeUnits,unitNote,unitPct,TERM_NAME}=R; const G=A.G;
  const main=A.main; const $=s=>document.querySelector(s); const $$=s=>[...main.querySelectorAll(s)];
  const SB=id=>SUBJECTS.find(s=>s.id===id);
  const SUBJ_KO={수학:"math",국어:"kor",영어:"eng",과학:"sci",사회:"soc",역사:"his",한국사:"his"};
  const DAY=864e5, WINDOW=28; // 시험 전 28일을 '시험 준비 기간'으로 본다
  const pct=(a,b)=>b?Math.round(100*a/b):0;
  const round1=x=>Math.round(x*10)/10;

  // ---------- 분류 체계 ----------
  // 틀린 이유: 진학사(2024)·대치동 학원가 칼럼의 오답 분류와 수학 오류 분류 연구(손민지·표용수 2014)를 중학 내신 전 과목용으로 통합.
  const CAUSES=[
    {id:"concept",name:"개념 이해 부족",tip:"설명할 수 없었다",rule:"새 차시를 끝내면 → 책을 덮고 핵심 개념을 한 문장으로 설명하고 '왜 그런지'를 한 줄 쓴다",m:["selfexp","site_quiz"]},
    {id:"memo",name:"암기 누락",tip:"용어·공식·연도를 못 떠올렸다",rule:"매일 자기 전 → 오늘 못 떠올린 것(형광펜)만 백지에 다시 쓴다",m:["blank","spaced"]},
    {id:"read",name:"지문·자료 해석",tip:"표·그래프·지문을 잘못 읽었다",rule:"자료 문제를 만나면 → 제목·축·단위에 먼저 동그라미 치고 선지를 읽는다",m:["p3","past"]},
    {id:"calc",name:"계산·풀이 실수",tip:"과정에서 계산·전개를 틀렸다",rule:"답을 옮기기 전 → 단위와 대입값을 거꾸로 넣어 검산한다",m:["mock","fix"]},
    {id:"cond",name:"조건 누락·오독",tip:"'옳지 않은'·단위·조건을 놓쳤다",rule:"문제를 읽을 때 → '옳은/옳지 않은'·'모두'·단위에 밑줄부터 긋는다",m:["mock"]},
    {id:"time",name:"시간 부족",tip:"풀 시간이 모자랐다",rule:"시험 7일 전부터 → 하루 1회 시간을 재고 실전 시험지를 끝까지 푼다",m:["mock"]},
    {id:"essay",name:"서술 감점",tip:"핵심어 누락·조건 미충족",rule:"서술형 답을 쓴 뒤 → 채점 기준 핵심어가 모두 들어갔는지 하나씩 체크한다",m:["essay"]},
    {id:"guess",name:"찍어서 맞힘",tip:"근거 없이 맞혔다(다음 시험 오답 후보)",rule:"찍은 문제는 → 시험 후 그 차시 ① 퀴즈를 확신도 표시와 함께 다시 푼다",m:["site_quiz","fix"]}
  ];
  const CA=id=>CAUSES.find(c=>c.id===id);
  const SRCS=[["tb","교과서 본문·개념"],["tbact","교과서 활동·탐구·단원 문제"],["print","수업 학습지·프린트·판서"],["book","출판사 자습서·평가문제집"],["wb","시중 문제집"],["past","우리 학교 작년 기출"],["ext","교과서 밖 심화(외부 지문·타학교·모의형)"],["etc","모름"]];
  const LVLS=[["rem","암기·확인"],["und","이해"],["app","적용·자료 해석"],["hard","고난도·융합"]];
  const KINDS=[["mc","객관식"],["essay","서술·서답형"]];
  // 공부법: prior = Dunlosky 외(2013) 효용 등급 → 베타 사전분포(가상 시험 4회분). 개인 기록이 쌓이면 내 데이터가 사전값을 이긴다.
  const PRIOR={high:[3,1],mod:[2,2],low:[1,3],none:[1,1]};
  const PRIOR_NAME={high:"높음",mod:"보통",low:"낮음",none:"자료 없음"};
  const METHODS=[
    {id:"site_quiz",name:"사이트 퀴즈·문제로 인출",auto:true,prior:"high",why:"연습 시험(시험 효과) — Dunlosky 2013 '높은 효용', Roediger & Karpicke 2006"},
    {id:"spaced",name:"4일 이상 나눠 복습(간격)",auto:true,prior:"high",why:"분산 학습 — Cepeda 외 2006 메타분석"},
    {id:"fix",name:"틀린 문제 다시 맞히기",auto:true,prior:"high",why:"오답 재인출·피드백 — 시험 효과의 일부"},
    {id:"mock",name:"시간 재고 모의 시험",auto:true,prior:"high",why:"실전 조건 연습 시험"},
    {id:"p3",name:"1등급·자료 해석 문제",auto:true,prior:"mod",why:"전이 연습 — 바람직한 어려움(Bjork)"},
    {id:"blank",name:"백지 복습(덮고 써 보기)",prior:"high",why:"자유 회상 인출"},
    {id:"past",name:"우리 학교 기출·족보 풀이",prior:"high",why:"연습 시험 + 출제 형식 적응"},
    {id:"selfexp",name:"스스로·친구에게 설명",prior:"mod",why:"자기 설명 — Chi 1994, Dunlosky '보통'"},
    {id:"essay",name:"서술형 직접 써 보고 채점",prior:"mod",why:"생성 효과 + 채점 기준 대조"},
    {id:"book",name:"문제집 반복 풀이",prior:"mod",why:"연습 시험이지만 같은 문항 반복은 효과 감소"},
    {id:"print",name:"학습지·프린트 암기",prior:"mod",why:"내신 출처 적중, 단 암기만으로는 변형에 약함"},
    {id:"summ",name:"요약 노트·FINAL 한 장 만들기",prior:"low",why:"요약하기 — Dunlosky '낮음'(인출과 함께면 상승)"},
    {id:"reread",name:"교과서·노트 다시 읽기",prior:"low",why:"재독 — Dunlosky '낮음'"},
    {id:"highlight",name:"밑줄·형광펜 긋기",prior:"low",why:"강조 표시 — Dunlosky '낮음'"},
    {id:"lecture",name:"인강·학원 설명 듣기",prior:"none",why:"수동 수강 — 연구 등급 없음(중립)"}
  ];
  const MT=id=>METHODS.find(m=>m.id===id);

  // ---------- 저장 ----------
  const XL=()=>{ const x=store.get("xl",null)||{}; x.exams=x.exams||[]; x.goals=x.goals||{}; x.log=x.log||[]; x.teachers=x.teachers||{}; x.plans=x.plans||{}; x.schoolPlans=x.schoolPlans||{}; return x; };
  const saveXL=x=>store.set("xl",x);
  const IDB={ db:null, open(){ return this.db||(this.db=new Promise((res,rej)=>{ const r=indexedDB.open("tad-exams",1); r.onupgradeneeded=()=>r.result.createObjectStore("files",{keyPath:"id"}); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); })); },
    async tx(mode,fn){ const db=await this.open(); return new Promise((res,rej)=>{ const t=db.transaction("files",mode); const st=t.objectStore("files"); const out=fn(st); t.oncomplete=()=>res(out&&out.result!==undefined?out.result:out); t.onerror=()=>rej(t.error); }); },
    put(o){ return this.tx("readwrite",st=>{ st.put(o); }); }, get(id){ return this.tx("readonly",st=>st.get(id)); }, del(id){ return this.tx("readwrite",st=>{ st.delete(id); }); } };
  const uid=()=>Math.random().toString(36).slice(2,10);
  const loaded={}; const loadJS=src=>loaded[src]||(loaded[src]=new Promise((res,rej)=>{ const s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=()=>{ delete loaded[src]; rej(new Error("불러오기 실패: "+src)); }; document.head.appendChild(s); }));
  const PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", PDFJS_W="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const TESS="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";

  // ---------- 단원 후보 · 키워드 자동 매핑 ----------
  const termOfU=(sid,u)=>sid==="math"?u.grade:u.termKey;
  const TERMS=["m11","m12","m21","g22","g31","g32","h1","h2","h3"];
  const termName=t=>TERM_NAME[t]||(G&&G[t])||t;
  const curTermKey=()=>{ const g=(profile()||{}).grade||"g22"; return ({h11:"h1",h12:"h1",h2a:"h2",h2c:"h2",h2p:"h2",h3c:"h3",h3g:"h3"})[g]||g; };
  const termMatch=(sid,u,t)=>{ const k=termOfU(sid,u); if(sid==="math"&&t==="h1") return k==="h11"||k==="h12"; if(sid==="math"&&t==="h2") return /^h2/.test(k); if(sid==="math"&&t==="h3") return /^h3/.test(k); return k===t; };
  const unitsForTerm=(sid,t)=>{ const all=unitsOf(sid); const m=all.filter(u=>termMatch(sid,u,t)); return m.length?m:all; };
  const STOP=new Set("개념 이해 활용 문제 정리 기본 성질 단원 차시 시험 핵심 의미 방법 특징 종류 과정 관계 변화 비교 구조 원리 사용 표현 내용 다음 이용 우리 생활 자료 결과 경우 실제 정의".split(" "));
  const stripJosa=t=>t.length>2?t.replace(/(으로|에서|에게|까지|부터|은|는|이|가|을|를|의|와|과|로|에|도)$/,""):t;
  // 키워드: 차시 제목(4)·제목 낱말(2)·개념 굵은 글씨(3)·단원 노트 키워드(1, 단원 전체 공통이라 낮게). 띄어쓰기 무시, 여러 차시에 흔한 말은 IDF 로 낮춘다.
  const norm=t=>String(t).replace(/\s+/g,"");
  const KWC={};
  function lessonKws(sid,u,l){ const key=sid+"|"+l.id; if(KWC[key]) return KWC[key]; const out=new Map();
    const add=(k,w)=>{ k=String(k).replace(/\$[^$]*\$/g," ").replace(/[()（）\[\]{}·,.:;!?'"“”‘’~=<>]/g," ").trim(); if(k.length<2||k.length>18||STOP.has(k)||/^[\d\s]+$/.test(k)) return; k=norm(k); if(k.length<2) return; out.set(k,Math.max(out.get(k)||0,w)); };
    add(l.title,4); String(l.title||"").split(/[\s·,—\-–/]+/).forEach(t=>add(stripJosa(t),2));
    [].concat(l.concept||[]).forEach(c=>String(c).replace(/\*\*(.+?)\*\*/g,(m,t)=>{ t.split(/[·,/]/).forEach(x=>add(x,3)); t.split(/[\s·,/]+/).forEach(x=>add(stripJosa(x),1.5)); return m; }));
    const n=unitNote(u); ((n&&n.keywords)||[]).forEach(k=>add(String(k).replace(/\s*\(.*?\)/g,""),1));
    return KWC[key]=out; }
  const CAND={};
  function candidates(sid,term){ const key=sid+"|"+term; if(CAND[key]) return CAND[key]; const list=[]; unitsForTerm(sid,term).forEach(u=>u.lessons.forEach(l=>list.push({u:u.id,l:l.id,kw:lessonKws(sid,u,l)})));
    const df={}; list.forEach(c=>c.kw.forEach((w,k)=>df[k]=(df[k]||0)+1)); const N=list.length; list.forEach(c=>{ c.idf={}; c.kw.forEach((w,k)=>c.idf[k]=Math.log(1+N/df[k])); }); return CAND[key]=list; }
  function autoMap(sid,term,text,rangeIds){ const T=norm(text); let best=null, second=0;
    candidates(sid,term).forEach(c=>{ let sc=0; c.kw.forEach((w,k)=>{ if(T.includes(k)) sc+=w*Math.min(k.length,6)*c.idf[k]; }); if(rangeIds&&rangeIds.has(c.u)) sc*=1.15; if(!best||sc>best.sc){ if(best) second=Math.max(second,best.sc); best={u:c.u,l:c.l,sc}; } else second=Math.max(second,sc); });
    return best&&best.sc>=6?{...best,margin:second?best.sc/second:9}:null; }

  // ---------- 시험지 → 문항 나누기 ----------
  function splitQs(text){ const t=String(text||"").replace(/\r/g,"").replace(/[ \t ]+/g," ");
    const hits=[]; let m;
    const reE=/(?:^|\n)\s*[\[<(【]?\s*(서술형|서답형|논술형)\s*(\d{1,2})\s*[\]>)】]?\s*[.)．:]?\s*/g; while((m=reE.exec(t))) hits.push({idx:m.index,end:reE.lastIndex,no:+m[2],essay:true});
    const reM=/(?:^|\n)\s*(\d{1,2})\s*[.)．]\s*/g; while((m=reM.exec(t))) if(!hits.some(h=>m.index>=h.idx&&m.index<h.end)) hits.push({idx:m.index,end:reM.lastIndex,no:+m[1],essay:false});
    hits.sort((a,b)=>a.idx-b.idx); const keep=[]; let lm=0, le=0;
    hits.forEach(h=>{ if(h.essay){ if(h.no===le+1){ keep.push(h); le=h.no; } } else if(le===0&&(h.no===lm+1||(lm===0&&h.no<=2))){ keep.push(h); lm=h.no; } });
    return keep.map((h,i)=>{ const body=t.slice(h.end,keep[i+1]?keep[i+1].idx:t.length).trim(); const pm=body.match(/[\[(]\s*(\d+(?:\.\d+)?)\s*점\s*[\])]/); const head=body.slice(0,320);
      const essay=h.essay||(/(서술하시오|쓰시오|설명하시오|과정을|풀이 과정)/.test(head)&&!/[①②③④⑤]/.test(body));
      return {no:h.essay?"서"+h.no:String(h.no),text:body.slice(0,500),pts:pm?+pm[1]:null,kind:essay?"essay":"mc"}; }); }
  function fillPts(qs,total){ const known=qs.filter(q=>q.pts!=null).reduce((s,q)=>s+q.pts,0); const miss=qs.filter(q=>q.pts==null); if(miss.length){ const each=round1(Math.max(0,total-known)/miss.length); miss.forEach(q=>q.pts=each||round1(total/qs.length)); } return qs; }

  // ---------- 시험 전 28일 학습 기록 → 자동 공부법 감지 ----------
  function lessonIdsOf(sid,uids){ const s=new Set(); unitsOf(sid).forEach(u=>{ if(!uids||uids.has(u.id)) u.lessons.forEach(l=>s.add(l.id)); }); return s; }
  const qlogLesson=k=>{ const i=k.indexOf(":"); return i<0?null:k.slice(i+1); };
  function autoDetect(sid,dateStr,rangeIds){ const end=new Date(dateStr+"T23:59:59").getTime(), start=end-WINDOW*DAY; const L=store.get("qlog",[]);
    const lids=lessonIdsOf(sid,rangeIds&&rangeIds.size?rangeIds:null); const l2u={}; unitsOf(sid).forEach(u=>u.lessons.forEach(l=>l2u[l.id]=u.id));
    const rows=L.filter(x=>x.t>=start&&x.t<=end&&/^(sub|p2|p3|lesson):/.test(x.k)&&lids.has(qlogLesson(x.k)));
    const units={}; const days=new Set(); let p3=0, fix=0; const lastBad={};
    rows.forEach(x=>{ const u=l2u[qlogLesson(x.k)]; const U=units[u]||(units[u]={att:0,ok:0,days:new Set()}); U.att++; if(x.ok) U.ok++; const d=new Date(x.t).toDateString(); U.days.add(d); days.add(d); if(x.k.startsWith("p3:")) p3++; const ik=x.k+"#"+x.i; if(!x.ok) lastBad[ik]=1; else if(lastBad[ik]){ fix++; delete lastBad[ik]; } });
    const H=store.get("utest",{}); const uids=new Set(unitsOf(sid).map(u=>u.id)); let mock=0; Object.entries(H).forEach(([k,list])=>{ if(k==="mock:"+sid||uids.has(k)) (list||[]).forEach(h=>{ if(h.when>=start&&h.when<=end) mock++; }); });
    const U={}; Object.entries(units).forEach(([k,v])=>U[k]={att:v.att,acc:v.att?round1(v.ok/v.att):0,days:v.days.size});
    const met=[]; if(rows.length>=20) met.push("site_quiz"); if(days.size>=4) met.push("spaced"); if(fix>=3) met.push("fix"); if(mock>=1) met.push("mock"); if(p3>=3) met.push("p3");
    return {att:rows.length,days:days.size,fix,mock,p3,units:U,methods:met}; }
  const sitePctOf=(sid,uids)=>{ const us=unitsOf(sid).filter(u=>uids.has(u.id)); return us.length?Math.round(us.reduce((s,u)=>s+unitPct(sid,u),0)/us.length):null; };

  // ---------- 집계 ----------
  function recs(){ const x=XL(); const out=[]; x.exams.forEach(e=>Object.entries(e.subj||{}).forEach(([sid,s])=>out.push({e,sid,s}))); return out; }
  const scoreOf=s=>s.qs&&s.qs.length?round1(s.qs.reduce((a,q)=>a+(+q.got||0),0)):(+s.score||0);
  const maxOf=s=>s.qs&&s.qs.length?round1(s.qs.reduce((a,q)=>a+(+q.pts||0),0)):(+s.max||100);
  const pctOf=s=>{ const mx=maxOf(s); return mx?Math.round(100*scoreOf(s)/mx):0; };
  const goalOf=(sid,s)=>+(s&&s.goal)||+XL().goals[sid]||90;
  const success=r=>pctOf(r.s)>=goalOf(r.sid,r.s);
  const methodsOf=s=>[...new Set([...(s.methods||[]),...((s.auto&&s.auto.methods)||[])])];
  function methodStats(sid){ const rs=recs().filter(r=>!sid||r.sid===sid); return METHODS.map(m=>{ const [a,b]=PRIOR[m.prior]; const w=rs.filter(r=>methodsOf(r.s).includes(m.id)), wo=rs.filter(r=>!methodsOf(r.s).includes(m.id)); const sw=w.filter(success).length, so=wo.filter(success).length;
      const post=(a+sw)/(a+b+w.length), postWo=(1+so)/(2+wo.length); const avgW=w.length?Math.round(w.reduce((s,r)=>s+pctOf(r.s),0)/w.length):null, avgWo=wo.length?Math.round(wo.reduce((s,r)=>s+pctOf(r.s),0)/wo.length):null;
      let verdict="데이터 부족"; if(w.length>=2&&wo.length>=1){ verdict=post-postWo>=0.15?"늘리기":post-postWo<=-0.15?"줄이기":"유지"; } else if(!w.length&&m.prior==="high") verdict="시도해 보기"; else if(w.length&&m.prior==="low"&&post<0.5) verdict="인출과 묶기";
      return {m,n:w.length,s:sw,post,prior:a/(a+b),postWo,avgW,avgWo,lift:post-postWo,verdict}; }); }
  // 내 데이터 용량-반응: 시험 전 사이트 인출 횟수 구간별 그 단원 실제 정답률
  function doseResponse(){ const B=[[0,0,"0회"],[1,4,"1~4회"],[5,14,"5~14회"],[15,1e9,"15회 이상"]].map(b=>({b,pts:0,got:0,units:0}));
    recs().forEach(({s})=>{ const byU={}; (s.qs||[]).forEach(q=>{ if(!q.unit) return; const o=byU[q.unit]||(byU[q.unit]={pts:0,got:0}); o.pts+=+q.pts||0; o.got+=+q.got||0; }); Object.entries(byU).forEach(([u,o])=>{ const att=((s.auto&&s.auto.units||{})[u]||{}).att||0; const k=B.find(x=>att>=x.b[0]&&att<=x.b[1]); k.pts+=o.pts; k.got+=o.got; k.units++; }); });
    return B; }
  function dna(sid){ const rs=recs().filter(r=>r.sid===sid&&(r.s.qs||[]).length); const share=(key,list)=>{ const T={}; let tot=0; rs.forEach(r=>r.s.qs.forEach(q=>{ const k=q[key]||"etc"; T[k]=(T[k]||0)+(+q.pts||0); tot+=+q.pts||0; })); const o={}; list.forEach(([k])=>o[k]=tot?round1(100*(T[k]||0)/tot):0); return o; };
    const lost={}; let lostTot=0; rs.forEach(r=>r.s.qs.forEach(q=>{ const l=(+q.pts||0)-(+q.got||0); if(q.mark==="g"){ lost.guess=(lost.guess||0)+(+q.pts||0)*0.5; } if(l>0&&q.cause){ lost[q.cause]=(lost[q.cause]||0)+l; lostTot+=l; } else if(l>0){ lost.none=(lost.none||0)+l; lostTot+=l; } }));
    const byUnit={}; rs.forEach(r=>r.s.qs.forEach(q=>{ if(!q.unit) return; const o=byUnit[q.unit]||(byUnit[q.unit]={pts:0,got:0,n:0}); o.pts+=+q.pts||0; o.got+=+q.got||0; o.n++; }));
    const local={n:rs.length,kind:share("kind",KINDS),src:share("src",SRCS),lvl:share("lvl",LVLS),lost,lostTot,byUnit,nq:rs.length?Math.round(rs.reduce((a,r)=>a+r.s.qs.length,0)/rs.length):0};
    if(local.n) return {...local,from:"local"};
    const sh=sharedDNA(sid); return sh?{...local,...sh,from:"shared"}:{...local,from:"none"}; }
  function sharedDNA(sid){ const I=D.examInsights||{}; const sc=(profile()||{}).school||(D.dailyConfig||{}).school; const S=(I.schools||{})[sc]; const d=S&&S.subjects&&S.subjects[sid]; return d&&d.n?{n:d.n,kind:d.kind||{},src:d.src||{},lvl:d.lvl||{},lost:d.lost||{},lostTot:100,nq:d.nq||0}:null; }
  // 사이트 목표율 → 실제 점수 보정식: 사전 직선(목표율 40%→70점, 100%→95점)을 가상 관측 2개로 넣고 내 기록으로 최소제곱
  function calib(sid){ const P=recs().filter(r=>r.s.sitePct!=null&&(!sid||r.sid===sid)).map(r=>[Math.min(150,r.s.sitePct),pctOf(r.s)]); const all=[[40,70],[100,95],...P]; const n=all.length; const mx=all.reduce((s,p)=>s+p[0],0)/n, my=all.reduce((s,p)=>s+p[1],0)/n; let sxy=0,sxx=0; all.forEach(([x,y])=>{ sxy+=(x-mx)*(y-my); sxx+=(x-mx)**2; }); let b=sxx?sxy/sxx:0.4; b=Math.max(0.1,Math.min(1.2,b)); const a=my-b*mx; return {a,b,n:P.length,pred:x=>Math.max(0,Math.min(100,Math.round(a+b*Math.min(150,x)))),need:y=>Math.max(0,Math.min(150,Math.ceil((y-a)/b)))}; }
  function selfCalib(){ const P=recs().filter(r=>r.s.pre!=null&&r.s.pre!==""); if(!P.length) return null; const d=P.map(r=>+r.s.pre-pctOf(r.s)); const bias=round1(d.reduce((a,b)=>a+b,0)/d.length); return {n:P.length,bias}; }

  // ---------- 학교 평가계획 (#/exam-loop?t=school) ----------
  // 우선순위: 이 기기에서 입력·추출한 값(xl.schoolPlans) → 저장소 레지스트리(data/school-plans.js, status 확인) → 예전 단일 입력(xl.plans) → 표준 기본값.
  const SP=D.schoolPlans||{schools:{},how:{}};
  const SUBJ_NAME_TO_ID={국어:"kor",수학:"math",영어:"eng",과학:"sci",사회:"soc",역사:"his",한국사:"his",세계사:"his"};
  const isHigh=g=>/^h/.test(String(g||""));
  function curSchool(){ const x=XL(); const cfg=D.dailyConfig||{}; const g=(profile()||{}).grade||cfg.grade; const hs=x.highSchool||cfg.highSchool; if(isHigh(g)&&hs) return hs; return (profile()||{}).school||cfg.school||"우리 학교"; }
  function termId(d){ d=d||new Date(); const y=d.getFullYear(), m=d.getMonth()+1; return m>=3&&m<=8?`${y}-1`:m>=9?`${y}-2`:`${y-1}-2`; }
  const regSchool=name=>(SP.schools||{})[name]||null;
  function planFor(sid,school,tid){ school=school||curSchool(); tid=tid||termId(); const x=XL(); const loc=(((x.schoolPlans||{})[school]||{})[tid]||{})[sid]; const reg=((((regSchool(school)||{}).terms||{})[tid]||{}).subjects||{})[sid];
    const out={}; let origin="표준 기본값"; if(reg&&typeof reg==="object"){ Object.assign(out,reg); origin=reg.status==="확인"?"레지스트리(확인)":"레지스트리"; } if(loc&&Object.keys(loc).length){ Object.entries(loc).forEach(([k,v])=>{ if(v!=null&&v!=="") out[k]=v; }); origin=loc._from||"이 기기 입력"; }
    if(origin==="표준 기본값"&&x.plans&&x.plans[sid]){ Object.assign(out,x.plans[sid]); origin="이 기기 입력"; } out._origin=origin; return out; }
  function planSet(sid,vals,from){ const x=XL(); const school=curSchool(), tid=termId(); x.schoolPlans=x.schoolPlans||{}; const S=x.schoolPlans[school]||(x.schoolPlans[school]={}); const T=S[tid]||(S[tid]={}); T[sid]={...(T[sid]||{}),...vals,_from:from||"이 기기 입력",_when:Date.now()}; x.plans[sid]={...(x.plans[sid]||{}),...vals}; saveXL(x); }
  // 평가계획 원문(텍스트) → 과목별 비율. 학교마다 표 모양이 달라 '과목명 구간 → 키워드 근처 %' 방식으로 찾고, 결과는 화면에서 고쳐서 저장한다.
  function extractPlan(text){ const t=String(text||"").replace(/\r/g,"").replace(/[ \t ]+/g," "); const idx=[];
    const re=/(?:^|\n)\s*(?:\d+\s*[.)]\s*|[가-하]\s*[.)]\s*|[<\[【(]\s*)?(?:과목|교과)?\s*[:：]?\s*(국어|수학|영어|과학|사회|역사|한국사)(?=\s|$|[(\[:：|·,>\]】)]|과\b|교과)/g; let m;
    while((m=re.exec(t))){ const sid=SUBJ_NAME_TO_ID[m[1]]; if(!idx.some(z=>z.sid===sid)) idx.push({sid,at:m.index}); }
    // 과목명이 문장 속에만 있을 때(예: '도덕은 중간고사 35%…')도 잡는다
    Object.entries(SUBJ_NAME_TO_ID).forEach(([n,sid])=>{ if(idx.some(z=>z.sid===sid)) return; const i=t.search(new RegExp(n+"(?:은|는|과|교과)?\\s*(?:중간|1회|정기|지필|수행)")); if(i>=0) idx.push({sid,at:i}); });
    idx.sort((a,b)=>a.at-b.at); const out={};
    const num=(sec,res)=>{ for(const r of res){ const mm=sec.match(r); if(mm) return +mm[mm.length-1]; } return null; };
    idx.forEach((z,i)=>{ const sec=t.slice(z.at,idx[i+1]?idx[i+1].at:Math.min(t.length,z.at+4000));
      const mid=num(sec,[/(?:1회\s*고사|중간\s*고사|중간|1차\s*정기|정기\s*시험\s*\(?1|지필\s*평가?\s*\(?1)[^\n%]{0,40}?(\d{1,3}(?:\.\d+)?)\s*%/]);
      const fin=num(sec,[/(?:2회\s*고사|기말\s*고사|기말|2차\s*정기|정기\s*시험\s*\(?2|지필\s*평가?\s*\(?2)[^\n%]{0,40}?(\d{1,3}(?:\.\d+)?)\s*%/]);
      const perf=num(sec,[/수행\s*평가[^\n%]{0,40}?(\d{1,3}(?:\.\d+)?)\s*%/]);
      let essay=null; const sel=[...sec.matchAll(/(?:선택형|객관식|선다형)\s*[:：]?\s*(\d{1,3}(?:\.\d+)?)\s*%/g)].map(a=>+a[1]); const es=[...sec.matchAll(/(?:서\s*[·ㆍ]?\s*논술형|서술형|논술형|서답형)\s*[:：]?\s*(\d{1,3}(?:\.\d+)?)\s*%/g)].map(a=>+a[1]);
      if(es.length&&sel.length){ const S=sel.reduce((a,b)=>a+b,0), E=es.reduce((a,b)=>a+b,0); essay=Math.round(100*E/(S+E)); } else if(es.length){ essay=Math.min(100,Math.round(es[0])); } // 선택형과 짝이 없으면 적힌 값 그대로(정기시험 중 서술형 % 로 본다)
      const nq=num(sec,[/(\d{1,2})\s*문항/]); const mn=num(sec,[/(\d{2,3})\s*분/]);
      const items=[...new Set((sec.match(/(보고서|발표|토론|토의|실험|관찰|포트폴리오|논술(?!형)|서술(?!형)|프로젝트|듣기|말하기|쓰기|읽기|독서|탐구|모둠|감상|수학\s*일기|문제\s*만들기|영작|에세이|인터뷰|발표\s*수업)/g)||[]).map(s=>s.replace(/\s/g,"")))].slice(0,8);
      const o={}; if(mid!=null) o.mid=mid; if(fin!=null) o.final=fin; if(perf!=null) o.perf=perf; if(essay!=null) o.essay=essay; if(nq!=null) o.nq=nq; if(mn!=null) o.min=mn; if(items.length) o.perfItems=items;
      if(Object.keys(o).length) out[z.sid]=o; });
    return out; }
  async function fileToText(f,msg){ const name=(f.name||"").toLowerCase();
    if(f.type==="application/pdf"||name.endsWith(".pdf")){ await loadJS(PDFJS); pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_W; const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise; let s=""; for(let i=1;i<=pdf.numPages;i++){ const pg=await pdf.getPage(i); const tc=await pg.getTextContent(); let lastY=null; tc.items.forEach(it=>{ const y=Math.round(it.transform[5]); if(lastY!==null&&Math.abs(y-lastY)>4) s+="\n"; else if(s&&!/\s$/.test(s)) s+=" "; s+=it.str; lastY=y; }); s+="\n"; msg&&msg(`PDF ${i}/${pdf.numPages}쪽`); } return s; }
    if(name.endsWith(".hwpx")){ await loadJS("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"); const z=await JSZip.loadAsync(await f.arrayBuffer()); const secs=Object.keys(z.files).filter(n=>/Contents\/section\d+\.xml$/i.test(n)).sort(); let s=""; for(const n of secs){ const xml=await z.file(n).async("string"); s+=xml.replace(/<\/hp:p>/g,"\n").replace(/<\/hp:tc>/g," | ").replace(/<[^>]+>/g,"").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&")+"\n"; } return s; }
    if(name.endsWith(".hwp")) throw new Error("HWP(구버전) 파일은 브라우저에서 읽을 수 없습니다. 한글에서 '다른 이름으로 저장 → PDF 또는 HWPX'로 바꾸거나, 내용을 복사해 붙여 넣으세요.");
    return await f.text(); }
  const PLAN_KEYS=[["mid","중간 %"],["final","기말 %"],["perf","수행 %"],["essay","서술형 %"],["nq","문항 수"],["min","시간(분)"]];
  function schoolPage(qs){ const pr=new URLSearchParams(qs||""); const x=XL(); const school=curSchool(); const reg=regSchool(school); const tid=termId(); const terms=Object.keys((reg&&reg.terms)||{}).sort(); const g=(profile()||{}).grade||(D.dailyConfig||{}).grade; const T=((reg||{}).terms||{})[tid]||{};
    const rows=SUBJECTS.map(s=>({s,p:planFor(s.id,school,tid)}));
    const sumWarn=rows.filter(r=>r.p.mid!=null&&r.p.final!=null&&r.p.perf!=null&&Math.abs(r.p.mid+r.p.final+r.p.perf-100)>2).map(r=>r.s.name);
    render(`${head("school")}<h1>🏫 ${esc(school)} 평가계획</h1><p class="lead">학교가 학교알리미에 공시한 <b>교과별 평가계획</b>(정기시험·수행평가 비율, 서술형, 문항 수)을 학기별로 모아 두는 곳입니다. 여기 값은 <a href="#/exam-loop?t=teacher">선생님 뇌구조</a>의 ②단계로 바로 들어가고, 시험지를 올리면 그 위에 실제 출제 비율이 쌓입니다.</p>
    <div class="row small"><span class="tag">${esc(termName(g)||g||"")}</span><span class="tag">현재 학기 ${esc(tid)}</span>${reg?`<span class="tag">${esc(reg.type||"")}</span><span class="muted">${esc(reg.address||"")} · ${esc(reg.tel||"")}</span>`:`<span class="tag" style="color:var(--acc2)">레지스트리에 없음</span>`}</div>
    ${reg&&T.label?`<div class="card"><h3>📌 ${esc(T.label)} <span class="muted small">${esc(T.status||"")}</span></h3>${(T.exams||[]).map(e=>`<div class="small">🗓 ${esc(e.name)} ${esc(e.date)} ${e.note?`<span class="muted">(${esc(e.note)})</span>`:""}</div>`).join("")}${T.range?`<table class="mtable small">${Object.entries(T.range).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>`:""}${T.todo?`<div class="box warn small">할 일: ${esc(T.todo)}</div>`:""}${reg.textbooks?`<p class="small muted">교과서: ${Object.entries(reg.textbooks).map(([b,o])=>`<b>${b==="m2"?"중2":b==="m3"?"중3":b}</b> ${Object.entries(o).map(([k,v])=>k+" "+v).join(" · ")}`).join(" / ")}</p>`:""}</div>`:""}
    <h2>📊 ${esc(tid)} 과목별 평가 비율</h2><div class="xl-scroll"><table class="xl-plan-t"><tr><th>과목</th>${PLAN_KEYS.map(([k,n])=>`<th>${n}</th>`).join("")}<th>수행 영역</th><th>출처</th></tr>${rows.map(({s,p})=>`<tr data-sid="${s.id}"><td>${s.icon} ${s.name}</td>${PLAN_KEYS.map(([k])=>`<td><input data-k="${k}" type="number" min="0" step="0.1" value="${p[k]!=null?esc(p[k]):""}" placeholder="—" style="width:62px"></td>`).join("")}<td class="small">${esc((p.perfItems||[]).join(", "))}</td><td class="small ${p._origin==="표준 기본값"?"muted":""}">${esc(p._origin)}</td></tr>`).join("")}</table></div>
    <div class="row"><button class="btn sm" id="sp-save">💾 표 저장</button><span class="muted small" id="sp-msg">${sumWarn.length?`⚠ ${sumWarn.join("·")}: 중간+기말+수행 합이 100% 가 아닙니다 — 원문 확인`:""}</span></div>
    ${planAdvice(rows)}
    <div class="card"><h3>📥 평가계획 파일 올리기 → 자동 추출</h3><p class="muted small">학교알리미에서 받은 <b>PDF·HWPX</b> 또는 글을 붙여 넣으면 과목별 중간·기말·수행·서술형 비율, 문항 수, 시간, 수행평가 영역을 찾아 위 표에 채웁니다. 학교마다 표 모양이 달라 결과를 꼭 훑어보세요(HWP 구버전은 PDF·HWPX 로 저장 후).</p>
      <div class="row"><input id="sp-file" type="file" accept=".pdf,.hwpx,.txt,application/pdf,text/plain"><span class="muted small" id="sp-fmsg"></span></div>
      <textarea id="sp-text" rows="5" placeholder="예) 국어 — 1회고사 35%(선택형 24.5%, 서술형 10.5%) 2회고사 35% 수행평가 30%(독서 보고서, 토론) …"></textarea>
      <div class="row"><button class="btn sm" id="sp-run">🔎 비율 추출</button><span class="muted small" id="sp-rmsg"></span></div><div id="sp-prev"></div></div>
    <div class="grid wide"><div class="card"><h3>🧭 학교알리미에서 찾는 법</h3><ol class="small">${((SP.how||{}).steps||[]).map(s=>`<li>${esc(s)}</li>`).join("")}</ol><b class="small">원문에서 꼭 볼 것</b><ul class="small">${((SP.how||{}).read||[]).map(s=>`<li>${esc(s)}</li>`).join("")}</ul><p class="muted small">공시: 매년 4월(1학기)·9월(2학기). ${((SP.how||{}).src||[]).map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p></div>
      <div class="card"><h3>🎓 고등학교 등록 (정해지면)</h3><p class="small">고등학교 이름을 넣으면 고1 진급(${esc(String(((D.dailyConfig||{}).grade||"").startsWith("h")?"현재":"2028-03"))}) 때 이 화면·선생님 뇌구조·브리핑이 그 학교 기준으로 바뀌고, 자동 감시가 그 학교의 공시 시기·홈페이지 공지를 챙깁니다.</p><div class="row"><input id="sp-hs" value="${esc(x.highSchool||(D.dailyConfig||{}).highSchool||"")}" placeholder="예: OO고등학교" style="width:180px"><button class="btn sm" id="sp-hs-save">저장</button></div>
        <p class="muted small">저장소 자동화까지 켜려면 <code>data/daily-config.js</code> 의 <code>highSchool</code> 에 같은 이름을 적고, 아래 '레지스트리용 내보내기' 블록을 <code>data/school-plans.js</code> 의 schools 에 붙여 커밋하세요(주간 자동 조사가 대신할 수도 있음).</p>
        <button class="btn sm ghost" id="sp-export">⬇️ 레지스트리용 내보내기(${esc(school)})</button></div></div>`);
    $("#sp-save").onclick=()=>{ $$(".xl-plan-t tr[data-sid]").forEach(tr=>{ const v={}; tr.querySelectorAll("input[data-k]").forEach(i=>{ v[i.dataset.k]=i.value===""?null:+i.value; }); if(Object.values(v).some(z=>z!=null)) planSet(tr.dataset.sid,v,"이 기기 입력"); }); schoolPage(qs); };
    $("#sp-file").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; const m=$("#sp-fmsg"); try{ m.textContent="읽는 중…"; const s=await fileToText(f,t=>m.textContent=t); $("#sp-text").value=s.trim(); m.textContent=`글자 ${s.length}자 → '비율 추출'을 누르세요.`; }catch(err){ m.textContent=err.message; } };
    $("#sp-run").onclick=()=>{ const ex=extractPlan($("#sp-text").value); const ks=Object.keys(ex); const box=$("#sp-prev");
      if(!ks.length){ $("#sp-rmsg").textContent="과목명과 % 를 찾지 못했습니다. 과목별 부분만 붙여 넣어 보세요."; box.innerHTML=""; return; }
      $("#sp-rmsg").textContent=`${ks.length}과목에서 값을 찾았습니다.`;
      box.innerHTML=`<table class="mtable small">${ks.map(sid=>`<tr><td>${SB(sid).icon} ${SB(sid).name}</td><td>${PLAN_KEYS.filter(([k])=>ex[sid][k]!=null).map(([k,n])=>`${n} <b>${ex[sid][k]}</b>`).join(" · ")}${ex[sid].perfItems?` · 수행: ${esc(ex[sid].perfItems.join(", "))}`:""}</td></tr>`).join("")}</table><button class="btn sm" id="sp-apply">✅ 이 값으로 표 채우기</button>`;
      $("#sp-apply").onclick=()=>{ ks.forEach(sid=>planSet(sid,ex[sid],"평가계획 파일 추출")); const x2=XL(); x2.log.unshift({when:Date.now(),msgs:[`${school} ${tid} 평가계획 반영: ${ks.map(sid=>SB(sid).name+" "+PLAN_KEYS.filter(([k])=>ex[sid][k]!=null).map(([k,n])=>n.replace(" %","")+" "+ex[sid][k]).join("/")).join(" · ")}`]}); saveXL(x2); schoolPage(qs); }; };
    $("#sp-hs-save").onclick=()=>{ const x2=XL(); x2.highSchool=$("#sp-hs").value.trim(); saveXL(x2); schoolPage(qs); };
    $("#sp-export").onclick=()=>{ const x2=XL(); const loc=(x2.schoolPlans||{})[school]||{}; const base=JSON.parse(JSON.stringify(reg||SP.template||{})); base.terms=base.terms||{};
      Object.entries(loc).forEach(([t,subs])=>{ const TT=base.terms[t]||(base.terms[t]={label:t,subjects:{}}); TT.subjects=TT.subjects||{}; Object.entries(subs).forEach(([sid,v])=>{ const c={...v}; delete c._from; delete c._when; TT.subjects[sid]={...c,status:"확인",src:`학교알리미 ${t} 교과별 평가계획(${v._from||"입력"})`}; }); TT.status="확인"; });
      const txt=`  ${JSON.stringify(school)}:${JSON.stringify(base,null,1).replace(/\n/g,"\n  ")},\n`; const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain"})); a.download=`school-plan-${school}.txt`; a.click(); }; }
  function planAdvice(rows){ const tips=[]; rows.forEach(({s,p})=>{ if(p.perf>=40) tips.push(`${s.icon} ${s.name} 수행 ${p.perf}% — 수행평가 일정·채점 기준표부터 확보, 정기시험 공부 시간의 일부를 수행 준비로`); if(p.essay>=30) tips.push(`${s.icon} ${s.name} 서술형 ${p.essay}% — 매일 서술형 1개 써 보고 채점 기준 핵심어 대조`); if(p.nq&&p.min){ const per=round1(p.min/p.nq); tips.push(`${s.icon} ${s.name} 문항당 ${per}분 — 모의 시험은 이 속도로(서술형 시간 따로 확보)`); } if(p.mid!=null&&p.final!=null&&Math.abs(p.mid-p.final)>=5) tips.push(`${s.icon} ${s.name} ${p.mid>p.final?"중간":"기말"} 비중이 더 큼(${p.mid}% / ${p.final}%) — 그 시험에 시간 더`); });
    return tips.length?`<div class="box"><b>평가계획에서 나온 전략</b>${tips.map(t=>`<div class="small">• ${esc(t)}</div>`).join("")}</div>`:`<div class="box small muted">평가계획 값을 넣으면 과목별 시간 배분·수행 대비 전략이 여기에 나옵니다. 그 전까지 선생님 뇌구조는 표준 기본값을 씁니다.</div>`; }

  // ---------- 선생님 뇌구조 (출제자 모델) ----------
  // 같은 과목이라도 출제는 선생님마다 다르다(지역내일 2026-05 영어 내신 학교별 경향). 교사 출제 참고 1순위는 교과서·지도서(내일교육 2025-11 교사 인터뷰).
  // 모델 = 과목 일반 경향(추정 기본값) → 선생님 설문(수업 관찰) → 실제 시험지 출처 태그(배점) 순으로 덮어쓰는 디리클레식 혼합.
  const STD=D.naesinStandard||{};
  const SRC_PRIOR_BUILTIN={ // 과목 일반 경향(추정, %). 중학 내신 출제 경향 분석 기사들의 공통점(교과서·평가문제·변형·프린트 위주, 국어·영어는 외부 지문)을 수치화한 출발점일 뿐이다.
    math:{tb:25,tbact:20,print:10,book:25,wb:10,past:5,ext:5}, kor:{tb:30,tbact:20,print:15,book:15,wb:5,past:5,ext:10},
    eng:{tb:35,tbact:10,print:15,book:15,wb:5,past:5,ext:15}, sci:{tb:30,tbact:25,print:10,book:20,wb:5,past:5,ext:5},
    soc:{tb:35,tbact:20,print:15,book:15,wb:5,past:5,ext:5}, his:{tb:35,tbact:15,print:20,book:15,wb:5,past:5,ext:5} };
  const SRC_PRIOR=STD.prior||SRC_PRIOR_BUILTIN;
  const SRC_K=["tb","tbact","print","book","wb","past","ext"];
  const SURVEY=[
    {id:"print",q:"수업에 학습지·프린트를 나눠 주나요?",o:[["often","거의 매시간",{print:15}],["some","가끔",{print:5}],["rare","거의 없음",{print:-8}]]},
    {id:"act",q:"교과서 활동·탐구·단원 마무리 문제를 수업에서 풀어 주나요?",o:[["always","꼭 푼다",{tbact:12}],["some","가끔",{tbact:4}],["rare","거의 안 함",{tbact:-8}]]},
    {id:"book",q:"출판사 자습서·평가문제집을 부교재로 쓰거나 언급하나요?",o:[["yes","쓴다",{book:12}],["some","언급만",{book:4}],["no","안 쓴다",{book:-8}]]},
    {id:"ext",q:"교과서 밖 지문·심화 문제가 나오나요?",o:[["notice","미리 알려 줌",{ext:8}],["surprise","예고 없이 나온 적 있음",{ext:15}],["none","안 나옴",{ext:-4}]]},
    {id:"past",q:"작년 우리 학교 기출과 비교하면?",o:[["same","매우 비슷",{past:15}],["some","조금 비슷",{past:6}],["unknown","모름·못 구함",{}]]},
    {id:"say",q:"'이거 시험에 낸다/중요' 같은 강조를 하나요?",o:[["often","자주",{tb:5}],["some","가끔",{}],["no","안 함",{}]]},
    {id:"style",q:"수업 방식은?",o:[["lecture","판서·설명 위주",{tb:6}],["activity","활동·토론·탐구 위주",{tbact:8}],["drill","문제 풀이 위주",{book:6,wb:4}]]},
    {id:"hard",q:"학생들 사이 평판은?",o:[["easy","쉬운 편",{ext:-3}],["mid","보통",{}],["hard","변별 문제 1~3개로 어려움",{ext:8}]]}
  ];
  const FORMS=[["single","일반 객관식"],["neg","옳지 않은 것"],["combo","<보기> ㄱㄴㄷ 합답"],["count","옳은 것 개수"],["order","순서·배열"],["data","자료·그래프·사료 해석"],["blank","빈칸·단답(서답)"],["essay","서술형"]];
  const TRS=[["same","그대로"],["num","숫자·표현만"],["cond","조건·순서 바꿈"],["new","새 자료·외부"]];
  const TR_V={same:0,num:33,cond:66,new:100};
  const guessForm=(t,kind)=>{ t=String(t||""); if(kind==="essay") return /빈칸|단어를 쓰|한 단어|쓰시오\.?\s*$/.test(t.slice(0,160))&&!/서술|과정/.test(t)?"blank":"essay"; if(/옳지\s*않은|아닌\s*것|틀린\s*것|적절하지\s*않은|거리가\s*먼/.test(t)) return "neg"; if(/<\s*보기\s*>|〈\s*보기\s*〉|ㄱ\s*[,.]\s*ㄴ/.test(t)) return "combo"; if(/모두\s*몇\s*개|개수|몇\s*개인가/.test(t)) return "count"; if(/순서대로|배열|차례대로|시대 순/.test(t)) return "order"; if(/그래프|표는|표를|자료|지도|사료|그림은|그림을|도표/.test(t)) return "data"; return "single"; };
  const formOf=q=>q.form||(q.kind==="essay"?"essay":"single");
  const TKEY=(sid,name)=>sid+"|"+(String(name||"").trim()||"기본");
  const teachersOf=sid=>{ const x=XL(); const names=new Set(Object.keys(x.teachers||{}).filter(k=>k.startsWith(sid+"|")).map(k=>k.slice(sid.length+1))); recs().filter(r=>r.sid===sid).forEach(r=>names.add(String(r.s.teacher||"").trim()||"기본")); if(!names.size) names.add("기본"); return [...names]; };
  function teacherModel(sid,name){ const x=XL(); const key=TKEY(sid,name); const T=(x.teachers||{})[key]||{}; const sv=T.survey||{}; const nm=key.slice(sid.length+1);
    const base={...(SRC_PRIOR[sid]||SRC_PRIOR.math)}; let nSv=0; SURVEY.forEach(Q=>{ const o=Q.o.find(z=>z[0]===sv[Q.id]); if(o){ nSv++; Object.entries(o[2]).forEach(([k,v])=>base[k]=Math.max(1,(base[k]||0)+v)); } });
    const bs=SRC_K.reduce((a,k)=>a+base[k],0); const prior={}; SRC_K.forEach(k=>prior[k]=base[k]/bs); const W=nSv?40:25;
    const rs=recs().filter(r=>r.sid===sid&&(String(r.s.teacher||"").trim()||"기본")===nm&&(r.s.qs||[]).length); const O={}; let sumO=0, qn=0; const F={}; let fTot=0, trSum=0, trN=0, ess=0, tot=0, hard=0, app=0;
    rs.forEach(r=>r.s.qs.forEach(q=>{ const p=+q.pts||0; tot+=p; if(q.src&&q.src!=="etc"){ const k=q.src==="tb"||SRC_K.includes(q.src)?q.src:"tb"; O[k]=(O[k]||0)+p; sumO+=p; } const f=formOf(q); F[f]=(F[f]||0)+p; fTot+=p; if(q.tr){ trSum+=TR_V[q.tr]*p; trN+=p; } if(f==="essay"||f==="blank") ess+=p; if(q.lvl==="hard") hard+=p; if(q.lvl==="app"||f==="data") app+=p; qn++; }));
    const src={}; SRC_K.forEach(k=>src[k]=Math.round(100*(prior[k]*W+(O[k]||0))/(W+sumO)));
    const PL=planFor(sid); const svEss=sv.essayPct!=null&&sv.essayPct!==""?+sv.essayPct:(PL.essay!=null&&PL.essay!==""?+PL.essay:null); const essay=tot?Math.round(100*ess/tot):(svEss!=null?svEss:((STD.essay||{})[sid]||20));
    const forms={}; FORMS.forEach(([k])=>forms[k]=fTot?Math.round(100*(F[k]||0)/fTot):0); (sv.forms||[]).forEach(k=>{ if(!fTot) forms[k]=Math.max(forms[k],15); });
    const trans=trN?Math.round(trSum/trN):(sv.ext==="surprise"?60:sv.act==="always"?35:45);
    const trap=fTot?forms.neg+forms.combo+forms.count:Math.min(80,(sv.forms||[]).filter(k=>["neg","combo","count"].includes(k)).length*20+15);
    const deep=Math.min(100,src.ext+(tot?Math.round(100*hard/tot):(sv.hard==="hard"?15:sv.hard==="easy"?0:6)));
    const dataV=tot?Math.round(100*app/tot):((sv.forms||[]).includes("data")?35:sid==="math"?15:25);
    const axes=[["교과서 충실",src.tb+src.tbact],["프린트 의존",Math.min(100,src.print*3)],["문제집·기출 연계",Math.min(100,(src.book+src.wb+src.past)*2)],["심화·외부",Math.min(100,deep*3)],["변형 강도",trans],["함정 선호",Math.min(100,trap*1.5)],["서술형",Math.min(100,essay*2.5)],["자료 해석",Math.min(100,dataV*2)]];
    // 단원 쏠림: 범위 안 단원 순서(앞=0 ~ 뒤=1)의 배점 가중 평균 — 0.5 보다 크면 뒷단원(최근 배운 것) 비중이 높다
    let posW=0,posN=0; rs.forEach(r=>{ const us=[...new Set(r.s.qs.map(q=>q.unit).filter(Boolean))]; const order=unitsOf(sid).map(u=>u.id).filter(id=>us.includes(id)); if(order.length<2) return; r.s.qs.forEach(q=>{ const i=order.indexOf(q.unit); if(i>=0){ posW+=(i/(order.length-1))*(+q.pts||0); posN+=+q.pts||0; } }); });
    const tilt=posN?round1(posW/posN):null;
    const layers=[["표준 기본값",true],["평가계획",PL.essay!=null&&PL.essay!==""||!!PL.perf],["수업 관찰 설문",nSv>0],[`시험지 ${rs.length}회`,sumO>0]];
    const level=sumO?`시험 ${rs.length}회·출처 태그 ${Math.round(sumO)}점`:nSv?`설문 ${nSv}/${SURVEY.length}문항`:(PL.essay!=null&&PL.essay!==""?"표준 + 평가계획":"표준 기본값(추정)");
    return {sid,name:nm,key,src,prior,layers,plan:PL,essay,forms,trans,trap,deep,dataV,axes,tilt,level,nSv,nEx:rs.length,sumO,survey:sv,note:T.note||""}; }
  function archetype(m){ const s=m.src; const tags=[];
    if(s.tb+s.tbact>=55) tags.push(s.tbact>=22?"교과서 활동·탐구형":"교과서 본문 충실형");
    if(s.print>=22) tags.push("학습지·프린트형"); if(s.book+s.wb>=35) tags.push("문제집 연계형"); if(s.past>=18) tags.push("기출 재활용형"); if(m.deep>=22) tags.push("심화 변별형");
    if(!tags.length) tags.push("고른 출제형"); const tr=m.trans>=60?"새 자료로 바꿔 내는":m.trans>=34?"조건·숫자를 바꿔 내는":"거의 그대로 내는";
    const fav=Object.entries(m.forms).filter(([k])=>!["single","essay"].includes(k)).sort((a,b)=>b[1]-a[1])[0];
    return {name:tags.slice(0,2).join(" + "),line:`${tr} ${tags[0]} 선생님${fav&&fav[1]>=10?` · 좋아하는 함정: ${FORMS.find(f=>f[0]===fav[0])[1]}`:""} · 서술형 ${m.essay}%`}; }
  // 출처 → 과목별 구체 행동 (선생님 시점: '이 자료에서 무엇을 바꿔 낼까?')
  const ACT={
    math:{tb:"개념·예제를 풀이 과정까지 백지에 재현, 정의를 말로 설명",tbact:"단원 마무리·창의 문제 전부 + 숫자를 바꿔 한 번 더",print:"학습지 2회독 — 2회차는 틀린 것만, 선생님이 판서로 강조한 풀이 순서 그대로",book:"평가문제집 중·상 난이도 전부, 오답은 유형명으로 표시",wb:"약한 유형만 B단계 5문제씩",past:"작년 기출 시간 재고 1회 → 번호마다 출처 추정해 적기",ext:"고난도 1~2문제/일 — 조건이 2개 이상 겹친 문제"},
    kor:{tb:"작품·지문 핵심(화자·정서·표현·주제)을 백지에 정리",tbact:"학습 활동 답을 근거 문장과 함께 쓰기 — 출제 1순위",print:"학습지의 판서·필기 문장을 그대로 인출(빈칸으로 가리고)",book:"평가문제집 작품별 문제 + 선지의 틀린 부분 고쳐 쓰기",wb:"문법 단원만 유형 연습",past:"작년 기출에서 '교과서 밖 작품' 갈래·작가를 확인",ext:"같은 갈래·같은 성취기준의 다른 작품 1편씩 — 반어·역설 같은 개념을 다른 글에서 찾기"},
    eng:{tb:"본문 문장 단위로 해석 → 영작(우리말 보고 영어로) 2회",tbact:"대화문·Check Up·Think & Write 답 쓰기",print:"학습지 어법·어휘 표시 문장 위주로 어법 변형(능동↔수동, 접속사로 문장 합치기) 직접 만들기",book:"평가문제집 서술형 조건 문제(단어 수·어형 변화) 전부",wb:"단원 문법 항목만 오류 찾기",past:"작년 기출의 서술형 조건 유형 정리",ext:"외부 지문은 주제문·접속사·지칭어를 표시하고 요약 1문장 쓰기"},
    sci:{tb:"개념 정의와 원인→결과 연결을 그림으로 그리며 설명",tbact:"탐구 실험의 변인·결과 그래프·결론을 백지에 재현",print:"학습지 계산 문제 숫자를 바꿔 다시 풀기",book:"평가문제집 자료 해석·계산 문제 전부",wb:"계산 유형(전력·밀도 등)만 반복",past:"작년 기출의 실험·그래프 출처 확인",ext:"다른 출판사 탐구 그림 1개씩 해석"},
    soc:{tb:"핵심 개념을 지도·통계와 짝지어 설명",tbact:"교과서 지도·그래프·사진 자료의 제목과 단위를 보고 해석 쓰기",print:"학습지 지역 특징 표를 가리고 인출",book:"평가문제집 자료 해석 문제 + 선지 OX 근거",wb:"지역 비교 유형만",past:"작년 기출 지도·통계 자료 유형 정리",ext:"최신 통계·뉴스 자료 1개를 단원 개념으로 설명"},
    his:{tb:"사건을 원인→전개→결과→영향 흐름으로 백지 연표",tbact:"교과서 사료·탐구 활동 질문에 답 쓰기",print:"학습지 연표·인물 표를 가리고 순서 맞히기",book:"평가문제집 사료 해석·순서 배열 문제",wb:"시대 순 배열 유형만",past:"작년 기출 사료 출처 정리",ext:"교과서에 없는 사료는 '시기 단서(인물·제도·연도)'로 시대 판별 연습"}
  };
  const FORM_TIP={neg:"'옳지 않은 것'은 모든 선지에 O/X와 근거 한 줄을 쓰는 연습 — 고르는 순간 멈추지 않기",combo:"ㄱㄴㄷ 합답형은 각 보기를 따로 판정한 뒤 선지와 대조(부분 정답 함정)",count:"개수 문제는 전부 판정해야 하므로 '애매한 보기'를 찾는 연습 — 학습지 문장을 일부러 틀리게 바꿔 보기",order:"순서·배열은 앞뒤를 정하는 단서(원인·접속사·연도) 표시",data:"자료 문제는 제목·축·단위·출처부터 → 수치 비교 문장 하나 만들기",blank:"빈칸·단답은 철자·어형까지 정확히 — 쓰기로 인출",essay:"서술형은 채점 기준 핵심어 3개를 먼저 적고 문장 만들기(조건 체크)"};
  function prescription(m,hours){ const H=+hours>0?+hours:12; const rows=SRC_K.map(k=>({k,n:(SRCS.find(z=>z[0]===k)||[k,k])[1],p:m.src[k],h:round1(H*m.src[k]/100),a:(ACT[m.sid]||ACT.math)[k]})).sort((a,b)=>b.p-a.p);
    const tips=[]; Object.entries(m.forms).filter(([k,v])=>FORM_TIP[k]&&v>=10).sort((a,b)=>b[1]-a[1]).slice(0,3).forEach(([k])=>tips.push(FORM_TIP[k]));
    if(!tips.length&&m.trap>=30) tips.push(FORM_TIP.neg); if(m.essay>=25&&!tips.includes(FORM_TIP.essay)) tips.push(FORM_TIP.essay);
    if(m.trans>=60) tips.push("변형 강도 높음 → 외운 문장·문제를 그대로 믿지 말고, 숫자·조건·자료를 바꿔 스스로 문제를 만들어 보기(출제자 되어 보기)"); else if(m.trans<34) tips.push("변형 약함 → 교과서·학습지 원문 정확 암기가 점수로 직결. 백지 복습 횟수를 늘리기");
    if(m.tilt!=null){ if(m.tilt>=0.6) tips.push(`뒷단원 쏠림(${m.tilt}) → 시험 직전 배운 단원에 시간 더`); else if(m.tilt<=0.4) tips.push(`앞단원 쏠림(${m.tilt}) → 일찍 배운 단원을 잊지 않게 간격 복습`); }
    if(m.survey.say==="often") tips.push("'시험에 낸다'고 한 곳은 교과서에 ★ 표시 → 시험 전날 ★만 따로 백지 인출");
    return {rows,tips,H}; }
  const radar=(axes,size=260)=>{ const c=size/2, r=size/2-38, n=axes.length; const pt=(i,v)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [c+Math.cos(a)*r*v/100,c+Math.sin(a)*r*v/100]; };
    const ring=f=>axes.map((_,i)=>pt(i,f).join(",")).join(" ");
    return `<svg viewBox="0 0 ${size} ${size}" class="xl-radar" role="img" aria-label="선생님 출제 성향 레이더">${[25,50,75,100].map(f=>`<polygon points="${ring(f)}" fill="none" stroke="var(--line)"/>`).join("")}${axes.map((a,i)=>{ const [x,y]=pt(i,100); const [lx,ly]=pt(i,122); return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="var(--line)"/><text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-size="10" fill="currentColor">${a[0]}</text>`; }).join("")}<polygon points="${axes.map((a,i)=>pt(i,Math.max(4,Math.min(100,a[1]))).join(",")).join(" ")}" fill="var(--acc)" fill-opacity=".25" stroke="var(--acc)" stroke-width="2"/></svg>`; };

  function teacherPage(qs){ const pr=new URLSearchParams(qs||""); const sid=pr.get("s")||"math"; const names=teachersOf(sid); const name=pr.get("n")||names[0]; const m=teacherModel(sid,name); const ar=archetype(m);
    const hrs=+pr.get("h")||Math.round((recs().filter(r=>r.sid===sid&&r.s.hours).map(r=>+r.s.hours)[0])||12); const P=prescription(m,hrs); const sv=m.survey;
    render(`${head("teacher")}<h1>🧠 선생님 뇌구조 — 출제자 시점으로 공부하기</h1><p class="lead">같은 과목도 <b>선생님마다</b> 시험지가 다릅니다. 과목 일반 경향에서 시작해 ① 수업 관찰 설문 ② 실제 시험지의 문항 출처 태그로 덮어쓰며 <b>이 선생님의 출제 구조</b>(교과서 몇 %, 학습지 몇 %, 문제집·기출 몇 %, 심화 몇 %)를 추정하고, 그 비율대로 공부 시간을 나눕니다.</p>
    <div class="pill-row">${SUBJECTS.map(s=>`<a class="pill ${sid===s.id?"on":""}" href="#/exam-loop?t=teacher&s=${s.id}">${s.icon} ${s.name}</a>`).join("")}</div>
    <div class="pill-row"><span class="muted small">선생님:</span> ${names.map(n=>`<a class="pill ${n===name?"on":""}" href="#/exam-loop?t=teacher&s=${sid}&n=${encodeURIComponent(n)}">${esc(n)}</a>`).join("")}<button class="pill" id="tb-addt">+ 선생님 추가</button></div>
    <div class="xl-layers">${m.layers.map(([n,on],i)=>`<span class="${on?"on":""}">${i?"→ ":""}${on?"✅":"⬜"} ${esc(n)}</span>`).join(" ")}<span class="muted small"> — 오른쪽 단계가 채워질수록 이 선생님의 실제 값으로 자동 갱신</span></div>
    <div class="grid wide"><div class="card"><h3>${SB(sid).icon} ${esc(name==="기본"?SB(sid).name+" 선생님":name+" 선생님")} <span class="muted small">${esc(m.level)}</span></h3><p><b>${esc(ar.name)}</b><br><span class="small">${esc(ar.line)}</span></p>${radar(m.axes)}</div>
      <div class="card"><h3>📊 예상 출제 구조 (배점 %)</h3>${shareTable(m.src,SRC_K.map(k=>SRCS.find(z=>z[0]===k)),"var(--acc)")}<p class="muted small">시작값(과목 일반 경향): ${SRC_K.map(k=>`${(SRCS.find(z=>z[0]===k)||[k,k])[1].split("·")[0].split("(")[0]} ${Math.round(m.prior[k]*100)}`).join(" · ")} — 시험지에 출처를 표시할수록 이 선생님의 실제 값으로 바뀝니다.</p></div></div>
    <h2>⏱ 출처별 공부 시간 배분 <span class="muted" style="font-size:.9rem;font-weight:400">이번 시험 이 과목 총 <input id="tb-h" type="number" value="${P.H}" style="width:56px">시간</span></h2>
    <div class="xl-scroll"><table><tr><th>출제 출처</th><th>비율</th><th>시간</th><th>선생님 시점 공부법 (이 자료를 어떻게 바꿔 낼까?)</th></tr>${P.rows.map(r=>`<tr><td>${esc(r.n)}</td><td>${r.p}%</td><td><b>${r.h}h</b></td><td class="small">${esc(r.a)}</td></tr>`).join("")}</table></div>
    <h2>🎯 이 선생님 맞춤 전략</h2><div class="box">${P.tips.map(t=>`<div>• ${esc(t)}</div>`).join("")||"<div>시험지 문항의 형식·변형을 표시하면 함정·변형 전략이 생깁니다.</div>"}</div>
    <div class="grid wide"><div class="card"><h3>📘 표준 기본 공부법 — ${SB(sid).name} <span class="muted small">시험지 올리기 전 기본값</span></h3><ol class="small">${(((STD.subjects||{})[sid]||{}).core||[]).map(t=>`<li>${esc(t)}</li>`).join("")}</ol><p class="muted small">근거: ${(((STD.subjects||{})[sid]||{}).src||[]).map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")||"공통 원칙 참조"}</p>
      <details class="small"><summary>모든 과목 공통 원칙 ${(STD.common||[]).length}가지</summary>${(STD.common||[]).map(([h,b,t,u])=>`<p><b>${esc(h)}</b> — ${esc(b)} <a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></p>`).join("")}</details></div>
      <div class="card"><h3>🏫 학교 평가계획 — ${SB(sid).name} <span class="muted small">${esc(m.plan._origin||"")} · <a href="#/exam-loop?t=school">${esc(curSchool())} 전체 →</a></span></h3><p class="muted small">${esc((STD.plan||{}).how||"학교알리미 → 교과별 평가계획")} <a href="${(STD.plan||{}).url||"https://www.schoolinfo.go.kr"}" target="_blank" rel="noopener">열기</a></p>
      <div class="row xl-plan-in">${[["mid","중간 지필 %"],["final","기말 지필 %"],["perf","수행평가 %"],["essay","지필 중 서술형 %"],["nq","문항 수"],["min","시험 시간(분)"]].map(([k,n])=>`<label class="small">${n} <input data-p="${k}" type="number" min="0" value="${m.plan[k]!=null?esc(m.plan[k]):""}" style="width:64px"></label>`).join("")}</div>
      <div class="row"><button class="btn sm" id="tb-psave">💾 평가계획 저장</button><span class="muted small">서술형 % 는 출제 구조의 서술형 기본값으로, 수행평가 % 는 시간 배분 조언으로 들어갑니다.</span></div>
      ${m.plan.perf>=40?`<div class="box warn small">수행평가가 ${m.plan.perf}% — 지필만큼 중요합니다. 수행 일정·채점 기준표를 먼저 확보하고, 지필 공부 시간의 일부를 수행 준비로 돌리세요.</div>`:""}${m.plan.nq&&m.plan.min?`<div class="small">문항당 평균 ${round1(m.plan.min/m.plan.nq)}분 — 모의 시험은 이 속도로 연습</div>`:""}</div></div>
    <div class="card"><h3>📝 수업 관찰 설문 — 시험 전에도 바로 모델이 바뀝니다</h3><div class="xl-survey">${SURVEY.map(Q=>`<div><b class="small">${esc(Q.q)}</b><div class="pill-row">${Q.o.map(([k,n])=>`<button class="pill ${sv[Q.id]===k?"on":""}" data-q="${Q.id}" data-v="${k}">${n}</button>`).join("")}</div></div>`).join("")}
      <div><b class="small">평가계획의 서술형 비율(%) — <a href="https://www.schoolinfo.go.kr" target="_blank" rel="noopener">학교알리미</a> → 공시정보 → 학업성취사항 → 교과별(학년별) 교수·학습 및 평가계획</b><div class="row"><input id="tb-ess" type="number" min="0" max="100" value="${sv.essayPct!=null?esc(sv.essayPct):""}" style="width:70px"> %</div></div>
      <div><b class="small">선생님이 자주 내는 형식(여러 개)</b><div class="pill-row">${FORMS.filter(f=>f[0]!=="single").map(([k,n])=>`<button class="pill ${(sv.forms||[]).includes(k)?"on":""}" data-f="${k}">${esc(n)}</button>`).join("")}</div></div>
      <label class="small">메모(수업에서 반복 강조한 것, 좋아하는 유형) <input id="tb-note" value="${esc(m.note)}" style="width:100%"></label></div>
      <div class="row"><button class="btn sm" id="tb-save">💾 설문 저장</button><span class="muted small" id="tb-msg"></span></div></div>
    <div class="card"><h3>🙋 시험 전 선생님께 정중하게 물어볼 것</h3><ol class="small"><li>시험 범위에 학습지(프린트)도 포함되나요?</li><li>서술형은 몇 문항, 몇 점 정도인가요? (평가계획과 같은지)</li><li>교과서 활동·탐구 문제도 공부해야 하나요?</li><li>교과서 밖 지문·자료가 나오나요?</li></ol><p class="muted small">시험 직전 선생님께 출제 패턴을 구체적으로 묻는 것을 강사들도 권합니다. 답을 들으면 위 설문에 반영하세요.</p></div>
    <p class="muted small">해석 주의: 시작값은 과목 일반 경향을 수치로 옮긴 <b>추정</b>입니다. 이 선생님의 시험지 1~2회분 출처 태그가 들어가면 그 값이 우선합니다(가중: 시작값 25~40점분 + 실제 배점). 국공립은 선생님이 바뀔 수 있으니 학기마다 선생님 이름을 확인하세요.</p>`);
    const saveSv=fn=>{ const x=XL(); x.teachers=x.teachers||{}; const T=x.teachers[m.key]||(x.teachers[m.key]={sid,name:m.name,survey:{}}); fn(T); T.updated=Date.now(); saveXL(x); };
    $$(".xl-survey [data-q]").forEach(b=>b.onclick=()=>{ saveSv(T=>{ T.survey[b.dataset.q]=T.survey[b.dataset.q]===b.dataset.v?undefined:b.dataset.v; }); teacherPage(qs); });
    $$(".xl-survey [data-f]").forEach(b=>b.onclick=()=>{ saveSv(T=>{ const f=new Set(T.survey.forms||[]); f.has(b.dataset.f)?f.delete(b.dataset.f):f.add(b.dataset.f); T.survey.forms=[...f]; }); teacherPage(qs); });
    $("#tb-save").onclick=()=>{ saveSv(T=>{ const v=$("#tb-ess").value; T.survey.essayPct=v===""?null:+v; T.note=$("#tb-note").value.trim(); }); teacherPage(qs); };
    $("#tb-psave").onclick=()=>{ const v={}; $$(".xl-plan-in input").forEach(i=>{ v[i.dataset.p]=i.value===""?null:+i.value; }); planSet(sid,v,"이 기기 입력"); teacherPage(qs); };
    $("#tb-h").onchange=e=>{ location.hash=`#/exam-loop?t=teacher&s=${sid}&n=${encodeURIComponent(name)}&h=${+e.target.value||12}`; };
    $("#tb-addt").onclick=()=>{ const n=prompt("선생님 이름 또는 별칭 (예: 김OO, 2반 과학)",""); if(!n||!n.trim()) return; saveSv(()=>{}); const x=XL(); const k=TKEY(sid,n); if(!x.teachers[k]){ x.teachers[k]={sid,name:n.trim(),survey:{}}; saveXL(x); } location.hash=`#/exam-loop?t=teacher&s=${sid}&n=${encodeURIComponent(n.trim())}`; }; }

  // ---------- 다음 시험 전략 (자가 갱신의 핵심) ----------
  function upcoming(){ const S=schedGet?schedGet():{exams:[]}; const mine=(S.exams||[]).map(e=>({...e,name:e.name||({mid:"중간고사",final:"기말고사",mock:"모의고사",csat:"수능"})[e.type]})); const list=(mine.length?mine:((D.dailyConfig||{}).exams||[])).map(e=>({...e,d:dayDiff(e.date)})).filter(e=>e.d>=0).sort((a,b)=>a.d-b.d); return list[0]||null; }
  function strategy(sid,ex){ const ms=methodStats(sid), msAll=methodStats(null); const Dn=dna(sid); const C=calib(sid); const rs=recs().filter(r=>r.sid===sid).sort((a,b)=>String(b.e.date).localeCompare(String(a.e.date))); const last=rs[0];
    const goal=+XL().goals[sid]||(last?goalOf(sid,last.s):90); const us=ex?rangeUnits(sid,{...ex,d:Math.max(0,ex.d)}):rangeUnits(sid); const nowPct=us.length?Math.round(us.reduce((s,u)=>s+unitPct(sid,u),0)/us.length):0;
    const pred=C.pred(nowPct), need=C.need(goal);
    // 방법: 과목 데이터가 2회 이상이면 과목 기준, 아니면 전 과목 통합 기준
    const base=rs.length>=2?ms:msAll; const rank=[...base].sort((a,b)=>b.post-a.post);
    const keep=rank.filter(x=>x.m.prior!=="low").slice(0,3).map(x=>x.m.id); const cut=base.filter(x=>x.n>=2&&(x.verdict==="줄이기"||(x.m.prior==="low"&&x.post<0.45))).map(x=>x.m.id);
    // 출제 DNA → 방법 보정
    const tname=last?(String(last.s.teacher||"").trim()||"기본"):teachersOf(sid)[0]; const tm=teacherModel(sid,tname); const tar=archetype(tm);
    const add=[]; const why=[];
    { const top=SRC_K.map(k=>[k,tm.src[k]]).sort((a,b)=>b[1]-a[1]).slice(0,3); why.push(`선생님 뇌구조(${tm.level}): ${tar.name} — 예상 출처 ${top.map(([k,v])=>(SRCS.find(z=>z[0]===k)||[k,k])[1].split("(")[0]+" "+v+"%").join(" · ")}`); if(tm.src.tbact>=22) add.push("blank"); if(tm.src.past>=18) add.push("past"); if(tm.trans>=60) add.push("selfexp"); }
    if(Dn.kind.essay>=25){ add.push("essay"); why.push(`서술형 배점 ${Dn.kind.essay}% → 서술형 써 보고 채점 매일 1개`); }
    if(Dn.src.ext>=20){ add.push("p3"); why.push(`교과서 밖 출제 ${Dn.src.ext}% → 1등급·자료 해석 문제로 변형 대비`); }
    if(Dn.src.tb>=55){ add.push("blank"); why.push(`교과서 본문·활동 출제 ${Dn.src.tb}% → 교과서 기준 백지 복습`); }
    if(Dn.src.print>=20){ add.push("print"); why.push(`학습지·프린트 출제 ${Dn.src.print}% → 프린트 빈칸 인출`); }
    if(Dn.lvl.hard>=15){ add.push("p3"); why.push(`고난도 ${Dn.lvl.hard}% → ③ 1등급 문제 비중 늘리기`); }
    // 원인 → if-then 규칙 (상위 2개)
    const lostE=Object.entries(Dn.lost||{}).filter(([k])=>CA(k)).sort((a,b)=>b[1]-a[1]); const rules=lostE.slice(0,2).map(([k,v])=>({c:CA(k),v:round1(v),share:Dn.lostTot?pct(v,Dn.lostTot):0}));
    rules.forEach(r=>r.c.m.forEach(m=>add.push(m)));
    const mix=[...new Set([...add,...keep])].filter(m=>!cut.includes(m)).slice(0,5);
    // 시작 시점: 지난 시험에서 늦게 시작해 목표 미달이면 D-21
    const lateFail=rs.find(r=>+r.s.startD&&+r.s.startD<14&&!success(r)); const startD=lateFail?21:rs.length?Math.max(14,...rs.filter(success).map(r=>+r.s.startD||0)):21;
    // 단원 우선순위: 약함 × (과거 이 단원 감점) × 출제 범위
    const weights=us.map(u=>({u,w:weightOf(sid,u),p:unitPct(sid,u)})).sort((a,b)=>b.w-a.w);
    return {sid,goal,nowPct,pred,need,C,mix,cut,why,rules,startD,lateFail:!!lateFail,weights,last,Dn,nRec:rs.length,tm,tar}; }
  function weightOf(sid,u){ const p=unitPct(sid,u); let w=1+Math.max(0,1-p/100); recs().filter(r=>r.sid===sid).forEach(r=>(r.s.qs||[]).forEach(q=>{ if(q.unit===u.id){ const l=(+q.pts||0)-(+q.got||0); if(l>0) w+=Math.min(1,l/10); } })); return round1(w); }
  const planKey=st=>({src:SRC_K.map(k=>k+":"+st.tm.src[k]).join(","),arch:st.tar.name,mix:st.mix.join(","),cut:st.cut.join(","),rules:st.rules.map(r=>r.c.id).join(","),startD:st.startD,need:st.need});
  function logChanges(before,sids){ const x=XL(); const ex=upcoming(); const msgs=[];
    sids.forEach(sid=>{ const st=strategy(sid,ex); const a=before[sid], b=planKey(st); const nm=SB(sid).name; if(!a){ msgs.push(`${nm}: 첫 분석 — 선생님 유형 ${st.tar.name} · 공부법 ${st.mix.map(m=>MT(m).name).join("·")}`); return; }
      const am=new Set(a.mix.split(",").filter(Boolean)), bm=st.mix; const plus=bm.filter(m=>!am.has(m)), minus=[...am].filter(m=>!bm.includes(m));
      if(plus.length) msgs.push(`${nm}: 추가 → ${plus.map(m=>MT(m).name).join("·")}`); if(minus.length) msgs.push(`${nm}: 비중 낮춤 → ${minus.map(m=>MT(m).name).join("·")}`);
      if(a.rules!==b.rules&&b.rules) msgs.push(`${nm}: 시험장 규칙 교체 → ${st.rules.map(r=>r.c.name).join("·")}`);
      if(a.src&&a.src!==b.src){ const A={}; a.src.split(",").forEach(z=>{ const [k,v]=z.split(":"); A[k]=+v; }); const ch=SRC_K.filter(k=>Math.abs((A[k]||0)-st.tm.src[k])>=5).map(k=>`${(SRCS.find(z=>z[0]===k)||[k,k])[1].split("(")[0]} ${A[k]||0}→${st.tm.src[k]}%`); if(ch.length) msgs.push(`${nm}: 선생님 출제 구조 갱신 → ${ch.join(" · ")}`); }
      if(a.arch&&a.arch!==b.arch) msgs.push(`${nm}: 선생님 유형 ${a.arch} → ${b.arch}`);
      if(a.startD!==b.startD) msgs.push(`${nm}: 시작 시점 D-${a.startD} → D-${b.startD}`);
      if(Math.abs(a.need-b.need)>=5) msgs.push(`${nm}: 목표 점수에 필요한 사이트 목표율 ${a.need}% → ${b.need}% (보정식 갱신)`); });
    if(msgs.length){ x.log.unshift({when:Date.now(),msgs}); x.log=x.log.slice(0,40); saveXL(x); } return msgs; }
  const snapshotPlans=sids=>{ const ex=upcoming(); const o={}; sids.forEach(sid=>{ if(recs().some(r=>r.sid===sid)) o[sid]=planKey(strategy(sid,ex)); }); return o; };

  // ---------- 화면 조각 ----------
  const bar=(v,col)=>`<div class="xl-bar"><i style="width:${Math.max(0,Math.min(100,v))}%;${col?`background:${col}`:""}"></i></div>`;
  const shareTable=(o,list,col)=>`<table class="mtable">${list.map(([k,n])=>`<tr><td>${n}</td><td class="bar">${bar(o[k]||0,col)}</td><td class="num">${o[k]||0}%</td></tr>`).join("")}</table>`;
  const tabs=t=>`<div class="pill-row noprint">${[["home","📊 한눈에"],["new","➕ 시험지 올리기"],["methods","🧪 공부법 성공률"],["teacher","🧠 선생님 뇌구조"],["school","🏫 학교 평가계획"],["dna","🧬 학교 출제 DNA"],["plan","🧭 다음 시험 전략"],["log","📝 갱신 기록"],["data","💾 내보내기"]].map(([k,n])=>`<a class="pill ${t===k?"on":""}" href="#/exam-loop?t=${k}">${n}</a>`).join("")}</div>`;
  const head=(t,title)=>`<div class="crumb"><a href="#/me">내 공부방</a> › <a href="#/exam-loop">시험 피드백 루프</a>${title?" › "+title:""}</div>${tabs(t)}`;
  const subjName=(sid,s)=>SB(sid).name+(s&&s.label&&s.label!==SB(sid).name?` (${esc(s.label)})`:"");
  const examLabel=e=>`${esc(e.name)} <span class="muted small">${esc(e.date||"")} · ${termName(e.term)}</span>`;
  const unitTitle=(sid,id)=>{ const u=unitsOf(sid).find(x=>x.id===id); return u?u.title:id; };
  const lessonTitle=(sid,id)=>{ if(!id) return ""; if(sid==="math"){ const l=byLesson(id); return l?l.title:id; } const h=subLesson(id); return h?h.l.title:id; };
  const lessonLink=(sid,uidv,lid)=>sid==="math"?`#/study/${uidv}/${lid}`:`#/sub/${sid}/${lid}`;
  const loopSvg=()=>`<svg viewBox="0 0 720 120" class="xl-loop" role="img" aria-label="시험 피드백 루프"><defs><marker id="xa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${["① 시험지 올리기","② 문항·단원·원인","③ 공부법 성공률 갱신","④ 다음 시험 전략","⑤ 공부·기록"].map((t,i)=>`<g transform="translate(${10+i*142},30)"><rect width="122" height="46" rx="12" fill="var(--card)" stroke="var(--acc)"/><text x="61" y="28" text-anchor="middle" font-size="12.5" fill="currentColor">${t}</text></g>${i<4?`<line x1="${133+i*142}" y1="53" x2="${151+i*142}" y2="53" stroke="currentColor" marker-end="url(#xa)"/>`:""}`).join("")}<path d="M650 78 C650 112, 70 112, 70 80" fill="none" stroke="var(--acc)" stroke-dasharray="5 4" marker-end="url(#xa)"/><text x="360" y="116" text-anchor="middle" font-size="11" fill="var(--muted)">다음 시험이 끝나면 다시 ① — 시험을 볼수록 내 공부법이 정확해진다</text></svg>`;

  // ---------- 1. 한눈에 ----------
  function home(){ const x=XL(); const rs=recs(); const ex=upcoming(); const sc=selfCalib(); const dr=doseResponse();
    const sids=[...new Set(rs.map(r=>r.sid))];
    render(`${head("home")}<h1>🔄 시험 피드백 루프</h1><p class="lead">지난 중간·기말고사 시험지를 올리면 틀린 문항을 단원에 연결하고, 시험 전 4주의 실제 학습 기록과 맞춰 <b>어떤 공부법이 나에게 통했는지</b>를 계산합니다. 시험을 볼 때마다 공부법 성공률·학교 출제 DNA·목표율 보정식이 갱신되고, <a href="#/exam-prep">시험 대비</a>의 D-day 플랜과 단원 순서가 그 결과로 바뀝니다.</p>${loopSvg()}
    ${!rs.length?`<div class="box warn"><b>아직 기록이 없습니다.</b> 지난 시험지 1장(PDF·사진)만 올려도 시작됩니다. 시험지가 없으면 <b>빠른 입력</b>(문항 수·틀린 번호)으로도 됩니다. <a class="btn sm" href="#/exam-loop?t=new">➕ 첫 시험 올리기</a></div>`:""}
    ${rs.length?`<h2>📋 시험 기록</h2><table><tr><th>시험</th><th>과목</th><th>점수</th><th>목표</th><th>잃은 점수 1위 원인</th><th></th></tr>${x.exams.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).flatMap(e=>Object.entries(e.subj).map(([sid,s])=>{ const lost={}; (s.qs||[]).forEach(q=>{ const l=(+q.pts||0)-(+q.got||0); if(l>0&&q.cause) lost[q.cause]=(lost[q.cause]||0)+l; }); const top=Object.entries(lost).sort((a,b)=>b[1]-a[1])[0]; const ok=pctOf(s)>=goalOf(sid,s);
      return `<tr><td>${examLabel(e)}</td><td>${SB(sid).icon} ${subjName(sid,s)}</td><td><b>${scoreOf(s)}</b>/${maxOf(s)}</td><td>${goalOf(sid,s)} ${ok?"✅":"⬜"}</td><td>${top?`${CA(top[0]).name} −${round1(top[1])}`:"—"}</td><td><a class="btn sm ghost" href="#/exam-loop?t=view&id=${e.id}&s=${sid}">분석 보기</a></td></tr>`; })).join("")}</table>`:""}
    ${rs.length?`<div class="grid">
      <div class="card"><h3>📈 내 인출 횟수 ↔ 실제 정답률</h3><p class="muted small">시험 전 28일 동안 그 단원 문제를 사이트에서 몇 번 풀었는지에 따른 실제 시험 정답률(내 데이터).</p><table class="mtable">${dr.map(k=>`<tr><td>${k.b[2]}</td><td class="bar">${bar(pct(k.got,k.pts))}</td><td class="num">${k.pts?pct(k.got,k.pts)+"%":"—"}</td><td class="small muted">${k.units}단원</td></tr>`).join("")}</table></div>
      <div class="card"><h3>🎯 예상 점수 보정</h3>${sc?`<p>시험 직후 예상 점수가 실제보다 평균 <b>${sc.bias>0?"+":""}${sc.bias}점</b> ${sc.bias>3?"높았습니다 — <b>과신</b> 경향. 퀴즈에서 확신도 '✓'를 고를 때 근거를 한 번 더 확인하세요.":sc.bias<-3?"낮았습니다 — 실제 실력보다 불안해합니다. 맞힌 문항의 근거를 적어 자신감을 기록하세요.":"정도로 잘 맞습니다."}</p><p class="muted small">${sc.n}과목 기록 · 확신도 보정(Koriat 2012)</p>`:`<p class="muted small">시험 돌아보기에서 '시험 직후 예상 점수'를 적으면 내 판단이 얼마나 정확한지 보여 줍니다.</p>`}</div>
      <div class="card"><h3>🧭 다음 시험</h3>${ex?`<p><b>${esc(ex.name)}</b> D-${ex.d}</p>${sids.filter(s=>!ex.subjects||!ex.subjects.length||ex.subjects.map(n=>SUBJ_KO[n]).includes(s)).slice(0,6).map(sid=>{ const st=strategy(sid,ex); return `<div class="small">${SB(sid).icon} ${SB(sid).name}: 지금 목표율 ${st.nowPct}% → 예상 ${st.pred}점 · 목표 ${st.goal}점엔 <b>${st.need}%</b></div>`; }).join("")}<a class="btn sm" href="#/exam-loop?t=plan">전략 보기 →</a>`:`<p class="muted small">일정에 다음 시험을 등록하면 전략이 생깁니다.</p>`}</div></div>`:""}
    ${x.log.length?`<h2>📝 최근 학습 방향 갱신</h2>${x.log.slice(0,2).map(g=>`<div class="box"><b>${new Date(g.when).toLocaleDateString("ko")}</b><br>${g.msgs.map(esc).join("<br>")}</div>`).join("")}`:""}
    <p class="muted small">근거: Exam wrapper(Lovett 2013) · 학습 기법 효용(Dunlosky 외 2013) · 분산 학습(Cepeda 외 2006) · 확신도 보정(Koriat 2012) · 실행 의도(Gollwitzer 1999). 시험지 원본은 이 기기에만 저장됩니다.</p>`); }

  // ---------- 2. 시험지 올리기 ----------
  let DRAFT=null;
  function newExam(qs){ const p=profile(); if(!p) return setup(); const pr=new URLSearchParams(qs||""); const x=XL(); const ex=upcoming();
    const editId=pr.get("id"), editSid=pr.get("s"); const E=editId?x.exams.find(e=>e.id===editId):null; const S=E&&editSid?E.subj[editSid]:null;
    const today=new Date().toISOString().slice(0,10);
    DRAFT={files:[],text:"",qs:S?JSON.parse(JSON.stringify(S.qs||[])):[]};
    const term0=E?E.term:curTermKey(); const sid0=editSid||(E?(SUBJECTS.find(x=>!E.subj[x.id])||SUBJECTS[0]).id:"math");
    render(`${head("new",E?"수정":"시험지 올리기")}<h1>➕ ${E?"시험 기록 수정":"지난 시험지 올리기"}</h1><p class="lead">과목마다 한 장씩 올립니다(같은 시험 이름·날짜면 한 시험으로 묶임). 시험지 원본은 <b>이 기기에만</b> 저장되고, 사이트에는 문항 태그·점수만 남습니다.</p>
    <div class="card"><h3>1. 시험 정보</h3><div class="row">
      <label>기존 시험 <select id="xl-pick"><option value="">(새 시험)</option>${x.exams.map(e=>`<option value="${e.id}" ${E&&E.id===e.id?"selected":""}>${esc(e.name)} ${esc(e.date)}</option>`).join("")}</select></label>
      <label>시험 이름 <input id="xl-name" value="${esc(E?E.name:"")}" placeholder="예: 2학기 중간고사" style="width:150px"></label>
      <label>종류 <select id="xl-type">${[["mid","중간고사"],["final","기말고사"],["mock","학력평가·모의"],["quiz","단원 평가·수행"]].map(([k,n])=>`<option value="${k}" ${(E?E.type:"mid")===k?"selected":""}>${n}</option>`).join("")}</select></label>
      <label>학기 <select id="xl-term">${TERMS.map(t=>`<option value="${t}" ${term0===t?"selected":""}>${termName(t)}</option>`).join("")}</select></label>
      <label>시험일 <input id="xl-date" type="date" value="${esc(E?E.date:today)}"></label>
      <label>과목 <select id="xl-sid">${SUBJECTS.map(s=>`<option value="${s.id}" ${sid0===s.id?"selected":""}>${s.icon} ${s.name}</option>`).join("")}</select></label>
      <label title="세계사·한국사·통합사회처럼 시험지 과목명이 다르면 적으세요. 단원 연결은 왼쪽 과목 기준">시험지 과목명 <input id="xl-label" value="${esc(S&&S.label||"")}" placeholder="예: 세계사" style="width:90px"></label>
      <label title="선생님마다 출제 구조가 달라 따로 분석합니다">선생님 <input id="xl-teacher" list="xl-tlist" value="${esc(S&&S.teacher||"")}" placeholder="이름·별칭(선택)" style="width:100px"></label><datalist id="xl-tlist">${SUBJECTS.flatMap(x2=>teachersOf(x2.id)).filter(n=>n!=="기본").map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
      <label>만점 <input id="xl-max" type="number" value="${S?maxOf(S):100}" style="width:70px"></label></div>
      ${E&&!S?`<p class="small">이 시험에 올린 과목: ${Object.keys(E.subj).map(k=>SB(k).icon+" "+subjName(k,E.subj[k])).join(" · ")||"없음"} — 다음 과목을 고르세요.</p>`:""}<p class="muted small"><b>세계사</b>는 과목 '🏛 역사'를 고르고 시험지 과목명에 '세계사'라고 적으면 됩니다(중2 역사①·고2 세계사 단원에 연결). 시험일 기준 이전 ${WINDOW}일의 사이트 학습 기록(퀴즈·단원 테스트·복습)을 자동으로 불러와 공부법을 감지합니다.</p></div>
    <div class="card"><h3>2. 시험지 (선택)</h3><p class="muted small">PDF 는 글자를 바로 읽고, 사진·스캔본은 '글자 읽기(OCR)'로 읽습니다(처음 1회 한국어 인식 데이터 약 10~15MB 내려받기). 읽은 글은 아래 칸에서 고칠 수 있고, 직접 붙여 넣어도 됩니다.</p>
      <div class="row"><input id="xl-file" type="file" accept="application/pdf,image/*" multiple><button class="btn sm" id="xl-ocr" disabled>🔎 글자 읽기(OCR)</button><span class="muted small" id="xl-fmsg"></span></div><div id="xl-thumbs" class="xl-thumbs"></div>
      <textarea id="xl-text" rows="6" placeholder="시험지 글자가 여기에 들어갑니다. 예)  1. 다음 중 광합성에 대한 설명으로 옳은 것은? [3.5점] …  [서술형 1] …"></textarea>
      <div class="row"><button class="btn" id="xl-split">✂️ 문항 나누기 + 단원 자동 연결</button>
      <span class="muted small">또는 ⚡ 빠른 입력:</span> <label>문항 수 <input id="xl-n" type="number" min="1" max="40" value="20" style="width:56px"></label> <label>서술형 수 <input id="xl-ne" type="number" min="0" max="10" value="0" style="width:50px"></label> <label>틀린 번호 <input id="xl-wrong" placeholder="3, 7, 12, 서1" style="width:120px"></label><button class="btn ghost sm" id="xl-quick">표 만들기</button></div></div>
    <div class="card"><h3>3. 문항 분석 <span class="muted small" id="xl-sum"></span></h3><p class="muted small">채점 결과를 표시하고(○ 맞음 · △ 찍어서 맞음 · ½ 부분 점수 · ✕ 틀림), 틀린 문항엔 이유를 고르세요. 단원은 키워드로 자동 연결되며 바꿀 수 있습니다. 출처·난이도는 아는 만큼만.</p><div id="xl-rows"></div></div>
    <div class="card"><h3>4. 시험 돌아보기 (exam wrapper)</h3><div class="row">
      <label>시험 직후 예상 점수 <input id="xl-pre" type="number" value="${S&&S.pre!=null?S.pre:""}" style="width:70px"></label>
      <label>목표 점수 <input id="xl-goal" type="number" value="${S?goalOf(editSid,S):(+x.goals[sid0]||90)}" style="width:70px"></label>
      <label>공부 시작 D- <input id="xl-start" type="number" value="${S?S.startD||"":""}" placeholder="14" style="width:60px"></label>
      <label>총 공부 시간(시간) <input id="xl-hours" type="number" value="${S?S.hours||"":""}" style="width:60px"></label></div>
      <p class="small"><b>이번 시험에 쓴 공부법</b> <span class="muted">(🤖 = 사이트 기록에서 자동 감지)</span></p><div class="ck xl-methods" id="xl-methods"></div>
      <label class="small">다음 시험에서 바꿀 한 가지 <input id="xl-next" value="${esc(S?S.next||"":"")}" placeholder="예: 서술형은 채점 기준 핵심어 체크" style="width:100%"></label></div>
    <div class="row"><button class="btn" id="xl-save">💾 저장하고 분석</button>${S?`<button class="btn ghost" id="xl-del">이 과목 기록 삭제</button>`:""}<span class="muted small" id="xl-msg"></span></div>`);
    const curSid=()=>$("#xl-sid").value, curTerm=()=>$("#xl-term").value, curDate=()=>$("#xl-date").value;
    function drawMethods(){ const det=autoDetect(curSid(),curDate()||today,null); const sel=new Set(S?S.methods||[]:[]); $("#xl-methods").innerHTML=METHODS.map(m=>{ const auto=det.methods.includes(m.id); return `<label title="${esc(m.why)}"><input type="checkbox" value="${m.id}" ${sel.has(m.id)||auto?"checked":""} ${auto?"data-auto=1":""}> ${auto?"🤖 ":""}${esc(m.name)}</label>`; }).join("")+`<p class="muted small" style="width:100%">자동 감지(시험 전 ${WINDOW}일): 문제 ${det.att}개 · 학습한 날 ${det.days}일 · 오답 재풀이 ${det.fix} · 모의/단원 테스트 ${det.mock} · 1등급 문제 ${det.p3}</p>`; }
    function drawRows(){ const sid=curSid(); const us=unitsForTerm(sid,curTerm()); const Q=DRAFT.qs; const box=$("#xl-rows");
      if(!Q.length){ box.innerHTML='<p class="muted">2단계에서 문항을 나누거나 빠른 입력으로 표를 만드세요.</p>'; $("#xl-sum").textContent=""; return; }
      const opt=(list,v)=>list.map(([k,n])=>`<option value="${k}" ${v===k?"selected":""}>${n}</option>`).join("");
      box.innerHTML=`<div class="xl-scroll"><table class="xl-q"><tr><th>번호</th><th>배점</th><th>채점</th><th>단원·차시</th><th>형식</th><th>출처</th><th>변형</th><th>난이도</th><th>틀린 이유</th></tr>${Q.map((q,i)=>`<tr data-i="${i}" class="${q.mark==="x"?"xl-x":q.mark==="g"?"xl-g":""}"><td><b>${esc(q.no)}</b>${q.text?`<div class="muted small xl-snip" title="${esc(q.text)}">${esc(q.text.slice(0,40))}</div>`:""}</td>
        <td><input class="xl-pts" type="number" step="0.1" value="${q.pts}" style="width:58px"></td>
        <td class="xl-mark">${[["o","○"],["g","△"],["p","½"],["x","✕"]].map(([k,n])=>`<button class="pill ${q.mark===k?"on":""}" data-m="${k}" title="${({o:"맞음",g:"찍어서 맞음",p:"부분 점수",x:"틀림"})[k]}">${n}</button>`).join("")}${q.mark==="p"?`<input class="xl-got" type="number" step="0.1" value="${q.got}" style="width:52px" title="받은 점수">`:""}</td>
        <td><select class="xl-lesson"><option value="">(모름)</option>${us.map(u=>`<optgroup label="${esc(u.title.slice(0,40))}">${u.lessons.map(l=>`<option value="${u.id}|${l.id}" ${q.lesson===l.id?"selected":""}>${esc(l.title.slice(0,34))}</option>`).join("")}</optgroup>`).join("")}</select>${q.auto?(q.low?'<span class="tag" style="color:var(--acc2)" title="자신 없는 자동 연결 — 확인하세요">🤖?</span>':'<span class="tag" title="키워드 자동 연결">🤖</span>'):""}</td>
        <td><select class="xl-form">${opt(FORMS,formOf(q))}</select></td><td><select class="xl-src">${opt(SRCS,q.src||"etc")}</select></td><td><select class="xl-tr"><option value="">—</option>${opt(TRS,q.tr)}</select></td><td><select class="xl-lvl"><option value="">—</option>${opt(LVLS,q.lvl)}</select></td>
        <td><select class="xl-cause" ${q.mark==="o"?"disabled":""}><option value="">—</option>${CAUSES.filter(c=>q.mark==="g"?c.id==="guess":c.id!=="guess").map(c=>`<option value="${c.id}" ${q.cause===c.id?"selected":""} title="${esc(c.tip)}">${c.name}</option>`).join("")}</select></td></tr>`).join("")}</table></div>`;
      const sc=Q.reduce((a,q)=>a+(+q.got||0),0), mx=Q.reduce((a,q)=>a+(+q.pts||0),0); $("#xl-sum").textContent=`— ${round1(sc)} / ${round1(mx)}점 · ${Q.length}문항 · 틀림 ${Q.filter(q=>q.mark==="x").length}`;
      box.querySelectorAll("tr[data-i]").forEach(tr=>{ const q=Q[+tr.dataset.i];
        tr.querySelectorAll(".xl-mark button").forEach(b=>b.onclick=()=>{ q.mark=b.dataset.m; q.got=q.mark==="o"||q.mark==="g"?+q.pts:q.mark==="x"?0:round1((+q.pts)/2); if(q.mark==="o") q.cause=""; if(q.mark==="g") q.cause="guess"; if(q.mark!=="g"&&q.cause==="guess") q.cause=""; drawRows(); });
        tr.querySelector(".xl-pts").onchange=e=>{ q.pts=+e.target.value||0; if(q.mark==="o"||q.mark==="g") q.got=q.pts; drawRows(); };
        const g=tr.querySelector(".xl-got"); if(g) g.onchange=e=>{ q.got=Math.min(+q.pts,+e.target.value||0); drawRows(); };
        tr.querySelector(".xl-lesson").onchange=e=>{ const [u,l]=e.target.value.split("|"); q.unit=u||""; q.lesson=l||""; q.auto=false; q.low=false; };
        tr.querySelector(".xl-form").onchange=e=>{ q.form=e.target.value; q.kind=(q.form==="essay"||q.form==="blank")?"essay":"mc"; }; tr.querySelector(".xl-tr").onchange=e=>q.tr=e.target.value; tr.querySelector(".xl-src").onchange=e=>q.src=e.target.value; tr.querySelector(".xl-lvl").onchange=e=>q.lvl=e.target.value; tr.querySelector(".xl-cause").onchange=e=>q.cause=e.target.value; }); }
    const mkQ=(o)=>({no:o.no,text:o.text||"",pts:o.pts,kind:o.kind||"mc",form:guessForm(o.text,o.kind||"mc"),tr:"",mark:"o",got:o.pts,src:"etc",lvl:"",cause:"",unit:"",lesson:"",auto:false});
    function mapAll(){ const sid=curSid(), term=curTerm(); DRAFT.qs.forEach(q=>{ if(q.text&&!q.lesson){ const m=autoMap(sid,term,q.text,null); if(m){ q.unit=m.u; q.lesson=m.l; q.auto=true; q.low=m.sc<14||m.margin<1.25; } } }); }
    $("#xl-split").onclick=()=>{ const raw=$("#xl-text").value; const parts=splitQs(raw); if(!parts.length){ $("#xl-msg").textContent="문항 번호(예: '1.' '[서술형 1]')를 찾지 못했습니다. 빠른 입력을 쓰세요."; return; } DRAFT.qs=fillPts(parts,+$("#xl-max").value||100).map(mkQ); mapAll(); drawRows(); $("#xl-msg").textContent=`${parts.length}문항으로 나눴습니다 · 자동 연결 ${DRAFT.qs.filter(q=>q.auto).length}개${DRAFT.qs.some(q=>q.low)?` (🤖? ${DRAFT.qs.filter(q=>q.low).length}개는 확인 필요)`:""}`; };
    $("#xl-quick").onclick=()=>{ const n=Math.max(1,+$("#xl-n").value||20), ne=Math.max(0,+$("#xl-ne").value||0); const wrong=new Set($("#xl-wrong").value.split(/[,\s]+/).map(s=>s.trim().replace(/^서술형?/,"서")).filter(Boolean)); const list=[]; for(let i=1;i<=n;i++) list.push({no:String(i),pts:null,kind:"mc"}); for(let i=1;i<=ne;i++) list.push({no:"서"+i,pts:null,kind:"essay"}); DRAFT.qs=fillPts(list,+$("#xl-max").value||100).map(mkQ); DRAFT.qs.forEach(q=>{ if(wrong.has(q.no)){ q.mark="x"; q.got=0; } }); drawRows(); };
    $("#xl-sid").onchange=()=>{ DRAFT.qs.forEach(q=>{ if(q.auto){ q.unit=""; q.lesson=""; q.auto=false; } }); mapAll(); drawRows(); drawMethods(); $("#xl-goal").value=+XL().goals[curSid()]||90; };
    $("#xl-term").onchange=()=>{ DRAFT.qs.forEach(q=>{ if(q.auto){ q.unit=""; q.lesson=""; q.auto=false; } }); mapAll(); drawRows(); };
    $("#xl-date").onchange=drawMethods;
    $("#xl-pick").onchange=e=>{ const E2=XL().exams.find(x2=>x2.id===e.target.value); if(E2){ $("#xl-name").value=E2.name; $("#xl-type").value=E2.type; $("#xl-term").value=E2.term; $("#xl-date").value=E2.date; drawMethods(); } };
    // 파일
    $("#xl-file").onchange=async e=>{ const fs=[...e.target.files]; const msg=$("#xl-fmsg"); DRAFT.files=[]; $("#xl-thumbs").innerHTML=""; let text="";
      for(const f of fs){ DRAFT.files.push(f); if(f.type.startsWith("image/")){ const im=document.createElement("img"); im.src=URL.createObjectURL(f); $("#xl-thumbs").appendChild(im); }
        else if(f.type==="application/pdf"){ try{ msg.textContent="PDF 읽는 중…"; await loadJS(PDFJS); pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_W; const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise; f._pdf=pdf;
            for(let i=1;i<=pdf.numPages;i++){ const pg=await pdf.getPage(i); const tc=await pg.getTextContent(); let lastY=null, s=""; tc.items.forEach(it=>{ const y=Math.round(it.transform[5]); if(lastY!==null&&Math.abs(y-lastY)>4) s+="\n"; else if(s&&!/\s$/.test(s)) s+=" "; s+=it.str; lastY=y; }); text+=s+"\n"; msg.textContent=`PDF ${i}/${pdf.numPages}쪽`;
              if(i<=4){ const vp=pg.getViewport({scale:0.35}); const c=document.createElement("canvas"); c.width=vp.width; c.height=vp.height; await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise; $("#xl-thumbs").appendChild(c); } }
          }catch(err){ msg.textContent="PDF 를 읽지 못했습니다: "+err.message; } } }
      if(text.replace(/\s/g,"").length>40){ $("#xl-text").value=text.trim(); msg.textContent=`글자 ${text.length}자를 읽었습니다 → '문항 나누기'를 누르세요.`; }
      else if(fs.length) msg.textContent="글자가 없는 스캔본·사진입니다 → '글자 읽기(OCR)'를 누르세요.";
      $("#xl-ocr").disabled=!fs.length; };
    $("#xl-ocr").onclick=async()=>{ const msg=$("#xl-fmsg"); const b=$("#xl-ocr"); b.disabled=true; let out="";
      try{ msg.textContent="OCR 엔진 불러오는 중…"; await loadJS(TESS); const w=await Tesseract.createWorker("kor+eng",1,{logger:m=>{ if(m.status==="recognizing text") msg.textContent=`글자 인식 ${Math.round(m.progress*100)}%`; else if(m.status) msg.textContent=m.status; }});
        for(const f of DRAFT.files){ if(f.type.startsWith("image/")){ const {data}=await w.recognize(f); out+=data.text+"\n"; } else if(f._pdf){ for(let i=1;i<=f._pdf.numPages;i++){ const pg=await f._pdf.getPage(i); const vp=pg.getViewport({scale:2}); const c=document.createElement("canvas"); c.width=vp.width; c.height=vp.height; await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise; const {data}=await w.recognize(c); out+=data.text+"\n"; msg.textContent=`OCR ${i}/${f._pdf.numPages}쪽`; } } }
        await w.terminate(); $("#xl-text").value=out.trim(); msg.textContent="인식 완료 — 번호·배점이 맞는지 훑어본 뒤 '문항 나누기'."; }
      catch(err){ msg.textContent="OCR 실패: "+err.message+" (인터넷 연결 확인, 또는 글을 직접 붙여 넣기)"; } b.disabled=false; };
    $("#xl-save").onclick=async()=>{ if(!DRAFT.qs.length&&!confirm("문항 표 없이 점수만 저장할까요? (문항 분석·단원 연결이 빠집니다)")) return; await save(); };
    if($("#xl-del")) $("#xl-del").onclick=()=>{ if(!confirm("이 과목 기록을 삭제할까요?")) return; const x2=XL(); const e2=x2.exams.find(z=>z.id===editId); if(e2){ (e2.subj[editSid].files||[]).forEach(f=>IDB.del(f.id).catch(()=>{})); delete e2.subj[editSid]; if(!Object.keys(e2.subj).length) x2.exams=x2.exams.filter(z=>z.id!==editId); saveXL(x2); } location.hash="#/exam-loop"; };
    async function save(){ const x2=XL(); const sid=curSid(); const name=$("#xl-name").value.trim()||($("#xl-type").selectedOptions[0].textContent); const date=curDate()||today; const term=curTerm(); const type=$("#xl-type").value;
      const sidsBefore=[...new Set(recs().map(r=>r.sid).concat(sid))]; const before=snapshotPlans(sidsBefore);
      let e2=x2.exams.find(z=>z.id===$("#xl-pick").value)||x2.exams.find(z=>z.name===name&&z.date===date); if(!e2){ e2={id:uid(),name,date,term,type,created:Date.now(),subj:{}}; x2.exams.push(e2); } Object.assign(e2,{name,date,term,type});
      const rangeIds=new Set(DRAFT.qs.map(q=>q.unit).filter(Boolean)); const det=autoDetect(sid,date,null); // 입력 화면과 같은 기준(과목 전체 28일) — 단원별 수치는 det.units 에 함께 들어 있다 const methods=[...$$("#xl-methods input:checked")].filter(i=>!i.dataset.auto).map(i=>i.value);
      const files=[...((e2.subj[sid]||{}).files||[])]; for(const f of DRAFT.files){ const id=uid(); try{ await IDB.put({id,name:f.name,type:f.type,blob:f,when:Date.now()}); files.push({id,name:f.name,type:f.type}); }catch(err){ console.warn(err); } }
      const goal=+$("#xl-goal").value||90; x2.goals[sid]=goal;
      e2.subj[sid]={max:+$("#xl-max").value||100,score:DRAFT.qs.length?null:(+prompt("점수를 입력하세요","")||0),goal,pre:$("#xl-pre").value===""?null:+$("#xl-pre").value,startD:+$("#xl-start").value||null,hours:+$("#xl-hours").value||null,methods,auto:det,sitePct:rangeIds.size?sitePctOf(sid,rangeIds):null,next:$("#xl-next").value.trim(),label:$("#xl-label").value.trim(),teacher:$("#xl-teacher").value.trim(),files,saved:Date.now(),
        qs:DRAFT.qs.map(q=>({no:q.no,pts:+q.pts||0,got:+q.got||0,mark:q.mark,kind:q.kind,form:formOf(q),tr:q.tr||"",src:q.src,lvl:q.lvl,cause:q.mark==="o"?"":q.cause,unit:q.unit,lesson:q.lesson,snip:(q.text||"").slice(0,80)}))};
      saveXL(x2); feedQueues(sid,e2,e2.subj[sid]);
      const msgs=logChanges(before,sidsBefore); earnTok&&earnTok(5,"시험 돌아보기");
      location.hash=`#/exam-loop?t=view&id=${e2.id}&s=${sid}${msgs.length?"&upd=1":""}`; }
    drawMethods(); drawRows(); }
  // 틀린 문항 → 그 차시 ① 퀴즈를 복습 큐(내일부터 1·3·7·14일)와 오답 노트에 넣는다
  function feedQueues(sid,e,s){ const RQ=store.get("rq",{}); const notes=store.get("notes",[]); const now=Date.now(); let n=0;
    (s.qs||[]).filter(q=>(q.mark==="x"||q.mark==="g"||q.mark==="p")&&q.lesson).forEach(q=>{ const key=(sid==="math"?"lesson:":"sub:")+q.lesson; const L=sid==="math"?byLesson(q.lesson):(subLesson(q.lesson)||{}).l; if(!L||!L.quiz) return;
      L.quiz.slice(0,2).forEach((_,i)=>{ const k=key+"#"+i; if(!RQ[k]){ RQ[k]={n:0,next:now+DAY,since:now,src:"exam"}; n++; } });
      notes.unshift({key,i:"exam",q:`[${e.name} ${q.no}번] ${q.snip||lessonTitle(sid,q.lesson)} — ${q.cause?CA(q.cause).name:"원인 미기록"}`,when:now}); });
    store.set("rq",RQ); store.set("notes",notes.slice(0,200)); return n; }

  // ---------- 3. 한 시험 분석 ----------
  function view(qs){ const pr=new URLSearchParams(qs||""); const x=XL(); const e=x.exams.find(z=>z.id===pr.get("id")); const sid=pr.get("s"); const s=e&&e.subj[sid]; if(!s) return notFound();
    const Q=s.qs||[]; const lost=(f)=>{ const o={}; Q.forEach(q=>{ const l=(+q.pts||0)-(+q.got||0); if(l>0){ const k=f(q)||"none"; o[k]=(o[k]||0)+l; } }); return o; };
    const byC=lost(q=>q.cause), byU=lost(q=>q.unit), byK=lost(q=>q.kind), byS=lost(q=>q.src); const lostTot=Object.values(byC).reduce((a,b)=>a+b,0);
    const sc=scoreOf(s), mx=maxOf(s), p=pctOf(s), goal=goalOf(sid,s); const det=s.auto||{units:{}}; const C=calib(sid);
    const units=[...new Set(Q.map(q=>q.unit).filter(Boolean))].map(u=>{ const qq=Q.filter(q=>q.unit===u); const pts=qq.reduce((a,q)=>a+(+q.pts||0),0), got=qq.reduce((a,q)=>a+(+q.got||0),0); const a=(det.units||{})[u]||{att:0,acc:0,days:0}; return {u,pts,got,a,n:qq.length}; }).sort((a,b)=>(b.pts-b.got)-(a.pts-a.got));
    const wrongUnits=units.filter(o=>o.got<o.pts).map(o=>o.u); const st=strategy(sid,upcoming());
    render(`${head("home",`${esc(e.name)} · ${SB(sid).name}`)}${pr.get("upd")?`<div class="box ok">✅ 저장했습니다. 공부법 성공률·출제 DNA·보정식이 갱신되어 <a href="#/exam-prep">시험 대비</a> 계획에 반영됐습니다. <a href="#/exam-loop?t=log">무엇이 바뀌었나 →</a></div>`:""}
    <h1>${SB(sid).icon} ${esc(e.name)} ${subjName(sid,s)} <span class="st s${p>=goal?4:p>=goal-10?2:1}">${sc}/${mx}점</span></h1><p class="muted">${esc(e.date)} · ${termName(e.term)} · 목표 ${goal}점 ${p>=goal?"달성 ✅":`까지 ${round1(goal*mx/100-sc)}점`}${s.pre!=null?` · 시험 직후 예상 ${s.pre}점(${s.pre-p>0?"+":""}${round1(s.pre-p)})`:""}${s.sitePct!=null?` · 시험 범위 사이트 목표율 ${s.sitePct}%`:""}</p>
    <div class="row noprint">${SUBJECTS.some(x=>!e.subj[x.id])?`<a class="btn sm" href="#/exam-loop?t=new&id=${e.id}">➕ 같은 시험 다른 과목 올리기 (${Object.keys(e.subj).length}/${SUBJECTS.length})</a>`:""}<a class="btn sm ghost" href="#/exam-loop?t=new&id=${e.id}&s=${sid}">✏️ 수정</a>${wrongUnits.length?`<a class="btn sm" href="#/mock/${sid}?u=${wrongUnits.join(",")}&n=${Math.min(20,Math.max(8,wrongUnits.length*4))}&t=25&kind=naesin">🔁 틀린 단원 재시험</a>`:""}<a class="btn sm ghost" href="#/rq">복습 큐(틀린 차시 추가됨)</a>${(s.files||[]).map(f=>`<button class="btn sm ghost xl-open" data-f="${f.id}">📄 ${esc(f.name.slice(0,20))}</button>`).join("")}</div>
    ${Q.length?`<div class="grid">
      <div class="card"><h3>❌ 잃은 점수 — 원인별 (${round1(lostTot)}점)</h3><table class="mtable">${Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${k==="none"?"원인 미기록":CA(k).name}</td><td class="bar">${bar(pct(v,lostTot),"var(--acc2)")}</td><td class="num">−${round1(v)}</td></tr>`).join("")||'<tr><td>잃은 점수 없음 🎉</td></tr>'}</table>${Q.some(q=>q.mark==="g")?`<p class="small">△ 찍어서 맞힌 ${Q.filter(q=>q.mark==="g").length}문항(${round1(Q.filter(q=>q.mark==="g").reduce((a,q)=>a+q.pts,0))}점)은 <b>운</b>입니다. 다음 시험 오답 후보로 복습 큐에 넣었습니다.</p>`:""}</div>
      <div class="card"><h3>🧩 유형·출처별 감점</h3><table class="mtable">${KINDS.map(([k,n])=>`<tr><td>${n}</td><td class="bar">${bar(pct(byK[k]||0,lostTot))}</td><td class="num">−${round1(byK[k]||0)}</td></tr>`).join("")}${SRCS.filter(([k])=>byS[k]).map(([k,n])=>`<tr><td class="small">${n}</td><td class="bar">${bar(pct(byS[k],lostTot),"#8e44ad")}</td><td class="num">−${round1(byS[k])}</td></tr>`).join("")}</table></div></div>
    <h2>📚 단원별 결과 ↔ 시험 전 ${WINDOW}일 사이트 학습</h2><table><tr><th>단원</th><th>시험 득점</th><th>사이트 풀이</th><th>사이트 정답률</th><th>학습한 날</th><th>진단</th></tr>${units.map(o=>{ const ep=pct(o.got,o.pts); const diag=o.a.att===0&&ep<100?"사이트에서 풀지 않은 단원 — <b>인출 연습 부족</b>":o.a.acc>=0.8&&ep<70?"사이트에선 잘 맞혔는데 시험에서 무너짐 — <b>변형·고난도 대비 부족</b>(③ 1등급)":o.a.days<=1&&ep<80?"하루에 몰아서 공부 — <b>간격 반복</b> 필요":ep>=90?"✅ 유지":"오답 원인 확인 후 ② 실력 문제"; return `<tr><td><a href="#/s/${sid}/${o.u}">${esc(unitTitle(sid,o.u).slice(0,40))}</a></td><td>${round1(o.got)}/${round1(o.pts)} (${ep}%)</td><td>${o.a.att}문제</td><td>${o.a.att?Math.round(o.a.acc*100)+"%":"—"}</td><td>${o.a.days}일</td><td class="small">${diag}</td></tr>`; }).join("")||'<tr><td colspan="6" class="muted">단원이 연결된 문항이 없습니다 — 수정에서 단원을 고르면 진단이 생깁니다.</td></tr>'}</table>
    <h2>🧾 문항</h2><div class="xl-scroll"><table class="xl-q"><tr><th>번호</th><th>배점</th><th>결과</th><th>차시</th><th>형식</th><th>출처</th><th>변형</th><th>난이도</th><th>이유</th></tr>${Q.map(q=>`<tr class="${q.mark==="x"?"xl-x":q.mark==="g"?"xl-g":""}"><td><b>${esc(q.no)}</b>${q.snip?`<div class="muted small xl-snip">${esc(q.snip.slice(0,40))}</div>`:""}</td><td>${q.pts}</td><td>${({o:"○",g:"△",p:"½ "+q.got,x:"✕"})[q.mark]||""}</td><td class="small">${q.lesson?`<a href="${lessonLink(sid,q.unit,q.lesson)}">${esc(lessonTitle(sid,q.lesson).slice(0,28))}</a>`:"—"}</td><td class="small">${(FORMS.find(k=>k[0]===formOf(q))||["",""])[1]}</td><td class="small">${(SRCS.find(k=>k[0]===q.src)||["",""])[1]}</td><td class="small">${(TRS.find(k=>k[0]===q.tr)||["","—"])[1]}</td><td class="small">${(LVLS.find(k=>k[0]===q.lvl)||["","—"])[1]}</td><td class="small">${q.cause?CA(q.cause).name:""}</td></tr>`).join("")}</table></div>`:`<div class="box">문항 표 없이 점수만 기록했습니다. <a href="#/exam-loop?t=new&id=${e.id}&s=${sid}">수정</a>에서 문항을 추가하면 단원·원인 분석이 생깁니다.</div>`}
    <h2>🧭 이 시험에서 나온 다음 전략</h2><div class="box">${st.rules.map(r=>`<div>🔁 <b>${r.c.name}</b>(잃은 점수의 ${r.share}%) → <i>${esc(r.c.rule)}</i></div>`).join("")||"<div>틀린 이유가 기록되면 시험장 규칙(if-then)이 생깁니다.</div>"}${st.why.map(w=>`<div>🧬 ${esc(w)}</div>`).join("")}<div>🎯 목표 ${st.goal}점 → 다음 시험 범위 사이트 목표율 <b>${st.need}%</b> 이상 (보정식: 점수 ≈ ${round1(st.C.a)} + ${round1(st.C.b)}×목표율, 기록 ${st.C.n}건)</div>${s.next?`<div>✍️ 내가 정한 한 가지: ${esc(s.next)}</div>`:""}</div>
    <p class="muted small">진단 문구는 '사이트 학습 기록 ↔ 시험 결과'의 상관을 보여 줄 뿐 원인을 단정하지 않습니다. 학원·문제집처럼 사이트 밖 공부는 시험 돌아보기의 체크 항목으로만 반영됩니다.</p>`);
    $$(".xl-open").forEach(b=>b.onclick=async()=>{ try{ const f=await IDB.get(b.dataset.f); if(!f) return alert("이 기기에 원본이 없습니다(다른 기기에서 올린 시험지)."); window.open(URL.createObjectURL(f.blob),"_blank"); }catch(err){ alert("열 수 없습니다: "+err.message); } }); }

  // ---------- 4. 공부법 성공률 ----------
  function methods(qs){ const pr=new URLSearchParams(qs||""); const sid=pr.get("s")||""; const rs=recs().filter(r=>!sid||r.sid===sid); const st=methodStats(sid||null).sort((a,b)=>b.post-a.post); const dr=doseResponse();
    render(`${head("methods")}<h1>🧪 공부법 성공률</h1><p class="lead">각 공부법을 쓴 시험(과목)에서 <b>목표 점수를 넘긴 비율</b>입니다. 처음에는 연구가 매긴 효용(Dunlosky 외 2013)을 가상 시험 4회분으로 깔고 시작하고, 내 시험 기록이 쌓일수록 <b>내 데이터</b>가 그 값을 덮어씁니다.</p>
    <div class="pill-row"><a class="pill ${!sid?"on":""}" href="#/exam-loop?t=methods">전 과목</a>${SUBJECTS.map(s=>`<a class="pill ${sid===s.id?"on":""}" href="#/exam-loop?t=methods&s=${s.id}">${s.icon} ${s.name}</a>`).join("")}</div>
    <p class="muted small">기록 ${rs.length}건(시험×과목) · 성공 = 목표 점수 이상. 성공률 = (사전 성공 + 내 성공) ÷ (사전 횟수 + 내 사용 횟수).</p>
    <div class="xl-scroll"><table><tr><th>공부법</th><th>연구 효용</th><th>사용</th><th>성공률(갱신)</th><th>안 썼을 때</th><th>평균 점수 차</th><th>판정</th></tr>${st.map(x=>`<tr><td title="${esc(x.m.why)}">${x.m.auto?"🤖 ":""}${esc(x.m.name)}<div class="muted small">${esc(x.m.why)}</div></td><td>${PRIOR_NAME[x.m.prior]}</td><td>${x.n}회</td><td style="min-width:120px">${bar(x.post*100,x.post>=0.6?"var(--ok)":x.post<0.4?"var(--acc2)":"")}<b>${Math.round(x.post*100)}%</b> <span class="muted small">(사전 ${Math.round(x.prior*100)}%)</span></td><td>${x.n&&rs.length-x.n?Math.round(x.postWo*100)+"%":"—"}</td><td>${x.avgW!=null&&x.avgWo!=null?`${x.avgW-x.avgWo>0?"+":""}${x.avgW-x.avgWo}점`:"—"}</td><td><span class="st s${x.verdict==="늘리기"||x.verdict==="시도해 보기"?4:x.verdict==="줄이기"?1:2}">${x.verdict}</span></td></tr>`).join("")}</table></div>
    <h2>📈 내 데이터로 본 '인출 횟수 → 정답률'</h2><table class="mtable">${dr.map(k=>`<tr><td>시험 전 사이트 풀이 ${k.b[2]}</td><td class="bar">${bar(pct(k.got,k.pts))}</td><td class="num">${k.pts?pct(k.got,k.pts)+"%":"—"}</td><td class="small muted">${k.units}개 단원·${round1(k.pts)}점</td></tr>`).join("")}</table>
    <div class="box"><b>읽는 법</b> — 기록이 1~2회일 때 성공률은 연구값에 가깝습니다. 4회 이상 쌓이면 '안 썼을 때'와의 차이가 의미를 갖습니다. 한 학생의 기록은 상관관계라서, 판정은 <b>다음 시험에서 시험해 볼 가설</b>로 쓰세요(N-of-1 실험). 🤖 표시는 사이트 기록에서 자동 감지(퀴즈 20문제↑ · 4일↑ · 오답 재풀이 3↑ · 모의 1회↑ · 1등급 3↑).</div>`); }

  // ---------- 5. 학교 출제 DNA ----------
  function dnaPage(){ const sids=SUBJECTS.map(s=>s.id); const sc=(profile()||{}).school||(D.dailyConfig||{}).school||"우리 학교";
    render(`${head("dna")}<h1>🧬 ${esc(sc)} 출제 DNA</h1><p class="lead">올린 시험지의 배점을 유형·출처·난이도별로 합산한 비율입니다. 선생님마다 출제 습관이 다르므로, 같은 과목 시험이 2회 이상 쌓이면 다음 시험 공부의 <b>비중</b>을 정하는 근거가 됩니다. 비율은 <a href="#/exam-loop?t=plan">다음 시험 전략</a>에 자동 반영됩니다.</p>
    <div class="grid wide">${sids.map(sid=>{ const d=dna(sid); if(d.from==="none") return `<div class="card"><h3>${SB(sid).icon} ${SB(sid).name}</h3><p class="muted small">기록 없음</p></div>`; const lostE=Object.entries(d.lost).filter(([k])=>CA(k)).sort((a,b)=>b[1]-a[1]);
      return `<div class="card"><h3>${SB(sid).icon} ${SB(sid).name} <span class="muted small">${d.from==="shared"?"학교 공유 경향(data/exam-insights.js)":`시험 ${d.n}회 · 평균 ${d.nq}문항`}</span></h3><b class="small">유형</b>${shareTable(d.kind,KINDS)}<b class="small">출처</b>${shareTable(d.src,SRCS,"#8e44ad")}<b class="small">난이도</b>${shareTable(d.lvl,LVLS,"#1f9d55")}${lostE.length?`<b class="small">잃은 점수 원인</b><table class="mtable">${lostE.map(([k,v])=>`<tr><td>${CA(k).name}</td><td class="bar">${bar(pct(v,d.lostTot),"var(--acc2)")}</td><td class="num">${pct(v,d.lostTot)}%</td></tr>`).join("")}</table>`:""}</div>`; }).join("")}</div>
    <p class="muted small">출처 '모름'이 많으면 비율이 흐려집니다. 시험지를 돌려받은 날 선생님 수업 자료와 대조해 출처를 표시해 두면 다음 학기에 가장 쓸모 있는 기록이 됩니다.</p>`); }

  // ---------- 6. 다음 시험 전략 ----------
  function plan(){ const ex=upcoming(); const rsids=[...new Set(recs().map(r=>r.sid))];
    if(!ex) return render(`${head("plan")}<h1>🧭 다음 시험 전략</h1><div class="box warn">다가오는 시험이 없습니다. <a href="#/schedule">일정·스케줄</a>에서 등록하세요.</div>`);
    const sids=(ex.subjects&&ex.subjects.length?ex.subjects.map(n=>SUBJ_KO[n]).filter(Boolean):SUBJECTS.map(s=>s.id)); const sc=selfCalib();
    render(`${head("plan")}<h1>🧭 ${esc(ex.name)} D-${ex.d} 전략</h1><p class="lead">지난 시험 기록(${recs().length}건)으로 계산한 과목별 계획입니다. 시험을 하나 더 올릴 때마다 다시 계산되고, <a href="#/exam-prep">시험 대비</a>의 D-day 플랜은 아래 <b>단원 우선순위</b> 순서로 배치됩니다.</p>
    ${!rsids.length?`<div class="box warn">아직 시험 기록이 없어 연구 기본값(인출·간격·모의 시험)으로 계획합니다. <a href="#/exam-loop?t=new">지난 시험지를 올리면</a> 우리 학교·내 공부법 기준으로 바뀝니다.</div>`:""}
    ${sc&&Math.abs(sc.bias)>3?`<div class="box">🎯 예상 점수 보정: 지난 시험들에서 예상이 실제보다 평균 ${sc.bias>0?"+":""}${sc.bias}점. 이번 목표는 '느낌'이 아니라 아래 <b>필요 목표율</b>로 점검하세요.</div>`:""}
    ${sids.map(sid=>{ const st=strategy(sid,ex); const start=new Date(ex.date); start.setDate(start.getDate()-st.startD);
      return `<div class="card xl-plan"><h3>${SB(sid).icon} ${SB(sid).name} <span class="muted small">${st.nRec?`기록 ${st.nRec}회`:"기록 없음 — 연구 기본값"}</span></h3>
      <div class="row"><div><div class="muted small">지금 목표율</div><b style="font-size:1.4rem">${st.nowPct}%</b></div><div>→</div><div><div class="muted small">예상 점수</div><b style="font-size:1.4rem">${st.pred}</b></div><div><div class="muted small">목표 ${st.goal}점에 필요한 목표율</div><b style="font-size:1.4rem;color:${st.nowPct>=st.need?"var(--ok)":"var(--acc2)"}">${st.need}%</b></div><div><div class="muted small">시작</div><b>D-${st.startD}</b> <span class="small">(${start.getMonth()+1}/${start.getDate()})</span>${st.lateFail?'<div class="small" style="color:var(--acc2)">지난번 늦게 시작해 목표 미달</div>':""}</div></div>
      <p class="small"><b>공부법 비중</b> ${st.mix.map(m=>`<span class="tag">${esc(MT(m).name)}</span>`).join("")}${st.cut.length?` · <b>줄이기</b> ${st.cut.map(m=>`<span class="tag" style="text-decoration:line-through">${esc(MT(m).name)}</span>`).join("")}`:""}</p>
      ${st.why.length?`<p class="small">${st.why.map(w=>"🧬 "+esc(w)).join("<br>")} <a href="#/exam-loop?t=teacher&s=${sid}">선생님 뇌구조 →</a></p>`:""}
      ${st.rules.length?`<p class="small"><b>시험장 규칙(if-then)</b><br>${st.rules.map(r=>`🔁 ${esc(r.c.rule)} <span class="muted">(${r.c.name} ${r.share}%)</span>`).join("<br>")}</p>`:""}
      <p class="small"><b>단원 우선순위</b> ${st.weights.slice(0,6).map((w,i)=>`<a class="tag" href="#/s/${sid}/${w.u.id}">${i+1}. ${esc(w.u.title.slice(0,22))} · ${w.p}%</a>`).join("")}</p></div>`; }).join("")}
    <p class="muted small">계산식: 예상 점수 = a + b × 시험 범위 평균 목표율(사전 직선 목표율 40%→70점·100%→95점을 가상 관측 2개로 넣고 내 기록으로 최소제곱). 단원 우선순위 = 1 + (1 − 목표율) + 지난 시험에서 그 단원 감점(10점당 +1, 최대 +1).</p>`); }

  // ---------- 7. 갱신 기록 ----------
  function logPage(){ const x=XL(); render(`${head("log")}<h1>📝 학습 방향 갱신 기록</h1><p class="lead">시험을 올릴 때마다 시스템이 스스로 바꾼 것들입니다. 공부법 추가·축소, 시험장 규칙 교체, 시작 시점, 필요 목표율.</p>${x.log.length?x.log.map(g=>`<div class="box"><b>${new Date(g.when).toLocaleString("ko")}</b><br>${g.msgs.map(esc).join("<br>")}</div>`).join(""):'<p class="muted">아직 없습니다.</p>'}`); }

  // ---------- 8. 내보내기 ----------
  function insights(){ const sc=(profile()||{}).school||(D.dailyConfig||{}).school||"school"; const subjects={}; SUBJECTS.forEach(s=>{ const d=dna(s.id); if(d.from!=="local") return; const lost={}; Object.entries(d.lost).forEach(([k,v])=>{ if(CA(k)) lost[k]=d.lostTot?round1(100*v/d.lostTot):0; }); subjects[s.id]={n:d.n,nq:d.nq,kind:d.kind,src:d.src,lvl:d.lvl,lost}; });
    return {schema:1,updated:new Date().toISOString().slice(0,10),schools:{[sc]:{subjects}}}; }
  function dataPage(){ const ins=insights(); const js=`// 학교 출제 경향(문항 본문 없음, 배점 비율만) — #/exam-loop '내보내기'에서 생성. 주간 자동 조사가 과목별 문제 비중(서술형·자료 해석) 보강에 참고한다.\nwindow.DATA = window.DATA || {};\nwindow.DATA.examInsights = ${JSON.stringify(ins,null,1)};\n`;
    render(`${head("data")}<h1>💾 내보내기 · 가져오기</h1>
    <div class="card"><h3>🏫 학교 출제 경향 (공유용)</h3><p class="muted small">문항 본문·점수·이름 없이 <b>배점 비율</b>만 담습니다. 저장소의 <code>data/exam-insights.js</code>를 이 내용으로 바꿔 커밋하면 ① 다른 기기·다른 학생도 '학교 공유 경향'으로 쓰고 ② 주간 자동 조사가 서술형·자료 해석 문제가 많은 과목부터 문제를 보강합니다.</p><pre class="xl-pre">${esc(js)}</pre><button class="btn sm" id="xl-dl-ins">⬇️ exam-insights.js 받기</button></div>
    <div class="card"><h3>🗂 내 시험 기록 백업</h3><p class="muted small">점수·문항 태그·돌아보기 전체(JSON). 시험지 원본 파일은 포함되지 않습니다. 로그인하면 기록은 자동 동기화됩니다.</p><div class="row"><button class="btn sm" id="xl-dl">⬇️ 백업 받기</button><label class="btn sm ghost">⬆️ 백업 가져오기<input id="xl-up" type="file" accept="application/json" hidden></label><span id="xl-dmsg" class="muted small"></span></div></div>`);
    const dl=(name,text,type)=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; a.click(); };
    $("#xl-dl-ins").onclick=()=>dl("exam-insights.js",js,"text/javascript"); $("#xl-dl").onclick=()=>dl(`tad-exam-loop-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(XL(),null,1),"application/json");
    $("#xl-up").onchange=async e=>{ try{ const o=JSON.parse(await e.target.files[0].text()); if(!o||!Array.isArray(o.exams)) throw new Error("형식이 다릅니다"); const x=XL(); const ids=new Set(x.exams.map(z=>z.id)); o.exams.forEach(z=>{ if(!ids.has(z.id)) x.exams.push(z); }); Object.assign(x.goals,o.goals||{}); x.log=[...(o.log||[]),...x.log].slice(0,40); saveXL(x); $("#xl-dmsg").textContent=`${o.exams.length}개 시험을 합쳤습니다.`; }catch(err){ $("#xl-dmsg").textContent="실패: "+err.message; } }; }

  // ---------- 시험 대비 페이지 연동 ----------
  function prepCard(sel,sids){ const has=recs().length; if(sel&&sel.d<0) return `<div class="box ok">📮 <b>시험이 끝났습니다.</b> 돌려받은 시험지를 올리면 공부법 성공률과 다음 시험 계획이 갱신됩니다. <a class="btn sm" href="#/exam-loop?t=new">➕ 시험지 올리기</a></div>`;
    if(!has){ const rows0=sids.map(sid=>{ const tm=teacherModel(sid,teachersOf(sid)[0]); const ar=archetype(tm); const top=SRC_K.map(k=>[k,tm.src[k]]).sort((a,b)=>b[1]-a[1]).slice(0,3); return `<tr><td>${SB(sid).icon} <a href="#/exam-loop?t=teacher&s=${sid}">${SB(sid).name}</a></td><td class="small">${esc(ar.name)}<div class="muted">${esc(tm.level)}</div></td><td class="small">${top.map(([k,v])=>(SRCS.find(z=>z[0]===k)||[k,k])[1].split("(")[0]+" "+v+"%").join(" · ")}</td><td class="small">${esc((((STD.subjects||{})[sid]||{}).core||[])[0]||"")}</td></tr>`; }).join("");
      return `<div class="card"><h3>🧠 과목별 기본 출제 구조·공부법 <span class="muted small">표준 기본값 — 시험지를 올리면 자동 갱신</span></h3><div class="xl-scroll"><table><tr><th>과목</th><th>선생님 유형(추정)</th><th>예상 출처 상위 3</th><th>기본 공부법 1순위</th></tr>${rows0}</table></div><p class="muted small">평가계획(학교알리미)·수업 관찰 설문을 넣으면 바로 바뀌고, <a href="#/exam-loop?t=new">지난 시험지를 올리면</a> 이 선생님의 실제 출제 비율로 덮어씁니다.</p></div>`; }
    const rows=sids.map(sid=>{ const st=strategy(sid,sel); return `<tr><td>${SB(sid).icon} ${SB(sid).name}</td><td class="small"><a href="#/exam-loop?t=teacher&s=${sid}">${esc(st.tar.name)}</a></td><td>${st.nowPct}% → <b>${st.pred}점</b></td><td>${st.need}%</td><td class="small">${st.mix.slice(0,3).map(m=>esc(MT(m).name)).join(" · ")}</td><td class="small">${st.rules[0]?esc(st.rules[0].c.rule):"—"}</td></tr>`; }).join("");
    return `<div class="card"><h3>🔄 지난 시험에서 배운 전략 <a class="small" href="#/exam-loop?t=plan">자세히 →</a></h3><div class="xl-scroll"><table><tr><th>과목</th><th>선생님 유형</th><th>목표율 → 예상</th><th>목표에 필요</th><th>추천 공부법</th><th>시험장 규칙</th></tr>${rows}</table></div><p class="muted small">아래 D-day 플랜의 단원 순서도 '약함 × 지난 시험 감점' 우선순위로 배치했습니다.</p></div>`; }

  function route(p,qs){ const pr=new URLSearchParams(qs||""); const t=pr.get("t")||"home"; if(!profile()) return setup();
    if(t==="new") return newExam(qs); if(t==="view") return view(qs); if(t==="methods") return methods(qs); if(t==="dna") return dnaPage(); if(t==="teacher") return teacherPage(qs); if(t==="school") return schoolPage(qs); if(t==="plan") return plan(); if(t==="log") return logPage(); if(t==="data") return dataPage(); return home(); }
  window.EXAMLOOP={route,prepCard,weightOf,strategy,splitQs,autoMap,methodStats,calib,dna,_fillPts:fillPts};
};
