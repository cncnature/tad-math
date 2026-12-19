/* TAD 공부방 — 고교수학 선행 챕터 (#/hs)
   대상: 2026년 중2 → 2031학년도 수능(2028 체제: 대수·미적분Ⅰ·확률과 통계 공통). 데이터: data/hs-prep.js
   카드(단원) → 핵심정리 · 학습강의 · 유형·패턴 · 문제 · 수능 확률 5탭.
   학습 설계 근거:
   - 풀이 예시를 한 단계씩 여는 '흐리기'(faded worked example: Renkl & Atkinson 2003)
   - 해설 전에 먼저 풀어 보는 인출 연습(Roediger & Karpicke 2006), 틀린 문제는 1·3·7일 뒤 다시(Cepeda et al. 2006)
   - 확신도 표시 후 채점(Koriat 2012) — 확신했는데 틀린 문제를 먼저 복습
   - 패턴 = 신호 → 첫 수 → 함정 (전문가-초보자 차이: Chi, Feltovich & Glaser 1981)
   - 자기 점검 체크리스트(메타인지, Dunlosky et al. 2013) */
window.HSPREP_INIT=function(A){
  const {D,store,render,esc,md,typeset,profile,setup,earnTok,logQ}=A;
  const H=D.hsPrep; if(!H) return;
  const U=H.units, C=Object.fromEntries(H.courses.map(c=>[c.id,c])), byId=Object.fromEntries(U.map(u=>[u.id,u]));
  const M=s=>md(String(s==null?"":s));
  const DAY=864e5, GAPS=(window.LEARN&&window.LEARN.GAPS)||[1,3,7,14,30];

  // ---------- 기록 ----------
  const get=()=>store.get("hsprep",{p:{},c:{}}); const put=v=>store.set("hsprep",v);
  const pkey=(u,i)=>u.id+"#"+i;
  function solved(u){ const S=get(); return u.problems.filter((q,i)=>(S.p[pkey(u,i)]||{}).ok).length; }
  function pct(u){ const S=get(); const pr=u.problems.length?solved(u)/u.problems.length:0; const ck=u.check.length?((S.c[u.id]||[]).length/u.check.length):0; return Math.round(100*(0.8*pr+0.2*ck)); }
  function due(u){ const S=get(); return u.problems.some((q,i)=>{ const r=S.p[pkey(u,i)]; return r&&r.next&&r.next<=Date.now(); }); }
  function record(u,i,ok,conf){ const S=get(); const k=pkey(u,i); const r=S.p[k]||{n:0,st:0}; r.n++; if(ok){ r.ok=1; r.st=(r.st||0)+1; r.next=r.st>GAPS.length?0:Date.now()+GAPS[r.st-1]*DAY; } else { r.ok=0; r.st=0; r.next=Date.now()+DAY; if(conf==="sure") r.ill=(r.ill||0)+1; } r.t=Date.now(); S.p[k]=r; put(S);
    try{ logQ("hs:"+u.id,i,ok,conf==="sure"?2:conf==="maybe"?1:0); if(ok) earnTok(conf==="sure"?3:2,"고교 선행"); }catch(e){} }

  // ---------- 공통 조각 ----------
  const bar=(v,col)=>`<div class="cbar"><i style="width:${Math.max(0,Math.min(100,v))}%;${col?`background:${col}`:""}"></i></div>`;
  const stars=n=>"★".repeat(n||1)+"☆".repeat(3-(n||1));
  const csatVal=u=>u.csat.direct?u.csat.prob:u.csat.use;
  const csatLabel=u=>u.csat.direct?`수능 직접 ${u.csat.prob}%`:u.csat.use?`수능 간접 ${u.csat.use}%`:"수능 범위 밖";
  const gauge=(v,col,label,sub)=>{ const a=Math.PI*(1-v/100), x=60+50*Math.cos(a), y=60-50*Math.sin(a); return `<svg viewBox="0 0 120 72" class="hs-gauge" role="img" aria-label="${esc(label)} ${v}%"><path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="var(--line)" stroke-width="10" stroke-linecap="round"/>${v>0?`<path d="M10 60 A50 50 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/>`:""}<text x="60" y="54" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">${v}%</text><text x="60" y="70" text-anchor="middle" font-size="8" fill="var(--muted)">${esc(sub||"")}</text></svg>`; };
  const src=list=>`<p class="muted small">근거: ${(list||[]).map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(" · ")}</p>`;
  const TABS=[["core","📌 핵심정리"],["lecture","🎓 학습강의"],["pattern","🧭 유형·패턴"],["prob","✏️ 문제"],["csat","🎯 수능 확률"]];

  function card(u){ const c=C[u.course]; const p=pct(u); const v=csatVal(u);
    return `<a class="card link hs-card" href="#/hs/u/${u.id}" style="--c:${c.col}">
      <div class="hs-top"><span class="hs-ico">${u.icon}</span><span class="tag" style="border-color:${c.col};color:${c.col}">${esc(c.name)}</span>${due(u)?'<span class="tag warn">복습할 때</span>':""}</div>
      <h3>${u.no}. ${esc(u.title)}</h3>
      <p class="small hs-core1">${esc(u.why)}</p>
      <div class="hs-meter"><span class="small">${esc(csatLabel(u))}</span><div class="cbar"><i style="width:${v}%;background:${u.csat.direct?c.col:"#9aa7bd"}"></i></div></div>
      <div class="row small muted" style="gap:8px;flex-wrap:wrap"><span>⏱ ${u.hours}시간</span><span>🗓 ${esc(u.when)}</span><span>✏️ ${solved(u)}/${u.problems.length}</span>${u.csat.direct?`<span>예상 ${esc(u.csat.n)}문항</span>`:""}</div>
      ${bar(p,c.col)}<span class="muted small">학습 ${p}%</span></a>`; }

  // ---------- 홈 ----------
  function home(qs){ if(!profile()) return setup(); const f=new URLSearchParams(qs||"").get("c")||"";
    const list=U.filter(u=>!f||u.course===f); const done=Math.round(U.reduce((s,u)=>s+pct(u),0)/U.length);
    const direct=U.filter(u=>u.csat.direct); const tot=direct.reduce((s,u)=>s+(+String(u.csat.n).split("~")[0]),0);
    render(`<div class="lhead"><div class="eyebrow">고교수학 선행 · 2022 개정 · 갱신 ${esc(H.updated)}</div>
      <h1>🚀 고교수학 선행 — 수능 패턴으로 미리 보기</h1>
      <p class="lead">현 중2 가 치를 <b>2031학년도 수능</b>은 2028 체제(선택과목 없음)로 <b>대수 · 미적분Ⅰ · 확률과 통계</b>를 모두 공통으로 봅니다. 고1 공통수학은 수능 직접 범위가 아니지만 그 문항을 푸는 도구입니다. 카드를 누르면 핵심정리 → 학습강의 → 유형·패턴 → 문제 → 수능 출제 확률 순으로 공부합니다.</p></div>
    <div class="grid hs-sum">
      <div class="card"><b>📝 수능 수학</b><p class="small">30문항 · 100분 · 단답형 9 (2028 체제 현행 유지)</p></div>
      <div class="card"><b>🎯 출제 과목</b><p class="small">대수 · 미적분Ⅰ · 확률과 통계 (미적분Ⅱ·기하 제외)</p></div>
      <div class="card"><b>📈 내 진도</b>${bar(done)}<p class="small">전체 ${done}% · 직접 출제 단원 ${direct.length}개 (최소 예상 ${tot}문항 이상)</p></div>
    </div>
    <div class="pill-row">${[["","전체"],...H.courses.map(c=>[c.id,c.name])].map(([k,t])=>`<a class="pill ${k===f?"on":""}" href="#/hs${k?"?c="+k:""}">${esc(t)}</a>`).join("")}</div>
    ${(f?[C[f]]:H.courses).map(c=>{ const us=list.filter(u=>u.course===c.id); if(!us.length) return ""; return `<h2 class="hs-ch" style="--c:${c.col}">${esc(c.name)} <span class="muted small">${esc(c.grade)} · 수능 ${esc(c.csat)}</span></h2><p class="muted small">${esc(c.desc)}</p><div class="grid">${us.map(card).join("")}</div>`; }).join("")}
    <h2>🗓 현 중2 선행 로드맵</h2>
    <div class="hs-plan">${H.plan.map(p=>`<div class="hs-step"><span class="hs-dot"></span><div><b>${esc(p.when)}</b> — ${esc(p.what)}<div class="row" style="gap:4px;flex-wrap:wrap;margin:4px 0">${p.units.map(id=>`<a class="tag" href="#/hs/u/${id}">${byId[id].icon} ${esc(byId[id].title)}</a>`).join("")}${!p.units.length?'<a class="tag" href="#/csat">🎯 수능 전략 센터</a>':""}</div><p class="muted small">💡 ${esc(p.tip)}</p></div></div>`).join("")}</div>
    <h2>🎯 2028 체제 수능 출제 지도 (추정)</h2>
    <div class="card" style="overflow-x:auto"><table class="tbl"><thead><tr><th>단원</th><th>과목</th><th>매년 출제</th><th>예상 문항</th><th>번호대</th><th>배점</th></tr></thead><tbody>${U.filter(u=>u.course!=="adv").map(u=>`<tr class="${u.csat.direct?"hl":""}"><td><a href="#/hs/u/${u.id}">${u.icon} ${esc(u.title)}</a></td><td>${esc(C[u.course].name)}</td><td>${u.csat.direct?`<b>${u.csat.prob}%</b>`:`간접 ${u.csat.use}%`}</td><td>${esc(u.csat.n)}</td><td class="small">${esc(u.csat.no)}</td><td class="small">${esc(u.csat.diff)}</td></tr>`).join("")}</tbody></table>
      <p class="muted small">'매년 출제'는 2022~2027학년도 수능에서 같은 내용(현행 수학Ⅰ·Ⅱ·확률과 통계)이 해마다 1문항 이상 나온 실적, '간접'은 직접 출제는 없지만 풀이 도구로 쓰인 비율의 추정입니다. 과목별 문항 수는 평가원이 공개하지 않았으므로 약 10문항씩으로 추정했고, 주간 자동 조사가 발표를 보고 갱신합니다.</p></div>
    <div class="box">학습 순서: <b>핵심정리</b>(3분) → <b>학습강의</b>(예시 풀이를 한 단계씩 열기) → <b>유형·패턴</b>(신호 → 첫 수 → 함정) → <b>문제</b>(기본 → 실력 → 수능형, 확신도 표시 후 채점, 틀리면 다음 날 다시) → <b>수능 확률</b>로 우선순위 확인. 근거: 풀이 흐리기(Renkl & Atkinson 2003), 인출 연습(Roediger & Karpicke 2006), 간격 반복(Cepeda 2006), 확신도 보정(Koriat 2012).</div>
    ${src(H.src)}`); }

  // ---------- 단원 ----------
  function unit(id,qs){ if(!profile()) return setup(); const u=byId[id]; if(!u) return A.notFound(); const c=C[u.course];
    const t=new URLSearchParams(qs||"").get("t")||"core"; const i=U.indexOf(u), prev=U[i-1], next=U[i+1];
    const head=`<div class="lhead hs-head" style="--c:${c.col}"><div class="eyebrow"><a href="#/hs">고교수학 선행</a> › ${esc(c.name)} · ${esc(c.grade)}</div>
      <h1>${u.icon} ${u.no}. ${esc(u.title)}</h1><p class="lead">${esc(u.why)}</p>
      <div class="row small" style="gap:6px;flex-wrap:wrap;margin-top:8px"><span class="tag">🔗 중학 연결: ${esc(u.link)}</span><span class="tag">⏱ ${u.hours}시간</span><span class="tag">🗓 권장 ${esc(u.when)}</span><span class="tag ${u.csat.direct?"ok":""}">${esc(csatLabel(u))}</span></div></div>
      <div class="pill-row noprint">${TABS.map(([k,n])=>`<a class="pill ${k===t?"on":""}" href="#/hs/u/${u.id}?t=${k}">${n}</a>`).join("")}</div>`;
    const foot=`<div class="row" style="justify-content:space-between;margin-top:18px">${prev?`<a class="btn ghost" href="#/hs/u/${prev.id}?t=${t}">← ${esc(prev.title)}</a>`:"<span></span>"}<a class="btn ghost" href="#/hs">🗂 카드 목록</a>${next?`<a class="btn ghost" href="#/hs/u/${next.id}?t=${t}">${esc(next.title)} →</a>`:"<span></span>"}</div>`;
    let body="";
    if(t==="core"){ const ck=get().c[u.id]||[];
      body=`<div class="card csat-key"><h3>📌 핵심정리 — 이것만은 반드시</h3><ol>${u.core.map(x=>`<li>${M(x)}</li>`).join("")}</ol></div>
      <div class="grid"><div class="card"><h3>⚠️ 자주 하는 실수</h3><ul class="bul">${u.traps.map(x=>`<li>${M(x)}</li>`).join("")}</ul></div>
      <div class="card"><h3>✅ 자기 점검</h3><p class="muted small">말로 설명할 수 있으면 체크하세요(학습 점수 20%).</p>${u.check.map((x,k)=>`<label class="hs-ck"><input type="checkbox" data-k="${k}" ${ck.includes(k)?"checked":""}> ${esc(x)}</label>`).join("")}</div></div>
      <div class="row" style="margin-top:10px"><a class="btn" href="#/hs/u/${u.id}?t=lecture">🎓 강의로 →</a><a class="btn ghost" href="#/hs/u/${u.id}?t=prob">✏️ 바로 문제</a></div>`; }
    else if(t==="lecture"){
      body=u.lecture.map((s,k)=>`<div class="card hs-lec"><h3>${M(s.h)}</h3><p>${M(s.b)}</p>${s.ex?`<div class="box hs-ex" data-k="${k}"><b>예제</b> ${M(s.ex.q)}<ol class="hs-sol">${s.ex.sol.map((x,j)=>`<li class="${j?"hide":""}">${M(x)}</li>`).join("")}</ol><div class="row"><button class="btn sm ghost hs-step" data-k="${k}">다음 단계 보기</button><span class="muted small">답: <span class="hs-ans hide">${M(s.ex.ans)}</span></span></div></div>`:""}</div>`).join("")+
      `<div class="card"><h3>🎬 더 깊이 — 사이트의 개념 학습·모션 강의</h3><div class="row" style="gap:6px;flex-wrap:wrap">${u.study.map(s=>`<a class="btn sm ghost" href="#/study/${s[0]}/${s[1]}">📘 ${esc(s[2])}</a>`).join("")}</div><p class="muted small">각 소단원 페이지에는 판서·모션 강의, 공식 카드, 생성 문제가 있습니다.</p></div>`; }
    else if(t==="pattern"){ const P=(D.csatPatterns||[]);
      body=`<p class="muted">풀이를 외우지 말고 <b>신호 → 첫 수</b>를 외우세요. 문제를 보자마자 '어떤 패턴인지' 떠오르는 것이 수능형 실력입니다.</p>
      <div class="grid">${u.patterns.map(p=>`<div class="card hs-pat"><div class="row" style="justify-content:space-between"><h3>${esc(p.name)}</h3><span title="출제 빈도">${stars(p.stars)}</span></div><p><span class="tag">🚦 신호</span> ${M(p.signal)}</p><p><span class="tag ok">✋ 첫 수</span> ${M(p.first)}</p><p><span class="tag warn">🕳 함정</span> ${M(p.trap)}</p></div>`).join("")}</div>
      ${u.csatP.length?`<h3>🎯 수능 전략 센터의 같은 갈래 패턴 (동형 문제·판서 해설)</h3><div class="row" style="gap:6px;flex-wrap:wrap">${u.csatP.map(id=>{ const x=P.find(p=>p.id===id); return x?`<a class="btn sm ghost" href="#/csat/p/${id}">🧭 ${esc(x.name)}</a>`:""; }).join("")}${(D.csatHard||[]).filter(h=>u.csatP.includes(h.pattern)).map(h=>`<a class="btn sm ghost" href="#/csat/hard/${h.id}">🔥 ${esc(h.name||h.title||h.id)}</a>`).join("")}</div>`:""}`; }
    else if(t==="prob"){ const S=get();
      body=`<p class="muted">기본 → 실력 → 수능형 순서. 답하기 전에 확신도를 고르세요. 틀린 문제는 다음 날, 맞힌 문제는 1·3·7일 간격으로 다시 나옵니다.</p>`+u.problems.map((q,k)=>{ const r=S.p[pkey(u,k)]; const lvc=q.lv==="수능형"?"warn":q.lv==="실력"?"":"ok";
        return `<div class="card hs-q" id="hq${k}" data-k="${k}"><div class="row" style="justify-content:space-between"><span><span class="tag ${lvc}">${esc(q.lv)}</span> <b>문제 ${k+1}</b></span><span class="small muted">${r?(r.ok?"⭕ 맞힘":"❌ 다시")+(r.next&&r.next<=Date.now()?" · 복습할 때":""):""}</span></div>
        <div class="q">${M(q.q)}</div>
        <div class="row" style="margin:8px 0;gap:6px"><span class="muted small">확신도:</span>${[["sure","확신"],["maybe","애매"],["guess","찍음"]].map(([c2,n])=>`<button class="pill cf" data-c="${c2}">${n}</button>`).join("")}${q.hint?`<button class="pill hs-hint">💡 힌트</button>`:""}</div>
        ${q.hint?`<p class="small hs-hintx hide">💡 ${M(q.hint)}</p>`:""}
        ${q.opts?`<div class="opts">${q.opts.map((o,j)=>`<button class="opt" data-j="${j}">${"①②③④⑤"[j]} ${M(o)}</button>`).join("")}</div>`:`<div class="row"><input class="sa" placeholder="답 입력" style="max-width:200px"><button class="btn sm sab">채점</button></div>`}
        <div class="fb"></div><ol class="hs-sol hide">${q.sol.map(x=>`<li>${M(x)}</li>`).join("")}</ol></div>`; }).join("")+
      `<div class="row" style="margin-top:8px"><a class="btn ghost" href="#/hs/u/${u.id}?t=csat">🎯 이 단원의 수능 확률 →</a>${u.csatP.length?`<a class="btn ghost" href="#/csat/drill">🔀 수능 패턴 섞어 풀기</a>`:""}</div>`; }
    else if(t==="csat"){ const cs=u.csat;
      const share=H.courses.filter(x=>x.csat==="직접").map(x=>[x,U.filter(y=>y.course===x.id)]);
      body=`<div class="grid"><div class="card hs-gcard"><h3>${cs.direct?"매년 출제 확률":"간접 활용률"}</h3>${gauge(csatVal(u),cs.direct?c.col:"#9aa7bd",cs.direct?"매년 출제":"간접",cs.direct?"2022~2027 수능 실적 기반":"도구로 쓰이는 비율(추정)")}</div>
        <div class="card"><h3>📋 출제 정보</h3><table class="tbl"><tbody><tr><th>예상 문항 수</th><td>${esc(cs.n)}</td></tr><tr><th>번호대</th><td>${esc(cs.no)}</td></tr><tr><th>배점·난이도</th><td>${esc(cs.diff)}</td></tr><tr><th>수능 범위</th><td>${cs.direct?"직접 출제":"직접 출제 아님"}</td></tr></tbody></table></div></div>
      <div class="box">${esc(cs.note)}</div>
      <h3>📊 2028 체제 수학 30문항 과목별 예상 구성 (추정)</h3><div class="card">${share.map(([x,us])=>{ const n=us.reduce((s,y)=>s+(+String(y.csat.n).split("~").pop()),0); return `<div class="hs-share"><b style="color:${x.col}">${esc(x.name)}</b> <span class="muted small">약 10문항</span><div class="hs-sbar">${us.map(y=>{ const w=+String(y.csat.n).split("~").pop(); return `<a href="#/hs/u/${y.id}" style="flex:${w};background:${x.col};${y.id===u.id?"outline:3px solid var(--ink);":""}" title="${esc(y.title)} ${esc(y.csat.n)}문항">${y.icon} ${esc(y.title.split(" ")[0])} ${esc(y.csat.n)}</a>`; }).join("")}</div></div>`; }).join("")}<p class="muted small">막대 길이는 단원별 예상 문항 수의 상한 비율입니다. 실제 배분은 해마다 달라집니다.</p></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><a class="btn" href="#/csat">🎯 수능 전략 센터</a><a class="btn ghost" href="#/csat/trend">📈 경향·제도 변화</a><a class="btn ghost" href="#/csat/hard">🔥 고난도 해부</a><a class="btn ghost" href="#/patterns">🧭 수능 패턴 도감</a></div>${src(H.src.slice(1))}`; }
    render(head+body+foot); bind(u,t); }

  function bind(u,t){ const $$=s=>[...document.querySelectorAll(s)];
    $$(".hs-ck input").forEach(cb=>cb.onchange=()=>{ const S=get(); const a=new Set(S.c[u.id]||[]); cb.checked?a.add(+cb.dataset.k):a.delete(+cb.dataset.k); S.c[u.id]=[...a]; put(S); });
    $$(".hs-step").forEach(b=>b.onclick=()=>{ const box=b.closest(".hs-ex"); const h=box.querySelector(".hs-sol li.hide"); if(h) h.classList.remove("hide"); if(!box.querySelector(".hs-sol li.hide")){ box.querySelector(".hs-ans").classList.remove("hide"); b.disabled=true; b.textContent="풀이 끝"; } });
    $$(".hs-q").forEach(card=>{ const k=+card.dataset.k, q=u.problems[k]; let conf=null, doneQ=false;
      card.querySelectorAll(".cf").forEach(b=>b.onclick=()=>{ conf=b.dataset.c; card.querySelectorAll(".cf").forEach(x=>x.classList.toggle("on",x===b)); });
      const hb=card.querySelector(".hs-hint"); if(hb) hb.onclick=()=>card.querySelector(".hs-hintx").classList.remove("hide");
      const finish=ok=>{ if(doneQ) return; doneQ=true; record(u,k,ok,conf||"maybe"); const ans=q.opts?("①②③④⑤"[q.a]+" "+q.opts[q.a]):q.a;
        card.querySelector(".fb").innerHTML=`<p class="${ok?"ok":"bad"}"><b>${ok?"⭕ 정답":"❌ 오답"}</b> — 정답: ${M(ans)}${!ok&&conf==="sure"?" · <b>확신했는데 틀린 문제</b>: 내일 가장 먼저 복습합니다.":""}</p>`;
        card.querySelector(".hs-sol").classList.remove("hide"); typeset(); };
      if(q.opts) card.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(doneQ) return; const j=+b.dataset.j; card.querySelectorAll(".opt").forEach(x=>{ x.disabled=true; if(+x.dataset.j===q.a) x.classList.add("ok"); }); if(j!==q.a) b.classList.add("bad"); finish(j===q.a); });
      else { const inp=card.querySelector(".sa"), go=()=>{ const v=inp.value.trim(); if(!v) return; finish(norm(v)===norm(q.a)); inp.disabled=true; }; card.querySelector(".sab").onclick=go; inp.onkeydown=e=>{ if(e.key==="Enter") go(); }; } }); }
  const norm=s=>String(s).replace(/\s+/g,"").replace(/[−–]/g,"-").replace(/^\+/,"").replace(/^(-?)0+(\d)/,"$1$2").toLowerCase();

  function route(r,p,qs){ if(r!=="hs") return false; if(!p[1]) home(qs); else if(p[1]==="u"&&p[2]) unit(p[2],qs); else A.notFound(); return true; }
  window.HSPREP={route,pct,units:U};
};
