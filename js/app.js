/* TAD 공부방 — 단일 페이지 앱 (해시 라우터). 빌드 도구 없이 GitHub Pages 에서 그대로 동작합니다. */
(function(){
  const D = window.DATA, $ = s=>document.querySelector(s), main = $("#main");
  // 학년 체계 (2022 개정): 중1 ~ 고3. 순서가 곧 학습 순서.
  const G = { m11:"중1-1", m12:"중1-2", m21:"중2-1", g22:"중2-2", g31:"중3-1", g32:"중3-2", h11:"고1 공통수학1", h12:"고1 공통수학2", h2a:"고2 대수", h2c:"고2 미적분Ⅰ", h2p:"고2 확률과 통계", h3c:"고3 미적분Ⅱ", h3g:"고3 기하" };
  const GORDER = Object.keys(G); const gradeRank = g=>GORDER.indexOf(g);
  const BAND = { m11:"중학교", m12:"중학교", m21:"중학교", g22:"중학교", g31:"중학교", g32:"중학교", h11:"고등학교", h12:"고등학교", h2a:"고등학교", h2c:"고등학교", h2p:"고등학교", h3c:"고등학교", h3g:"고등학교" };
  D.curriculum.grades = G;
  window.MERGE.apply(D,{textbooks:(()=>{ try{ return (JSON.parse(localStorage.getItem("imm:me")||"null")||{}).textbooks||{}; }catch(e){ return {}; } })()}); D.curriculum.units.sort((a,b)=>gradeRank(a.grade)-gradeRank(b.grade));
  // 시험 문항 그림·보기(data/exam-figs.js): 학교 시험 필수 문제 + 수능 패턴 도감
  (D.schoolExams||[]).forEach(e=>e.items.forEach((it,i)=>{ const x=(D.schoolExamExtra||{})[e.grade+":"+e.term+":"+i]; if(!x) return; Object.assign(it,x); if(it.opts&&it.opts.length===5){ const k=(i*2+e.grade.length+(e.term==="mid"?0:e.term==="final"?3:1))%5; it.opts=it.opts.map((_,j)=>it.opts[(j+k)%5]); it.a=(it.a-k+5)%5; } }));
  (D.suneung?D.suneung.patterns:[]).forEach(x=>{ const f=(D.patternFigs||{})[x.id]; if(f) Object.assign(x,f); });
  // 공식이 태어나는 이야기(data/stories-*.js): 아직 없는 소단원에 붙임
  D.curriculum.units.forEach(u=>u.lessons.forEach(l=>{ if(!l.story&&(D.stories||{})[l.id]) l.story=D.stories[l.id]; }));
  // 2차 심화(data/deepen-*.js): 오개념·출제 포인트·심화 퀴즈를 기존 항목 뒤에 이어 붙임
  D.curriculum.units.forEach(u=>u.lessons.forEach(l=>{ const d=(D.deepen||{})[l.id]; if(!d) return; if(d.pitfalls) l.pitfalls=[...(l.pitfalls||[]),...d.pitfalls]; if(d.points) l.points=[...(l.points||[]),...d.points]; if(d.quiz) l.quiz=[...l.quiz,...d.quiz]; if(d.concept) l.concept=[...l.concept,...d.concept]; }));
  const GCOL = g=>({m11:"m1",m12:"m1",m21:"m21",g22:"g22",g31:"g31",g32:"g32",h11:"h1",h12:"h1",h2a:"h2",h2c:"h2",h2p:"h2",h3c:"h3",h3g:"h3"})[g]||g; // 색상용 열 id
  const lessonsAll = []; D.curriculum.units.forEach(u=>u.lessons.forEach(l=>lessonsAll.push({...l, unit:u.id, grade:u.grade, unitTitle:u.title})));
  const byLesson = id=>lessonsAll.find(l=>l.id===id);
  const byUnit = id=>D.curriculum.units.find(u=>u.id===id);
  const byFormula = id=>D.formulas.find(f=>f.id===id);
  const nodeOf = id=>D.roadmap.nodes.find(n=>n.id===id);
  const lessonsOfNode = id=>lessonsAll.filter(l=>l.node===id);

  // ---------- 저장소 (브라우저 로컬) ----------
  const store = {
    get(k,d){ if(window.LEARN&&window.LEARN.owns(k)) return window.LEARN.legacyGet(k,d); try{ return JSON.parse(localStorage.getItem("imm:"+k)) ?? d; }catch(e){ return d; } },
    set(k,v){ if(window.LEARN&&window.LEARN.owns(k)) return window.LEARN.legacySet(k,v); try{ localStorage.setItem("imm:"+k, JSON.stringify(v)); if(k!=="theme"&&window.SYNC) window.SYNC.onChange(); }catch(e){} }
  };

  // ---------- 유틸 ----------
  const esc = s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const MF = t=>(window.MF||(x=>x))(esc(t));
  const md = s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/==(.+?)==/g,'<mark class="hl">$1</mark>').replace(/!!(.+?)!!/g,'<span class="kw">$1</span>');
  // 긴 공식(세미콜론·쉼표로 나열된 식)은 줄을 나눠 표시 — 좁은 화면 대비
  const texCard = t=>{ t=String(t); let parts=null;
    if(/;/.test(t)) parts=t.split(/\s*;\s*/);
    else if(/,\s*\\q?quad/.test(t)) parts=t.split(/,\s*\\q?quad\s*/).map((x,i,a)=>i<a.length-1?x+",":x);
    else if(t.length>48&&/,\\? /.test(t)){ const sp=t.split(/,\\? (?![^{]*\})/); if(sp.length>=2&&sp.every(x=>x.length<=48)) parts=sp.map((x,i)=>i<sp.length-1?x+",":x); }
    if(!parts&&t.length>36){ // 괄호 밖의 + − 앞에서 45자 안팎으로 나누기
      const toks=[]; let d=0,cur=""; for(const ch of t){ if(ch==="{"||ch==="(") d++; if(ch==="}"||ch===")") d--; if(d===0&&(ch==="+"||ch==="-")&&cur.length>12){ toks.push(cur); cur=""; } cur+=ch; } toks.push(cur);
      if(toks.length>=2){ parts=[]; let line=""; toks.forEach(tk=>{ if(line&&(line+tk).length>32){ parts.push(line); line=tk; } else line+=tk; }); parts.push(line); if(parts.length<2) parts=null; }
    }
    if(!parts||parts.length<2) return esc(t); return esc("\\begin{gathered}"+parts.join("\\\\")+"\\end{gathered}"); };
  const tag = g=>`<span class="tag ${GCOL(g)}">${G[g]||({m1:"중1",m21:"중2-1",h1:"고1",h2:"고2",h3:"고3"})[g]||g}</span>`;
  const ico = (code,cls="ico")=>`<img class="${cls}" src="assets/openmoji/${code}.svg" alt="" loading="lazy">`;
  const UNIT_ICON={u1:"1F53A",u2:"1F7E6",u3:"1F5FA",u4:"1F4D0",u5:"1F3B2",u6:"1F522",u7:"2716",u8:"1F9EE",u9:"1F4C8",u10:"1F3D4",u11:"2B55",u12:"1F4CA",m1u1:"1F9E9",m1u2:"1F321",m1u3:"1F524",m1u4:"2696",m1u5:"1F4CD",m1u6:"1F4CF",m1u7:"1F536",m1u8:"1F9CA",m1u9:"1F4CA",m2u1:"267B",m2u2:"1F522",m2u3:"2696",m2u4:"1F500",m2u5:"1F4C8",h1u1:"1F9EE",h1u2:"1F9EC",h1u3:"1F3B2",h1u4:"1F5C2",h1u5:"1F4CD",h1u6:"1F300",h1u7:"1F517",h2u1:"1F4C8",h2u2:"1F3A1",h2u3:"1F9F1",h2u4:"267E",h2u5:"1F3CE",h2u6:"1F30A",h2u7:"1F3B2",h2u8:"1F4CA",h3u1:"267E",h3u2:"1F680",h3u3:"1F30A",h3u4:"1FA90",h3u5:"27A1",h3u6:"1F9CA"};
  const SEC_ICON={study:"1F4D8",roadmap:"1F5FA",formulas:"1F4D0",bridge:"1F517",mix:"1F500",eco:"1F310",diag:"1F9ED",lab:"1F52C",slides:"1F39E",play:"1F3AE",concepts:"1F4D6",recall:"1F9E0",exam:"1F4DD",life:"1F30D",people:"1F3DB",notes:"1F4D2"};
  function typeset(){ if(window.renderMathInElement) renderMathInElement(main,{delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false}],throwOnError:false}); fitFormulas(); setTimeout(fitFormulas,250); }
  // 좁은 화면에서 긴 수식이 잘리지 않도록 글자 크기를 자동으로 줄인다 (최소 60%), 그래도 넘치면 가로 스크롤
  function fitFormulas(){ main.querySelectorAll(".formula").forEach(box=>{ const k=box.querySelector(".katex-display")||box.querySelector(".katex"); if(!k) return; box.style.fontSize=""; const cs=getComputedStyle(box); const avail=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight); const need=k.scrollWidth||k.getBoundingClientRect().width; if(avail>0&&need>avail){ const r=Math.max(0.68,avail/need*0.96); box.style.fontSize=(parseFloat(cs.fontSize)*r)+"px"; } }); }
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>setTimeout(fitFormulas,50));
  window.addEventListener("resize",()=>{ clearTimeout(window.__fitT); window.__fitT=setTimeout(fitFormulas,150); });
  function render(html){ main.innerHTML = html; window.scrollTo(0,0); typeset(); document.querySelectorAll("details.more[open]").forEach(d=>d.removeAttribute("open")); }
  const shuffle = a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
  const rnd = (a,b)=>a+Math.floor(Math.random()*(b-a+1));

  // 개념 지도 그래프 유틸
  const preds = id=>D.roadmap.edges.filter(e=>e[1]===id).map(e=>e[0]);
  const succs = id=>D.roadmap.edges.filter(e=>e[0]===id).map(e=>e[1]);
  function ancestors(id,set=new Set()){ preds(id).forEach(p=>{ if(!set.has(p)){ set.add(p); ancestors(p,set);} }); return set; }
  function descendants(id,set=new Set()){ succs(id).forEach(p=>{ if(!set.has(p)){ set.add(p); descendants(p,set);} }); return set; }

  // ---------- 퀴즈 공통 ----------
  function quizHtml(items, key, base){
    return items.map((q,i)=>`<div class="quiz ${base!=null?"gen":""}" data-key="${key}" data-i="${base!=null?base+"-"+i:i}" data-a="${q.a}" data-q="${esc(q.q.replace(/\*\*/g,""))}">
      <span class="qn">Q${i+1}${i>=2&&base==null?' <em>심화</em>':''}${q.tag?` <em>${q.tag}</em>`:''}${base==null&&key.startsWith("lesson:")&&byLesson(key.slice(7))?` <code class="tcode">${typeCode(byLesson(key.slice(7)),i)}</code>`:''}</span> ${md(q.q)}
      <div class="conf" title="답을 고르기 전에 '얼마나 확신하는지' 를 먼저 표시하세요 — 찍어서 맞힌 것과 확신하고 틀린 것을 구분합니다"><span>확신</span>${[["3","😎 확실"],["2","🤔 반반"],["1","🎲 찍음"]].map(([c,n])=>`<button type="button" data-c="${c}">${n}</button>`).join("")}</div>
      <div class="opts">${q.opts.map((o,j)=>`<button data-j="${j}">${["①","②","③","④"][j]} ${md(o)}</button>`).join("")}</div>
      <div class="exp" hidden>${md(q.exp||"")}</div></div>`).join("");
  }
  // 확신도: 답 고르기 전 선택(Koriat 2012 · Dunlosky & Rawson 2012 — 확신·정오 4분면으로 '착각' 과 '운' 을 가른다)
  main.addEventListener("click", e=>{ const cb=e.target.closest(".quiz .conf button"); if(!cb) return; const q=cb.closest(".quiz"); if(q.dataset.done) return; q.querySelectorAll(".conf button").forEach(x=>x.classList.toggle("on",x===cb)); q.dataset.c=cb.dataset.c; });
  const CAL_LABEL={ill:"착각(확신+오답)",lucky:"운(찍음·반반+정답)",sure:"안정(확실+정답)",miss:"미학습(찍음·반반+오답)"};
  const calOf=(ok,c)=>c==null?null:(ok?(c===3?"sure":"lucky"):(c===3?"ill":"miss"));
  function calStats(days){ const L=store.get("qlog",[]).filter(x=>x.c!=null&&(!days||Date.now()-x.t<days*864e5)); const n={sure:0,lucky:0,ill:0,miss:0}; const ill=[]; L.forEach(x=>{ const k=calOf(!!x.ok,x.c); if(!k) return; n[k]++; if(k==="ill") ill.push(x); }); const tot=L.length; return {n,tot,ill,rate:tot?Math.round(100*(n.sure+n.miss)/tot):null}; }
  main.addEventListener("click", e=>{
    const b = e.target.closest(".quiz .opts button"); if(!b) return;
    const q = b.closest(".quiz"); if(q.dataset.a===undefined||q.dataset.done) return; q.dataset.done=1;
    const ok = Number(b.dataset.j)===Number(q.dataset.a);
    b.classList.add(ok?"ok":"bad"); q.querySelector(`.opts button[data-j="${q.dataset.a}"]`).classList.add("ok");
    q.querySelector(".exp").hidden=false;
    if(!q.dataset.key.startsWith("gen:")){ const prog = store.get("quiz",{}); const first=!(q.dataset.key+"#"+q.dataset.i in prog); prog[q.dataset.key+"#"+q.dataset.i]=ok; store.set("quiz",prog); if(ok&&first&&q.dataset.key.startsWith("lesson:")){ earnTok(2,"퀴즈 정답"); const l=byLesson(q.dataset.key.slice(7)); if(l){ const m=mastery(l); const dn=store.get("tokDone",{}); if(m.pct>=100&&!dn[l.id]){ dn[l.id]=1; store.set("tokDone",dn); earnTok(10,l.title+" 목표 달성"); } } } }
    else if(ok) earnTok(1,"생성 문제 정답",{genCap:true});
    const conf=q.dataset.c?+q.dataset.c:null; logQ(q.dataset.key,q.dataset.i,ok,conf); q.querySelectorAll(".conf button").forEach(x=>x.disabled=true);
    { const ck=calOf(ok,conf); const msg={ill:"⚠️ <b>확신했는데 틀림</b> — 계산 실수가 아니라면 개념을 반대로 알고 있을 가능성이 큽니다. 이 소단원의 '오개념' 탭을 지금 읽고, 오답 노트에 '개념 오류' 로 태그하세요.",lucky:"🎲 <b>맞혔지만 확신이 없었음</b> — 점수는 받았지만 시험에서는 흔들립니다. 풀이를 읽고 '왜 이 답인지' 한 줄로 말해 보세요. 재출제 대상으로 기록됩니다.",miss:"📘 <b>몰라서 틀림</b> — 정상입니다. '핵심 개념 → 왜 그런지 → 예제' 순서로 돌아가면 됩니다.",sure:"✅ <b>확신하고 맞힘</b> — 안정 구간. 이런 문제는 복습 간격을 늘려도 됩니다."}[ck]; if(msg){ const d=document.createElement("p"); d.className="cal-fb "+ck; d.innerHTML=msg; q.querySelector(".exp").insertAdjacentElement("afterend",d); } }
    if(q.dataset.key.startsWith("gen:")){ const l=byLesson(q.dataset.key.slice(4)); const m=l?mastery(l):null; const fb=q.querySelector(".exp"); if(m&&fb) fb.insertAdjacentHTML("afterend",`<p class="muted small">${ok?"✅ 목표율 +5% → ":"목표율 "}<b>${m.pct}%</b></p>`); }
    if(!ok&&AI_OK){ const i=+b.dataset.j; const opts=[...q.querySelectorAll(".opts button")].map(x=>x.textContent.replace(/^[①②③④]\s*/,"")); const btn=document.createElement("button"); btn.className="btn sm ghost ai-why"; btn.textContent="🤖 왜 틀렸을까?"; q.appendChild(btn); btn.onclick=async()=>{ btn.disabled=true; btn.textContent="생각하는 중…"; try{ const t=await aiCall("/api/tad/why",{q:q.dataset.q,opts,chosen:i,answer:+q.dataset.a,exp:q.querySelector(".exp").textContent}); const d=document.createElement("div"); d.className="box ai-out"; d.innerHTML=md(t).replace(/\n/g,"<br>"); q.appendChild(d); typeset(); btn.remove(); }catch(e){ btn.textContent="연결 실패"; } }; }
    if(!ok){ const notes=store.get("notes",[]); const text=q.dataset.q; notes.unshift({key:q.dataset.key,i:q.dataset.i,q:text,when:Date.now()}); store.set("notes",notes.slice(0,200)); }
  });

  // ---------- 로컬 AI 튜터·첨삭 (STUDYGOD /api/tad/*) ----------
  const aiCfg=()=>store.get("ai",{url:"http://localhost:5100"});
  let AI_OK=null;
  async function aiPing(force){ if(AI_OK!==null&&!force) return AI_OK; try{ const c=new AbortController(); setTimeout(()=>c.abort(),1500); const r=await fetch(aiCfg().url+"/api/tad/ping",{signal:c.signal}); const j=await r.json(); AI_OK=!!j.ok; window.AI_MODEL=j.model||""; }catch(e){ AI_OK=false; } document.documentElement.classList.toggle("ai-on",AI_OK); return AI_OK; }
  async function aiCall(path,body){ const r=await fetch(aiCfg().url+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}); if(!r.ok) throw new Error("HTTP "+r.status); return (await r.json()).reply||""; }
  const aiPanel=(id,title,hint,input)=>`<div class="card ai-panel" id="${id}"><div class="row" style="justify-content:space-between"><b>🤖 ${title}</b><span class="muted small">로컬 AI · ${window.AI_MODEL||"STUDYGOD"}</span></div>${input?`<textarea class="ai-in" rows="2" placeholder="${esc(hint)}"></textarea>`:`<p class="muted small">${esc(hint)}</p>`}<div class="ai-out" hidden></div><div class="row"><button class="btn sm ai-go">실행</button></div></div>`;
  function aiBind(id,fn){ const box=document.getElementById(id); if(!box) return; const go=box.querySelector(".ai-go"), out=box.querySelector(".ai-out"); go.onclick=async()=>{ go.disabled=true; out.hidden=false; out.innerHTML='<span class="muted">생각하는 중… (로컬 모델이라 10~40초)</span>'; try{ const t=await fn(box.querySelector(".ai-in")?box.querySelector(".ai-in").value.trim():""); out.innerHTML=md(t).replace(/\n/g,"<br>"); typeset(); }catch(e){ out.innerHTML=`<span class="muted">연결 실패: ${esc(e.message)} — STUDYGOD 가 켜져 있고 studygod_tad.py 가 등록되었는지 확인</span>`; } go.disabled=false; }; }
  aiPing();

  // ---------- 게임 토큰(학습 시간 → 일평제국 플레이 시간) ----------
  const GAME_URL="https://cncnature.github.io/onepyeong-empire/";
  const TOK_SECRET="TAD2026-onepyeong";
  const fnv=str=>{ let h=0x811c9dc5; for(const ch of str){ h^=ch.charCodeAt(0); h=Math.imul(h,0x01000193)>>>0; } return h.toString(36); };
  const tokGet=()=>{ const t=store.get("tok",{bal:0,earned:0,spent:0,day:{},log:[]}); const d=todayKey(); if(t.day.date!==d) t.day={date:d,earn:0,gen:0}; return t; };
  function earnTok(min,why,opt={}){ const t=tokGet(); if(opt.genCap){ if(t.day.gen>=15) return 0; t.day.gen+=min; } if(t.day.earn>=120) return 0; min=Math.min(min,120-t.day.earn); if(min<=0) return 0;
    t.bal+=min; t.earned+=min; t.day.earn+=min; t.log.unshift({m:min,w:why,t:Date.now()}); t.log=t.log.slice(0,100); store.set("tok",t);
    let el=document.getElementById("tok-toast"); if(!el){ el=document.createElement("div"); el.id="tok-toast"; document.body.appendChild(el); } el.textContent=`🎟 게임 시간 +${min}분 · ${why} (잔액 ${t.bal}분)`; el.classList.add("on"); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove("on"),2600); return min; }
  function tokCode(min){ const t=tokGet(); if(min<=0||min>t.bal) return null; const n=Math.random().toString(36).slice(2,10); const ts=Date.now(); const s=fnv(`${min}|${ts}|${n}|${TOK_SECRET}`); t.bal-=min; t.spent+=min; t.log.unshift({m:-min,w:"일평제국으로 전송",t:ts}); store.set("tok",t); return btoa(JSON.stringify({m:min,t:ts,n,s})).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
  const TOK_RULES=[["소단원 퀴즈 첫 정답","+2분"],["생성 문제 정답","+1분 (하루 15분까지)"],["소단원 목표율 100% 달성","+10분"],["유도 공방 단계 통과","+3분 (되살리기 +8분)"],["공식 카드 복습(기억남)","+1분"],["진단 완료","+5분"],["하루 10분 코스 완료","+10분"],["주간 테스트","정답당 +1분, 1등급 +5분"],["오답 클리닉 졸업","+5분"],["올림피아드 정답 · 논술 합격권","+5분"],["하루 상한","120분"]];

  // 증명·유도 도형: kind "essay"|"formula", stage 로 단계별 강조
  function proofFig(kind,id,stage,cls="lfig"){ const m=((D.proofFigs||{})[kind]||{})[id]; if(!m||!window.FIG||!window.FIG[m[0]]) return ""; const [fn,steps,extra]=m; const st=steps&&stage!=null?Math.max(0,Math.min(steps,stage)):null; try{ return `<figure class="${cls} proof-fig" data-kind="${kind}" data-id="${id}"><div class="figwrap">${window.FIG[fn]({...(extra||{}),stage:st})}</div>${steps&&stage!=null?`<figcaption class="muted">단계 ${st}/${steps}${kind==="essay"?" — 풀이 단계를 누르면 그림이 따라갑니다":" — 조각을 이을수록 그림이 채워집니다"}</figcaption>`:""}</figure>`; }catch(e){ console.warn("proofFig",id,e); return ""; } }
  const proofSteps=(kind,id)=>{ const m=((D.proofFigs||{})[kind]||{})[id]; return m?m[1]:0; };
  // ---------- 공식 유도 공방 (조각 잇기 → 빈칸 → 왜 그 걸음 → 되살리기) ----------
  const forgeOf=f=>(D.derivations||[]).find(d=>d.f===f);
  const forgeLv=f=>{ const r=store.get("forge",{})[f]; return r?r.lv:0; };
  const FLV=["","🧩 조각 잇기","▢ 빈칸 메우기","❓ 왜 그 걸음","🔥 되살리기"]; const FLV_DESC=["","뒤섞인 유도 조각을 순서대로. 함정 조각을 걸러내세요.","핵심 걸음의 빈칸을 채웁니다 (완성형 예제).","각 걸음이 왜 필요한지 이유를 고릅니다 (자기설명).","조각 풀 없이 다음 걸음을 매번 골라 처음부터 끝까지 되살립니다."];
  function forge(fid,qs){
    const F=(D.derivations||[]).map(d=>({...d,fm:byFormula(d.f)})).filter(d=>d.fm); const pr=new URLSearchParams(qs||"");
    if(fid==="daily"){ const d=F[Math.floor(Date.now()/864e5)%F.length]; location.hash=`#/forge/${d.f}?lv=${Math.min(4,forgeLv(d.f)+1)}`; return; }
    if(!fid){ const g=pr.get("g")||((profile()||{}).grade&&F.some(d=>d.fm.grade===profile().grade)?profile().grade:""); const list=F.filter(d=>!g||d.fm.grade===g); const master=F.filter(d=>forgeLv(d.f)>=4).length; const touched=F.filter(d=>forgeLv(d.f)>=1).length;
      return render(`<div class="crumb"><a href="#/">홈</a> › 공식 유도 공방</div><h1>🔥 공식 유도 공방</h1>
      <p class="lead">공식을 외우는 대신 <b>유도 과정을 네 단계로 몸에 붙입니다</b>: 조각 잇기(순서) → 빈칸 메우기(완성형 예제) → 왜 그 걸음(자기설명) → 되살리기(인출). 순서 맞추기만으로는 '그럴듯한 순서' 를 찾는 요령에 그치기 쉬워, 매 공식에 <b>함정 조각</b>(그럴듯하지만 틀린 걸음)과 <b>이유 고르기</b>를 넣었습니다. 각 공식의 2단계 이상을 통과하면 소단원 목표율의 '공식' 항목으로 반영됩니다.</p>
      <div class="stats"><div><b>${F.length}</b>공식</div><div><b>${touched}</b>시작한 공식</div><div><b>${master}</b>되살리기 완료</div><div><a class="btn sm" href="#/forge/daily">📅 오늘의 유도</a></div></div>
      <div class="pill-row"><a class="pill ${!g?"on":""}" href="#/forge?g=all">전체</a>${GORDER.filter(x=>F.some(d=>d.fm.grade===x)).map(x=>`<a class="pill ${g===x?"on":""}" href="#/forge?g=${x}">${G[x]} ${F.filter(d=>d.fm.grade===x).length}</a>`).join("")}</div>
      <div class="grid wide">${list.map(d=>{ const lv=forgeLv(d.f); return `<a class="card link forge-card ${GCOL(d.fm.grade)}" href="#/forge/${d.f}?lv=${Math.min(4,lv+1)}">${tag(d.fm.grade)} ${d.fm.core?'<span class="tag">외울 것</span>':''}<h3>${d.fm.title}</h3><div class="formula">$${texCard(d.fm.tex)}$</div><div class="lvdots">${[1,2,3,4].map(i=>`<span class="${i<=lv?"on":""}" title="${FLV[i]}">${i<=lv?"●":"○"}</span>`).join("")} <span class="muted">${lv?FLV[lv]+" 통과":"미시작"} · 조각 ${d.steps.length}+함정 ${d.traps.length}</span></div></a>`; }).join("")}</div>
      <div class="card evidence" style="margin-top:16px"><div class="eyebrow">🔬 왜 네 단계인가</div><p class="muted">완성형(빈칸) 예제는 완전한 예제보다 전이 효과가 크고(Renkl & Atkinson 2003, 'faded worked examples'), 각 걸음의 이유를 스스로 말하는 자기설명은 이해의 깊이를 가장 크게 높이는 학습 활동 중 하나이며(Chi et al. 1989), 마지막 '되살리기' 는 인출 연습(Roediger & Karpicke 2006)입니다. 함정 조각은 '그럴듯한 오류 식별' — 전문가의 패턴 인식(Chi, Feltovich & Glaser 1981)을 겨냥합니다.</p></div>`); }
    const d=F.find(x=>x.f===fid); if(!d) return notFound(); const lv=Math.min(4,Math.max(1,+(pr.get("lv")||Math.min(4,forgeLv(fid)+1)))); const fm=d.fm; const steps=d.steps.map((st,i)=>({...st,idx:i})); const ls=lessonsAll.filter(l=>l.formulas.includes(fid));
    const headOf=(stage)=>`<div class="lhead ${GCOL(fm.grade)}"><div class="crumb"><a href="#/">홈</a> › <a href="#/forge?g=${fm.grade}">공식 유도 공방</a> › ${fm.title}</div>${tag(fm.grade)} <span class="tag">${FLV[lv]}</span> <span class="tag">통과한 단계 ${forgeLv(fid)}/4</span><h1>${fm.title}</h1><div class="formula" style="font-size:1.3rem">$$${texCard(fm.tex)}$$</div><p class="muted">${FLV_DESC[lv]}</p></div>
      <div class="pill-row">${[1,2,3,4].map(i=>`<a class="pill ${i===lv?"on":""} ${i>forgeLv(fid)+1?"locked":""}" href="#/forge/${fid}?lv=${i}">${FLV[i]}${i<=forgeLv(fid)?" ✓":""}</a>`).join("")}</div>${proofFig("formula",fid,stage,"lfig forge-fig")}`; const head=headOf(null);
    function pass(ok,stars,detail){ const rec=store.get("forge",{}); const prev=rec[fid]||{lv:0}; if(ok){ if(lv>prev.lv) earnTok(lv===4?8:3,`유도 공방 ${FLV[lv]} 통과`); rec[fid]={lv:Math.max(prev.lv,lv),when:Date.now(),stars:Math.max(prev.stars||0,stars||0)}; } store.set("forge",rec); logQ("forge:"+fid,lv,ok);
      return `<div class="box ${ok?"ok":"warn"}"><b>${ok?`🎉 ${FLV[lv]} 통과! ${"★".repeat(stars||1)}`:"아직 통과 못 했어요"}</b> — ${detail}</div><div class="row" style="margin-top:10px">${ok&&lv<4?`<a class="btn" href="#/forge/${fid}?lv=${lv+1}">다음 단계: ${FLV[lv+1]} →</a>`:ok?`<a class="btn" href="#/forge/daily">🔥 다른 공식 되살리기</a>`:`<a class="btn" href="#/forge/${fid}?lv=${lv}" onclick="setTimeout(()=>location.reload(),0)">다시</a>`}<a class="btn ghost" href="#/formulas/${fid}">📐 유도 전체 보기</a>${ls[0]?`<a class="btn ghost" href="#/study/${ls[0].unit}/${ls[0].id}">📘 ${ls[0].title}</a>`:""}<a class="btn ghost" href="#/forge?g=${fm.grade}">목록</a></div>`; }
    if(lv===1){ // 조각 잇기
      const pieces=shuffle([...steps.map(st=>({kind:"s",idx:st.idx,t:st.t,why:st.why})),...d.traps.map((t,i)=>({kind:"t",idx:-1-i,t:t.t,why:t.why}))]); let k=0, moves=0, dead=new Set(); const placed=[];
      const draw=(fb="")=>{ render(`${headOf(Math.round(k*proofSteps("formula",fid)/steps.length))}<div class="card"><div class="eyebrow">완성된 유도 (${k}/${steps.length}) · 누른 횟수 ${moves} (최소 ${steps.length})</div><ol class="steps forge-placed">${placed.map(p=>`<li>${md(p.t)}<div class="muted small">— ${md(p.why)}</div></li>`).join("")}${k<steps.length?'<li class="next muted">다음 걸음은?</li>':""}</ol>${fb}</div>
        ${k<steps.length?`<h3>조각 풀 — 가장 이른 걸음을 누르세요</h3><div class="pieces">${pieces.map((p,i)=>`<button class="piece ${placed.includes(p)?"used":""} ${dead.has(i)?"trap":""}" data-i="${i}" ${placed.includes(p)||dead.has(i)?"disabled":""}>${md(p.t)}</button>`).join("")}</div>`:pass(moves<=steps.length+2,moves===steps.length?3:moves<=steps.length+2?2:1,`${steps.length}조각을 ${moves}번 만에 이었습니다. 함정 ${d.traps.length}개 중 ${[...dead].length}개를 눌렀습니다. 2★ 이상이면 통과.`)}`);
        main.querySelectorAll(".piece").forEach(b=>b.onclick=()=>{ const p=pieces[+b.dataset.i]; moves++; if(p.kind==="t"){ dead.add(+b.dataset.i); draw(`<div class="box warn">⚠️ <b>함정 조각!</b> ${md(p.t)} — ${md(p.why)}</div>`); return; } if(p.idx===k){ placed.push(p); k++; draw(k<steps.length?`<div class="box ok">✓ ${md(p.why)}</div>`:""); } else draw(`<div class="box warn">이 조각은 <b>${p.idx-k}단계 뒤</b>에 옵니다. 그 전에 무엇이 먼저 필요할까요?</div>`); }); };
      draw(); return; }
    if(lv===2){ // 빈칸
      const bl=steps.filter(st=>st.blank); const choice={};
      const draw=(graded=false)=>{ render(`${head}<div class="card"><ol class="steps">${steps.map(st=>{ if(!st.blank) return `<li>${md(st.t)}</li>`; const [txt,ans,...alts]=st.blank; const opts=st._opts||(st._opts=shuffle([ans,...alts])); const parts=esc(txt).split("▢"); const c=choice[st.idx]; return `<li class="blank-step">${md(parts[0])}<span class="blank ${graded?(c===ans?"ok":"bad"):c?"on":""}">${c?md(c):"▢"}</span>${md(parts[1]||"")}<div class="row blank-opts">${opts.map(o=>`<button class="btn sm ${c===o?"":"ghost"}" data-s="${st.idx}" data-o="${esc(o)}" ${graded?"disabled":""}>${md(o)}</button>`).join("")}</div>${graded?`<div class="muted small">${c===ans?"✓":"✗ 정답: "+md(ans)+" —"} ${md(st.why)}</div>`:""}</li>`; }).join("")}</ol>
        ${graded?pass(bl.every(st=>choice[st.idx]===st.blank[1]),bl.every(st=>choice[st.idx]===st.blank[1])?3:1,`빈칸 ${bl.length}개 중 ${bl.filter(st=>choice[st.idx]===st.blank[1]).length}개 정답. 모두 맞혀야 통과.`):`<div class="row"><button class="btn" id="fg-sub" ${bl.every(st=>choice[st.idx])?"":"disabled"}>채점</button><span class="muted">빈칸 ${Object.keys(choice).length}/${bl.length}</span></div>`}</div>`);
        main.querySelectorAll(".blank-opts button").forEach(b=>b.onclick=()=>{ choice[+b.dataset.s]=b.dataset.o; draw(); }); const sb=$("#fg-sub"); if(sb) sb.onclick=()=>draw(true); };
      draw(); return; }
    if(lv===3){ // 왜 그 걸음
      const choice={};
      const draw=(graded=false)=>{ const right=steps.filter(st=>choice[st.idx]===st.why).length; render(`${head}<div class="card"><p class="muted">각 걸음 아래에서 <b>그 걸음이 필요한 이유</b>를 고르세요.</p><ol class="steps">${steps.map(st=>{ const opts=st._w||(st._w=shuffle([st.why,...st.alt])); const c=choice[st.idx]; return `<li>${md(st.t)}<div class="why-opts">${opts.map(o=>`<button class="why ${c===o?"on":""} ${graded?(o===st.why?"ok":c===o?"bad":""):""}" data-s="${st.idx}" data-o="${esc(o)}" ${graded?"disabled":""}>${md(o)}</button>`).join("")}</div></li>`; }).join("")}</ol>
        ${graded?pass(right>=Math.ceil(steps.length*0.8),right===steps.length?3:2,`${steps.length}걸음 중 ${right}개의 이유를 맞혔습니다 (80% 이상 통과).`):`<div class="row"><button class="btn" id="fg-sub" ${Object.keys(choice).length===steps.length?"":"disabled"}>채점</button><span class="muted">${Object.keys(choice).length}/${steps.length}</span></div>`}</div>`);
        main.querySelectorAll(".why").forEach(b=>b.onclick=()=>{ choice[+b.dataset.s]=b.dataset.o; draw(); }); const sb=$("#fg-sub"); if(sb) sb.onclick=()=>draw(true); };
      draw(); return; }
    // lv 4 되살리기
    let k=0, errs=0; const placed=[]; let cands=null;
    const mk=()=>{ const rest=steps.filter(st=>st.idx>k); const trap=d.traps.length?[{kind:"t",t:d.traps[Math.floor(Math.random()*d.traps.length)].t,why:d.traps[0].why}]:[]; const others=shuffle(rest).slice(0,trap.length?2:3).map(st=>({kind:"o",t:st.t,idx:st.idx})); return shuffle([{kind:"s",t:steps[k].t,why:steps[k].why},...others,...trap]); };
    const draw=(fb="")=>{ if(k<steps.length&&!cands) cands=mk(); render(`${headOf(Math.round(k*proofSteps("formula",fid)/steps.length))}<div class="card"><div class="eyebrow">되살린 걸음 ${k}/${steps.length} · 실수 ${errs} (1번까지 허용)</div><ol class="steps forge-placed">${placed.map(p=>`<li>${md(p.t)}<div class="muted small">— ${md(p.why)}</div></li>`).join("")}</ol>${fb}
      ${k<steps.length?`<h3>${k===0?"첫 걸음":"다음 걸음"}은?</h3><div class="pieces">${cands.map((c,i)=>`<button class="piece" data-i="${i}">${md(c.t)}</button>`).join("")}</div>`:pass(errs<=1,errs===0?3:2,`처음부터 끝까지 ${errs===0?"한 번도 틀리지 않고":"실수 "+errs+"번으로"} 되살렸습니다. 이제 이 공식은 잊어도 다시 만들 수 있습니다.`)}</div>`);
      main.querySelectorAll(".piece").forEach(b=>b.onclick=()=>{ const c=cands[+b.dataset.i]; if(c.kind==="s"){ placed.push(c); k++; cands=null; draw(`<div class="box ok">✓ ${md(c.why)}</div>`); } else { errs++; draw(c.kind==="t"?`<div class="box warn">⚠️ 함정 — ${md(c.why)}</div>`:`<div class="box warn">그 걸음은 더 뒤에 옵니다. 지금 당장 필요한 것은?</div>`); } }); };
    draw();
  }

  // ---------- 개인 학습 시스템 (프로필 · 목표율 · 컨설팅 · 생성 문제) ----------
  const todayKey=d=>{ d=d||new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };
  const profile=()=>store.get("me",null);
  function logQ(key,i,ok,c){ const L=store.get("qlog",[]); const e={k:key,i:String(i),ok:ok?1:0,t:Date.now()}; if(c!=null) e.c=c; L.push(e); if(L.length>3000) L.splice(0,L.length-3000); store.set("qlog",L); }
  const lessonOfKey=k=>{ const m=/^(lesson|gen|mix):(.+)$/.exec(k||""); return m?m[2]:null; };
  // 소단원 목표율: 퀴즈 60 · 개념 읽기 10 · 공식 카드 15 · 시험/서술형 15 (없는 항목은 퀴즈로 이관) + 생성 문제 정답당 +5 (최대 +50)
  function mastery(l){
    const prog=store.get("quiz",{}); const L=store.get("qlog",[]); const srs=srsAll(); const visit=store.get("visit",{}); const st=store.get("st",{}); const es=store.get("essay",{});
    const keys=Object.keys(prog).filter(k=>k.startsWith("lesson:"+l.id+"#")); const qc=keys.filter(k=>prog[k]).length; const quizPct=Math.min(100,100*qc/Math.max(1,l.quiz.length));
    const fs=l.formulas.filter(byFormula); const rc=fs.filter(f=>(srs[f]&&srs[f].n>=1)||forgeLv(f)>=2).length; const recallPct=fs.length?100*rc/fs.length:null; const fg=fs.filter(forgeOf); const fgDone=fg.filter(f=>forgeLv(f)>=2).length;
    const items=[]; (D.schoolExams||[]).forEach(e=>e.items.forEach((it,i)=>{ if(it.l===l.id) items.push(e.grade+":"+e.term+":"+i); })); const essays=D.essay.filter(e=>e.lesson===l.id);
    const pn=items.length+essays.length; const pc=items.filter(k=>st[k]).length+essays.filter(e=>es[e.id]&&es[e.id].score!=null).length; const practPct=pn?100*pc/pn:null;
    let wq=60, wv=10, wr=15, wp=15; if(recallPct===null){ wq+=wr; wr=0; } if(practPct===null){ wq+=wp; wp=0; }
    const base=(quizPct*wq+(visit[l.id]?100:0)*wv+(recallPct||0)*wr+(practPct||0)*wp)/100;
    const gl=L.filter(x=>x.k==="gen:"+l.id); const gok=gl.filter(x=>x.ok).length; const extra=Math.min(50,5*gok);
    const att=L.filter(x=>lessonOfKey(x.k)===l.id); const acc=att.length?att.filter(x=>x.ok).length/att.length:null;
    return {pct:Math.round(base+extra),base:Math.round(base),extra,quizPct:Math.round(quizPct),qc,qn:l.quiz.length,recallPct,practPct,visited:!!visit[l.id],gen:gl.length,gok,attempts:att.length,acc,fg:fg.length,fgDone};
  }
  const STATUS=p=>p<=0?["미시작","s0"]:p<40?["시작","s1"]:p<80?["학습 중","s2"]:p<100?["거의 다","s3"]:p===100?["목표 달성","s4"]:["초과 달성","s5"];
  function activeDays(){ const L=store.get("qlog",[]); const daily=store.get("daily",{}); const set=new Set(Object.keys(daily)); L.forEach(x=>set.add(todayKey(new Date(x.t)))); let streak=0; const d=new Date(); for(;;){ const k=todayKey(d); if(set.has(k)){ streak++; d.setDate(d.getDate()-1); } else break; } return {streak,total:set.size}; }
  const LV_OF={m11:"M1",m12:"M1",m21:"M1",g22:"A",g31:"B",g32:"B",h11:"H",h12:"H",h2a:"H2",h2c:"H2",h2p:"H2",h3c:"H3",h3g:"H3"};
  // 컨설팅: 진단 → 약점(정답률) → 선수 개념 → 다음 할 일 → 복습 → 오답 유형 → 꾸준함 → 강점 심화
  function consult(me,M){
    const out=[]; const g=me.grade; const ls=lessonsAll.filter(l=>l.grade===g); const diag=store.get("diag",[]); const last=diag[0];
    if(last&&Date.now()-last.when>90*864e5) out.push({pri:2,icon:"🧭",title:"분기 재진단 시기입니다",body:`마지막 진단이 ${Math.round((Date.now()-last.when)/864e5)}일 전. 학원처럼 분기마다 다시 재어 반 배정과 약점 목록을 갱신하세요.`,href:"#/diagnostic/"+(LV_OF[g]||"ALL"),label:"재진단"});
    { const wd=new Date().getDay(); const rv=store.get("review",{})[weekKey()]; if((wd===0||wd===6||wd===1)&&!rv&&store.get("qlog",[]).length>=10) out.push({pri:3,icon:"🪞",title:"이번 주 돌아보기 3문장",body:"잘된 것·막힌 것·'만약 ~이면 ~한다' 다짐. 5분이면 다음 주 계획의 정확도가 달라집니다.",href:"#/review",label:"쓰기"}); }
    if(!last) out.push({pri:1,icon:"🧭",title:"먼저 끊긴 고리를 찾으세요",body:"학년이 아니라 개념으로 진단합니다. 10분이면 어디서부터 보강할지가 정해지고, 컨설팅이 그 결과를 반영합니다.",href:"#/diagnostic/"+(LV_OF[g]||"ALL"),label:"진단 시작"});
    else if(last.broken&&nodeOf(last.broken)){ const n=nodeOf(last.broken); const lsn=lessonsOfNode(last.broken); const weakM=lsn.length?Math.round(lsn.reduce((a,l)=>a+M[l.id].pct,0)/lsn.length):0; if(!lsn.length||weakM<100) out.push({pri:1,icon:"🔗",title:`끊긴 고리 「${n.label}」 부터`,body:`지난 진단(${new Date(last.when).toLocaleDateString("ko")})에서 처음 막힌 개념입니다. 이 위에 쌓이는 개념 ${[...descendants(last.broken)].length}개가 함께 흔들립니다.${lsn.length?` 관련 소단원 목표율 ${weakM}%.`:""}`,href:lsn.length?`#/study/${lsn[0].unit}/${lsn[0].id}`:`#/roadmap/${last.broken}`,label:lsn.length?"보강 학습":"지도에서 보기"}); }
    const weak=ls.map(l=>({l,m:M[l.id]})).filter(x=>x.m.attempts>=3&&x.m.acc<0.6).sort((a,b)=>a.m.acc-b.m.acc).slice(0,3);
    weak.forEach(x=>out.push({pri:2,icon:"⚠️",title:`${x.l.title} — 정답률 ${Math.round(x.m.acc*100)}%`,body:`${x.m.attempts}문제 중 ${Math.round(x.m.acc*x.m.attempts)}개 정답. '오개념·함정' 을 다시 읽고 생성 문제 5개로 확인하세요. 3개 이상 맞히면 넘어가도 됩니다.`,href:`#/practice/${x.l.id}`,label:"5문제 생성"}));
    ls.filter(l=>M[l.id].pct<60&&M[l.id].attempts>0).forEach(l=>{ const pre=[...ancestors(l.node)].flatMap(n=>lessonsOfNode(n)).filter(p=>p.grade!==g&&M[p.id].attempts>=2&&M[p.id].acc<0.6); if(pre.length&&!out.some(o=>o.icon==="⛓")){ const p=pre[0]; out.push({pri:2,icon:"⛓",title:`${l.title} 이 막히는 이유: 선수 개념 「${p.title}」`,body:`${p.title}(${G[p.grade]}) 의 정답률이 ${Math.round(M[p.id].acc*100)}% 입니다. 아래 학년이라도 먼저 메우는 쪽이 빠릅니다.`,href:`#/study/${p.unit}/${p.id}`,label:"선수 개념 학습"}); } });
    const next=ls.find(l=>M[l.id].pct<100);
    if(next) out.push({pri:3,icon:"▶️",title:`다음 할 일: ${next.title}`,body:`${byUnit(next.unit).title} · 목표율 ${M[next.id].pct}% — ${M[next.id].visited?"퀴즈 5문항을 끝내고 공식 카드까지 넘기면 목표 달성":"핵심 개념 → 왜 그런지 → 퀴즈 순으로 20분"}.`,href:`#/study/${next.unit}/${next.id}`,label:"학습"});
    else out.push({pri:3,icon:"🏁",title:`${G[g]} 목표율 100% 달성`,body:"생성 문제로 150% 까지 올리거나, 다음 학기·수능 패턴 도감·서술형으로 확장하세요.",href:"#/patterns",label:"수능 패턴"});
    if(!schedGet().exams.length) out.push({pri:3,icon:"📅",title:"시험 일정을 등록하세요",body:"중간·기말·모의고사·수능 날짜와 과목을 넣으면 날짜를 거꾸로 세어 과목별 과제를 매일 짜고, 내신·수능 충돌도 조정합니다.",href:"#/schedule",label:"일정 등록"});
    { const cl=store.get("clinic",{}); const due=Object.entries(cl).filter(([id,c])=>c.done<3&&Date.now()>=c.next&&byLesson(id)); if(due.length) out.push({pri:2,icon:"🩺",title:`오답 클리닉 ${due.length}건 — 오늘 풀 차례`,body:`${due.slice(0,3).map(([id])=>byLesson(id).title).join(", ")}. 틀린 유형은 '다시 맞힐 때까지' 가 아니라 '3번 연속 맞힐 때까지' 가 기준입니다.`,href:"#/clinic/"+due[0][0],label:"클리닉 풀기"}); const wk=store.get("weekly",[])[0]; if(!wk||Date.now()-wk.when>6*864e5) out.push({pri:3,icon:"🏫",title:"이번 주 주간 테스트",body:"10문항 15분. 약한 소단원 우선 출제, 틀린 곳은 클리닉으로 자동 등록됩니다.",href:"#/weekly",label:"응시"}); }
    const fgLeft=ls.flatMap(l=>l.formulas).filter((f,i,a)=>a.indexOf(f)===i&&forgeOf(f)&&forgeLv(f)<2); if(fgLeft.length) out.push({pri:3,icon:"🔥",title:`유도 공방: 이 학기 공식 ${fgLeft.length}개가 아직 2단계 미만`,body:`${fgLeft.slice(0,3).map(f=>byFormula(f).title).join(", ")} — 외우지 말고 조각 잇기 → 빈칸 → 이유 → 되살리기로. 2단계를 넘기면 목표율의 '공식' 항목이 채워집니다.`,href:`#/forge/${fgLeft[0]}`,label:"유도 공방"});
    const due=srsDue().filter(r=>ls.some(l=>l.formulas.includes(r.f))); if(due.length) out.push({pri:3,icon:"🧠",title:`오늘 복습할 공식 ${due.length}개`,body:"간격 반복: 오늘 넘기면 내일은 두 배로 쌓입니다. 3분이면 됩니다.",href:"#/recall/run",label:"복습"});
    const tags=store.get("notetags",{}); const cnt={}; Object.values(tags).forEach(t=>{ if(t) cnt[t]=(cnt[t]||0)+1; }); const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]; const tot=Object.values(cnt).reduce((a,b)=>a+b,0);
    if(top&&top[1]>=3) out.push({pri:4,icon:"📒",title:`오답의 ${Math.round(100*top[1]/tot)}% 가 「${top[0]}」`,body:{"계산 실수":"풀이를 한 줄에 하나씩, 답을 쓴 뒤 역산 검산 10초. 생성 문제를 '시간 재지 않고' 풀어 정확도부터 잡으세요.","개념 오류":"틀린 문제 소단원의 '왜 그런지' 와 오개념 항목을 소리 내어 설명해 보세요(자기설명). 공식 카드도 함께.","문제 해석":"조건에 밑줄, 구하는 것을 첫 줄에 쓰기. 섞어 풀기로 '어느 단원 문제인지' 식별 훈련.","풀이 못함":"예제 → 퀴즈 Q1~Q3 → 생성 문제 순으로 난도를 올리세요. 서술형 모범 답안의 '첫 수' 를 따라 쓰기."}[top[0]]||"",href:"#/notes",label:"오답 노트"});
    const days=activeDays(); if(days.streak===0&&days.total>0) out.push({pri:4,icon:"📅",title:"오늘 아직 한 문제도 안 풀었어요",body:"연속 학습이 끊기면 재시작 비용이 큽니다. 하루 10분 코스로 가볍게 시작하세요.",href:"#/daily",label:"하루 10분"});
    const strong=ls.filter(l=>M[l.id].pct>=100&&M[l.id].acc>=0.85); if(strong.length>=2){ const l=strong[0]; const pat=(D.suneung.patterns||[]).find(p=>p.lesson===l.id); const oly=D.olympiad.items.find(o=>o.lesson===l.id); out.push({pri:5,icon:"🚀",title:`강점 ${strong.length}개 소단원 → 심화로`,body:`${strong.slice(0,3).map(x=>x.title).join(", ")} 은 목표 달성·정답률 85% 이상. ${pat?"수능 패턴":oly?"올림피아드 퀴즈":"서술형"}으로 올라갈 때입니다.`,href:pat?`#/patterns/${pat.id}`:oly?`#/olympiad/${oly.id}`:"#/essay",label:"심화"}); }
    return out.sort((a,b)=>a.pri-b.pri).slice(0,6);
  }
  function weekPlan(me,M){ const ls=lessonsAll.filter(l=>l.grade===me.grade); const todo=ls.filter(l=>M[l.id].pct<100); const weak=ls.filter(l=>M[l.id].attempts>=3&&M[l.id].acc<0.6); const DN=["일","월","화","수","목","금","토"]; const plan=[]; let j=0, prevId=null;
    for(let i=0;i<7;i++){ const d=new Date(); d.setDate(d.getDate()+i); const wd=d.getDay(); const items=[];
      if(wd===0){ items.push({t:"🔀 섞어 풀기 6문제 + 오답 노트 다시 풀기",h:"#/mix"}); if(weak[0]) items.push({t:`⚠️ ${weak[0].title} 생성 5문제`,h:"#/practice/"+weak[0].id}); }
      else { const l=todo.length?todo[Math.min(todo.length-1,Math.floor(j*todo.length/6))]:null; j++;
        if(l&&l.id!==prevId){ items.push({t:`📘 ${l.title} (${M[l.id].pct}% → 100%)`,h:`#/study/${l.unit}/${l.id}`}); prevId=l.id; }
        else if(l){ items.push({t:`➕ ${l.title} 생성 5문제 (→ 120%)`,h:"#/practice/"+l.id}); }
        else { const s=ls[i%ls.length]; items.push({t:`➕ ${s.title} 생성 5문제 (초과 달성)`,h:"#/practice/"+s.id}); }
        if(i%2===1&&weak.length){ const w=weak[Math.floor(i/2)%weak.length]; if(w.id!==prevId) items.push({t:`⚠️ ${w.title} 생성 5문제`,h:"#/practice/"+w.id}); }
        if(i%2===0){ const ff=ls.flatMap(x=>x.formulas).find(f=>forgeOf(f)&&forgeLv(f)<4); if(ff) items.push({t:`🔥 유도 공방: ${byFormula(ff).title}`,h:"#/forge/"+ff}); }
        items.push({t:"🧠 공식 카드 3장",h:"#/recall/run"}); }
      plan.push({label:`${d.getMonth()+1}/${d.getDate()} (${DN[wd]})`,items,today:i===0}); }
    return plan; }
  function setup(){ const p=profile()||{};
    render(`<section class="hero"><div class="hero-art">${["1F4D0","2B55","1F4C8","1F3B2","1F9EE","1F53A"].map(c=>ico(c,"ico float")).join("")}</div><div class="eyebrow">TAD 공부방 · 개인 학습 시스템</div><h1>어느 학기부터 시작할까요?</h1><p class="lead"><b>국어·영어·수학·과학·사회·역사</b> 전 과목 공부방입니다. 학기를 고르면 과목마다 그 학기 단원이 열리고, 차시마다 <b>목표율</b>이 생겨 기본 퀴즈·실력 문제·1등급 문제를 풀 때마다 채워집니다. 컨설팅은 진단 결과·정답률·오답 유형을 읽고 <b>지금 무엇을 더 해야 하는지</b>를 매일 다시 계산합니다. 어떤 문제든 '추가 생성' 을 누르면 같은 유형의 새 문제가 나오고, 맞히면 목표율이 100% 를 넘어 120%, 150% 까지 올라갑니다.</p></section>
    <div class="grid">${GORDER.map(g=>`<button class="card link gsel ${GCOL(g)} ${p.grade===g?"on":""}" data-g="${g}">${tag(g)}<h3>${G[g]}</h3><p class="muted">수학 ${D.curriculum.units.filter(u=>u.grade===g).length}단원 · ${lessonsAll.filter(l=>l.grade===g).length}소단원${(()=>{ const t=({h11:"h1",h12:"h1",h2a:"h2",h2c:"h2",h2p:"h2",h3c:"h3",h3g:"h3"})[g]||g; const n=Object.values(D.subjects||{}).reduce((a,s)=>a+s.units.filter(u=>(u.grade||s.grade)===t).length,0); return n?` · 다른 과목 ${n}단원`:""; })()}</p></button>`).join("")}</div>
    <div class="card" style="margin-top:12px"><div class="row"><label>이름(선택) <input id="me-name" value="${esc(p.name||"")}" placeholder="예: 민준" style="width:120px"></label><label>시험일(선택) <input id="me-exam" type="date" value="${p.examDate||""}"></label><label>로컬 AI 주소(선택) <input id="me-ai" value="${esc(aiCfg().url)}" placeholder="http://localhost:5100" style="width:200px"></label></div><p class="muted small">🤖 같은 PC 에서 STUDYGOD(공부의신)을 켜고 <code>studygod_tad.py</code> 를 등록하면 소단원 AI 튜터·서술형/논술 첨삭·오답 설명이 자동으로 켜집니다. 현재: <b id="ai-state">${AI_OK===true?"연결됨":AI_OK===false?"연결 안 됨":"확인 중"}</b> <a href="https://github.com/cncnature/tad-math/blob/main/integrations/studygod_tad.py" target="_blank" rel="noopener">설치 파일</a></p><p class="install-row"><button class="btn sm" id="pwa-install">📲 태블릿·폰에 앱으로 설치</button> <span class="muted small">설치하면 홈 화면 아이콘으로 열리고 오프라인에서도 동작합니다. 안드로이드 APK: <a href="https://github.com/cncnature/tad-math/releases/tag/apk-latest" target="_blank" rel="noopener">최신 APK</a></span></p><p class="muted">학기를 누르면 바로 시작됩니다. 기록은 이 브라우저(로그인하면 계정)에만 저장됩니다. <a href="#/intro">사이트 소개 · $x^2-x-6=0$ 이야기 보기</a></p></div>`);
    const pi=$("#pwa-install"); if(pi) pi.onclick=async()=>{ const e=window.__pwaPrompt; if(!e){ alert("브라우저 메뉴(⋮) → '홈 화면에 추가' 또는 '앱 설치' 를 누르세요. 이미 설치되어 있으면 이 버튼은 동작하지 않습니다."); return; } e.prompt(); await e.userChoice; window.__pwaPrompt=null; };
    const aiIn=$("#me-ai"); if(aiIn) aiIn.onchange=()=>{ store.set("ai",{url:aiIn.value.trim().replace(/\/$/,"")||"http://localhost:5100"}); AI_OK=null; aiPing(true).then(ok=>{ const el=$("#ai-state"); if(el) el.textContent=ok?"연결됨":"연결 안 됨"; }); };
    main.querySelectorAll(".gsel").forEach(b=>b.onclick=()=>{ const np={...p,grade:b.dataset.g,gradeSince:p.grade===b.dataset.g&&p.gradeSince?p.gradeSince:todayKey(),name:$("#me-name").value.trim(),examDate:$("#me-exam").value,since:p.since||Date.now()}; store.set("me",np); const back=/^#\/(?!$|me\b|setup\b|start\b)./.test(location.hash)?location.hash:"#/me"; /* 처음 방문 때 누른 과목·페이지로 돌아간다 */ if(location.hash===back) route(); else location.hash=back; });
  }
  function me(qs){
    const p=profile(); if(!p) return setup();
    const pr=new URLSearchParams(qs||""); if(pr.get("g")&&G[pr.get("g")]&&pr.get("g")!==p.grade){ p.grade=pr.get("g"); store.set("me",p); }
    const g=p.grade; const units=D.curriculum.units.filter(u=>u.grade===g); const M={}; lessonsAll.forEach(l=>M[l.id]=mastery(l));
    const ls=lessonsAll.filter(l=>l.grade===g); const avgX=a=>a.length?Math.round(a.reduce((s,l)=>s+M[l.id].pct,0)/a.length):0;
    const overall=avgX(ls); const L=store.get("qlog",[]); const week=L.filter(x=>Date.now()-x.t<7*864e5); const acc7=week.length?Math.round(100*week.filter(x=>x.ok).length/week.length):null; const days=activeDays(); const gen=L.filter(x=>x.k.startsWith("gen:")).length;
    const advice=consult(p,M); const plan=weekPlan(p,M); const diag=store.get("diag",[])[0];
    const stNum=Object.keys(store.get("st",{})).length, pat=Object.keys(store.get("pat",{})).length, oly=Object.values(store.get("oly",{})).filter(r=>r.ok).length, ns=Object.keys(store.get("ns",{})).length, ess=Object.values(store.get("essay",{})).filter(r=>r.score!=null).length;
    const nx=nextExam(); const dday=nx?dayDiff(nx.date):(p.examDate?Math.ceil((new Date(p.examDate)-new Date())/864e5):null); const todayTasks=schedPlan(1,M)[0]; const sdone=store.get("schedDone",{}); const tdone=todayTasks.tasks.filter((t,k)=>sdone[todayTasks.date+":"+k]).length;
    snapSave(overall); const [cn,cc]=CLASS_OF(overall);
    render(`<div class="me-head"><div><div class="eyebrow">내 학습 · ${G[g]}${dday!=null?` · ${nx?esc(nx.name||EXAM_TYPES[nx.type]):"시험"} D${dday>=0?"-"+dday:"+"+(-dday)}`:""} · 반 배정 <span class="st ${cc}">${cn}</span></div><h1>${p.name?esc(p.name)+" 님의 ":""}개인 학습 대시보드</h1><p class="muted">목표율 = 퀴즈 60 · 개념 읽기 10 · 공식 카드 15 · 시험/서술형 15. 생성 문제를 맞힐 때마다 +5% (최대 150%).</p></div><div class="ring" style="--p:${Math.min(100,overall)}"><b>${overall}%</b><span>학기 목표율</span></div></div>
    <div class="pill-row">${GORDER.map(x=>`<a class="pill ${x===g?"on":""}" href="#/me?g=${x}">${G[x]}</a>`).join("")}</div>
    <div class="stats me-stats"><div><b>${days.streak}</b>연속 학습일</div><div><b>${days.total}</b>총 학습일</div><div><b>${L.length}</b>푼 문제</div><div><b>${acc7!=null?acc7+"%":"—"}</b>최근 7일 정답률</div><div><b>${gen}</b>생성 문제</div><div><b>${ls.filter(l=>M[l.id].pct>=100).length}/${ls.length}</b>목표 달성 소단원</div></div>
    ${(()=>{ const t=tokGet(); const cl=store.get("clinic",{}); const due=Object.entries(cl).filter(([id,c])=>c.done<3&&Date.now()>=c.next).length; const wk=store.get("weekly",[])[0]; const wkDue=!wk||Date.now()-wk.when>6*864e5; return `<div class="grid"><div class="card wallet"><div class="eyebrow">🎟 게임 시간 지갑</div><h3>${t.bal}분 <span class="muted" style="font-size:.85rem;font-weight:400">오늘 +${t.day.earn}분 · 누적 ${t.earned}분</span></h3><p class="muted">공부로 번 시간만큼 <b>🏰 일평제국</b>을 할 수 있습니다.</p><div class="row"><a class="btn sm" href="#/tokens">보내기 · 규칙</a></div></div>
      <div class="card"><div class="eyebrow">🏫 주간 테스트</div><h3>${wk?`${wk.score}/${wk.n} · ${wk.grade}등급`:"미응시"}</h3><p class="muted">${wkDue?"이번 주 테스트가 아직입니다 (10문항 · 15분)":"최근 "+new Date(wk.when).toLocaleDateString("ko")+" 응시"}</p><a class="btn sm ${wkDue?"":"ghost"}" href="#/weekly">${wkDue?"응시":"기록"}</a></div>
      <div class="card"><div class="eyebrow">🩺 오답 클리닉</div><h3>${due}건 풀 수 있음 <span class="muted" style="font-size:.85rem;font-weight:400">등록 ${Object.keys(cl).length}</span></h3><p class="muted">같은 유형 3문제 전부 정답 × 3회(당일·3일·7일)면 졸업</p><a class="btn sm ${due?"":"ghost"}" href="#/clinic">${due?"클리닉 풀기":"목록"}</a></div></div>`; })()}
    <div class="grid acad"><a class="card link" href="#/advisor" style="border-color:#8a63d2"><h3>👩‍🏫 전담 AI 선생님</h3><p class="muted">${cohort(g).hakyeon}학년도 수능 D-${cohort(g).dd} · 학기 로드맵 · 꼭 알고 갈 것 · 자동 조사 게시판</p></a><a class="card link" href="#/admissions" style="border-color:#e08a00"><h3>🎓 입시 컨설팅</h3><p class="muted">수시 6장·정시 3장 설계 · 대학별 전형 ${D.admissions.univs.length}곳 · 학생 유형 판정 · 자동 조사</p></a><a class="card link" href="#/schedule" style="border-color:var(--acc)"><h3>📅 일정 · 자동 스케줄</h3><p class="muted">${nx?`${esc(nx.name||EXAM_TYPES[nx.type])} D-${dday} · ${D.studyMethods.phases[todayTasks.phase]||todayTasks.mode}`:"시험 날짜를 넣으면 단계별 계획·컨설팅"} · 오늘 ${tdone}/${todayTasks.tasks.length}</p></a><a class="card link" href="#/survival"><h3>🔥 서바이벌 모의고사</h3><p class="muted">20/30문항 실전 시험지 · 등급컷 · 단원별 오답 리포트</p></a><a class="card link" href="#/types"><h3>🗂 유형 히트맵</h3><p class="muted">유형 코드별 정답/오답/미시도 한눈에</p></a><a class="card link" href="#/track"><h3>🛤 선행·심화 트랙</h3><p class="muted">선수 개념 70% 이상이면 다음 학기 열림 · 강점은 심화로</p></a><a class="card link" href="#/report"><h3>📄 학부모 주간 리포트</h3><p class="muted">학습일·정답률·목표율 변화·계획 (인쇄/PDF)</p></a></div>
    <h2>🧑‍🏫 학습 컨설팅 <span class="muted" style="font-weight:400;font-size:.9rem">— 지금 가장 효과가 큰 순서로</span></h2>
    <div class="grid wide">${advice.map(a=>`<div class="card adv p${a.pri}"><h3>${a.icon} ${a.title}</h3><p>${a.body}</p><a class="btn sm" href="${a.href}">${a.label} →</a></div>`).join("")}</div>
    <h2>📅 이번 주 계획 <span class="muted" style="font-weight:400;font-size:.9rem">— 약한 곳 우선 · 하루 20분 · 일요일은 섞어 풀기</span></h2>
    <div class="week">${plan.map(d=>`<div class="day ${d.today?"today":""}"><div class="eyebrow">${d.label}${d.today?" · 오늘":""}</div>${d.items.map(it=>`<a href="${it.h}">${it.t}</a>`).join("")}</div>`).join("")}</div>
    <h2>📘 ${G[g]} 소단원별 목표율</h2>
    ${units.map(u=>{ const ul=u.lessons.map(l=>byLesson(l.id)); const up=avgX(ul); return `<div class="card unit-prog"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${ico(UNIT_ICON[u.id]||"1F4D8","ico sm")} <a href="#/study/${u.id}">${u.title}</a></h3><b>${up}%</b></div><div class="progress"><i style="width:${Math.min(100,up)}%"></i></div>
      <table class="mtable">${ul.map(l=>{ const m=M[l.id]; const [sn,sc]=STATUS(m.pct); return `<tr><td><a href="#/study/${u.id}/${l.id}">${l.title}</a></td><td class="bar"><div class="mbar"><i style="width:${Math.min(100,m.pct)}%"></i>${m.pct>100?`<em style="width:${Math.min(100,(m.pct-100)*2)}%"></em>`:""}</div></td><td class="num">${m.pct}%</td><td><span class="st ${sc}">${sn}</span></td><td class="muted small">퀴즈 ${m.qc}/${m.qn}${m.acc!=null?` · 정답률 ${Math.round(m.acc*100)}%`:""}${m.recallPct!=null?` · 공식 ${Math.round(m.recallPct)}%`:""}${m.fg?` · 유도 ${m.fgDone}/${m.fg}`:""}${m.gok?` · 생성 +${m.extra}%`:""}</td><td><a class="btn sm ghost" href="#/practice/${l.id}">➕ 생성</a></td></tr>`; }).join("")}</table></div>`; }).join("")}
    <h2>📊 기록</h2><div class="grid">
      <div class="card"><h3>🧭 진단</h3><p>${diag?`${new Date(diag.when).toLocaleDateString("ko")} · ${diag.score}/${diag.total} · 끊긴 고리: <b>${diag.broken&&nodeOf(diag.broken)?nodeOf(diag.broken).label:"없음 🎉"}</b>`:"아직 진단 전"}</p><a class="btn sm ghost" href="#/diagnostic">진단</a></div>
      <div class="card"><h3>🏫 학교 시험 문제</h3><p>맞힘 체크 ${stNum}개</p><a class="btn sm ghost" href="#/schooltest">가기</a></div>
      <div class="card"><h3>✍️ 서술형 · 논술</h3><p>자기채점 ${ess}편 · 논술 ${ns}문제</p><a class="btn sm ghost" href="#/essay">가기</a></div>
      <div class="card"><h3>🔥 공식 유도 공방</h3><p>되살리기 완료 ${Object.values(store.get("forge",{})).filter(r=>r.lv>=4).length}개 · 시작 ${Object.keys(store.get("forge",{})).length}개</p><a class="btn sm ghost" href="#/forge">가기</a></div>
      <div class="card"><h3>🧭 수능 패턴 · 🏅 올림피아드</h3><p>패턴 ${pat}개 체크 · 메달 ${oly}개</p><a class="btn sm ghost" href="#/patterns">가기</a></div>
    </div>
    <div class="row" style="margin-top:16px"><a class="btn ghost" href="#/setup">⚙️ 학기·이름·시험일 바꾸기</a><a class="btn ghost" href="#/intro">📖 사이트 소개 · $x^2-x-6=0$ 이야기</a><a class="btn ghost" href="#/notes">📒 오답 노트 · 기록 내보내기</a></div>`);
  }
  function practice(lid,qs){ const l=byLesson(lid); if(!l) return notFound(); const n=Math.min(10,Math.max(1,+(new URLSearchParams(qs||"")).get("n")||5)); const items=window.GEN?window.GEN.make(l.id,l.node,n):[]; const m=mastery(l);
    render(`<div class="lhead ${GCOL(l.grade)}"><div class="crumb"><a href="#/me">내 학습</a> › <a href="#/study/${l.unit}/${l.id}">${l.title}</a> › 생성 문제</div>${tag(l.grade)} <span class="tag">목표율 ${m.pct}%</span> <span class="tag">정답률 ${m.acc!=null?Math.round(m.acc*100)+"%":"—"}</span><h1>➕ ${l.title} 생성 문제 ${items.length}</h1><p class="lead muted">같은 유형, 다른 숫자. 맞힐 때마다 목표율 +5% (최대 +50%). 틀리면 오답 노트에 들어가고 풀이가 열립니다.</p></div>
    ${items.length?quizHtml(items,"gen:"+l.id,Date.now()):'<div class="box warn">이 소단원은 아직 생성기가 없습니다.</div>'}
    <div class="row" style="margin-top:14px"><a class="btn" href="#/practice/${l.id}?n=${n}" onclick="setTimeout(()=>location.reload(),0)">➕ ${n}문제 더</a><a class="btn ghost" href="#/practice/${l.id}?n=10" onclick="setTimeout(()=>location.reload(),0)">10문제</a><a class="btn ghost" href="#/study/${l.unit}/${l.id}">📘 소단원</a><a class="btn ghost" href="#/me">🏠 대시보드</a></div>`); }

  // ---------- 주간 테스트 (학원식 정기 평가) · 오답 클리닉 (3회 통과제) ----------
  function weeklyBuild(g){ const ls=lessonsAll.filter(l=>l.grade===g); const prog=store.get("quiz",{}); const M={}; ls.forEach(l=>M[l.id]=mastery(l));
    const order=[...ls].sort((a,b)=>(M[a.id].pct-M[b.id].pct)||Math.random()-.5); const picked=[]; const used=new Set();
    for(const l of order){ if(picked.length>=10) break; if(used.has(l.unit)&&order.length>10&&Math.random()<.5) continue; used.add(l.unit);
      const fresh=l.quiz.map((q,i)=>({q,i})).filter(x=>prog["lesson:"+l.id+"#"+x.i]!==true); let item=null;
      if(fresh.length&&Math.random()<.5){ const x=fresh[rnd(0,fresh.length-1)]; item={l,q:x.q,key:"lesson:"+l.id,i:x.i}; } else { const gq=window.GEN?window.GEN.make(l.id,l.node,1)[0]:null; if(gq) item={l,q:gq,key:"gen:"+l.id,i:"w"+Date.now()+picked.length}; else if(fresh.length){ const x=fresh[0]; item={l,q:x.q,key:"lesson:"+l.id,i:x.i}; } }
      if(item) picked.push(item); }
    while(picked.length<10&&ls.length){ const l=ls[rnd(0,ls.length-1)]; const gq=window.GEN?window.GEN.make(l.id,l.node,1)[0]:null; if(gq) picked.push({l,q:gq,key:"gen:"+l.id,i:"w"+Date.now()+picked.length}); else break; }
    return picked; }
  const GRADE_OF=p=>p>=90?1:p>=80?2:p>=70?3:p>=60?4:p>=50?5:p>=40?6:p>=30?7:p>=20?8:9;
  function weekly(qs){ const p=profile(); if(!p) return setup(); const g=p.grade; const hist=store.get("weekly",[]); const pr=new URLSearchParams(qs||"");
    if(pr.get("start")!=="1"){ const last=hist[0]; return render(`<div class="crumb"><a href="#/me">내 학습</a> › 주간 테스트</div><h1>🏫 주간 테스트 <span class="muted" style="font-size:1rem">${G[g]}</span></h1>
      <p class="lead">대치동 학원의 '주간 정기 테스트' 방식입니다. 목표율이 낮은 소단원부터 <b>10문항</b>(기존 퀴즈 + 자동 생성 혼합), <b>15분 제한</b>, 제출 후 즉시 채점·추정 등급. 틀린 소단원은 자동으로 <b>오답 클리닉</b>에 들어가 3회 통과(당일·3일·7일)해야 졸업합니다.</p>
      <div class="stats"><div><b>${hist.length}</b>응시</div><div><b>${last?last.score+"/"+last.n:"—"}</b>최근 점수</div><div><b>${last?last.grade+"등급":"—"}</b>최근 추정 등급</div><div><b>${hist.length?Math.round(hist.slice(0,4).reduce((a,h)=>a+h.score/h.n,0)/Math.min(4,hist.length)*100):"—"}${hist.length?"%":""}</b>최근 4회 평균</div></div>
      <div class="row"><a class="btn" href="#/weekly?start=1">▶ 테스트 시작 (15분)</a><a class="btn ghost" href="#/clinic">🩺 오답 클리닉</a></div>
      ${hist.length?`<h2>기록</h2><table><tr><th>날짜</th><th>점수</th><th>추정 등급</th><th>틀린 소단원</th></tr>${hist.slice(0,12).map(h=>`<tr><td>${new Date(h.when).toLocaleDateString("ko")}</td><td>${h.score}/${h.n}</td><td>${h.grade}</td><td>${(h.wrong||[]).map(id=>byLesson(id)?byLesson(id).title:id).join(", ")||"없음"}</td></tr>`).join("")}</table>`:""}
      <div class="box"><b>추정 등급</b>은 정답률 구간(90%↑ 1등급 … 50%↑ 5등급)으로 환산한 참고값입니다. 실제 등급은 응시 집단에 따라 다릅니다.</div>`); }
    const items=weeklyBuild(g); if(!items.length) return render(`<p>문항을 만들 수 없습니다.</p>`); let left=900, done=false; const ans={}; const t0=Date.now();
    render(`<div class="crumb"><a href="#/weekly">주간 테스트</a> › 응시 중</div><div class="row" style="justify-content:space-between;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:2"><b>🏫 ${G[g]} 주간 테스트 · 10문항</b><b id="wk-timer">15:00</b></div>
      ${items.map((it,k)=>`<div class="quiz wk" data-k="${k}"><span class="qn">${k+1}</span> <span class="tag">${it.l.title}</span><br>${md(it.q.q)}<div class="opts">${it.q.opts.map((o,j)=>`<button data-j="${j}">${["①","②","③","④"][j]} ${md(o)}</button>`).join("")}</div></div>`).join("")}
      <div class="row"><button class="btn" id="wk-sub">제출 (<span id="wk-n">0</span>/10)</button></div>`);
    main.querySelectorAll(".quiz.wk .opts button").forEach(b=>b.onclick=()=>{ if(done) return; const q=b.closest(".quiz"); q.querySelectorAll("button").forEach(x=>x.classList.remove("on")); b.classList.add("on"); ans[q.dataset.k]=+b.dataset.j; $("#wk-n").textContent=Object.keys(ans).length; });
    const timer=setInterval(()=>{ left--; const el=$("#wk-timer"); if(!el){ clearInterval(timer); return; } el.textContent=`${String(Math.floor(left/60)).padStart(2,"0")}:${String(left%60).padStart(2,"0")}`; if(left<=0) submit(); },1000);
    function submit(){ if(done) return; done=true; clearInterval(timer); let score=0; const wrong=[]; items.forEach((it,k)=>{ const ok=ans[k]===it.q.a; if(ok) score++; else wrong.push(it.l.id); logQ(it.key,it.i,ok); if(it.key.startsWith("lesson:")){ const prog=store.get("quiz",{}); if(!(it.key+"#"+it.i in prog)) prog[it.key+"#"+it.i]=ok; store.set("quiz",prog); } if(!ok){ const notes=store.get("notes",[]); notes.unshift({key:it.key,i:it.i,q:it.q.q.replace(/\*\*/g,""),when:Date.now()}); store.set("notes",notes.slice(0,200)); } });
      const grade=GRADE_OF(score/items.length*100); const uniq=[...new Set(wrong)]; const cl=store.get("clinic",{}); uniq.forEach(id=>{ if(!cl[id]||cl[id].done>=3) cl[id]={done:0,next:Date.now(),since:Date.now()}; }); store.set("clinic",cl);
      const h=store.get("weekly",[]); h.unshift({when:Date.now(),score,n:items.length,grade,wrong:uniq,sec:Math.round((Date.now()-t0)/1000)}); store.set("weekly",h.slice(0,52));
      if(score) earnTok(score,"주간 테스트 정답"); if(grade===1) earnTok(5,"주간 테스트 1등급");
      render(`<div class="crumb"><a href="#/weekly">주간 테스트</a> › 결과</div><h1>${score} / ${items.length} <span class="st s${grade<=2?4:grade<=4?2:1}">추정 ${grade}등급</span></h1>
      <div class="box ${grade<=2?"ok":"warn"}">${grade<=2?"안정권입니다. 틀린 문항만 클리닉으로 마무리하세요.":grade<=4?"핵심 유형에 구멍이 있습니다. 클리닉 3회 통과가 이번 주 과제입니다.":"기본 개념부터 다시. 아래 소단원의 '핵심 개념 → 왜 그런지' 를 읽고 클리닉을 시작하세요."} 소요 ${Math.round((Date.now()-t0)/60)}초.</div>
      <table><tr><th>#</th><th>소단원</th><th>결과</th><th>풀이</th></tr>${items.map((it,k)=>`<tr><td>${k+1}</td><td><a href="#/study/${it.l.unit}/${it.l.id}">${it.l.title}</a></td><td>${ans[k]===it.q.a?"✅":ans[k]==null?"— 미응답":"❌ (정답 "+["①","②","③","④"][it.q.a]+")"}</td><td>${md(it.q.exp||"")}</td></tr>`).join("")}</table>
      ${uniq.length?`<h2>🩺 오답 클리닉 등록 ${uniq.length}건</h2><div class="row">${uniq.map(id=>`<a class="btn sm" href="#/clinic/${id}">${byLesson(id).title} 클리닉</a>`).join("")}</div>`:""}
      <div class="row" style="margin-top:14px"><a class="btn ghost" href="#/weekly">기록</a><a class="btn ghost" href="#/me">🏠 대시보드</a></div>`); }
    $("#wk-sub").onclick=()=>{ if(Object.keys(ans).length<items.length&&!confirm("아직 안 푼 문항이 있습니다. 제출할까요?")) return; submit(); };
  }
  function clinic(lid){ const cl=store.get("clinic",{}); const now=Date.now();
    if(!lid){ const rows=Object.entries(cl).map(([id,c])=>({l:byLesson(id),c})).filter(x=>x.l); return render(`<div class="crumb"><a href="#/me">내 학습</a> › 오답 클리닉</div><h1>🩺 오답 클리닉</h1>
      <p class="lead">학원 '오답 클리닉' 방식: 틀린 소단원은 같은 유형의 새 문제 3개를 <b>모두 맞혀야 1회 통과</b>, 당일 → 3일 뒤 → 7일 뒤 <b>3회 통과하면 졸업</b>(+5분). 한 번이라도 틀리면 그 회차를 다시 합니다.</p>
      ${rows.length?`<div class="grid wide">${rows.map(({l,c})=>{ const grad=c.done>=3; const ready=now>=c.next; return `<div class="card ${grad?"done":""}"><h3>${l.title}</h3><p class="muted">${G[l.grade]} · ${byUnit(l.unit).title}</p><p>${["○","●"][0].repeat(0)}${"●".repeat(c.done)}${"○".repeat(Math.max(0,3-c.done))} ${grad?"졸업 🎓":ready?"지금 풀 수 있음":"다음 회차 "+new Date(c.next).toLocaleDateString("ko")}</p>${grad?`<a class="btn sm ghost" href="#/study/${l.unit}/${l.id}">📘 복습</a>`:`<a class="btn sm ${ready?"":"ghost"}" href="#/clinic/${l.id}">${ready?"클리닉 풀기 (3문제)":"미리 연습"}</a>`}</div>`; }).join("")}</div>`:'<div class="box ok">클리닉에 등록된 소단원이 없습니다. 주간 테스트를 보면 틀린 소단원이 자동으로 들어옵니다.</div>'}
      <div class="row" style="margin-top:12px"><a class="btn" href="#/weekly">🏫 주간 테스트</a></div>`); }
    const l=byLesson(lid); if(!l) return notFound(); const c=cl[lid]||{done:0,next:now,since:now}; const items=window.GEN?window.GEN.make(l.id,l.node,3):[]; const ans={};
    render(`<div class="lhead ${GCOL(l.grade)}"><div class="crumb"><a href="#/clinic">오답 클리닉</a> › ${l.title}</div>${tag(l.grade)} <span class="tag">통과 ${c.done}/3</span><h1>🩺 ${l.title} 클리닉</h1><p class="lead muted">3문제를 모두 맞히면 통과. 틀리면 <a href="#/study/${l.unit}/${l.id}">오개념·함정</a>을 읽고 다시.</p></div>
      ${items.map((q,k)=>`<div class="quiz wk" data-k="${k}"><span class="qn">${k+1}</span> ${md(q.q)}<div class="opts">${q.opts.map((o,j)=>`<button data-j="${j}">${["①","②","③","④"][j]} ${md(o)}</button>`).join("")}</div><div class="exp" hidden>${md(q.exp||"")}</div></div>`).join("")}
      <div class="row"><button class="btn" id="cl-sub">채점</button></div><div id="cl-res"></div>`);
    main.querySelectorAll(".quiz.wk .opts button").forEach(b=>b.onclick=()=>{ const q=b.closest(".quiz"); if(q.dataset.done) return; q.querySelectorAll("button").forEach(x=>x.classList.remove("on")); b.classList.add("on"); ans[q.dataset.k]=+b.dataset.j; });
    $("#cl-sub").onclick=()=>{ let ok=0; items.forEach((q,k)=>{ const el=main.querySelector(`.quiz[data-k="${k}"]`); el.dataset.done=1; const r=ans[k]===q.a; if(r) ok++; el.querySelector(`.opts button[data-j="${q.a}"]`).classList.add("ok"); if(ans[k]!=null&&!r) el.querySelector(`.opts button[data-j="${ans[k]}"]`).classList.add("bad"); el.querySelector(".exp").hidden=false; logQ("gen:"+l.id,"c"+k,r); }); $("#cl-sub").disabled=true;
      const all=ok===items.length; const ready=now>=c.next; let msg;
      if(all&&ready){ c.done++; c.next=now+[3,7,14][Math.min(2,c.done)]*864e5; cl[lid]=c; store.set("clinic",cl); if(c.done>=3){ earnTok(5,l.title+" 클리닉 졸업"); msg=`🎓 <b>졸업!</b> 3회 모두 통과했습니다. 이 유형은 이제 당신 것입니다.`; } else msg=`✅ <b>${c.done}회 통과</b> — 다음 회차는 ${new Date(c.next).toLocaleDateString("ko")} 이후에.`; }
      else if(all) msg=`✅ 3문제 모두 정답 (연습). 정식 회차는 ${new Date(c.next).toLocaleDateString("ko")} 부터 인정됩니다.`;
      else msg=`❌ ${ok}/3 — 이번 회차는 통과하지 못했습니다. <a href="#/study/${l.unit}/${l.id}#pit">오개념·함정</a>을 읽고 다시 도전하세요.`;
      $("#cl-res").innerHTML=`<div class="box ${all?"ok":"warn"}">${msg}</div><div class="row"><a class="btn" href="#/clinic/${lid}" onclick="setTimeout(()=>location.reload(),0)">다시 3문제</a><a class="btn ghost" href="#/clinic">클리닉 목록</a></div>`; typeset(); };
  }

  function tokens(){ const t=tokGet(); const opts=[10,20,30,60].filter(x=>x<=t.bal);
    render(`<div class="crumb"><a href="#/me">내 학습</a> › 게임 시간 지갑</div><h1>🎟 게임 시간 지갑 <span class="muted" style="font-size:1rem">잔액 ${t.bal}분</span></h1>
    <p class="lead">공부한 만큼 <b>🏰 일평제국</b> 플레이 시간을 얻습니다. 게임 안에서는 번 시간이 1초씩 줄고, 0 이 되면 "학습하고 오세요" 화면이 뜹니다. 같은 문제를 반복해도 시간은 늘지 않고(첫 정답만), 생성 문제는 하루 15분, 전체 하루 120분이 상한입니다 — STUDYGOD 골드 정책과 같은 '학습과학 기반 차등 지급' 원칙입니다.</p>
    <div class="stats"><div><b>${t.bal}</b>잔액(분)</div><div><b>${t.day.earn}</b>오늘 획득</div><div><b>${t.earned}</b>누적 획득</div><div><b>${t.spent}</b>게임에 보냄</div></div>
    <div class="card"><h3>🏰 일평제국으로 보내기</h3><p class="muted">보낼 분량을 고르면 일평제국이 새 탭에서 열리며 시간이 자동으로 충전됩니다. (코드가 필요하면 아래에 표시됩니다 — 게임의 ⏱ 버튼에서 붙여넣기)</p><div class="row">${opts.length?opts.map(m=>`<button class="btn" data-m="${m}">${m}분 보내기</button>`).join(""):'<span class="muted">10분 이상 모이면 보낼 수 있습니다.</span>'}</div><div id="tok-code"></div></div>
    <h2>획득 규칙</h2><table>${TOK_RULES.map(([a,b])=>`<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join("")}</table>
    <h2>최근 내역</h2><table>${t.log.slice(0,20).map(x=>`<tr><td>${new Date(x.t).toLocaleString("ko")}</td><td>${x.w}</td><td><b>${x.m>0?"+":""}${x.m}분</b></td></tr>`).join("")||"<tr><td>아직 없음</td></tr>"}</table>`);
    main.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ const code=tokCode(+b.dataset.m); if(!code) return; const url=GAME_URL+"#study="+code; const m=b.dataset.m; window.open(url,"_blank"); tokens(); $("#tok-code").innerHTML=`<div class="box ok">🎟 ${m}분 전송 코드가 만들어졌습니다. <a class="btn sm" href="${url}" target="_blank" rel="noopener">🏰 일평제국 열기</a><br><small class="muted">코드: <code style="word-break:break-all">${code}</code></small></div>`; });
  }
  // ---------- 학원 시스템 (서바이벌 모의고사 · 유형 히트맵 · 선행 트랙 · 학부모 리포트 · 반 배정) ----------
  const typeCode=(l,i)=>{ const u=byUnit(l.unit); const li=u?u.lessons.findIndex(x=>x.id===l.id)+1:0; return `${l.unit.toUpperCase()}-${String(li).padStart(2,"0")}-Q${+i+1}`; };
  const CLASS_OF=p=>p<40?["기초반","s1"]:p<70?["개념반","s2"]:p<90?["심화반","s3"]:["최상위반","s5"];
  const SV_GRADE=p=>p>=88?1:p>=80?2:p>=70?3:p>=60?4:p>=50?5:p>=40?6:p>=30?7:p>=20?8:9;
  function snapSave(avg){ const sn=store.get("snap",{}); const k=todayKey(); if(sn[k]!==avg){ sn[k]=avg; const ks=Object.keys(sn).sort(); while(ks.length>120) delete sn[ks.shift()]; store.set("snap",sn); } }
  function survivalBuild(g,n){ const gi=gradeRank(g); const band=BAND[g]; const grades=GORDER.filter((x,i)=>i<=gi&&BAND[x]===band); const cur=lessonsAll.filter(l=>l.grade===g); const prog=store.get("quiz",{}); const items=[];
    // 1) 학교 시험 필수 문제(5지선다) — 현재 학년 전부 + 이전 학년 일부
    (D.schoolExams||[]).filter(e=>grades.includes(e.grade)).forEach(e=>e.items.forEach((it,i)=>{ if(!it.opts||it.opts.length!==5) return; const l=byLesson(it.l); if(!l) return; items.push({src:"학교시험",l,q:it.q,opts:it.opts,a:it.a,pts:it.pts||3,fig:it.fig,figp:it.figp,exp:it.steps?it.steps.join(" ")+" 답: "+it.ans:"",w:e.grade===g?3:1}); }));
    // 2) 현재 학년 퀴즈(미정답)
    cur.forEach(l=>l.quiz.forEach((q,i)=>{ if(prog["lesson:"+l.id+"#"+i]===true) return; items.push({src:"개념",l,q:q.q,opts:q.opts,a:q.a,pts:i>=3?4:3,exp:q.exp,w:2,key:"lesson:"+l.id,i}); }));
    const pick=[]; const perL={}; const pool=shuffle(items.flatMap(x=>Array(x.w).fill(x))); for(const x of pool){ if(pick.length>=n) break; if(pick.includes(x)) continue; if((perL[x.l.id]||0)>=2) continue; perL[x.l.id]=(perL[x.l.id]||0)+1; pick.push(x); }
    // 3) 부족하면 생성
    let guard=0; while(pick.length<n&&cur.length&&guard++<60){ const l=cur[rnd(0,cur.length-1)]; const gq=window.GEN?window.GEN.make(l.id,l.node,1)[0]:null; if(gq) pick.push({src:"생성",l,q:gq.q,opts:gq.opts,a:gq.a,pts:3,exp:gq.exp,key:"gen:"+l.id,i:"s"+Date.now()+pick.length}); }
    return shuffle(pick).sort((a,b)=>a.pts-b.pts).map((x,k)=>({...x,no:k+1})); }
  function survival(qs){ const p=profile(); if(!p) return setup(); const g=p.grade; const pr=new URLSearchParams(qs||""); const hist=store.get("survival",[]);
    if(pr.get("start")!=="1"){ const last=hist[0]; return render(`<div class="crumb"><a href="#/me">내 학습</a> › 서바이벌 모의고사</div><h1>🔥 서바이벌 모의고사 <span class="muted" style="font-size:1rem">${G[g]}</span></h1>
      <p class="lead">대형 학원 '서바이벌' 방식의 실전 시험: 현재 학년 전 범위 + 이전 학년 누적, <b>학교 시험 필수 문제(5지선다)·개념 퀴즈·생성 문제</b>를 섞어 배점(3·4점)으로 100점 환산. 시험지 모드로 한 번에 보고 OMR 답안 칸에 표시합니다. 결과는 추정 등급컷과 <b>단원별 오답 리포트</b>로 돌아오고, 틀린 소단원은 클리닉에 들어갑니다.</p>
      <div class="stats"><div><b>${hist.length}</b>응시</div><div><b>${last?last.score:"—"}</b>최근 원점수</div><div><b>${last?last.grade+"등급":"—"}</b>최근 추정</div><div><b>${hist.length?Math.max(...hist.map(h=>h.score)):"—"}</b>최고</div></div>
      <div class="row"><a class="btn" href="#/survival?start=1&n=20">▶ 20문항 · 60분</a><a class="btn" href="#/survival?start=1&n=30">▶ 30문항 · 100분 (실전)</a><a class="btn ghost" href="#/clinic">🩺 클리닉</a></div>
      <div class="box"><b>추정 등급컷</b> (원점수): 1등급 88 · 2등급 80 · 3등급 70 · 4등급 60 · 5등급 50 — 수능 수학의 통상적 컷 범위를 참고한 값이며 실제 등급은 응시 집단에 따라 달라집니다.</div>
      ${hist.length?`<h2>기록</h2><table><tr><th>날짜</th><th>문항</th><th>원점수</th><th>추정 등급</th><th>소요</th><th>약한 단원</th></tr>${hist.slice(0,12).map(h=>`<tr><td>${new Date(h.when).toLocaleDateString("ko")}</td><td>${h.n}</td><td>${h.score}</td><td>${h.grade}</td><td>${Math.round(h.sec/60)}분</td><td>${(h.weakUnits||[]).map(u=>byUnit(u)?byUnit(u).title:u).join(", ")||"-"}</td></tr>`).join("")}</table>`:""}`); }
    const n=+pr.get("n")===30?30:20; const items=survivalBuild(g,n); if(items.length<5) return render('<div class="box warn">문항이 부족합니다.</div>'); let left=n===30?6000:3600, done=false; const ans={}; const t0=Date.now(); const total=items.reduce((a,x)=>a+x.pts,0);
    const NUM=["①","②","③","④","⑤"];
    render(`<div class="paper sv"><div class="paper-head" style="position:sticky;top:0;background:var(--bg);z-index:2"><div><b>${G[g]} 서바이벌 모의고사</b> · ${items.length}문항 · ${total}점 만점</div><div class="row"><b id="sv-timer">${n===30?"100:00":"60:00"}</b><button class="btn sm" id="sv-sub">제출 (<span id="sv-n">0</span>/${items.length})</button></div></div>
      <div class="omr" id="sv-omr">${items.map(it=>`<div class="omr-row" data-no="${it.no}"><span class="no">${it.no}</span>${it.opts.map((_,j)=>`<button data-no="${it.no}" data-j="${j}">${NUM[j]}</button>`).join("")}</div>`).join("")}</div>
      <div class="paper-body">${items.map(it=>`<div class="pq" id="pq${it.no}"><div class="pq-h"><b>${it.no}.</b> <span class="tag">${it.pts}점</span> <span class="tag muted">${it.src}</span></div><div class="qrow"><p>${md(it.q)}</p>${figAny(it,"qfig")}</div><div class="choices sv-ch" data-no="${it.no}">${it.opts.map((o,j)=>`<button class="choice" data-no="${it.no}" data-j="${j}"><span class="num">${NUM[j]}</span> ${md(o)}</button>`).join("")}</div></div>`).join("")}</div></div>`);
    const mark=(no,j)=>{ ans[no]=j; main.querySelectorAll(`[data-no="${no}"] button, button[data-no="${no}"]`).forEach(b=>b.classList.toggle("on",+b.dataset.j===j)); $("#sv-n").textContent=Object.keys(ans).length; };
    main.querySelectorAll("#sv-omr button, .sv-ch .choice").forEach(b=>b.onclick=()=>{ if(!done) mark(+b.dataset.no,+b.dataset.j); });
    const timer=setInterval(()=>{ left--; const el=$("#sv-timer"); if(!el){ clearInterval(timer); return; } el.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`; if(left<=0) submit(); },1000);
    function submit(){ if(done) return; done=true; clearInterval(timer); let got=0; const byUnitR={}; const wrongL=[]; items.forEach(it=>{ const ok=ans[it.no]===it.a; if(ok) got+=it.pts; else wrongL.push(it.l.id); const u=byUnitR[it.l.unit]||(byUnitR[it.l.unit]={n:0,ok:0,pts:0,got:0}); u.n++; u.pts+=it.pts; if(ok){ u.ok++; u.got+=it.pts; } if(it.key) logQ(it.key,it.i,ok); if(it.key&&it.key.startsWith("lesson:")){ const prog=store.get("quiz",{}); if(!(it.key+"#"+it.i in prog)) prog[it.key+"#"+it.i]=ok; store.set("quiz",prog); } if(!ok){ const notes=store.get("notes",[]); notes.unshift({key:it.key||"sv:"+it.l.id,i:it.i||it.no,q:it.q.replace(/\*\*/g,""),when:Date.now()}); store.set("notes",notes.slice(0,200)); } });
      const score=Math.round(got/total*100); const grade=SV_GRADE(score); const uniq=[...new Set(wrongL)]; const cl=store.get("clinic",{}); uniq.forEach(id=>{ if(!cl[id]||cl[id].done>=3) cl[id]={done:0,next:Date.now(),since:Date.now()}; }); store.set("clinic",cl);
      const weakUnits=Object.entries(byUnitR).filter(([u,r])=>r.got/r.pts<0.6).map(([u])=>u); const sec=Math.round((Date.now()-t0)/1000);
      const h=store.get("survival",[]); h.unshift({when:Date.now(),n:items.length,score,grade,sec,weakUnits,wrong:uniq}); store.set("survival",h.slice(0,30));
      const okN=items.filter(it=>ans[it.no]===it.a).length; if(okN) earnTok(okN,"서바이벌 정답"); if(grade===1) earnTok(10,"서바이벌 1등급");
      const unitRows=Object.entries(byUnitR).map(([u,r])=>({u:byUnit(u),r,pct:Math.round(100*r.got/r.pts)})).sort((a,b)=>a.pct-b.pct);
      render(`<div class="crumb"><a href="#/survival">서바이벌 모의고사</a> › 결과</div><h1>${score}점 <span class="st s${grade<=2?4:grade<=4?2:1}">추정 ${grade}등급</span> <span class="muted" style="font-size:1rem">${okN}/${items.length} 정답 · ${Math.round(sec/60)}분</span></h1>
      <div class="box ${grade<=2?"ok":"warn"}">${grade<=2?"상위권입니다. 틀린 문항의 '왜' 만 정리하면 됩니다.":grade<=4?"중위권. 아래 약한 단원의 클리닉을 이번 주에 끝내면 한 등급이 오릅니다.":"기본 개념 구멍이 큽니다. 약한 단원의 소단원 페이지(핵심 개념→왜 그런지→퀴즈)부터."} 다음 등급컷까지 <b>${grade>1?[88,80,70,60,50,40,30,20][grade-2]-score:0}점</b>.</div>
      <h2>📊 단원별 오답 리포트</h2><table class="mtable">${unitRows.map(x=>`<tr><td><a href="#/study/${x.u.id}">${x.u.title}</a> <span class="muted small">${G[x.u.grade]}</span></td><td class="bar"><div class="mbar"><i style="width:${x.pct}%;${x.pct<60?"background:var(--bad)":""}"></i></div></td><td class="num">${x.pct}%</td><td class="muted small">${x.r.ok}/${x.r.n}문항 · ${x.r.got}/${x.r.pts}점</td></tr>`).join("")}</table>
      <h2>문항별</h2><table><tr><th>#</th><th>소단원</th><th>배점</th><th>결과</th><th>풀이</th></tr>${items.map(it=>`<tr><td>${it.no}</td><td><a href="#/study/${it.l.unit}/${it.l.id}">${it.l.title}</a></td><td>${it.pts}</td><td>${ans[it.no]===it.a?"✅":ans[it.no]==null?"— 미응답":"❌ (정답 "+NUM[it.a]+")"}</td><td class="small">${md(it.exp||"")}</td></tr>`).join("")}</table>
      ${uniq.length?`<h2>🩺 클리닉 등록 ${uniq.length}건</h2><div class="row">${uniq.slice(0,8).map(id=>`<a class="btn sm" href="#/clinic/${id}">${byLesson(id).title}</a>`).join("")}</div>`:""}
      <div class="row" style="margin-top:14px"><a class="btn ghost" href="#/survival">기록</a><a class="btn ghost" href="#/report">📄 주간 리포트</a><a class="btn ghost" href="#/me">🏠 대시보드</a></div>`); }
    $("#sv-sub").onclick=()=>{ if(Object.keys(ans).length<items.length&&!confirm("아직 안 푼 문항이 있습니다. 제출할까요?")) return; submit(); };
  }
  function types(qs){ const p=profile(); if(!p) return setup(); const pr=new URLSearchParams(qs||""); const g=pr.get("g")||p.grade; const units=D.curriculum.units.filter(u=>u.grade===g); const prog=store.get("quiz",{}); const L=store.get("qlog",[]); const cl=store.get("clinic",{});
    const cell=(l,i)=>{ const k="lesson:"+l.id+"#"+i; const code=typeCode(l,i); const att=L.filter(x=>x.k==="lesson:"+l.id&&String(x.i)===String(i)); const first=prog[k]; const cls=first===true?"ok":first===false?"bad":""; const acc=att.length?Math.round(100*att.filter(x=>x.ok).length/att.length):null; return `<a class="tcell ${cls}" href="#/study/${l.unit}/${l.id}#quiz" title="${code} · ${l.quiz[i]?l.quiz[i].q.replace(/\*\*|\$/g,"").slice(0,60):""}">${code.split("-")[2]}<small>${acc!=null?acc+"%":"—"}</small></a>`; };
    let okN=0,badN=0,noN=0; units.forEach(u=>u.lessons.forEach(l=>l.quiz.forEach((q,i)=>{ const v=prog["lesson:"+l.id+"#"+i]; if(v===true) okN++; else if(v===false) badN++; else noN++; })));
    render(`<div class="crumb"><a href="#/me">내 학습</a> › 유형 히트맵</div><h1>🗂 유형 코드 히트맵 <span class="muted" style="font-size:1rem">${G[g]}</span></h1>
    <p class="lead">학원 유형서처럼 모든 문항에 <b>유형 코드</b>(단원-소단원-문항, 예: U8-01-Q3)를 붙였습니다. 칸 색이 첫 시도 결과(초록 정답 · 빨강 오답 · 회색 미시도), 숫자는 누적 정답률. <b>빨간 칸이 모인 줄</b>이 지금 가장 먼저 메울 유형입니다.</p>
    <div class="pill-row">${GORDER.map(x=>`<a class="pill ${x===g?"on":""}" href="#/types?g=${x}">${G[x]}</a>`).join("")}</div>
    <div class="stats"><div><b style="color:var(--ok)">${okN}</b>정답 유형</div><div><b style="color:var(--bad)">${badN}</b>오답 유형</div><div><b>${noN}</b>미시도</div><div><b>${Object.keys(cl).filter(id=>byLesson(id)&&byLesson(id).grade===g&&cl[id].done<3).length}</b>클리닉 중</div></div>
    ${units.map(u=>`<div class="card"><h3>${u.title} <span class="muted small">${u.id.toUpperCase()}</span></h3><table class="tmap">${u.lessons.map(l=>{ const ll=byLesson(l.id); const gen=L.filter(x=>x.k==="gen:"+l.id); const gacc=gen.length?Math.round(100*gen.filter(x=>x.ok).length/gen.length):null; const c=cl[l.id]; return `<tr><td class="tl"><a href="#/study/${u.id}/${l.id}">${l.title}</a>${c?`<span class="st ${c.done>=3?"s5":"s1"}" style="margin-left:6px">${c.done>=3?"졸업":"클리닉 "+c.done+"/3"}</span>`:""}</td>${ll.quiz.map((q,i)=>`<td>${cell(ll,i)}</td>`).join("")}<td><a class="tcell gen ${gacc==null?"":gacc>=70?"ok":"bad"}" href="#/practice/${l.id}">생성<small>${gacc!=null?gacc+"% ("+gen.length+")":"—"}</small></a></td></tr>`; }).join("")}</table></div>`).join("")}
    <div class="row" style="margin-top:12px"><a class="btn" href="#/weekly">🏫 주간 테스트</a><a class="btn ghost" href="#/survival">🔥 서바이벌</a></div>`); }
  function track(){ const p=profile(); if(!p) return setup(); const g=p.grade; const gi=gradeRank(g); const next=GORDER[gi+1]; const M={}; lessonsAll.forEach(l=>M[l.id]=mastery(l));
    const cur=lessonsAll.filter(l=>l.grade===g); const nextL=next?lessonsAll.filter(l=>l.grade===next):[];
    const prereqOf=l=>[...ancestors(l.node)].flatMap(n=>lessonsOfNode(n)).filter(x=>gradeRank(x.grade)<gradeRank(l.grade)).filter((x,i,a)=>a.indexOf(x)===i);
    const rows=nextL.map(l=>{ const pre=prereqOf(l); const block=pre.filter(x=>M[x.id].pct<70); return {l,pre,block,open:!block.length}; });
    const strong=cur.filter(l=>M[l.id].pct>=100&&(M[l.id].acc==null||M[l.id].acc>=0.8));
    render(`<div class="crumb"><a href="#/me">내 학습</a> › 선행·심화 트랙</div><h1>🛤 선행·심화 트랙</h1>
    <p class="lead">학원 선행반은 '학년' 이 아니라 <b>선수 개념이 준비된 순서</b>로 나갑니다. 다음 학기 소단원은 선수 소단원 목표율이 <b>모두 70% 이상</b>일 때 열립니다(잠긴 것도 볼 수는 있지만, 먼저 선수 개념을 메우는 쪽이 빠릅니다). 현재 학기에서 목표 달성·정답률 80% 이상인 소단원은 심화 트랙(수능 패턴·올림피아드·서술형)으로 올립니다.</p>
    <h2>⏩ 선행 트랙 — ${next?G[next]:"다음 학기 없음"} <span class="muted small">열림 ${rows.filter(r=>r.open).length}/${rows.length}</span></h2>
    ${rows.length?`<div class="grid wide">${rows.map(r=>`<div class="card ${r.open?"":"locked"}"><h3>${r.open?"🔓":"🔒"} ${r.l.title}</h3><p class="muted small">${byUnit(r.l.unit).title}</p>${r.open?`<p class="muted">선수 개념 준비 완료${r.pre.length?` (${r.pre.map(x=>x.title).slice(0,3).join(", ")})`:""}</p><a class="btn sm" href="#/study/${r.l.unit}/${r.l.id}">선행 학습</a>`:`<p>먼저: ${r.block.map(x=>`<a href="#/study/${x.unit}/${x.id}">${x.title}</a> <span class="muted small">${M[x.id].pct}%</span>`).join(" · ")}</p><a class="btn sm ghost" href="#/practice/${r.block[0].id}">➕ ${r.block[0].title} 생성 5문제</a>`}</div>`).join("")}</div>`:'<div class="box">고3 기하 이후에는 수능 패턴·논술로 이어집니다.</div>'}
    <h2>🚀 심화 트랙 — ${G[g]} <span class="muted small">${strong.length}개 소단원 준비됨</span></h2>
    ${strong.length?`<div class="grid wide">${strong.map(l=>{ const pat=(D.suneung.patterns||[]).filter(x=>x.lesson===l.id); const oly=D.olympiad.items.filter(x=>x.lesson===l.id); const es=D.essay.filter(e=>e.lesson===l.id); const ns=nonsulData().univs.flatMap(u=>u.problems.map((pb,i)=>({u,pb,i}))).filter(x=>x.pb.lesson===l.id); return `<div class="card"><h3>${l.title} <span class="st s5">${M[l.id].pct}%</span></h3><div class="row">${pat.map(x=>`<a class="btn sm ghost" href="#/patterns/${x.id}">🧭 ${x.name}</a>`).join("")}${oly.map(x=>`<a class="btn sm ghost" href="#/olympiad/${x.id}">🏅 ${x.title}</a>`).join("")}${es.map(x=>`<a class="btn sm ghost" href="#/essay/${x.id}">✍️ ${x.title}</a>`).join("")}${ns.slice(0,2).map(x=>`<a class="btn sm ghost" href="#/nonsul/${x.u.id}?p=${x.i}">🎓 ${x.u.name}</a>`).join("")}${!pat.length&&!oly.length&&!es.length&&!ns.length?`<a class="btn sm ghost" href="#/practice/${l.id}?n=10">➕ 생성 10문제</a>`:""}</div></div>`; }).join("")}</div>`:'<div class="box">목표율 100% 이고 정답률 80% 이상인 소단원이 생기면 여기에 심화 과제가 열립니다.</div>'}`); }
  function report(){ const p=profile(); if(!p) return setup(); const g=p.grade; const M={}; lessonsAll.forEach(l=>M[l.id]=mastery(l)); const ls=lessonsAll.filter(l=>l.grade===g); const avg=Math.round(ls.reduce((a,l)=>a+M[l.id].pct,0)/Math.max(1,ls.length)); snapSave(avg);
    const L=store.get("qlog",[]); const wk=L.filter(x=>Date.now()-x.t<7*864e5); const days=new Set(wk.map(x=>todayKey(new Date(x.t)))).size; const acc=wk.length?Math.round(100*wk.filter(x=>x.ok).length/wk.length):null;
    const sn=store.get("snap",{}); const ago=Object.keys(sn).sort().filter(k=>k<=todayKey(new Date(Date.now()-7*864e5))).pop(); const prev=ago?sn[ago]:null;
    const weekly=store.get("weekly",[])[0], sv=store.get("survival",[])[0]; const cl=store.get("clinic",{}); const grad=Object.values(cl).filter(c=>c.done>=3).length; const clOpen=Object.values(cl).filter(c=>c.done<3).length;
    const t=tokGet(); const tokW=t.log.filter(x=>Date.now()-x.t<7*864e5); const earned=tokW.filter(x=>x.m>0).reduce((a,x)=>a+x.m,0), spent=-tokW.filter(x=>x.m<0).reduce((a,x)=>a+x.m,0);
    const fg=store.get("forge",{}); const fgW=Object.values(fg).filter(r=>Date.now()-r.when<7*864e5).length; const advice=consult(p,M).slice(0,3); const plan=weekPlan(p,M);
    const byLessonW={}; wk.forEach(x=>{ const id=lessonOfKey(x.k); if(!id) return; const r=byLessonW[id]||(byLessonW[id]={n:0,ok:0}); r.n++; if(x.ok) r.ok++; }); const weakW=Object.entries(byLessonW).filter(([id,r])=>r.n>=3&&r.ok/r.n<0.6).map(([id,r])=>({l:byLesson(id),r})).filter(x=>x.l);
    const [cn,cc]=CLASS_OF(avg);
    render(`<div class="report"><div class="crumb noprint"><a href="#/me">내 학습</a> › 학부모 주간 리포트</div><div class="row" style="justify-content:space-between"><h1>📄 주간 학습 리포트</h1><span class="row noprint"><button class="btn ghost" id="rp-share">📣 5줄 요약 보내기</button><a class="btn ghost" href="#/review">🪞 주간 돌아보기</a><button class="btn" id="rp-print">🖨 인쇄 / PDF</button></span></div>
    <p class="muted">${p.name?esc(p.name)+" · ":""}${G[g]} · ${new Date(Date.now()-6*864e5).toLocaleDateString("ko")} ~ ${new Date().toLocaleDateString("ko")} · 반 배정 <span class="st ${cc}">${cn}</span></p>
    <div class="stats"><div><b>${days}</b>학습일 / 7</div><div><b>${wk.length}</b>푼 문제</div><div><b>${acc!=null?acc+"%":"—"}</b>정답률</div><div><b>${avg}%</b>학기 목표율 ${prev!=null?`<small style="color:${avg>=prev?"var(--ok)":"var(--bad)"}">(${avg>=prev?"+":""}${avg-prev})</small>`:""}</div><div><b>${fgW}</b>유도 공방 통과</div><div><b>${earned}/${spent}</b>게임 시간 획득/사용(분)</div></div>
    <div class="grid"><div class="card"><h3>🏫 주간 테스트</h3><p>${weekly&&Date.now()-weekly.when<8*864e5?`${weekly.score}/${weekly.n} · 추정 ${weekly.grade}등급`:"이번 주 미응시"}</p></div><div class="card"><h3>🔥 서바이벌 모의고사</h3><p>${sv?`${sv.score}점 · 추정 ${sv.grade}등급 (${new Date(sv.when).toLocaleDateString("ko")})`:"미응시"}</p></div><div class="card"><h3>🩺 오답 클리닉</h3><p>진행 ${clOpen}건 · 졸업 ${grad}건</p></div>${(()=>{ const c=calStats(7); return `<div class="card"><h3>🎯 확신도 보정</h3><p>${c.tot?`착각 ${c.n.ill} · 운 ${c.n.lucky} · 안정 ${c.n.sure} · 미학습 ${c.n.miss} (보정률 ${c.rate}%)`:"이번 주 확신 표시 없음"}</p></div>`; })()}${(()=>{ const sp=store.get("spot",{}); const w=Object.values(sp).filter(r=>Date.now()-r.when<7*864e5); return `<div class="card"><h3>🔍 틀린 풀이 찾기</h3><p>${w.length?`${w.length}편 · 오류 줄 적중 ${w.filter(r=>r.ok).length}편`:"이번 주 미실시"}</p></div>`; })()}</div>
    ${(()=>{ const ups=schedGet().exams.map(e=>({e,dd:dayDiff(e.date)})).filter(x=>x.dd>=0).sort((a,b)=>a.dd-b.dd).slice(0,3); return ups.length?`<h2>다가오는 시험</h2><div class="row">${ups.map(x=>`<span class="chip">${esc(x.e.name||EXAM_TYPES[x.e.type])} <b>D-${x.dd}</b> · ${D.studyMethods.phases[phaseOf(x.dd)]||""}</span>`).join("")}</div>`:""; })()}
    <h2>이번 주 약점</h2>${weakW.length?`<ul class="bul">${weakW.map(x=>`<li><b>${x.l.title}</b> — ${x.r.ok}/${x.r.n} 정답 (${G[x.l.grade]} ${byUnit(x.l.unit).title})</li>`).join("")}</ul>`:'<p class="muted">정답률 60% 미만(3문제 이상)인 소단원이 없습니다.</p>'}
    ${(()=>{ const rv=store.get("review",{})[weekKey()]; return rv?`<h2>학생의 주간 돌아보기</h2><ul class="bul">${rv.good?`<li>잘된 것: ${esc(rv.good)}</li>`:""}${rv.stuck?`<li>막힌 것: ${esc(rv.stuck)}</li>`:""}${rv.ifc?`<li>다음 주 다짐: 만약 <b>${esc(rv.ifc)}</b> 이면 <b>${esc(rv.then||"")}</b></li>`:""}</ul>`:`<p class="muted small noprint">학생이 <a href="#/review">주간 돌아보기</a>를 쓰면 여기에 세 문장이 들어갑니다.</p>`; })()}
    <h2>컨설팅 요약</h2><ol class="steps">${advice.map(a=>`<li><b>${a.icon} ${a.title}</b> — ${a.body}</li>`).join("")}</ol>
    <h2>다음 주 계획</h2><div class="week">${plan.map(d=>`<div class="day"><div class="eyebrow">${d.label}</div>${d.items.map(it=>`<div>${it.t}</div>`).join("")}</div>`).join("")}</div>
    <h2>소단원별 목표율</h2><table class="mtable">${D.curriculum.units.filter(u=>u.grade===g).flatMap(u=>u.lessons.map(l=>{ const m=M[l.id]; const [sn2,sc]=STATUS(m.pct); return `<tr><td>${u.title} › ${l.title}</td><td class="bar"><div class="mbar"><i style="width:${Math.min(100,m.pct)}%"></i></div></td><td class="num">${m.pct}%</td><td><span class="st ${sc}">${sn2}</span></td></tr>`; })).join("")}</table>
    <p class="muted small">목표율 = 퀴즈 60 · 개념 10 · 공식(카드/유도) 15 · 시험/서술형 15 + 생성 문제 보너스. 추정 등급은 정답률 환산 참고값. TAD 공부방 · cncnature.github.io/tad-math</p></div>`);
    $("#rp-print").onclick=()=>window.print(); $("#rp-share").onclick=()=>shareNow($("#rp-share")); }

  // ---------- 시험 일정 · 자동 스케줄 · 과목별 공부법 컨설팅 ----------
  const schedGet=()=>{ const S=store.get("sched",{exams:[],hours:{wd:3,we:6}}); S.exams=S.exams||[]; S.hours=S.hours||{wd:3,we:6}; return S; };
  const EXAM_TYPES={mid:"중간고사",final:"기말고사",mock:"모의고사·학력평가",csat:"수능"};
  const SUBJ_ALL=["수학","국어","영어","과학","사회","역사","한국사"];
  const dayDiff=(d,from)=>Math.round((new Date(d+"T00:00:00")-new Date((from||todayKey())+"T00:00:00"))/864e5);
  const phaseOf=dd=>dd<0?(dd>=-3?"after":null):dd<=7?"final":dd<=21?"pattern":"concept";
  const addDays=(k,n)=>{ const d=new Date(k+"T00:00:00"); d.setDate(d.getDate()+n); return todayKey(d); };
  function examLessons(e){ const us=(e.units&&e.units.length)?e.units:null; if(us) return lessonsAll.filter(l=>us.includes(l.unit)); const g=(profile()||{}).grade; return lessonsAll.filter(l=>l.grade===g); }
  function nextExam(){ const S=schedGet(); return S.exams.filter(e=>dayDiff(e.date)>=0).sort((a,b)=>a.date.localeCompare(b.date))[0]||null; }
  // 날짜별 계획: 활성 시험(내신 21일 이내 우선, 아니면 가장 가까운 시험) → 단계 → 과목별 과제 → 시간 배분
  function schedPlan(days=14,M){ const S=schedGet(); M=M||(()=>{ const m={}; lessonsAll.forEach(l=>m[l.id]=mastery(l)); return m; })(); const SM=D.studyMethods; const out=[]; const cl=store.get("clinic",{});
    for(let i=0;i<days;i++){ const date=addDays(todayKey(),i); const wd=new Date(date+"T00:00:00").getDay(); const budget=(wd===0||wd===6?S.hours.we:S.hours.wd)*60;
      const ups=S.exams.map(e=>({e,dd:dayDiff(e.date,date)})).filter(x=>x.dd>=-3).sort((a,b)=>a.dd-b.dd);
      const naesin=ups.find(x=>(x.e.type==="mid"||x.e.type==="final")&&x.dd<=21&&x.dd>=-3); const act=naesin||ups.find(x=>x.dd>=0)||null;
      const mode=naesin?"내신":act?(act.e.type==="csat"?"수능":"모의고사"):"수능 트랙"; const phase=act?(naesin?phaseOf(act.dd):(act.dd<=7?"final":"csat")):"csat";
      const subjects=act?(act.e.subjects&&act.e.subjects.length?act.e.subjects:["수학"]):["수학",SUBJ_ALL[1+(i%5)]];
      const tasks=[]; const mathShare=subjects.includes("수학")?(subjects.length===1?1:0.4):0; const otherShare=subjects.length>1?(1-mathShare)/(subjects.length-(mathShare?1:0)):0;
      subjects.forEach(sub=>{ const share=sub==="수학"?mathShare:otherShare; let mins=Math.round(budget*share); if(mins<=0) return;
        if(sub==="수학"){ const ls=act?examLessons(act.e):lessonsAll.filter(l=>l.grade===(profile()||{}).grade); const sorted=[...ls].sort((a,b)=>M[a.id].pct-M[b.id].pct); const weak=sorted[i%Math.max(1,Math.min(3,sorted.length))]||sorted[0]; const due=Object.entries(cl).filter(([id,c])=>c.done<3&&new Date(date+"T23:59:59")>=c.next&&byLesson(id));
          const mt=[]; if(phase==="concept"){ if(weak) mt.push({t:`📘 ${weak.title} 개념→왜→퀴즈 (${M[weak.id].pct}%)`,m:30,h:`#/study/${weak.unit}/${weak.id}`}); const ff=weak?weak.formulas.find(f=>forgeOf(f)&&forgeLv(f)<2):null; if(ff) mt.push({t:`🔥 유도 공방: ${byFormula(ff).title}`,m:10,h:"#/forge/"+ff}); if(weak) mt.push({t:`➕ ${weak.title} 생성 5문제`,m:15,h:"#/practice/"+weak.id}); }
          else if(phase==="pattern"){ const g=act?(byUnit((act.e.units||[])[0])||{}).grade||(profile()||{}).grade:(profile()||{}).grade; mt.push({t:`🏫 학교 시험 필수 문제 (${G[g]||""} ${act&&act.e.type==="final"?"기말":"중간"}) 4문제`,m:25,h:`#/schooltest?g=${g}&t=${act&&act.e.type==="final"?"final":"mid"}`}); if(weak) mt.push({t:`➕ ${weak.title} 생성 5문제`,m:15,h:"#/practice/"+weak.id}); const es=weak?D.essay.find(e=>e.lesson===weak.id):null; if(es) mt.push({t:`✍️ 서술형: ${es.title}`,m:15,h:"#/essay/"+es.id}); const spS=store.get("spot",{}); const sp=(D.spot||[]).find(x=>ls.some(l=>l.id===x.lesson)&&!(spS[x.id]&&spS[x.id].ok&&spS[x.id].why)); if(sp) mt.push({t:`🔍 틀린 풀이 찾기: ${sp.title}`,m:10,h:"#/spot/"+sp.id}); }
          else if(phase==="final"){ mt.push(i%2?{t:"🔥 서바이벌 모의고사 20문항",m:60,h:"#/survival"}:{t:"🏫 주간 테스트 10문항 (15분)",m:20,h:"#/weekly"}); if(due.length) mt.push({t:`🩺 클리닉: ${byLesson(due[0][0]).title}`,m:15,h:"#/clinic/"+due[0][0]}); mt.push({t:"🧠 공식 카드 + 시험 전 훑기",m:10,h:"#/recall/run"}); }
          else if(phase==="after"){ mt.push({t:"📒 시험 오답을 계산/개념/해석/시간 으로 분류",m:30,h:"#/notes"}); if(due.length) mt.push({t:`🩺 클리닉: ${byLesson(due[0][0]).title}`,m:15,h:"#/clinic/"+due[0][0]}); }
          else { const pat=(D.suneung.patterns||[])[(i*7)%D.suneung.patterns.length]; mt.push({t:`🧭 수능 패턴: ${pat.name}`,m:20,h:"#/patterns/"+pat.id}); if(wd===6) mt.push({t:"🔥 서바이벌 30문항 100분",m:100,h:"#/survival"}); else if(weak) mt.push({t:`➕ ${weak.title} 생성 5문제 + 오답 분류`,m:20,h:"#/practice/"+weak.id}); if(due.length) mt.push({t:`🩺 클리닉: ${byLesson(due[0][0]).title}`,m:15,h:"#/clinic/"+due[0][0]}); }
          let used=0; mt.forEach(x=>{ if(used+x.m<=mins+10){ tasks.push({s:"수학",...x}); used+=x.m; } }); }
        else { const sm=SM.subjects[sub]; if(!sm) return; const list=sm[phase]||sm.csat||sm.concept; let used=0; const sid=(window.BRIEF&&window.BRIEF.SUBJ_ID||{})[sub]; const sl=[]; if(sid&&D.subjects&&D.subjects[sid]) D.subjects[sid].units.forEach(u=>u.lessons.forEach(l=>sl.push(l))); const sL=sl.length?sl[(i+Math.floor(Date.now()/864e5))%sl.length]:null; list.forEach((x,k)=>{ if(used+x.m<=mins+10){ tasks.push({s:sub,t:`${sm.icon} ${x.t}`,m:x.m,why:x.why,h:k===0&&sL?`#/sub/${sid}/${sL.id}`:undefined}); used+=x.m; } }); if(sL&&phase!=="after") tasks.push({s:sub,t:`${sm.icon} 차시: ${sL.title} (핵심→함정→퀴즈 3)`,m:10,h:`#/sub/${sid}/${sL.id}`}); } });
      out.push({date,wd,label:`${+date.slice(5,7)}/${+date.slice(8,10)} (${["일","월","화","수","목","금","토"][wd]})`,mode,phase,exam:act?act.e:null,dd:act?act.dd:null,tasks,budget}); }
    return out; }
  function schedConsult(M){ const S=schedGet(); const out=[]; const ups=S.exams.map(e=>({e,dd:dayDiff(e.date)})).filter(x=>x.dd>=-3).sort((a,b)=>a.dd-b.dd);
    if(!ups.length) out.push({icon:"📅",title:"시험 일정이 없습니다",body:"중간·기말·모의고사·수능 날짜를 넣으면 날짜를 거꾸로 세어 단계(개념→유형→실전→복기)와 과목별 과제를 매일 다시 짭니다.",cls:"warn"});
    ups.forEach(({e,dd})=>{ const ph=phaseOf(dd); const ls=examLessons(e); const avg=ls.length?Math.round(ls.reduce((a,l)=>a+M[l.id].pct,0)/ls.length):null; const weak=ls.filter(l=>M[l.id].pct<60).length;
      const msg={concept:`아직 ${dd}일. 범위 소단원 목표율 평균 ${avg}% — 개념 완성기입니다. 하루 1소단원씩 '핵심 개념→왜→퀴즈' 로 60% 이상 만들기${weak?` (60% 미만 ${weak}개)`:""}.`,pattern:`D-${dd}, 유형·내신 집중기. 학교 시험 필수 문제와 서술형으로 전환하세요. 범위 목표율 ${avg}%${avg!=null&&avg<70?" — 70% 이하 소단원부터":""}.`,final:`D-${dd}, 실전기. 새 개념 금지. 주간 테스트·서바이벌로 시간 감각, 틀린 것은 당일 클리닉. 범위 목표율 ${avg}%.`,after:`시험 ${-dd}일 전 종료. 48시간 안에 오답을 유형으로 분류해야 다음 시험에 남습니다.`}[ph];
      out.push({icon:e.type==="csat"?"🎯":e.type==="mock"?"📝":"🏫",title:`${e.name||EXAM_TYPES[e.type]} ${dd>=0?"D-"+dd:"D+"+(-dd)} · ${D.studyMethods.phases[ph]}`,body:msg+(e.subjects&&e.subjects.length?` 과목: ${e.subjects.join("·")}.`:""),cls:ph==="final"?"warn":"ok"}); });
    for(let i=0;i<ups.length-1;i++){ const a=ups[i],b=ups[i+1]; if(b.dd-a.dd<=7&&a.dd>=0) out.push({icon:"⚠️",title:`${a.e.name||EXAM_TYPES[a.e.type]} 와 ${b.e.name||EXAM_TYPES[b.e.type]} 가 ${b.dd-a.dd}일 간격`,body:"가까운 시험을 먼저 끝내고, 뒤 시험 과목은 '유지 과제'(공식 카드·기출 10문제)만 하루 20분으로 유지하세요.",cls:"warn"}); }
    const naesin=ups.find(x=>(x.e.type==="mid"||x.e.type==="final")&&x.dd<=21), csat=ups.find(x=>x.e.type==="csat"); if(naesin&&csat&&csat.dd<=60) out.push({icon:"⚖️",title:"내신과 수능이 겹치는 구간",body:`내신 D-${naesin.dd} 까지는 내신 범위에 60~70%, 수능 트랙은 '수능 패턴 1개 + 기출 10문제' 로 최소 유지. 내신 끝난 다음 날부터 서바이벌 주 1회로 복귀.`,cls:"warn"});
    return out; }
  function schedule(qs){ const p=profile(); if(!p) return setup(); const S=schedGet(); const pr=new URLSearchParams(qs||""); const M={}; lessonsAll.forEach(l=>M[l.id]=mastery(l)); const plan=schedPlan(14,M); const adv=schedConsult(M); const done=store.get("schedDone",{}); const SM=D.studyMethods; const tab=pr.get("s")||"수학";
    const ym=pr.get("m")||todayKey().slice(0,7); const [Y,Mo]=ym.split("-").map(Number); const first=new Date(Y,Mo-1,1); const nDays=new Date(Y,Mo,0).getDate(); const startW=first.getDay(); const exByDate={}; S.exams.forEach(e=>{ (exByDate[e.date]=exByDate[e.date]||[]).push(e); }); const planByDate={}; plan.forEach(d=>planByDate[d.date]=d);
    const prevM=Mo===1?`${Y-1}-12`:`${Y}-${String(Mo-1).padStart(2,"0")}`, nextM=Mo===12?`${Y+1}-01`:`${Y}-${String(Mo+1).padStart(2,"0")}`;
    const units=D.curriculum.units; const todayPlan=plan[0];
    render(`<div class="crumb"><a href="#/me">내 학습</a> › 일정 · 컨설팅</div><div class="row" style="justify-content:space-between"><h1>📅 시험 일정 · 자동 스케줄</h1><button class="btn ghost sm noprint" onclick="window.print()">🖨 인쇄</button></div>
    <p class="lead">최종 목표는 <b>수능</b>, 그 사이 <b>내신</b>(중간·기말)과 모의고사를 넣으면 날짜를 거꾸로 세어 <b>개념 완성 → 유형·내신 집중 → 실전 → 복기</b> 단계를 정하고, 과목별 과제와 시간을 매일 다시 배분합니다. 수학 과제는 이 사이트의 소단원·생성 문제·주간 테스트·서바이벌로 바로 이어지고, 다른 과목은 대형 학원(시대인재 등)이 공통으로 강조하는 공부법으로 과제를 만듭니다.</p>
    <div class="grid wide">${adv.map(a=>`<div class="box ${a.cls}"><b>${a.icon} ${a.title}</b><br>${a.body}</div>`).join("")}</div>
    <h2>🗓 시험 등록</h2><div class="card"><div class="row" style="flex-wrap:wrap;gap:8px;align-items:flex-end"><label>이름<br><input id="ex-name" placeholder="예: 2학기 기말고사" style="width:160px"></label><label>종류<br><select id="ex-type">${Object.entries(EXAM_TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></label><label>날짜<br><input id="ex-date" type="date"></label><div><div class="muted small">과목</div>${SUBJ_ALL.map(x=>`<label style="margin-right:8px"><input type="checkbox" class="ex-sub" value="${x}" ${x==="수학"?"checked":""}> ${x}</label>`).join("")}</div></div>
      <div style="margin-top:8px"><div class="muted small">수학 범위 (단원 선택 — 비우면 현재 학기 전체). 다른 과목 범위는 추가한 뒤 <a href="#/exam-prep">시험 대비</a>에서 과목별로 고릅니다.</div><div class="pill-row" id="ex-units">${units.filter(u=>Math.abs(gradeRank(u.grade)-gradeRank(p.grade))<=1).map(u=>`<label class="pill"><input type="checkbox" value="${u.id}" style="margin:0 4px 0 0">${G[u.grade]} ${u.title}</label>`).join("")}</div></div>
      <div class="row" style="margin-top:8px"><button class="btn" id="ex-add">추가</button><button class="btn ghost sm" id="ex-csat">수능 2026-11-19 추가</button><button class="btn ghost sm" id="ex-csat2">수능 2027-11-18 추가</button><label class="muted small">평일 <input id="h-wd" type="number" min="0" max="12" step="0.5" value="${S.hours.wd}" style="width:52px">시간 · 주말 <input id="h-we" type="number" min="0" max="14" step="0.5" value="${S.hours.we}" style="width:52px">시간</label></div>
      ${S.exams.length?`<table style="margin-top:10px"><tr><th>시험</th><th>날짜</th><th>D-day</th><th>과목</th><th>범위</th><th></th></tr>${[...S.exams].sort((a,b)=>a.date.localeCompare(b.date)).map(e=>{ const dd=dayDiff(e.date); return `<tr class="${dd<0?"muted":""}"><td>${esc(e.name||EXAM_TYPES[e.type])} <span class="tag">${EXAM_TYPES[e.type]}</span></td><td>${e.date}</td><td><b>${dd>=0?"D-"+dd:"D+"+(-dd)}</b></td><td>${(e.subjects||[]).join("·")}</td><td class="small">${(()=>{ const n=(e.units||[]).length; const m=(e.units||[]).filter(u=>byUnit(u)).map(u=>byUnit(u).title); return (m.length?"수학: "+m.join(", ")+(n>m.length?` 외 ${n-m.length}단원`:""):n?`${n}단원 지정`:"현재 학기 전체"); })()} <a href="#/exam-prep">편집</a></td><td><button class="btn sm ghost ex-del" data-id="${e.id}">삭제</button></td></tr>`; }).join("")}</table>`:'<p class="muted" style="margin-top:8px">등록된 시험이 없습니다.</p>'}</div>
    <h2>✅ 오늘 할 일 <span class="muted small">${todayPlan.label} · ${todayPlan.mode} 모드 · ${SM.phases[todayPlan.phase]||""} · 예산 ${todayPlan.budget}분</span></h2>
    <div class="card"><ul class="check">${todayPlan.tasks.map((t,k)=>{ const key=todayPlan.date+":"+k; return `<li><label><input type="checkbox" data-k="${key}" ${done[key]?"checked":""}> <b>${t.s}</b> ${t.h?`<a href="${t.h}">${esc(t.t)}</a>`:esc(t.t)} <span class="muted small">${t.m}분${t.why?" · "+esc(t.why):""}</span></label></li>`; }).join("")||'<li class="muted">계획할 과제가 없습니다. 시험을 등록하세요.</li>'}</ul><p class="muted small">합계 ${todayPlan.tasks.reduce((a,t)=>a+t.m,0)}분 / 예산 ${todayPlan.budget}분 · 완료 ${todayPlan.tasks.filter((t,k)=>done[todayPlan.date+":"+k]).length}/${todayPlan.tasks.length}</p></div>
    <h2>📆 ${Y}년 ${Mo}월 <span class="noprint"><a class="btn sm ghost" href="#/schedule?m=${prevM}&s=${tab}">◀</a> <a class="btn sm ghost" href="#/schedule?m=${nextM}&s=${tab}">▶</a></span></h2>
    <div class="cal">${["일","월","화","수","목","금","토"].map(d=>`<div class="cal-h">${d}</div>`).join("")}${Array(startW).fill('<div class="cal-d empty"></div>').join("")}${Array.from({length:nDays},(_,i)=>{ const k=`${Y}-${String(Mo).padStart(2,"0")}-${String(i+1).padStart(2,"0")}`; const ex=exByDate[k]||[]; const pl=planByDate[k]; const isT=k===todayKey(); return `<div class="cal-d ${isT?"today":""} ${ex.length?"ex":""}"><div class="n">${i+1}</div>${ex.map(e=>`<div class="ev ${e.type}">${esc(e.name||EXAM_TYPES[e.type])}</div>`).join("")}${pl?`<div class="pl muted">${pl.mode}·${pl.tasks.length}과제</div>`:""}</div>`; }).join("")}</div>
    <h2>🗂 14일 계획</h2><div class="week">${plan.map(d=>`<div class="day ${d.date===todayKey()?"today":""}"><div class="eyebrow">${d.label} · ${d.mode}${d.exam?` · ${esc(d.exam.name||EXAM_TYPES[d.exam.type])} ${d.dd>=0?"D-"+d.dd:"D+"+(-d.dd)}`:""}</div>${d.tasks.map(t=>t.h?`<a href="${t.h}">${esc(t.t)} <small>${t.m}′</small></a>`:`<div>${esc(t.t)} <small class="muted">${t.m}′</small></div>`).join("")}</div>`).join("")}</div>
    <h2>📚 과목별 공부법 <span class="muted small">— 대형 학원이 공통으로 강조하는 방식</span></h2>
    <div class="pill-row">${Object.keys(SM.subjects).map(k=>`<a class="pill ${k===tab?"on":""}" href="#/schedule?m=${ym}&s=${k}">${SM.subjects[k].icon} ${k}</a>`).join("")}</div>
    ${(()=>{ const sm=SM.subjects[tab]; return `<div class="grid wide">${["concept","pattern","final","after","csat"].map(ph=>`<div class="card"><h3>${SM.phases[ph]}</h3><ul class="bul">${(sm[ph]||[]).map(x=>`<li><b>${esc(x.t)}</b> <span class="muted small">${x.m}분</span><br><span class="muted small">${esc(x.why)}</span></li>`).join("")}</ul></div>`).join("")}</div>`; })()}
    <div class="card evidence" style="margin-top:12px"><div class="eyebrow">원칙 5가지</div>${SM.principles.map(([h,t])=>`<p><b>${h}</b> — ${t}</p>`).join("")}<p class="muted small">* 특정 학원의 내부 자료가 아니라 공개 설명회·칼럼·수기에서 반복되는 원칙을 정리한 것입니다.</p></div>`);
    const save=()=>{ store.set("sched",S); schedule(qs); };
    $("#ex-add").onclick=()=>{ const date=$("#ex-date").value; if(!date) return alert("날짜를 고르세요."); const type=$("#ex-type").value; S.exams.push({id:Math.random().toString(36).slice(2,9),name:$("#ex-name").value.trim()||EXAM_TYPES[type],type,date,subjects:[...main.querySelectorAll(".ex-sub:checked")].map(c=>c.value),units:[...main.querySelectorAll("#ex-units input:checked")].map(c=>c.value)}); save(); };
    $("#ex-csat").onclick=()=>{ S.exams.push({id:"csat2027",name:"2027학년도 수능",type:"csat",date:"2026-11-19",subjects:["국어","수학","영어","한국사","과학"],units:[]}); save(); };
    $("#ex-csat2").onclick=()=>{ S.exams.push({id:"csat2028",name:"2028학년도 수능",type:"csat",date:"2027-11-18",subjects:["국어","수학","영어","한국사","사회"],units:[]}); save(); };
    main.querySelectorAll(".ex-del").forEach(b=>b.onclick=()=>{ S.exams=S.exams.filter(e=>e.id!==b.dataset.id); save(); });
    ["h-wd","h-we"].forEach(id=>$("#"+id).onchange=()=>{ S.hours={wd:+$("#h-wd").value||0,we:+$("#h-we").value||0}; save(); });
    main.querySelectorAll('.check input[data-k]').forEach(c=>c.onchange=()=>{ const d=store.get("schedDone",{}); if(c.checked){ d[c.dataset.k]=Date.now(); earnTok(2,"오늘 계획 완료"); } else delete d[c.dataset.k]; store.set("schedDone",d); });
  }

  // ---------- 전담 AI 선생님 (교육과정 타임라인 · 수능 로드맵 · 자동 조사 게시판 · 종합 컨설팅) ----------
  const schoolYear=()=>{ const d=new Date(); return d.getMonth()+1>=3?d.getFullYear():d.getFullYear()-1; };
  const GRADE_YEAR={m11:1,m12:1,m21:2,g22:2,g31:3,g32:3,h11:4,h12:4,h2a:5,h2c:5,h2p:5,h3c:6,h3g:6};
  function cohort(g){ const gy=GRADE_YEAR[g]||2; const sy=schoolYear(); const csatYear=sy+(6-gy); const hakyeon=csatYear+1; const date=(D.eduTimeline.csat||{})[String(hakyeon)]||`${csatYear}-11-20`; return {gy,sy,csatYear,hakyeon,date,dd:dayDiff(date)}; }
  function advisor(qs){ const p=profile(); if(!p) return setup(); const ET=D.eduTimeline; const g=p.grade; const co=cohort(g); const M={}; lessonsAll.forEach(l=>M[l.id]=mastery(l)); const order=GORDER; const gi=order.indexOf(g);
    const avgOf=code=>{ const ls=lessonsAll.filter(l=>l.grade===code); return ls.length?Math.round(ls.reduce((a,l)=>a+M[l.id].pct,0)/ls.length):null; };
    const semYear=code=>{ const d=GRADE_YEAR[code]-co.gy; return co.sy+d; };
    const phase=ET.phases.find(ph=>order.indexOf(ph.from)<=gi&&gi<=order.indexOf(ph.to));
    const cur=ET.semesters[g]; const nextCode=order[gi+1]; const nxt=nextCode?ET.semesters[nextCode]:null;
    const weakMust=lessonsAll.filter(l=>l.grade===g).sort((a,b)=>M[a.id].pct-M[b.id].pct).slice(0,3);
    const adv=consult(p,M).slice(0,4); const sch=schedConsult(M).slice(0,2); const wk=store.get("weekly",[])[0]; const sv=store.get("survival",[])[0];
    const bulletins=(D.advisory||[]).filter(b=>b.grade.includes("all")||b.grade.some(x=>order.indexOf(x)>=gi)).slice(0,8);
    const lastUpd=(D.advisory||[]).map(b=>b.date).sort().pop()||ET.updated;
    render(`<div class="crumb"><a href="#/me">내 학습</a> › 전담 AI 선생님</div><div class="me-head"><div><div class="eyebrow">👩‍🏫 전담 AI 선생님 · ${G[g]} · ${co.hakyeon}학년도 수능 대상</div><h1>${p.name?esc(p.name)+" 님의 ":""}진학 로드맵 컨설팅</h1><p class="muted">2022 개정 교육과정과 2028학년도 이후 통합수능 체제를 기준으로, 지금 학기부터 수능(${co.date})까지의 길을 학기별로 잡고 매주 자동 조사한 입시 정보를 반영합니다.</p></div><div class="ring" style="--p:${Math.max(0,Math.min(100,100-co.dd/((6-1)*365)*100))}"><b>D-${co.dd}</b><span>${co.hakyeon}학년도 수능</span></div></div>
    <h2>🧭 지금 해야 할 것 <span class="muted small">— 선생님의 종합 판단</span></h2>
    <div class="grid wide">
      <div class="card adv p1"><h3>📍 현재 단계: ${phase?phase.name:"—"}</h3><p>${phase?phase.goal:""}</p><p class="muted small">KPI: ${phase?phase.kpi:""} · 현재 학기 목표율 평균 <b>${avgOf(g)}%</b>${wk?` · 주간 테스트 ${wk.grade}등급`:""}${sv?` · 서바이벌 ${sv.grade}등급`:""}</p></div>
      ${cur?`<div class="card adv p2"><h3>📘 ${cur.name} 꼭 알고 갈 것</h3><ul class="bul">${cur.must.map(x=>`<li>${md(x)}</li>`).join("")}</ul><p class="muted small">가장 약한 소단원: ${weakMust.map(l=>`<a href="#/study/${l.unit}/${l.id}">${l.title}</a> ${M[l.id].pct}%`).join(" · ")}</p></div>`:""}
      ${cur?`<div class="card adv p3"><h3>🏫 내신 출제 경향 · 교사 지도 방향</h3><ul class="bul">${cur.naesin.map(x=>`<li>${md(x)}</li>`).join("")}</ul><p class="muted small"><b>선생님들은:</b> ${cur.teacher.map(md).join(" / ")}</p></div>`:""}
      ${adv.map(a=>`<div class="card adv p${a.pri}"><h3>${a.icon} ${a.title}</h3><p>${a.body}</p><a class="btn sm" href="${a.href}">${a.label} →</a></div>`).join("")}
      ${sch.map(a=>`<div class="box ${a.cls}"><b>${a.icon} ${a.title}</b><br>${a.body}</div>`).join("")}
    </div>
    <h2>🗓 ${co.hakyeon}학년도 수능까지 학기별 타임라인</h2>
    <div class="tl">${order.slice(Math.max(0,gi-1)).map((code,k)=>{ const sm=ET.semesters[code]; if(!sm) return ""; const st=code===g?"now":order.indexOf(code)<gi?"done":"todo"; const av=avgOf(code); return `<details class="tl-item ${st}" ${code===g||code===nextCode?"open":""}><summary><span class="tl-dot"></span><b>${sm.name}</b> <span class="muted small">${semYear(code)}년 · ${sm.subject}</span>${av!=null?` <span class="st ${st==="now"?"s2":st==="done"?"s4":"s0"}">${av}%</span>`:""}</summary><div class="tl-body"><p><b>꼭 알고 갈 것</b></p><ul class="bul">${sm.must.map(x=>`<li>${md(x)}</li>`).join("")}</ul><p><b>내신 경향</b></p><ul class="bul">${sm.naesin.map(x=>`<li>${md(x)}</li>`).join("")}</ul><p class="muted small">→ ${esc(sm.next)}</p>${st!=="done"?`<a class="btn sm ghost" href="#/me?g=${code}">${st==="now"?"이 학기 대시보드":"미리 보기(선행)"}</a>`:""}</div></details>`; }).join("")}
      <div class="tl-item csat"><span class="tl-dot"></span><b>🎯 ${co.hakyeon}학년도 수능 — ${co.date}</b> <span class="muted small">수학 공통: 대수·미적분Ⅰ·확률과 통계</span></div></div>
    <h2>📌 입시·교육과정 체제 (2022 개정 · 2028학년도 이후)</h2>
    <div class="grid">${[["📖 교육과정",ET.system.curriculum],["🎯 수능",ET.system.csat],["🏫 내신",ET.system.naesin],["🎓 고교학점제",ET.system.credit]].map(([h,t])=>`<div class="card"><h3>${h}</h3><p>${md(t)}</p></div>`).join("")}</div>
    <div class="card"><h3>수학 교과 변화(2022 개정)</h3><ul class="bul">${ET.system.mathChanges.map(x=>`<li>${md(x)}</li>`).join("")}</ul><h3>연간 시험 일정</h3><ul class="bul">${ET.system.schedule.map(x=>`<li>${md(x)}</li>`).join("")}</ul></div>
    <h2>📰 자동 조사 게시판 <span class="muted small">— 마지막 갱신 ${lastUpd} · 매주 월요일 아침 AI 가 입시·교육과정·내신 경향을 검색해 갱신</span></h2>
    <div class="grid wide">${bulletins.map(b=>`<div class="card"><div class="row" style="justify-content:space-between"><span class="tag">${esc(b.tag)}</span><span class="muted small">${b.date}</span></div><h3>${esc(b.title)}</h3><p>${md(b.body)}</p><p class="muted small">출처: ${b.src.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p>${b.action?`<a class="btn sm ghost" href="${b.action.href}">${esc(b.action.label)} →</a>`:""}</div>`).join("")}</div>
    <div class="box"><b>이 선생님이 하는 일</b> — ① 매주 월요일 입시·교육과정·내신 경향을 검색해 게시판 갱신 ② 조사 결과로 학기 로드맵(꼭 알고 갈 것·내신 경향)을 수정 ③ 사이트 데이터 오류·약점을 찾으면 코드를 고쳐 배포 ④ 이 화면의 컨설팅은 접속할 때마다 내 기록(목표율·정답률·테스트·클리닉·일정)으로 다시 계산. 사람이 해야 할 것은 학기 선택과 시험 날짜 등록뿐입니다.</div>
    <div class="row" style="margin-top:12px"><a class="btn" href="#/admissions">🎓 입시 컨설팅</a><a class="btn ghost" href="#/schedule">📅 일정·스케줄</a><a class="btn ghost" href="#/track">🛤 선행·심화 트랙</a><a class="btn ghost" href="#/report">📄 주간 리포트</a></div>`); }

  // ---------- 입시 컨설팅 (수시·정시 전략 · 대학별 전형 · 자동 조사) ----------
  const admGet=()=>store.get("adm",{naesin:"",mock:{kor:"",math:"",eng:"",tam:""},track:"자연",spec:3,school:"일반고",region:"수도권",wish:[],major:""});
  function admProfile(a){ const n=parseFloat(a.naesin); const ms=["kor","math","eng","tam"].map(k=>parseFloat(a.mock[k])).filter(x=>!isNaN(x)); const m=ms.length?ms.reduce((x,y)=>x+y,0)/ms.length:NaN; const sp=+a.spec||3; const P=D.admissions.profiles;
    let id="base"; if(!isNaN(n)&&!isNaN(m)){ if(m<=n-1.5) id="jungsi"; else if(n<=2.0&&m<=3) id="gyogwa"; else if(n<=3.0&&sp>=4) id="jongap"; else if(m<=n-1&&sp<=3) id="nonsul"; else if(n<=3.5||m<=4) id=(sp>=4?"jongap":m<n?"nonsul":"gyogwa"); }
    else if(!isNaN(n)){ id=n<=2?"gyogwa":n<=3?"jongap":"base"; } else if(!isNaN(m)){ id=m<=2.5?"jungsi":"base"; }
    return {n,m,sp,prof:P.find(x=>x.id===id)}; }
  // 대학 tier ↔ 등급 대략 대응 (정시·교과 기준 참고값)
  const tierBand=t=>({1:[1,1.5],2:[1.5,2.5],3:[2.5,3.5],4:[3.5,4.5],5:[4.5,6]})[t]||[3,4];
  function admChance(u,pr){ const [lo,hi]=tierBand(u.tier); const g=isNaN(pr.m)?pr.n:isNaN(pr.n)?pr.m:Math.min(pr.n,pr.m)*.6+Math.max(pr.n,pr.m)*.4; if(isNaN(g)) return ["?","s0"]; if(g<=lo) return ["안정","s4"]; if(g<=hi) return ["적정","s2"]; if(g<=hi+1) return ["상향","s1"]; return ["도전","s0"]; }
  function admissions(qs){ const p=profile(); if(!p) return setup(); const A=D.admissions; const a=admGet(); const pr=admProfile(a); const pr_=new URLSearchParams(qs||""); const tab=pr_.get("t")||"plan"; const co=cohort(p.grade); const gy=GRADE_YEAR[p.grade]||2; const hk=gy>=6?"h3":gy===5?"h2":gy===4?"h1":null;
    const wishU=a.wish.map(id=>A.univs.find(u=>u.id===id)).filter(Boolean);
    const cardPlan=()=>{ if(!wishU.length) return null; const rated=wishU.map(u=>({u,c:admChance(u,pr)})); const by=k=>rated.filter(x=>x.c[0]===k); const pick=[...by("상향").slice(0,2),...by("적정").slice(0,2),...by("안정").slice(0,2)]; const rest=rated.filter(x=>!pick.includes(x)); while(pick.length<6&&rest.length) pick.push(rest.shift()); return pick; };
    const plan=cardPlan();
    const warn=[]; if(isNaN(pr.n)&&isNaN(pr.m)) warn.push("내신·모의고사 등급을 넣으면 유형 판정과 6장 설계가 정확해집니다."); if(!isNaN(pr.n)&&!isNaN(pr.m)&&pr.m>pr.n+1) warn.push(`모의고사(${pr.m.toFixed(1)})가 내신(${pr.n})보다 1등급 이상 낮습니다 — 교과·학종 지원 시 수능최저 충족이 최대 위험. 서바이벌·클리닉으로 수능 등급부터.`); if(!isNaN(pr.n)&&!isNaN(pr.m)&&pr.n>pr.m+1) warn.push(`내신(${pr.n})이 모의고사(${pr.m.toFixed(1)})보다 약합니다 — 논술·정시 비중을 높이고, 수시는 상향 위주로.`); if(a.track==="의약"&&a.region!=="수도권") warn.push("비수도권 고교라면 의·약학 지역인재 전형이 1순위 — 해당 지역 대학의 지역인재 모집 인원과 최저를 먼저 확인."); if(gy<=3) warn.push("중학생은 전형 선택보다 '내신 습관 + 수능 공통 범위 개념' 이 전부입니다. 고1 1학기 내신이 교과·학종의 출발점이므로 중3 겨울에 공통수학1을 끝내세요.");
    const bulletins=(A.bulletins||[]).slice(0,10);
    render(`<div class="crumb"><a href="#/me">내 학습</a> › 입시 컨설팅</div><div class="me-head"><div><div class="eyebrow">🎓 입시 컨설팅 · ${co.hakyeon}학년도 대입 · ${G[p.grade]}</div><h1>${p.name?esc(p.name)+" 님의 ":""}수시·정시 전략</h1><p class="muted">내신·모의고사·세특·희망 대학을 넣으면 학생 유형을 판정하고 수시 6장·정시 3장을 설계합니다. 대학별 전형 특징은 2026학년도 모집요강 기준 요약이며, 매주 자동 조사로 갱신됩니다(마지막 ${A.updated}). 최종 확인은 각 입학처·adiga.kr.</p></div><div class="ring" style="--p:${Math.min(100,Math.round(100-co.dd/1825*100))}"><b>D-${co.dd}</b><span>${co.hakyeon}학년도 수능</span></div></div>
    <div class="pill-row">${[["plan","🧭 내 전략"],["univ","🏛 대학별 전형"],["system","📘 수시·정시 체계"],["calendar","📅 입시 캘린더"],["news","📰 자동 조사"]].map(([k,n])=>`<a class="pill ${tab===k?"on":""}" href="#/admissions?t=${k}">${n}</a>`).join("")}</div>
    ${tab==="plan"?`
    <div class="card"><h3>① 내 성적·강점 입력</h3><div class="row" style="flex-wrap:wrap;gap:10px;align-items:flex-end">
      <label>내신 평균 등급<br><input id="ad-n" type="number" step="0.1" min="1" max="9" value="${esc(a.naesin)}" style="width:80px" placeholder="2.3"></label>
      ${[["kor","국어"],["math","수학"],["eng","영어"],["tam","탐구"]].map(([k,n])=>`<label>모의 ${n}<br><input class="ad-m" data-k="${k}" type="number" step="1" min="1" max="9" value="${esc(a.mock[k]||"")}" style="width:60px"></label>`).join("")}
      <label>세특·탐구 강도<br><select id="ad-s">${[1,2,3,4,5].map(v=>`<option value="${v}" ${+a.spec===v?"selected":""}>${v} ${["매우 약함","약함","보통","강함","매우 강함"][v-1]}</option>`).join("")}</select></label>
      <label>계열<br><select id="ad-t">${["자연","인문","의약","예체능"].map(v=>`<option ${a.track===v?"selected":""}>${v}</option>`).join("")}</select></label>
      <label>고교·지역<br><select id="ad-sc">${["일반고","자사고","특목고","특성화고","검정고시"].map(v=>`<option ${a.school===v?"selected":""}>${v}</option>`).join("")}</select> <select id="ad-r">${["수도권","비수도권"].map(v=>`<option ${a.region===v?"selected":""}>${v}</option>`).join("")}</select></label>
      <label>희망 학과(선택)<br><input id="ad-major" value="${esc(a.major||"")}" placeholder="예: 컴퓨터공학" style="width:150px"></label></div>
      <div class="muted small" style="margin-top:8px">희망 대학(최대 10개)</div><div class="pill-row">${A.univs.map(u=>`<label class="pill ${a.wish.includes(u.id)?"on":""}"><input type="checkbox" class="ad-w" value="${u.id}" ${a.wish.includes(u.id)?"checked":""} style="margin:0 4px 0 0">${u.name}</label>`).join("")}</div>
      <div class="row" style="margin-top:8px"><button class="btn" id="ad-save">저장하고 전략 다시 계산</button><span class="muted small">입력값은 이 브라우저(로그인 시 계정)에만 저장됩니다.</span></div></div>
    ${pr.prof?`<div class="card adv p1"><h3>② 판정: <span class="st s2">${pr.prof.name}</span> <span class="muted small">(${pr.prof.cond})</span></h3><ol class="steps">${pr.prof.plan.map(x=>`<li>${md(x)}</li>`).join("")}</ol>${warn.map(w=>`<div class="box warn">⚠️ ${md(w)}</div>`).join("")}</div>`:""}
    <div class="card"><h3>③ 수시 6장 설계 <span class="muted small">— ${A.system.cards}</span></h3>${plan?`<table><tr><th>구분</th><th>대학</th><th>추천 전형</th><th>이유 · 할 일</th></tr>${plan.map(({u,c})=>`<tr><td><span class="st ${c[1]}">${c[0]}</span></td><td><a href="${esc(u.site)}" target="_blank" rel="noopener">${u.name}</a></td><td class="small">${(()=>{ const tr=u.tracks; const want=pr.prof?pr.prof.id:"gyogwa"; const f=tr.find(t=>want==="gyogwa"?t.startsWith("교과"):want==="jongap"?t.startsWith("종합"):want==="nonsul"?t.startsWith("논술"):t.startsWith("정시"))||tr[0]; return esc(f); })()}</td><td class="small">${esc(u.strategy)}</td></tr>`).join("")}</table><p class="muted small">정시 3장: 위 표의 '안정' 대학 이상을 가·나·다군에 하나씩. 수시 합격 시 정시 지원 불가.</p>`:'<p class="muted">희망 대학을 고르면 상향·적정·안정으로 나눠 6장을 설계합니다.</p>'}</div>
    ${hk?`<div class="card"><h3>④ 올해 할 일 (${G[p.grade]})</h3><ul class="bul">${A.system.calendar[hk].map(x=>`<li>${md(x)}</li>`).join("")}</ul></div>`:`<div class="card"><h3>④ 고교 진학 전 준비</h3><ul class="bul">${A.system.calendar.h1.slice(0,2).map(x=>`<li>${md(x)}</li>`).join("")}<li>중3 겨울: 공통수학1(다항식·방정식·경우의 수·행렬) 선행 — 선행 트랙 참고</li></ul><a class="btn sm ghost" href="#/track">🛤 선행 트랙</a></div>`}
    <div class="card"><h3>⑤ 이 사이트로 보강하기</h3><div class="row">${pr.prof&&pr.prof.id==="nonsul"?'<a class="btn sm" href="#/nonsul">🎓 대학별 수리논술</a>':""}<a class="btn sm ghost" href="#/survival">🔥 서바이벌(수능최저)</a><a class="btn sm ghost" href="#/essay">✍️ 서술형(세특 재료)</a><a class="btn sm ghost" href="#/schedule">📅 일정</a><a class="btn sm ghost" href="#/advisor">👩‍🏫 전담 선생님</a></div></div>`:""}
    ${tab==="univ"?`<p class="muted">계열·희망에 따라 보세요. 각 카드의 전형명은 2026학년도 기준 통칭이며 정확한 명칭·최저·일정은 입학처 링크에서.</p><div class="grid wide">${A.univs.map(u=>{ const c=admChance(u,pr); return `<div class="card ${a.wish.includes(u.id)?"done":""}"><div class="row" style="justify-content:space-between"><h3 style="margin:0"><a href="${esc(u.site)}" target="_blank" rel="noopener">${u.name}</a></h3><span class="st ${c[1]}">${c[0]}</span></div><ul class="bul">${u.tracks.map(t=>`<li>${esc(t)}</li>`).join("")}</ul><p class="small">${md(u.note)}</p><p class="small"><b>전략:</b> ${md(u.strategy)}</p>${nonsulData().univs.some(x=>x.name.startsWith(u.name.replace("학교","")))?`<a class="btn sm ghost" href="#/nonsul">🎓 수리논술 챕터</a>`:""}</div>`; }).join("")}</div>`:""}
    ${tab==="system"?`<div class="card"><p>${md(A.system.overview)}</p></div><div class="grid wide">${A.system.tracks.map(t=>`<div class="card"><h3>${t.name}</h3><p class="muted small">누구: ${esc(t.who)}</p><p>${md(t.how)}</p><p class="small"><b>전략:</b> ${md(t.tip)}</p></div>`).join("")}</div><div class="card"><h3>학생부종합 평가 요소</h3><table>${A.system.jongapFactors.map(([h,t])=>`<tr><td><b>${h}</b></td><td>${md(t)}</td></tr>`).join("")}</table><p class="muted small">${md(A.system.cards)}</p></div><h2>학생 유형별 기본 전략</h2><div class="grid wide">${A.profiles.map(x=>`<div class="card ${pr.prof&&pr.prof.id===x.id?"adv p1":""}"><h3>${x.name} <span class="muted small">${esc(x.cond)}</span></h3><ol class="steps">${x.plan.map(y=>`<li>${md(y)}</li>`).join("")}</ol></div>`).join("")}</div>`:""}
    ${tab==="calendar"?`<div class="grid wide">${[["h1","고1"],["h2","고2"],["h3","고3"]].map(([k,n])=>`<div class="card ${hk===k?"adv p1":""}"><h3>${n}</h3><ul class="bul">${A.system.calendar[k].map(x=>`<li>${md(x)}</li>`).join("")}</ul></div>`).join("")}</div><div class="box">${co.hakyeon}학년도 수능 ${co.date} · 수시 원서 ${co.csatYear}년 9월 · 정시 원서 ${co.csatYear}년 12월 말. <a href="#/schedule">📅 일정에 등록</a></div>`:""}
    ${tab==="news"?`<p class="muted">매주 월요일 아침 전담 AI 가 대학별 전형 계획·수능최저·논술 일정·입시 결과 공개 자료를 검색해 이 게시판과 대학 카드를 갱신합니다.</p><div class="grid wide">${bulletins.map(b=>`<div class="card"><div class="row" style="justify-content:space-between"><span class="tag">${esc(b.tag)}</span><span class="muted small">${b.date}</span></div><h3>${esc(b.title)}</h3><p>${md(b.body)}</p><p class="muted small">출처: ${b.src.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p></div>`).join("")}</div>`:""}
    <div class="box" style="margin-top:14px"><b>안내</b> — 이 컨설팅은 공개 자료를 바탕으로 한 참고용 자동 분석입니다. 합격 가능성 표시(안정·적정·상향)는 대학 등급대의 대략적 대응이며 학과·전형·해당 연도 경쟁률에 따라 크게 달라집니다. 지원 전 반드시 해당 연도 모집요강과 학교 진학 상담을 확인하세요.</div>`);
    const sb=$("#ad-save"); if(sb) sb.onclick=()=>{ const na={naesin:$("#ad-n").value,mock:{},spec:$("#ad-s").value,track:$("#ad-t").value,school:$("#ad-sc").value,region:$("#ad-r").value,major:$("#ad-major").value.trim(),wish:[...main.querySelectorAll(".ad-w:checked")].map(c=>c.value).slice(0,10)}; main.querySelectorAll(".ad-m").forEach(i=>na.mock[i.dataset.k]=i.value); store.set("adm",na); admissions(qs); };
  }

  // ---------- 홈 ----------
  function home(){ if(!profile()) return setup(); if(window.ROOM) return window.ROOM.route("me",["me"],""); return me(); }
  function intro(){
    const nCore=D.formulas.filter(f=>f.core).length;
    const due = srsDue().length;
    render(`
    <section class="hero">
      <div class="hero-art">${["1F4D0","2B55","1F4C8","1F3B2","1F9EE","1F53A"].map(c=>ico(c,"ico float")).join("")}</div>
      <div class="eyebrow">중1 ~ 고3 · 무료 · 오픈소스 · 로그인으로 기록 이어하기</div>
      <h1>수학, 외우기 전에 먼저 만져 보세요</h1>
      <p class="lead">중1 소인수분해부터 고3 미적분·기하까지 한 장의 개념 지도로 이어집니다. 개념마다 손으로 밀고 당기는 판, 공식이 태어나는 이야기, 오개념과 출제 포인트. 왜 그런지를 본 공식은 잊어도 다시 만들 수 있습니다.</p>
      <div class="row"><a class="btn" href="#/me">🏠 내 학습 대시보드</a><a class="btn ghost" href="#/diagnostic">🧭 끊긴 곳부터 진단하기</a><a class="btn ghost" href="#/lab">🔬 그냥 만져 보기</a><a class="btn ghost" href="#/study">📚 학기 고르기</a>${due?`<a class="btn ghost" href="#/recall">🧠 오늘 복습할 공식 ${due}개</a>`:""}</div>
      <div class="stats">
        <div><b>${lessonsAll.length}</b>소단원</div><div><b>${D.formulas.length}</b>공식</div><div><b>${nCore}</b>정말 외울 것</div><div><b>${D.roadmap.nodes.length}</b>개념 노드</div><div><b>${Object.keys(window.WIDGETS).length}</b>만지는 위젯</div><div><b>${D.life.length}</b>생활 속 수학</div>
      </div>
    </section>
    <h2>이 아래는 $x^2-x-6=0$ 한 문제가 풀리기까지의 이야기입니다</h2>
    <p class="muted">근의 공식은 외웠는데 왜 그렇게 푸는지는 본 적이 없는 학생을 위해. 같은 문제를 네 번, 다르게 봅니다 — 곡선으로, 식으로, 사슬로, 길로.</p>
    <div class="card"><div class="eyebrow">① 곡선으로 보기</div><p>이 식을 그래프로 그리면 $y=x^2-x-6$. 답은 곡선이 x 축을 지나는 두 점에 있습니다. 설명을 읽기 전에 먼저 c 를 밀어 보세요 — 두 근이 다가오다 사라집니다.</p><div class="widget" id="home-widget"></div></div>
    <div class="grid wide">
      <div class="card"><h3>② 식으로 되살리기</h3><p>$x^2-x-6=(x-3)(x+2)$. 인수분해는 곱셈 공식을 거꾸로 읽는 것이고, 곱셈 공식은 넓이 그림입니다.</p><a href="#/formulas/difference-of-squares">📐 합차 공식 →</a> · <a href="#/lab/diffsq">🔬 ㄱ자 펴기 →</a></div>
      <div class="card"><h3>③ 사슬로 보기</h3><p>이 문제가 안 풀리면 이유는 문제 안에 없습니다. 식의 계산 → 곱셈 공식 → 인수분해 → 이차방정식. 끊긴 고리를 찾습니다.</p><a href="#/diagnostic">🧭 18문항으로 끊긴 곳 찾기 →</a></div>
      <div class="card"><h3>④ 길로 보기</h3><p>이차방정식 별 하나 아래에는 중1 식의 계산부터 선수 개념이, 위로는 고1 복소수·도형의 방정식이 이어집니다.</p><a href="#/roadmap">🗺 개념 지도 열기 →</a></div>
    </div>
    <h2>🔗 개념이 만나는 자리</h2><p class="muted">한 문제에 두세 단원. 풀이 단계마다 어느 개념을 썼는지 보이는 '다리 문제' ${D.bridge.length}편.</p>
    <div class="grid wide">${D.bridge.slice(0,3).map(b=>`<a class="card link ${GCOL(b.grade)}" href="#/bridge/${b.id}">${tag(b.grade)}<h3>${b.title}</h3><div class="chain">${b.nodes.map(n=>`<span class="chip">${nodeOf(n).label}</span>`).join('<span class="arr">+</span>')}</div></a>`).join("")}</div>
    <div class="row" style="margin:10px 0 4px"><a class="btn ghost sm" href="#/bridge">전체 보기 →</a></div>
    <div class="card evidence"><div class="eyebrow">🔬 학습 과학에 근거한 네 가지 장치</div><div class="grid" style="margin-top:8px">
      <div><h4>🔀 섞어 풀기</h4><p class="muted">단원을 섞어 '어느 개념인지' 부터 고르게 합니다. 7학년 787명 무작위 실험에서 한 달 뒤 시험 61% vs 38% (Rohrer 외, 2020).</p><a href="#/mix">오늘의 6문제 →</a></div>
      <div><h4>🧠 간격 반복</h4><p class="muted">공식을 하루·3일·일주일 간격으로 다시 묻습니다. 벼락치기보다 장기 기억에 2배 이상 효과(Dunlosky 외, 2013 '높은 효용').</p><a href="#/recall">암기 카드 →</a></div>
      <div><h4>📖 이야기로 유도</h4><p class="muted">공식이 왜 그 모양인지 역사와 그림으로 먼저 봅니다. 유도를 본 공식은 잊어도 다시 만들 수 있습니다.</p><a href="#/study/u8/quadratic-eq">근의 공식 이야기 →</a></div>
      <div><h4>⚠️ 오개념 먼저</h4><p class="muted">소단원마다 '가장 많이 틀리는 지점' 을 먼저 보여 줍니다. 틀린 문제는 자동으로 오답 노트에.</p><a href="#/notes">오답 노트 →</a></div>
    </div></div>
    <h2>학기별로 바로 가기</h2>
    <div class="pill-row">${GORDER.map(g=>`<a class="pill" href="#/study">${G[g]} ${D.curriculum.units.filter(u=>u.grade===g).length}</a>`).join("")}</div>
    <div class="grid">${D.curriculum.units.filter(u=>["g22","g31","g32"].includes(u.grade)).map(u=>`<a class="card link unit ${GCOL(u.grade)}" href="#/study/${u.id}">${ico(UNIT_ICON[u.id]||"1F4D8","ico big")}<div>${tag(u.grade)}</div><h3>${u.title}</h3><p class="muted">${u.desc}</p></a>`).join("")}</div>
    <p class="muted">중1·중2-1·고1~고3 단원은 <a href="#/study">수학 학습</a>에서. 중2-2~중3-2 가 가장 깊게 구성되어 있고 나머지 학년은 핵심 소단원부터 채워 가는 중입니다.</p>
    <h2>더 둘러보기</h2>
    <div class="grid">
      <a class="card link" href="#/patterns">${ico("1F9ED")}<h3>수능 패턴 도감</h3><p class="muted">10년간 해마다 나온 ${D.suneung.patterns.length}가지 구조 — 신호·첫 수·동형 문제 3단계 풀이, 패턴 알아맞히기.</p></a>
      <a class="card link" href="#/nonsul">${ico("1F393")}<h3>대학별 수리논술 · 의약학 논술</h3><p class="muted">연세·고려·성균관·한양·중앙 등 ${nonsulData().univs.length}개 대학(군)의 10년 출제 경향 + 연도별 주제 순환 동형 문제 ${nonsulData().univs.reduce((a,u)=>a+u.problems.length,0)}개 · 모범 답안 · 채점 루브릭 · 의·약학(과학·의학논술) 탭.</p></a>
      <a class="card link" href="#/forge">${ico("1F525")}<h3>공식 유도 공방</h3><p class="muted">${(D.derivations||[]).length}개 공식을 조각 잇기 → 빈칸 → 왜 그 걸음 → 되살리기 4단계로. 함정 조각과 이유 고르기로 '순서 외우기' 를 막습니다.</p></a>
      <a class="card link" href="#/olympiad">${ico("1F3C5")}<h3>올림피아드 퀴즈</h3><p class="muted">KMO·KJMO·AMC 에서 되풀이되는 '생각의 기술' ${D.olympiad.items.length}문제 — 비둘기집·홀짝·색칠·보조선. 힌트 3단계, 메달 수집.</p></a>
      <a class="card link" href="#/schooltest">${ico("1F3EB")}<h3>학교 시험 필수 문제</h3><p class="muted">학년·학기별 중간·기말·학력평가에서 꼭 나오는 ${D.schoolExams.reduce((a,e)=>a+e.items.length,0)}문항과 서술형 풀이.</p></a>
      <a class="card link" href="#/daily">${ico("1F3C6")}<h3>하루 10분 코스</h3><p class="muted">암기 3장 → 섞어 풀기 6문제 → 이야기 1편. 연속 일수 도장.</p></a>
      <a class="card link" href="#/essay">${ico("1F4A1")}<h3>서술형·증명·자기설명</h3><p class="muted">먼저 쓰고, 모범 답안과 비교하고, 채점 기준으로 자기 채점. ${D.essay.length}편.</p></a>
      <a class="card link" href="#/formulas">${ico(SEC_ICON.formulas)}<h3>공식 사전</h3><p class="muted">${D.formulas.length}편 중 정말 외울 것은 ${nCore}편. 나머지는 유도 한 줄.</p></a>
      <a class="card link" href="#/recall">${ico(SEC_ICON.recall)}<h3>공식 암기법</h3><p class="muted">기억 장치 + 간격 반복 카드. 내일 다시 묻습니다.</p></a>
      <a class="card link" href="#/exam">${ico(SEC_ICON.exam)}<h3>중간·기말 전 훑기</h3><p class="muted">시험 범위를 한 줄씩 체크. 6개 시험.</p></a>
      <a class="card link" href="#/slides">${ico(SEC_ICON.slides)}<h3>수업 슬라이드</h3><p class="muted">10분 수업용 ${D.slides.length}편. 교실에서 바로 띄우기.</p></a>
      <a class="card link" href="#/play">${ico(SEC_ICON.play)}<h3>플레이</h3><p class="muted">공식 짝 맞추기, 인수분해 러시, 삼각비 플래시…</p></a>
      <a class="card link" href="#/ecosystem">${ico(SEC_ICON.eco)}<h3>수학의 생태계</h3><p class="muted">개념·공식·인물·쓰임이 한 장으로.</p></a>
      <a class="card link" href="#/life">${ico(SEC_ICON.life)}<h3>생활 속 수학</h3><p class="muted">TV 인치, 피자 L, 로또, 경사로 8%.</p></a>
      <a class="card link" href="#/people">${ico(SEC_ICON.people)}<h3>수학 인물</h3><p class="muted">탈레스부터 튜키까지 ${D.people.length}명.</p></a>
    </div>
    <div class="box"><b>보호자·선생님께</b> — 이 사이트는 문제를 많이 푸는 곳이 아니라 왜 그런지를 손으로 만져 이해하는 곳입니다. 진단은 「중2 부족」이 아니라 「인수분해에서 끊김」처럼 개념 하나를 가리키고, 그 소단원으로 바로 이어집니다. 모든 기능이 무료이며 학습 기록은 이 브라우저에만 저장됩니다.</div>`);
    window.WIDGETS.quadratic.render($("#home-widget"));
  }

  // ---------- 수학 학습 ----------
  function study(){
    const prog=store.get("quiz",{});
    const done=l=>{ const keys=Object.keys(prog).filter(k=>k.startsWith("lesson:"+l.id+"#")); return keys.length? Math.round(100*keys.filter(k=>prog[k]).length/l.quiz.length):0; };
    const bands=[["중학교",GORDER.filter(g=>BAND[g]==="중학교")],["고등학교",GORDER.filter(g=>BAND[g]==="고등학교")]];
    render(`<div class="crumb"><a href="#/">홈</a> › 수학 학습</div><h1>${ico(SEC_ICON.study,"ico")} 수학 학습 <span class="muted" style="font-size:1rem">중1 ~ 고3 · ${D.curriculum.units.length}단원 ${lessonsAll.length}소단원</span></h1><p class="lead">소단원마다 핵심 개념 → 왜 그런지 → (공식이 태어나는 이야기) → 오개념 → 출제 포인트 → 공식 → 예제 → 퀴즈 → 이 개념의 자리 순서로 이어집니다. 중2-2~중3-2 는 가장 깊게, 다른 학년은 핵심 소단원 중심으로 구성되어 있으며 계속 확장됩니다.</p>
    <div class="pill-row">${GORDER.map(g=>`<a class="pill" href="#g-${g}">${G[g]}</a>`).join("")}</div>
    ${bands.map(([bn,gs])=>`<h2 style="margin-top:1.6em">${bn}</h2>`+gs.map(g=>{ const us=D.curriculum.units.filter(u=>u.grade===g); return us.length?`<h3 id="g-${g}">${tag(g)} ${G[g]} <span class="muted" style="font-weight:400;font-size:.9rem">${us.length}단원 · ${us.reduce((a,u)=>a+u.lessons.length,0)}소단원</span></h3><div class="grid wide">${us.map(u=>`<div class="card ${GCOL(u.grade)}">${ico(UNIT_ICON[u.id]||"1F4D8","ico big")}<h3><a href="#/study/${u.id}">${u.title}</a></h3><p class="muted">${u.desc}</p><ol style="padding-left:18px;margin:0">${u.lessons.map(l=>`<li><a href="#/study/${u.id}/${l.id}">${l.title}</a> <span class="muted" style="font-size:.8rem">${done(l)?`퀴즈 ${done(l)}%`:""}</span></li>`).join("")}</ol></div>`).join("")}</div>`:""; }).join("")).join("")}
    <h2>🌿 줄기로 보기</h2><p class="muted">학년은 꼬리표일 뿐입니다. 개념의 선후관계로 한 줄에 세우면 이렇게 됩니다.</p>
    ${[["geo","도형과 측정"],["alg","변화와 관계"],["num","수와 연산"],["stat","자료와 가능성"]].map(([st,n])=>`<div class="box"><b>${n}</b> — ${D.roadmap.nodes.filter(x=>x.strand===st&&x.unit).map(x=>`<a href="#/study/${x.unit}">${x.label}</a>`).join(" → ")}</div>`).join("")}`);
    main.querySelectorAll('a[href^="#g-"]').forEach(a=>a.onclick=e=>{ e.preventDefault(); const t=document.getElementById(a.getAttribute("href").slice(1)); if(t) t.scrollIntoView({behavior:"smooth"}); });
  }
  function unit(id){
    const u=byUnit(id); if(!u) return notFound();
    render(`<div class="lhead ${GCOL(u.grade)}"><div class="crumb"><a href="#/">홈</a> › <a href="#/study">수학 학습</a> › ${G[u.grade]}</div><div class="row">${ico(UNIT_ICON[u.id]||"1F4D8","ico hero")}<div>${tag(u.grade)}<h1>${u.title}</h1><p class="lead">${u.desc}</p></div></div></div>
    <div class="grid wide">${u.lessons.map((l,i)=>`<a class="card link" href="#/study/${u.id}/${l.id}"><div class="eyebrow">소단원 ${i+1}</div><h3>${l.title}</h3><p class="muted">${teaser(l.concept[0],70)}</p><div>${l.formulas.map(f=>byFormula(f)?`<span class="tag">📐 ${byFormula(f).title}</span>`:"").join("")}</div></a>`).join("")}</div>
    <h2>이 단원과 이어진 것</h2><div class="row">${[...new Set(u.lessons.map(l=>l.node))].map(n=>`<a class="btn ghost sm" href="#/roadmap/${n}">🗺 ${nodeOf(n).label} 의 자리</a>`).join("")}${Object.values(window.WIDGETS).some(w=>u.lessons.some(l=>l.node===w.node))?`<a class="btn ghost sm" href="#/lab">🔬 관련 위젯</a>`:""}<a class="btn ghost sm" href="#/exam">📝 시험 전 훑기</a></div>`);
  }
  // 도해: 소단원/공식에 붙는 그림 (data/lesson-figs.js + js/figures.js)
  function figOf(id){ const m=(D.lessonFigs||{})[id]; if(!m||!window.FIG||!window.FIG[m.fig]) return ""; try{ return `<figure class="lfig"><div class="figwrap">${window.FIG[m.fig](m.p||{})}</div>${m.cap?`<figcaption>${md(m.cap)}</figcaption>`:""}</figure>`; }catch(e){ console.warn("fig",id,e); return ""; } }
  // 수식($…$)을 중간에서 자르지 않는 요약문
  function teaser(t,n){ t=String(t).replace(/\*\*/g,""); if(t.length<=n) return md(t); let cut=n; const before=t.slice(0,cut); const dollars=(before.match(/\$/g)||[]).length; if(dollars%2===1) cut=before.lastIndexOf("$"); const sp=t.lastIndexOf(" ",cut); if(sp>n*0.6) cut=sp; return md(t.slice(0,cut).trim())+"…"; }
  function figAny(x,cls="lfig"){ if(!x||!x.fig||!window.FIG||!window.FIG[x.fig]) return ""; try{ return `<figure class="${cls}"><div class="figwrap">${window.FIG[x.fig](x.figp||{})}</div></figure>`; }catch(e){ console.warn("fig",x.fig,e); return ""; } }
  function figOfFormula(f){ if(f.fig&&window.FIG&&window.FIG[f.fig]){ try{ return `<figure class="lfig"><div class="figwrap">${window.FIG[f.fig](f.figp||{})}</div>${f.figcap?`<figcaption>${md(f.figcap)}</figcaption>`:""}</figure>`; }catch(e){} } const l=lessonsAll.find(l=>l.formulas.includes(f.id)&&(D.lessonFigs||{})[l.id]); return l?figOf(l.id):""; }
  function lesson(uid,lid){
    const u=byUnit(uid), l=byLesson(lid); if(!u||!l) return notFound();
    const idx=u.lessons.findIndex(x=>x.id===lid); const prev=u.lessons[idx-1], next=u.lessons[idx+1];
    const node=nodeOf(l.node); const pre=preds(l.node).map(nodeOf), post=succs(l.node).map(nodeOf);
    const widgets=Object.entries(window.WIDGETS).filter(([k,w])=>w.node===l.node);
    const lifeItems=D.life.filter(x=>x.node===l.node).slice(0,3); const ppl=D.people.filter(p=>p.link===l.id||p.node===l.node).slice(0,2);
    { const v=store.get("visit",{}); v[l.id]={n:(v[l.id]?v[l.id].n:0)+1,last:Date.now()}; store.set("visit",v); } const mst=mastery(l); const [stn,stc]=STATUS(mst.pct);
    render(`<div class="lhead ${GCOL(u.grade)}"><div class="crumb"><a href="#/">홈</a> › <a href="#/study">수학 학습</a> › <a href="#/study/${u.id}">${u.title}</a></div>${tag(u.grade)} <span class="tag">소단원 ${idx+1}/${u.lessons.length}</span> <span class="st ${stc}">목표율 ${mst.pct}% · ${stn}</span><h1>${l.title}</h1><p class="lead">${teaser(l.concept[0],90)}</p>${(D.standards&&D.standards.lessons[l.id])?`<p class="muted small" title="2022 개정 수학과 교육과정(교육부 고시 제2022-33호 별책 8)">성취기준 ${D.standards.lessons[l.id].map(c=>`<code>[${c}]</code> ${esc(D.standards.codes[c]||"")}`).join(" · ")}</p>`:""}</div>
    <div class="pill-row">${[["c","핵심 개념"],["why","왜 그런지"],["story","이야기"],["pit","오개념"],["pt","출제 포인트"],["f","공식"],["ex","예제"],["quiz","퀴즈"],["bridge","개념 연결"],["place","개념의 자리"],["wb","🖊 판서"],...(((D.lectures||{})[l.id])?[["lec","🎓 강의"]]:[])].map(([k,n])=>`<button class="pill" data-to="${k}">${n}</button>`).join("")}</div>
    <h2 id="c">핵심 개념</h2><div class="concept-row"><ul>${l.concept.map(c=>`<li>${md(c)}</li>`).join("")}</ul>${figOf(l.id)}</div>
    <h2 id="why">왜 그런지</h2><div class="box">${md(l.why)}</div>
    ${l.story?`<h2 id="story">📖 공식이 태어나는 이야기</h2><p class="muted">외우기 전에 읽는 서너 문단. 어디서 왔고 왜 그 모양인지 알면 공식은 저절로 나옵니다.</p><div class="story">${l.story.map((st,i)=>`<div class="st"><div class="st-n">${i+1}</div><div><h4>${md(st.h)}</h4><p>${md(st.t)}</p></div></div>`).join("")}</div>`:""}
    ${window.LECTURE?window.LECTURE.section(l):""}
    ${window.BOARD_AUTO&&window.BOARD_AUTO.section?window.BOARD_AUTO.section(l):""}
    ${l.visuals&&l.visuals.length?`<h2 id="vis">🖼 한눈에 보기</h2>${window.VIS.renderAll(l.visuals)}`:""}
    ${l.pitfalls?`<h2 id="pit">⚠️ 흔한 오개념 · 함정</h2><ul class="pit">${l.pitfalls.map(c=>`<li>${md(c)}</li>`).join("")}</ul>`:""}
    ${(D.spot||[]).filter(x=>x.lesson===l.id).map(x=>{ const r=store.get("spot",{})[x.id]; return `<a class="card link" href="#/spot/${x.id}" style="display:block;margin:8px 0">🔍 <b>틀린 풀이 찾기</b> — ${x.title} ${r?`<span class="tag">${r.ok?"오류 찾음 ✓":"다시 도전"}</span>`:'<span class="tag">채점자 되기</span>'}</a>`; }).join("")}
    ${l.points?`<h2 id="pt">🎯 출제 포인트</h2><ul class="pt">${l.points.map(c=>`<li>${md(c)}</li>`).join("")}</ul>`:""}
    ${widgets.length?`<h2>만져 보기</h2>${widgets.map(([k,w])=>`<div class="widget" id="w-${k}"><b>${MF(w.title)}</b><p class="muted">${MF(w.desc)}</p></div>`).join("")}`:""}
    ${l.formulas.length?`<h2 id="f">이 단원의 공식</h2><div class="grid">${l.formulas.map(f=>byFormula(f)).filter(Boolean).map(f=>`<a class="card link" href="#/formulas/${f.id}"><h3>${f.title} ${f.core?'<span class="tag">외울 것</span>':'<span class="tag">되살릴 것</span>'}</h3><div class="formula">$${texCard(f.tex)}$</div>${forgeOf(f.id)?`<div class="muted small">🔥 유도 공방 ${forgeLv(f.id)}/4</div>`:""}</a>`).join("")}</div>`:""}
    <h2 id="ex">예제</h2><div class="card"><p><b>문제.</b> ${md(l.example.q)}</p><details class="sol"><summary>풀이 보기</summary><ol class="steps">${l.example.sol.map(s=>`<li>${md(s)}</li>`).join("")}</ol><p><b>답:</b> ${md(l.example.ans)}</p></details></div>
    <h2 id="quiz">확인 퀴즈 <span class="muted" style="font-weight:400;font-size:.9rem">맞힌 ${mst.qc}/${mst.qn}</span></h2>${quizHtml(l.quiz,"lesson:"+l.id)}
    <div id="gen-box"></div><div class="row"><button class="btn ghost" id="gen-more">➕ 문제 추가 생성 (3문제 · 맞히면 목표율 +5%)</button><a class="btn ghost" href="#/practice/${l.id}">🎯 생성 문제 5개 모아 풀기</a></div>
    ${(()=>{const bs=D.bridge.filter(b=>b.nodes.includes(l.node)); return bs.length?`<h2 id="bridge">🔗 이 개념이 다른 단원과 만나는 문제</h2><div class="grid wide">${bs.map(b=>`<a class="card link ${GCOL(b.grade)}" href="#/bridge/${b.id}">${tag(b.grade)}<h3>${b.title}</h3><div class="chain">${b.nodes.map(n=>`<span class="chip">${nodeOf(n).label}</span>`).join('<span class="arr">+</span>')}</div></a>`).join("")}</div>`:"";})()}
    ${(()=>{const es=D.essay.filter(e=>e.lesson===l.id||e.node===l.node); return es.length?`<h2 id="essay">✍️ 서술형·증명</h2><div class="row">${es.map(e=>`<a class="btn ghost sm" href="#/essay/${e.id}">${e.title}</a>`).join("")}</div>`:"";})()}
    ${aiPanel("ai-lesson","AI 튜터에게 묻기 — 이 소단원 범위 안에서만","예: 왜 양변을 a 로 나누나요? / 판별식이 0 이면 왜 중근인가요?",true)}
    <h2 id="place">이 개념의 자리</h2>
    <div class="card"><p><b>${node.label}</b> 별에 닿는 길: ${pre.length?pre.map(n=>`<a href="#/roadmap/${n.id}">${n.label}</a>`).join(" · "):"(시작점)"} → <b>${node.label}</b> → ${post.length?post.map(n=>`<a href="#/roadmap/${n.id}">${n.label}</a>`).join(" · "):"(끝)"}</p><a class="btn sm ghost" href="#/roadmap/${l.node}">🗺 지도에서 보기</a></div>
    ${lifeItems.length||ppl.length?`<h2>이어서 보기</h2><div class="grid">${lifeItems.map(x=>`<a class="card link" href="#/life"><div class="eyebrow">🌍 생활 속 수학</div><h3>${x.title}</h3></a>`).join("")}${ppl.map(p=>`<a class="card link" href="#/people"><div class="eyebrow">👤 수학 인물</div><h3>${p.name}</h3><p class="muted">${p.years}</p></a>`).join("")}</div>`:""}
    <div class="row" style="margin-top:24px">${prev?`<a class="btn ghost" href="#/study/${u.id}/${prev.id}">← ${prev.title}</a>`:""}${next?`<a class="btn" href="#/study/${u.id}/${next.id}">${next.title} →</a>`:`<a class="btn" href="#/study">다음 단원 고르기 →</a>`}</div>`);
    widgets.forEach(([k,w])=>w.render($("#w-"+k)));
    aiBind("ai-lesson",msg=>aiCall("/api/tad/chat",{message:msg,context:{title:l.title,concept:l.concept,why:l.why,pitfalls:l.pitfalls||[],pct:mst.pct,acc:mst.acc!=null?Math.round(mst.acc*100)+"%":"-"}}));
    if(window.BOARD_AUTO&&window.BOARD_AUTO.bind) window.BOARD_AUTO.bind(l);
    if(window.LECTURE) window.LECTURE.bind(l);
    const gb=$("#gen-more"); if(gb) gb.onclick=()=>{ const items=window.GEN?window.GEN.make(l.id,l.node,3):[]; if(!items.length){ gb.textContent="이 소단원은 생성기가 없습니다"; return; } $("#gen-box").insertAdjacentHTML("beforeend",quizHtml(items,"gen:"+l.id,Date.now())); typeset(); };
    main.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>{ const t=document.getElementById(b.dataset.to); if(t) t.scrollIntoView({behavior:"smooth",block:"start"}); });
  }

  // ---------- 개념 지도 ----------
  function roadmap(sel){
    if(sel&&!nodeOf(sel)) sel=null;
    const cols=D.roadmap.columns; const STR=[["num","수와 연산","#2f6fed"],["alg","변화와 관계","#7c3aed"],["geo","도형과 측정","#1f9d55"],["stat","자료와 가능성","#ff8a3d"]];
    const NW=140, NH=44, CW=166, GAP=10, LX=104, TOP=56;
    const wrap=t=>{ if(t.length<=9) return [t]; const seps=[...t.matchAll(/[·,]/g)].map(m=>m.index); let cut=-1; if(seps.length){ cut=seps.reduce((b,i)=>Math.abs(i-t.length/2)<Math.abs(b-t.length/2)?i:b,seps[0]); return [t.slice(0,cut+1).replace(/[·,]$/,"·"),t.slice(cut+1)]; } const m=t.match(/^(.+?[과와의] )(.+)$/); if(m) return [m[1].trim(),m[2]]; return [t.slice(0,Math.ceil(t.length/2)),t.slice(Math.ceil(t.length/2))]; };
    // 각 (열, 영역) 칸에 들어갈 노드 → 영역별 행 높이 = 가장 많이 쌓인 칸 기준
    const cell={}; D.roadmap.nodes.forEach(n=>{ const k=n.col+"|"+n.strand; (cell[k]=cell[k]||[]).push(n); });
    const rowH={}, rowY={}; let y=TOP; STR.forEach(([sid])=>{ const mx=Math.max(1,...cols.map(c=>(cell[c.id+"|"+sid]||[]).length)); rowH[sid]=mx*(NH+GAP)+26; rowY[sid]=y; y+=rowH[sid]; });
    const H=y+16, W=LX+cols.length*CW+24;
    const pos={}; D.roadmap.nodes.forEach(n=>{ const ci=cols.findIndex(c=>c.id===n.col); const list=cell[n.col+"|"+n.strand]; const k=list.indexOf(n); const stackH=list.length*(NH+GAP)-GAP; const y0=rowY[n.strand]+(rowH[n.strand]-stackH)/2; pos[n.id]=[LX+ci*CW+(CW-NW)/2, y0+k*(NH+GAP)]; });
    const up=sel?ancestors(sel):new Set(), down=sel?descendants(sel):new Set();
    const edgeCls=(a,b)=>{ if(!sel) return ""; if((up.has(a)||a===sel)&&(up.has(b)||b===sel)) return "on"; if((down.has(b)||b===sel)&&(down.has(a)||a===sel)) return "next"; return "dim"; };
    const path=(a,b)=>{ const [x1,y1]=pos[a],[x2,y2]=pos[b]; const sx=x1+NW, sy=y1+NH/2, ex=x2, ey=y2+NH/2; if(x2>x1){ const dx=Math.max(40,(ex-sx)/2); return `M${sx},${sy} C${sx+dx},${sy} ${ex-dx},${ey} ${ex},${ey}`; } // 같은 열: 옆으로 돌아 아래로
      const mx=x1+NW+18; return `M${sx},${sy} C${mx},${sy} ${mx},${ey} ${ex+NW},${ey}`; };
    const edges=D.roadmap.edges.map(([a,b])=>`<path class="edge ${edgeCls(a,b)}" data-a="${a}" data-b="${b}" d="${path(a,b)}"${edgeCls(a,b)==="on"||edgeCls(a,b)==="next"?' marker-end="url(#arr-'+edgeCls(a,b)+')"':""}/>`).join("");
    const bands=STR.map(([sid,name,c])=>`<rect class="band" x="0" y="${rowY[sid]}" width="${W}" height="${rowH[sid]}" fill="${c}" opacity="${STR.indexOf(STR.find(x=>x[0]===sid))%2?0.045:0.02}"/><text class="strand-h" x="14" y="${rowY[sid]+rowH[sid]/2+5}" fill="${c}">${name}</text>`).join("");
    const colLines=cols.map((c,i)=>`<line class="col-line" x1="${LX+i*CW}" y1="${TOP-8}" x2="${LX+i*CW}" y2="${H-10}"/>`).join("")+`<line class="col-line" x1="${LX+cols.length*CW}" y1="${TOP-8}" x2="${LX+cols.length*CW}" y2="${H-10}"/>`;
    const heads=cols.map((c,i)=>`<text class="col-h" x="${LX+i*CW+CW/2}" y="${TOP-22}" text-anchor="middle">${c.label}</text>`).join("");
    const nodes=D.roadmap.nodes.map(n=>{ const [x,yy]=pos[n.id]; const st=STR.find(s=>s[0]===n.strand); const state=sel?(n.id===sel?"on":up.has(n.id)?"up":down.has(n.id)?"down":"dim"):""; const nf=D.formulas.filter(f=>f.node===n.id).length; return `<g class="node ${state}" data-id="${n.id}" transform="translate(${x},${yy})" tabindex="0" role="button" aria-label="${n.label}"><rect width="${NW}" height="${NH}" rx="10"/><rect class="bar" x="0" y="6" width="4" height="${NH-12}" rx="2" fill="${st[2]}"/>${(()=>{const L=wrap(n.label); return L.length===1?`<text x="${NW/2+2}" y="${NH/2+4.5}" text-anchor="middle">${L[0]}</text>`:`<text x="${NW/2+2}" y="${NH/2-3}" text-anchor="middle">${L[0]}</text><text x="${NW/2+2}" y="${NH/2+11}" text-anchor="middle">${L[1]}</text>`;})()}${n.unit?`<text class="star" x="${NW-10}" y="${NH/2+4}" text-anchor="middle">★</text>`:""}</g>`; }).join("");
    const n=sel&&nodeOf(sel);
    const panel=n?`<div class="rm-panel"><div class="rm-panel-h">${tag(n.col==="m1"?"m11":n.col==="h2"?"h2a":n.col==="h3"?"h3c":n.col==="h1"?"h11":n.col)} <b>${n.label}</b> <button class="btn sm ghost" id="rm-close" aria-label="닫기">✕</button></div>
      <div class="rm-stats"><span><b class="o">●</b> 앞에 깔린 개념 ${up.size}</span><span><b class="b">●</b> 여기서 열리는 개념 ${down.size}</span>${D.formulas.filter(f=>f.node===sel).length?`<span>📐 공식 ${D.formulas.filter(f=>f.node===sel).length}</span>`:""}</div>
      ${preds(sel).length?`<p class="muted">← 바로 앞: ${preds(sel).map(p=>`<a href="#/roadmap/${p}">${nodeOf(p).label}</a>`).join(" · ")}</p>`:""}${succs(sel).length?`<p class="muted">→ 바로 다음: ${succs(sel).map(p=>`<a href="#/roadmap/${p}">${nodeOf(p).label}</a>`).join(" · ")}</p>`:""}
      <div class="row">${lessonsOfNode(sel).map(l=>`<a class="btn sm" href="#/study/${l.unit}/${l.id}">📘 ${l.title}</a>`).join("")}${n.unit?`<a class="btn sm ghost" href="#/study/${n.unit}">단원으로</a>`:""}${D.formulas.filter(f=>f.node===sel).length?`<a class="btn sm ghost" href="#/formulas?node=${sel}">📐 공식</a>`:""}</div></div>`:
      `<div class="rm-panel hint"><b>별 하나를 눌러 보세요.</b> 그 개념까지 오는 길(<b class="o">주황</b>)과 거기서 열리는 길(<b class="b">파랑</b>)만 남고 나머지는 흐려집니다. 예: <a href="#/roadmap/quadratic-eq">이차방정식</a> · <a href="#/roadmap/h-calc">극한·미분·적분</a> · <a href="#/roadmap/pythagoras">피타고라스</a></div>`;
    render(`<div class="crumb"><a href="#/">홈</a> › 개념 지도</div><h1>🗺 개념 지도</h1><p class="lead">가로는 학년, 세로는 네 영역. 개념 ${D.roadmap.nodes.length}개가 ${D.roadmap.edges.length}개의 길로 이어져 있습니다. ★ 는 바로 학습할 수 있는 개념.</p>
    ${panel}
    <div class="rm-tools"><div class="rm-legend">${STR.map(([sid,name,c])=>`<span><i style="background:${c}"></i>${name}</span>`).join("")}</div><div class="rm-zoom"><button class="btn sm ghost" data-z="-" aria-label="축소">−</button><button class="btn sm ghost" data-z="+" aria-label="확대">+</button><button class="btn sm ghost" data-z="fit">⤢ 전체 보기</button></div></div>
    <div class="map rm" id="rm"><div class="rm-inner" id="rm-inner"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="rm-svg"><defs><marker id="arr-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="var(--acc2)"/></marker><marker id="arr-next" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="var(--acc)"/></marker></defs>${bands}${colLines}${heads}<g class="edges">${edges}</g><g class="nodes">${nodes}</g></svg></div></div>
    <p class="muted" style="font-size:.85rem">드래그로 이동, +/− 로 확대·축소. 휴대폰은 가로로 돌리면 두 배쯤 커집니다.</p>`);
    // 상호작용: 클릭 → 선택, 호버 → 미리 강조
    const svg=main.querySelector(".rm-svg");
    main.querySelectorAll(".node").forEach(g=>{ g.addEventListener("click",()=>location.hash="#/roadmap/"+g.dataset.id); g.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); location.hash="#/roadmap/"+g.dataset.id; } });
      g.addEventListener("mouseenter",()=>{ if(sel) return; const id=g.dataset.id; const u=ancestors(id), d=descendants(id); svg.classList.add("hover"); svg.querySelectorAll(".edge").forEach(e=>{ const a=e.dataset.a,b=e.dataset.b; e.classList.toggle("on",(u.has(a)||a===id)&&(u.has(b)||b===id)); e.classList.toggle("next",(d.has(b)||b===id)&&(d.has(a)||a===id)); }); svg.querySelectorAll(".node").forEach(x=>{ const k=x.dataset.id; x.classList.toggle("up",u.has(k)); x.classList.toggle("down",d.has(k)); x.classList.toggle("on",k===id); }); });
      g.addEventListener("mouseleave",()=>{ if(sel) return; svg.classList.remove("hover"); svg.querySelectorAll(".edge.on,.edge.next").forEach(e=>e.classList.remove("on","next")); svg.querySelectorAll(".node.up,.node.down,.node.on").forEach(x=>x.classList.remove("up","down","on")); }); });
    const close=$("#rm-close"); if(close) close.onclick=()=>location.hash="#/roadmap";
    // 확대·축소·이동
    const box=$("#rm"), inner=$("#rm-inner"); let z=1; const fit=()=>{ z=Math.max(0.55,Math.min(1,(box.clientWidth-16)/W)); apply(); }; const apply=()=>{ inner.style.transform=`scale(${z})`; inner.style.width=(W*z)+"px"; inner.style.height=(H*z)+"px"; };
    main.querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{ if(b.dataset.z==="fit") return fit(); z=Math.max(0.35,Math.min(2.2,z*(b.dataset.z==="+"?1.25:0.8))); apply(); });
    fit(); if(sel&&pos[sel]){ const [x,yy]=pos[sel]; if(z<0.75){ z=0.9; apply(); } box.scrollTo({left:Math.max(0,x*z-box.clientWidth/2+NW/2*z),top:Math.max(0,yy*z-box.clientHeight/2),behavior:"smooth"}); }
    let drag=null; box.addEventListener("pointerdown",e=>{ if(e.target.closest(".node")) return; drag={x:e.clientX,y:e.clientY,l:box.scrollLeft,t:box.scrollTop}; box.classList.add("grab"); }); window.addEventListener("pointermove",e=>{ if(!drag) return; box.scrollLeft=drag.l-(e.clientX-drag.x); box.scrollTop=drag.t-(e.clientY-drag.y); }); window.addEventListener("pointerup",()=>{ drag=null; box.classList.remove("grab"); });
  }

  // ---------- 공식 사전 ----------
  function formulas(q){
    const p=new URLSearchParams(q||""); const node=p.get("node"), grade=p.get("grade"), core=p.get("core");
    let list=D.formulas.slice(); if(node) list=list.filter(f=>f.node===node); if(grade) list=list.filter(f=>f.grade===grade); if(core==="1") list=list.filter(f=>f.core);
    render(`<div class="crumb"><a href="#/">홈</a> › 공식 사전</div><h1>📐 공식 사전</h1><p class="lead">중1 ~ 고3 공식 ${D.formulas.length}편. 그중 정말 외워야 하는 것은 <b>${D.formulas.filter(f=>f.core).length}편</b>, 나머지는 유도 한 줄이면 그 자리에서 되살아납니다.</p>
    <div class="pill-row"><a class="pill ${!grade&&!core?"on":""}" href="#/formulas">전체 ${D.formulas.length}</a><a class="pill ${core?"on":""}" href="#/formulas?core=1">🔑 정말 외울 것 ${D.formulas.filter(f=>f.core).length}</a></div><div class="pill-row">${GORDER.map(g=>`<a class="pill ${grade===g?"on":""}" href="#/formulas?grade=${g}">${G[g]} ${D.formulas.filter(f=>f.grade===g).length}</a>`).join("")}</div>
    <div class="grid wide">${list.map(f=>`<a class="card link" href="#/formulas/${f.id}">${tag(f.grade)} ${f.core?'<span class="tag">🔑 외울 것</span>':'<span class="tag">↻ 되살릴 것</span>'}<h3>${f.title}</h3><div class="formula">$${texCard(f.tex)}$</div></a>`).join("")}</div>`);
  }
  function formula(id){
    const f=byFormula(id); if(!f) return notFound(); const r=D.recall.find(x=>x.f===id); const ls=lessonsAll.filter(l=>l.formulas.includes(id));
    render(`<div class="crumb"><a href="#/">홈</a> › <a href="#/formulas">공식 사전</a></div>${tag(f.grade)} ${f.core?'<span class="tag">🔑 정말 외울 것</span>':'<span class="tag">↻ 유도로 되살릴 것</span>'}<h1>${f.title}</h1>
    <div class="formula" style="font-size:1.6rem">$$${texCard(f.tex)}$$</div>
    ${figOfFormula(f)}
    <h2>유도 (되살리기)</h2><ol class="steps">${f.derive.map(s=>`<li>${md(s)}</li>`).join("")}</ol>
    <div class="box ok"><b>한 줄 요령:</b> ${md(f.tip)}</div>
    ${forgeOf(id)?`<div class="card"><h3>🔥 유도 공방 — 통과 ${forgeLv(id)}/4</h3><p class="muted">조각 잇기 → 빈칸 → 왜 그 걸음 → 되살리기. 2단계를 넘기면 소단원 목표율에 반영됩니다.</p><a class="btn sm" href="#/forge/${id}">시작 →</a></div>`:""}
    ${r?`<h2>기억 장치</h2><div class="card"><p>🧠 ${md(r.mnemonic)}</p><p class="muted">📜 ${md(r.story)}</p><a class="btn sm ghost" href="#/recall">암기 카드로 복습 →</a></div>`:""}
    ${ls.length?`<h2>쓰이는 소단원</h2><div class="row">${ls.map(l=>`<a class="btn sm ghost" href="#/study/${l.unit}/${l.id}">📘 ${l.title}</a>`).join("")}</div>`:""}
    <p style="margin-top:20px"><a href="#/roadmap/${f.node}">🗺 ${nodeOf(f.node).label} 의 자리 보기</a></p>`);
  }

  // ---------- 수학의 생태계 ----------
  function ecosystem(){
    const nodes=D.roadmap.nodes.filter(n=>n.unit); const cx=600, cy=380, R=300; const pos={};
    nodes.forEach((n,i)=>{ const t=-Math.PI/2+i*2*Math.PI/nodes.length; pos[n.id]=[cx+R*Math.cos(t),cy+R*Math.sin(t),t]; });
    let svg="", legend="";
    // 중심 간선
    D.roadmap.edges.filter(([a,b])=>pos[a]&&pos[b]).forEach(([a,b])=>{ svg+=`<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke-width="1"/>`; });
    nodes.forEach(n=>{ const [x,y,t]=pos[n.id]; const sat=[["📐",D.formulas.filter(f=>f.node===n.id).length,"var(--acc)"],["👤",D.people.filter(p=>p.node===n.id).length,"var(--g31)"],["🌍",D.life.filter(l=>l.node===n.id).length,"var(--ok)"],["🔬",Object.values(window.WIDGETS).filter(w=>w.node===n.id).length,"var(--acc2)"]];
      sat.forEach(([ic,cnt,col],k)=>{ if(!cnt)return; const rr=60+k*20; const sx=x+rr*Math.cos(t), sy=y+rr*Math.sin(t); svg+=`<line x1="${x}" y1="${y}" x2="${sx}" y2="${sy}"/><circle cx="${sx}" cy="${sy}" r="${9+cnt}" fill="${col}" opacity=".85"/><text x="${sx}" y="${sy+4}" text-anchor="middle" style="fill:#fff;font-size:10px">${ic}${cnt}</text>`; });
      svg+=`<g class="eco-node" data-id="${n.id}"><circle cx="${x}" cy="${y}" r="26" fill="var(--card)" stroke="var(--${n.col})" stroke-width="3"/><text x="${x}" y="${y+4}" text-anchor="middle" style="font-weight:700">${n.label.length>7?n.label.slice(0,7)+"…":n.label}</text></g>`; });
    render(`<div class="crumb"><a href="#/">홈</a> › 수학의 생태계</div><h1>🌐 수학의 생태계</h1><p class="lead">중2-2 ~ 중3-2 의 개념 ${nodes.length}개를 둥글게 놓고, 각 개념에 걸린 📐공식 · 👤인물 · 🌍쓰임 · 🔬위젯을 위성처럼 붙였습니다. 가운데 선은 개념의 선후관계. 개념을 누르면 지도로 갑니다.</p>
    <div class="eco"><svg viewBox="0 0 1200 760" width="1200" height="760"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--line)" stroke-dasharray="4 4"/>${svg}</svg></div>
    <div class="grid" style="margin-top:14px">${nodes.map(n=>`<div class="card"><h3><a href="#/roadmap/${n.id}">${n.label}</a> ${tag(n.col)}</h3><p class="muted">📐 ${D.formulas.filter(f=>f.node===n.id).map(f=>`<a href="#/formulas/${f.id}">${f.title}</a>`).join(" · ")||"—"}</p><p class="muted">👤 ${D.people.filter(p=>p.node===n.id).map(p=>p.name).join(", ")||"—"} &nbsp; 🌍 ${D.life.filter(l=>l.node===n.id).length}편</p></div>`).join("")}</div>`);
    main.querySelectorAll(".eco-node").forEach(g=>g.addEventListener("click",()=>location.hash="#/roadmap/"+g.dataset.id));
  }

  // ---------- 진단 ----------
  function diagnostic(level){
    const LV={ M1:{name:"중1·중2-1 진단",desc:"소인수분해·정수·일차방정식·그래프·도형·일차함수 8문항",bands:["M1"]}, A:{name:"중2-2 진단",desc:"선수 개념 3 + 삼각형·사각형·닮음·피타고라스·확률 6 = 9문항",bands:["P","A"]}, B:{name:"중3 진단",desc:"제곱근·곱셈공식·인수분해·이차방정식·이차함수·삼각비·원·통계 9문항",bands:["B"]}, H:{name:"고1 진단",desc:"다항식·복소수·근과 계수·도형의 방정식·집합·함수 6문항",bands:["H"]}, H2:{name:"고2 진단",desc:"지수·로그·삼각함수·수열·극한·미분·적분·확률 11문항",bands:["H2"]}, H3:{name:"고3 진단",desc:"급수·미분법·적분법·이차곡선·벡터·공간좌표 6문항",bands:["H3"]}, MID:{name:"중학교 전체",desc:"중1 ~ 중3 26문항, 약 15분",bands:["M1","P","A","B"]}, HIGH:{name:"고등학교 전체",desc:"고1 ~ 고3 23문항",bands:["H","H2","H3"]}, ALL:{name:"전체 진단",desc:"중1 ~ 고3 49문항, 약 30분",bands:["M1","P","A","B","H","H2","H3"]} };
    if(!level){ return render(`<div class="crumb"><a href="#/">홈</a> › 진단</div><h1>🧭 끊긴 곳부터 진단하기</h1><p class="lead">학년이 아니라 개념으로 짚습니다. 문항은 개념의 선후 순서대로 나오고, 처음 틀린 자리가 「끊긴 고리」입니다. 결과는 「중2 부족」이 아니라 「인수분해에서 끊김」처럼 개념 하나를 가리키고 그 소단원으로 바로 이어집니다.</p>
      <div class="grid">${Object.entries(LV).map(([k,v])=>`<a class="card link" href="#/diagnostic/${k}"><h3>${v.name}</h3><p class="muted">${v.desc}</p></a>`).join("")}</div>
      ${(()=>{const h=store.get("diag",[]); return h.length?`<h2>지난 진단</h2><ul>${h.slice(0,5).map(x=>`<li>${new Date(x.when).toLocaleDateString("ko")} · ${(LV[x.level]||{}).name||x.level} · ${x.score}/${x.total} · 끊긴 고리: <b>${x.broken&&nodeOf(x.broken)?nodeOf(x.broken).label:"없음 🎉"}</b></li>`).join("")}</ul>`:"";})()}`); }
    const bands=(LV[level]||LV.ALL).bands; const items=D.diagnostic.filter(d=>bands.includes(d.band||"A")); let i=0; const ans=[];
    function step(){ if(i>=items.length) return result();
      const q=items[i]; render(`<div class="crumb"><a href="#/diagnostic">진단</a> › 문항 ${i+1}/${items.length}</div><div class="progress"><i style="width:${i/items.length*100}%"></i></div><p class="eyebrow">${q.label}</p><div class="quiz" style="border:0;padding:0"><h2 style="margin-top:0">${md(q.q)}</h2><div class="opts">${q.opts.map((o,j)=>`<button data-j="${j}" class="dq">${["①","②","③","④"][j]} ${md(o)}</button>`).join("")}</div></div>`);
      main.querySelectorAll(".dq").forEach(b=>b.addEventListener("click",()=>{ ans.push(Number(b.dataset.j)===q.a); i++; step(); },{once:true})); }
    function result(){ const firstWrong=ans.findIndex(x=>!x); const broken=firstWrong>=0?items[firstWrong].node:null; const score=ans.filter(Boolean).length;
      const h=store.get("diag",[]); h.unshift({when:Date.now(),level,score,total:items.length,broken}); store.set("diag",h.slice(0,20)); earnTok(5,"진단 완료");
      const wrongNodes=[...new Set(items.filter((q,k)=>!ans[k]).map(q=>q.node))];
      const path=broken?[broken,...[...descendants(broken)].filter(n=>nodeOf(n).unit)]:[];
      render(`<div class="crumb"><a href="#/diagnostic">진단</a> › 결과</div><h1>${score} / ${items.length}</h1>
      ${broken?`<div class="box warn"><b>끊긴 고리: ${nodeOf(broken).label}</b> — 여기서 처음 막혔습니다. 앞의 ${firstWrong}개 고리는 이어져 있으므로 처음부터 다시 할 필요가 없습니다. ${nodeOf(broken).unit?`<a class="btn sm" href="#/study/${nodeOf(broken).unit}">📘 ${byUnit(nodeOf(broken).unit).title} 단원으로 →</a>`:`<span class="muted">(중1~중2-1 선수 개념입니다. 해당 학년 교과서의 '${nodeOf(broken).label}' 을 먼저 복습하세요.)</span>`}</div>
      <h2>되돌아갈 길</h2><p>끊긴 고리부터 이어진 길만 따라가면 됩니다:</p><ol class="steps">${path.map(n=>`<li><a href="#/roadmap/${n}">${nodeOf(n).label}</a>${wrongNodes.includes(n)?' <span class="tag">틀림</span>':""}${nodeOf(n).unit?` — <a href="#/study/${nodeOf(n).unit}">${byUnit(nodeOf(n).unit).title}</a>`:""}</li>`).join("")}</ol>`:`<div class="box ok"><b>끊긴 고리가 없습니다 🎉</b> 다음 단계는 <a href="#/exam">시험 전 훑기</a>나 <a href="#/recall">공식 되살리기</a>로.</div>`}
      <h2>문항별 결과</h2><table><tr><th>#</th><th>개념</th><th>결과</th><th>풀이</th></tr>${items.map((q,k)=>`<tr><td>${k+1}</td><td><a href="#/roadmap/${q.node}">${q.label}</a></td><td>${ans[k]?"✅":"❌"}</td><td>${md(q.exp)}</td></tr>`).join("")}</table>
      <div class="row" style="margin-top:16px"><a class="btn ghost" href="#/diagnostic">다시 진단</a><a class="btn" href="#/roadmap${broken?"/"+broken:""}">🗺 지도에서 보기</a></div>`); }
    step();
  }

  // ---------- 매스랩 ----------
  function lab(id){
    const Wd=window.WIDGETS;
    if(id&&Wd[id]){ const w=Wd[id]; render(`<div class="crumb"><a href="#/">홈</a> › <a href="#/lab">매스랩</a></div>${tag(w.grade)}<h1>${MF(w.title)}</h1><p class="lead">${MF(w.desc)}</p><div class="widget" id="lab-w"></div><div class="row">${lessonsOfNode(w.node).map(l=>`<a class="btn sm ghost" href="#/study/${l.unit}/${l.id}">📘 ${l.title}</a>`).join("")}<a class="btn sm ghost" href="#/roadmap/${w.node}">🗺 지도</a></div>`); w.render($("#lab-w")); return; }
    render(`<div class="crumb"><a href="#/">홈</a> › 매스랩</div><h1>🔬 매스랩</h1><p class="lead">설명을 읽기 전에 먼저 밀어 보세요. 슬라이더 하나가 공식 한 줄을 설명합니다.</p>${GORDER.filter(g=>Object.values(Wd).some(w=>w.grade===g)).map(g=>`<h2>${G[g]}</h2><div class="grid wide">${Object.entries(Wd).filter(([k,w])=>w.grade===g).map(([k,w])=>`<a class="card link ${GCOL(g)}" href="#/lab/${k}">${tag(w.grade)}<h3>${MF(w.title)}</h3><p class="muted">${MF(w.desc)}</p></a>`).join("")}</div>`).join("")}
    <div class="box"><b>위젯 추가하기</b> — <code>js/widgets.js</code> 에 <code>WIDGETS.id = {title, desc, node, grade, render(container)}</code> 하나를 더하면 목록·소단원·생태계에 자동으로 연결됩니다.</div>`);
  }

  // ---------- 슬라이드 ----------
  function slides(id){
    if(!id) return render(`<div class="crumb"><a href="#/">홈</a> › 슬라이드</div><h1>🎞 수업 슬라이드</h1><p class="lead">10분 수업용. 교실 화면에 띄우고 <span class="kbd">→</span> <span class="kbd">←</span> 로 넘깁니다. 위젯이 들어간 장은 그 자리에서 바로 만질 수 있습니다.</p><div class="grid wide">${D.slides.map(s=>`<a class="card link" href="#/slides/${s.id}">${tag(s.grade)}<h3>${s.title}</h3><p class="muted">${s.slides.length}장 · <span>${byLesson(s.lesson)?byLesson(s.lesson).title:""}</span></p></a>`).join("")}</div>`);
    const deck=D.slides.find(s=>s.id===id); if(!deck) return notFound(); let i=0;
    function show(){ const s=deck.slides[i]; render(`<div class="crumb"><a href="#/slides">슬라이드</a> › ${deck.title}</div><div class="slides"><div class="eyebrow">${i+1} / ${deck.slides.length}</div><h2>${s.h}</h2>${s.body.map(b=>`<p style="font-size:1.25rem">${md(b)}</p>`).join("")}${s.widget?`<div class="widget" id="sw" style="background:#fff;color:#1a2233"></div>`:""}<div class="nav2"><button id="pv">← 이전</button><button id="nx">다음 →</button><a href="#/study/${byLesson(deck.lesson)?byLesson(deck.lesson).unit:""}/${deck.lesson}" style="color:#fbbf24">📘 소단원</a></div></div><p class="muted">키보드 ← → 로도 넘길 수 있습니다. <span class="kbd">F11</span> 전체화면.</p>`);
      if(s.widget&&window.WIDGETS[s.widget]) window.WIDGETS[s.widget].render($("#sw"));
      $("#pv").onclick=()=>{i=Math.max(0,i-1);show();}; $("#nx").onclick=()=>{i=Math.min(deck.slides.length-1,i+1);show();}; }
    window.__slideKey=e=>{ if(e.key==="ArrowRight"){i=Math.min(deck.slides.length-1,i+1);show();} if(e.key==="ArrowLeft"){i=Math.max(0,i-1);show();} };
    show();
  }
  document.addEventListener("keydown",e=>{ if(location.hash.startsWith("#/slides/")&&window.__slideKey) window.__slideKey(e); });

  // ---------- 플레이 ----------
  const GAMES = {
    "formula-match":{ gen(){ const f=D.formulas[rnd(0,D.formulas.length-1)]; const others=shuffle(D.formulas.filter(x=>x.id!==f.id)).slice(0,3); const opts=shuffle([f,...others]); return {q:`<b>${f.title}</b> 의 식은?`, opts:opts.map(o=>`$${texCard(o.tex)}$`), a:opts.indexOf(f)}; } },
    "trig-flash":{ gen(){ const T={ "sin 30°":"1/2","sin 45°":"√2/2","sin 60°":"√3/2","cos 30°":"√3/2","cos 45°":"√2/2","cos 60°":"1/2","tan 30°":"√3/3","tan 45°":"1","tan 60°":"√3","sin 90°":"1","cos 0°":"1","sin 0°":"0" }; const keys=Object.keys(T); const k=keys[rnd(0,keys.length-1)]; const vals=[...new Set(Object.values(T))]; const opts=shuffle([T[k],...shuffle(vals.filter(v=>v!==T[k])).slice(0,3)]); return {q:`<b>${k}</b> 의 값은?`,opts,a:opts.indexOf(T[k])}; } },
    "angle-quiz":{ gen(){ const kind=rnd(0,2); if(kind===0){ const c=rnd(20,85)*2; return {q:`호 AB 에 대한 중심각이 <b>${c}°</b> 일 때 원주각은?`, opts:shuffle([c/2,c,c/4,180-c/2]).map(String), a:null, ans:String(c/2)}; } if(kind===1){ const a=rnd(50,130); return {q:`원에 내접하는 사각형 ABCD 에서 ∠A = <b>${a}°</b> 일 때 ∠C 는?`, opts:shuffle([180-a,a,360-a,90]).map(String), a:null, ans:String(180-a)}; } const p=rnd(20,80); return {q:`호 AB 에 대한 원주각이 <b>${p}°</b> 일 때 중심각은?`, opts:shuffle([2*p,p,p/2,180-p]).map(String), a:null, ans:String(2*p)}; } },
    "factor-rush":{ input:true, gen(){ let p=rnd(-6,6),q=rnd(-6,6); if(p===0)p=1; if(q===0)q=-2; const b=p+q,c=p*q; return {q:`$x^2 ${b>=0?"+":"−"} ${Math.abs(b)}x ${c>=0?"+":"−"} ${Math.abs(c)} = (x+p)(x+q)$ 의 p, q 는? (예: <code>3,-2</code> 순서 무관)`, check:v=>{ const m=v.split(/[,\s]+/).map(Number); return m.length===2&&((m[0]===p&&m[1]===q)||(m[0]===q&&m[1]===p)); }, ans:`${p}, ${q}`, hint:`곱이 ${c}, 합이 ${b} 인 두 수`}; } },
    "pytha-triple":{ input:true, gen(){ const T=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[6,8,10],[9,12,15],[12,16,20],[20,21,29],[9,40,41]]; const t=T[rnd(0,T.length-1)]; const k=rnd(0,1); if(k){ return {q:`빗변 <b>${t[2]}</b>, 한 변 <b>${t[0]}</b> 인 직각삼각형의 나머지 변은?`, check:v=>Number(v)===t[1], ans:String(t[1]), hint:`${t[2]}² − ${t[0]}² = ${t[2]*t[2]-t[0]*t[0]}`}; } return {q:`두 변이 <b>${t[0]}</b>, <b>${t[1]}</b> 인 직각삼각형의 빗변은?`, check:v=>Number(v)===t[2], ans:String(t[2]), hint:`${t[0]}² + ${t[1]}² = ${t[0]*t[0]+t[1]*t[1]}`}; } },
    "divisor-count":{ input:true, gen(){ const ps=[2,3,5,7]; const n=rnd(2,3); const used=shuffle(ps).slice(0,n); const ex=used.map(()=>rnd(1,4)); const tex=used.map((p,i)=>ex[i]===1?`${p}`:`${p}^{${ex[i]}}`).join("\\cdot"); const ans=ex.reduce((a,e)=>a*(e+1),1); return {q:`$${tex}$ 의 약수의 개수는?`, check:v=>Number(v)===ans, ans:String(ans), hint:`(${ex.map(e=>e+"+1").join(")(")}) = ${ans}`}; } },
    "exponent-flash":{ gen(){ const a=rnd(2,7),b=rnd(2,7); const kind=rnd(0,2); let q,ans; if(kind===0){q=`$a^{${a}}\\times a^{${b}}$`;ans=a+b;} else if(kind===1){q=`$(a^{${a}})^{${b}}$`;ans=a*b;} else {const m=a+b; q=`$a^{${m}}\\div a^{${a}}$`;ans=b;} const opts=shuffle([ans,ans+1,Math.max(1,ans-1),kind===1?a+b:a*b].filter((v,i,arr)=>arr.indexOf(v)===i)); while(opts.length<4) opts.push(ans+opts.length+1); return {q:`${q} $= a^{?}$`,opts:opts.map(String),a:null,ans:String(ans)}; } },
    "slope-hunt":{ input:true, gen(){ const x1=rnd(-4,4),y1=rnd(-5,5); let dx=rnd(1,4), dy=rnd(-6,6); const k=[1,2][rnd(0,1)]; dx*=k; dy*=k; const x2=x1+dx,y2=y1+dy; const g=(a,b)=>b?g(b,a%b):Math.abs(a); const d=g(dy,dx)||1; const num=dy/d, den=dx/d; const ans=den===1?`${num}`:`${num}/${den}`; return {q:`두 점 <b>(${x1}, ${y1})</b>, <b>(${x2}, ${y2})</b> 를 지나는 직선의 기울기는? (분수는 <code>3/2</code> 꼴)`, check:v=>{ v=v.replace(/\s/g,""); const m=v.match(/^(-?\d+)(?:\/(-?\d+))?$/); if(!m) return false; const val=Number(m[1])/(m[2]?Number(m[2]):1); return Math.abs(val-dy/dx)<1e-9; }, ans, hint:`Δy = ${y2}−(${y1}) = ${dy}, Δx = ${x2}−(${x1}) = ${dx}`}; } },
    "log-flash":{ gen(){ const bases=[2,3,5,10]; const b=bases[rnd(0,3)]; const e=rnd(b===10?1:1,b===2?6:b===3?4:3); const neg=rnd(0,3)===0; const N=Math.pow(b,e); const ans=neg?-e:e; const q=neg?`$\\log_{${b}}\\dfrac{1}{${N}}$`:(b===10?`$\\log ${N}$`:`$\\log_{${b}}${N}$`); const opts=shuffle([...new Set([ans,-ans,ans+1,ans-1,e*2].filter(v=>v!==undefined))]).slice(0,4); if(!opts.includes(ans)) opts[0]=ans; return {q:`${q} 의 값은?`,opts:shuffle(opts).map(String),a:null,ans:String(ans)}; } },
    "deriv-rush":{ gen(){ const a=rnd(1,5),n=rnd(2,5),b=rnd(1,9),c=rnd(-9,9); const term=(k,p)=>k===0?"":(k===1&&p>0?"":k===-1&&p>0?"-":k)+(p===0?"":p===1?"x":`x^{${p}}`); const f=`$f(x)=${term(a,n)}${b>0?"+":""}${term(b,1)}${c>=0?"+":""}${c}$`; const right=`$${term(a*n,n-1)}${b>0?"+":""}${b}$`; const wrong=[`$${term(a,n-1)}${b>0?"+":""}${b}$`,`$${term(a*n,n-1)}${b>0?"+":""}${b}${c>=0?"+":""}${c}$`,`$${term(a*n,n)}${b>0?"+":""}${b}$`]; const opts=shuffle([right,...wrong]); return {q:`${f} 의 도함수 $f'(x)$ 는?`,opts,a:opts.indexOf(right)}; } },
    "dot-zero":{ input:true, gen(){ const a=[rnd(-5,5),rnd(-5,5)]; let b; if(rnd(0,2)===0&&(a[0]||a[1])){ const k=rnd(1,2); b=[-a[1]*k,a[0]*k]; } else b=[rnd(-5,5),rnd(-5,5)]; const ans=a[0]*b[0]+a[1]*b[1]; return {q:`$\\vec a=(${a[0]},${a[1]})$, $\\vec b=(${b[0]},${b[1]})$ 의 내적 $\\vec a\\cdot\\vec b$ 는?${ans===0?"":""}`, check:v=>Number(v)===ans, ans:String(ans)+(ans===0?" (수직!)":""), hint:`${a[0]}·${b[0]} + ${a[1]}·${b[1]}`}; } },
    "vertex-hunt":{ input:true, gen(){ const a=[1,-1,2,-2,3][rnd(0,4)], p=rnd(-5,5), q=rnd(-6,6); return {q:`$y = ${a===1?"":a===-1?"-":a}(x ${p>=0?"−":"+"} ${Math.abs(p)})^2 ${q>=0?"+":"−"} ${Math.abs(q)}$ 의 꼭짓점 (p, q) 는? (예: <code>2,-3</code>)`, check:v=>{ const m=v.split(/[,\s]+/).map(Number); return m[0]===p&&m[1]===q; }, ans:`${p}, ${q}`, hint:"x 는 부호 반대로, y 는 그대로"}; } }
  };
  function play(id){
    if(!id) return render(`<div class="crumb"><a href="#/">홈</a> › 플레이</div><h1>🎮 플레이</h1><p class="lead">게임으로 되살리기. 최고 기록은 이 브라우저에 저장됩니다.</p><div class="grid wide">${D.play.map(g=>{const best=store.get("best:"+g.id,0); return `<a class="card link" href="#/play/${g.id}">${g.grade!=="all"?tag(g.grade):'<span class="tag">전체</span>'}<h3>${g.title}</h3><p class="muted">${g.desc}</p>${best?`<p class="score">🏆 최고 ${best}점</p>`:""}</a>`;}).join("")}</div>`);
    const meta=D.play.find(g=>g.id===id), gm=GAMES[id]; if(!meta||!gm) return notFound();
    let score=0, streak=0, left=60, timer=null, cur=null;
    function finish(){ clearInterval(timer); const best=store.get("best:"+id,0); if(score>best) store.set("best:"+id,score); render(`<div class="crumb"><a href="#/play">플레이</a> › ${meta.title}</div><h1>⏱ 끝! ${score}점</h1><p class="lead">최고 기록 ${Math.max(best,score)}점 · 최대 연속 정답 ${streak}</p><div class="row"><a class="btn" href="#/play/${id}" onclick="location.reload()">다시</a><a class="btn ghost" href="#/play">다른 게임</a>${meta.node?`<a class="btn ghost" href="#/roadmap/${meta.node}">🗺 개념 보기</a>`:""}</div>`); }
    function next(){ cur=gm.gen(); render(`<div class="crumb"><a href="#/play">플레이</a> › ${meta.title}</div><div class="row"><span class="score">점수 ${score}</span><span class="muted">남은 시간 <b id="t">${left}</b>초</span></div><div class="progress"><i style="width:${left/60*100}%"></i></div><div class="card game"><div class="big">${cur.q}</div>${gm.input?`<div class="row" style="justify-content:center"><input id="ans" autocomplete="off" autofocus> <button class="btn" id="go">확인</button></div><p class="muted right">Enter 로 제출</p>`:`<div class="quiz" style="border:0"><div class="opts">${cur.opts.map((o,j)=>`<button class="go" data-j="${j}">${esc(o)}</button>`).join("")}</div></div>`}<div id="fb" class="muted"></div></div>`);
      if(gm.input){ const inp=$("#ans"); inp.focus(); const sub=()=>{ const ok=cur.check(inp.value.trim()); if(ok){score+=10;streak++; $("#fb").innerHTML="✅ 정답!"; setTimeout(next,400);} else { streak=0; $("#fb").innerHTML=`❌ 힌트: ${cur.hint} (답 ${cur.ans})`; } }; $("#go").onclick=sub; inp.addEventListener("keydown",e=>{if(e.key==="Enter")sub();}); }
      else main.querySelectorAll(".go").forEach(b=>b.onclick=()=>{ const ok=cur.a!==null?Number(b.dataset.j)===cur.a:cur.opts[Number(b.dataset.j)]===cur.ans; if(ok){score+=10;streak++;b.classList.add("ok");} else {streak=0;b.classList.add("bad"); $("#fb").innerHTML=`정답: ${cur.a!==null?cur.opts[cur.a]:cur.ans}`; typeset();} setTimeout(next,ok?350:900); }); }
    timer=setInterval(()=>{ left--; const t=$("#t"); if(t)t.textContent=left; if(left<=0)finish(); },1000);
    window.addEventListener("hashchange",()=>clearInterval(timer),{once:true});
    next();
  }


  // ---------- 개념 연결·응용 ----------
  function bridge(id){
    if(!id) return render(`<div class="crumb"><a href="#/">홈</a> › 개념 연결·응용</div><h1>🔗 개념 연결·응용</h1><p class="lead">한 문제에서 두세 단원이 만납니다. 풀이의 각 단계에 <b>어느 개념을 썼는지</b> 표시해, 풀이가 곧 개념 지도가 되게 했습니다. 시험의 고난도 문항은 대부분 이런 '다리' 문제입니다.</p>
      <div class="box ok"><b>왜 따로 모았나</b> — 교과서 문제의 약 90% 는 같은 단원 안에서만 묶여 있지만(Rohrer 외, 2020), 실제 시험과 수학적 사고는 단원을 가로지릅니다. 여기서는 '어느 개념을 꺼낼지' 고르는 연습을 합니다.</div>
      ${GORDER.filter(g=>D.bridge.some(b=>b.grade===g)).map(g=>`<h2>${G[g]}</h2><div class="grid wide">${D.bridge.filter(b=>b.grade===g).map(b=>`<a class="card link ${GCOL(g)}" href="#/bridge/${b.id}"><h3>${b.title}</h3><div class="chain">${b.nodes.map(n=>`<span class="chip">${nodeOf(n).label}</span>`).join('<span class="arr">+</span>')}</div><p class="muted">${b.hook}</p></a>`).join("")}</div>`).join("")}`);
    const b=D.bridge.find(x=>x.id===id); if(!b) return notFound();
    render(`<div class="lhead ${GCOL(b.grade)}"><div class="crumb"><a href="#/">홈</a> › <a href="#/bridge">개념 연결·응용</a></div>${tag(b.grade)}<h1>${b.title}</h1><p class="lead">${md(b.hook)}</p><div class="chain big">${b.nodes.map(n=>`<a class="chip" href="#/roadmap/${n}">${nodeOf(n).label}</a>`).join('<span class="arr">+</span>')}</div></div>
    <h2>문제</h2><div class="card"><p style="font-size:1.08rem">${md(b.q)}</p><details class="sol"><summary>먼저 풀어 본 뒤 열기 — 단계별 풀이</summary><ol class="steps bridge-steps">${b.steps.map(st=>`<li><span class="chip sm">${nodeOf(st.node).label}</span> ${md(st.t)}</li>`).join("")}</ol><p><b>답:</b> ${md(b.ans)}</p></details></div>
    <h2>이렇게 이어집니다</h2><div class="box">${md(b.link)}</div>
    <h2>같은 구조, 다른 숫자</h2><div class="card"><p>${md(b.variant.q)}</p><details class="sol"><summary>답 확인</summary><p>${md(b.variant.ans)}</p></details></div>
    <h2>관련 소단원</h2><div class="row">${[...new Set(b.nodes.flatMap(n=>lessonsOfNode(n)))].map(l=>`<a class="btn sm ghost" href="#/study/${l.unit}/${l.id}">📘 ${l.title}</a>`).join("")}</div>
    <div class="row" style="margin-top:20px"><a class="btn ghost" href="#/bridge">← 목록</a><a class="btn" href="#/mix">🔀 섞어 풀기로 확인 →</a></div>`);
  }

  // ---------- 섞어 풀기 (교차 연습 + 인출 연습) ----------
  function mix(qs){
    const band=(new URLSearchParams(qs||"")).get("band")||store.get("mixband","중학교"); store.set("mixband",band);
    const pool=[]; lessonsAll.filter(l=>band==="전체"||BAND[l.grade]===band).forEach(l=>l.quiz.forEach((q,i)=>pool.push({l,q,i})));
    // 서로 다른 단원에서 6문항
    const picked=[]; const usedUnits=new Set(); shuffle(pool).forEach(x=>{ if(picked.length<6 && !usedUnits.has(x.l.unit)){ picked.push(x); usedUnits.add(x.l.unit);} });
    let i=0, score=0, idOk=0; const log=[];
    function step(){ if(i>=picked.length) return done();
      const {l,q}=picked[i]; const units=shuffle([byUnit(l.unit), ...shuffle(D.curriculum.units.filter(u=>u.id!==l.unit)).slice(0,3)]);
      render(`<div class="crumb"><a href="#/">홈</a> › 섞어 풀기 (${band}) › ${i+1}/${picked.length}</div><div class="progress"><i style="width:${i/picked.length*100}%"></i></div>
        <div class="card game"><div class="eyebrow">1단계 · 어느 단원의 문제인가?</div><p style="font-size:1.1rem">${md(q.q)}</p><div class="quiz" style="border:0;padding:0"><div class="opts" id="u-opts">${units.map(u=>`<button data-u="${u.id}">${u.title}</button>`).join("")}</div></div>
        <div id="stage2" hidden><div class="eyebrow" style="margin-top:14px">2단계 · 풀기</div><div class="quiz" style="border:0;padding:0"><div class="opts" id="a-opts">${q.opts.map((o,j)=>`<button data-j="${j}">${["①","②","③","④"][j]} ${md(o)}</button>`).join("")}</div><div class="exp" id="exp" hidden>${md(q.exp||"")}</div></div></div>
        <div class="row" style="margin-top:12px"><button class="btn" id="next" hidden>다음 →</button></div></div>`);
      let unitRight=null;
      main.querySelectorAll("#u-opts button").forEach(b=>b.onclick=()=>{ if(unitRight!==null)return; unitRight=b.dataset.u===l.unit; if(unitRight)idOk++; b.classList.add(unitRight?"ok":"bad"); main.querySelector(`#u-opts button[data-u="${l.unit}"]`).classList.add("ok"); $("#stage2").hidden=false; typeset(); });
      let ans=null;
      main.querySelectorAll("#a-opts button").forEach(b=>b.onclick=()=>{ if(ans!==null)return; ans=Number(b.dataset.j)===q.a; if(ans)score++; b.classList.add(ans?"ok":"bad"); main.querySelector(`#a-opts button[data-j="${q.a}"]`).classList.add("ok"); $("#exp").hidden=false; $("#next").hidden=false; log.push({l,ok:ans,unitRight}); logQ("mix:"+l.id,picked[i].i,ans);
        if(!ans){ const notes=store.get("notes",[]); notes.unshift({key:"lesson:"+l.id,i:picked[i].i,q:q.q.replace(/\*\*/g,""),when:Date.now()}); store.set("notes",notes.slice(0,200)); } });
      $("#next").onclick=()=>{ i++; step(); };
    }
    function done(){ const h=store.get("mix",[]); h.unshift({when:Date.now(),score,idOk,n:picked.length}); store.set("mix",h.slice(0,30));
      render(`<div class="crumb"><a href="#/">홈</a> › 섞어 풀기</div><h1>${score} / ${picked.length} 정답 · 단원 알아맞히기 ${idOk} / ${picked.length}</h1>
      <div class="box ${score===picked.length?"ok":"warn"}">${score===picked.length?"전부 맞혔습니다. 내일 다시 오면 다른 조합이 나옵니다.":"틀린 문제는 오답 노트에 들어갔습니다. '단원 알아맞히기' 가 틀린 문제는 풀이보다 <b>개념 식별</b>이 약한 것이니 그 소단원의 '핵심 개념' 부터 다시 보세요."}</div>
      <table><tr><th>소단원</th><th>단원 식별</th><th>정답</th></tr>${log.map(x=>`<tr><td><a href="#/study/${x.l.unit}/${x.l.id}">${x.l.title}</a></td><td>${x.unitRight?"✅":"❌"}</td><td>${x.ok?"✅":"❌"}</td></tr>`).join("")}</table>
      <div class="row" style="margin-top:14px"><a class="btn" href="#/mix" onclick="setTimeout(()=>location.reload(),0)">다른 6문제</a><a class="btn ghost" href="#/mix?band=중학교" onclick="setTimeout(()=>location.reload(),0)">중학교</a><a class="btn ghost" href="#/mix?band=고등학교" onclick="setTimeout(()=>location.reload(),0)">고등학교</a><a class="btn ghost" href="#/mix?band=전체" onclick="setTimeout(()=>location.reload(),0)">전체</a><a class="btn ghost" href="#/notes">📒 오답 노트</a></div>`); }
    step();
  }


  // ---------- 서술형 · 자기설명 ----------
  function essay(id){
    const st=store.get("essay",{});
    if(!id) return render(`<div class="crumb"><a href="#/">홈</a> › 서술형·증명</div><h1>✍️ 서술형 · 증명 · 자기설명</h1><p class="lead">모범 답안을 보기 전에 <b>자기 말로 먼저 씁니다</b>. 그다음 채점 기준(10점)으로 스스로 점수를 매깁니다. '왜 이 줄이 나오는지'를 말로 설명하는 자기설명은 이해를 가장 깊게 남기는 학습법 중 하나입니다.</p>
      ${GORDER.filter(g=>D.essay.some(e=>e.grade===g)).map(g=>`<h2>${G[g]}</h2><div class="grid wide">${D.essay.filter(e=>e.grade===g).map(e=>{const r=st[e.id]; return `<a class="card link ${GCOL(g)}" href="#/essay/${e.id}">${tag(g)}${r?`<span class="tag">자기채점 ${r.score}/${e.pts}</span>`:""}<h3>${e.title}</h3><p class="muted">${teaser(e.q,80)}</p></a>`;}).join("")}</div>`).join("")}`);
    const e=D.essay.find(x=>x.id===id); if(!e) return notFound(); const r=st[id]||{text:"",score:null,checks:[]}; const l=byLesson(e.lesson);
    const nfs=proofSteps("essay",id);
    render(`<div class="lhead ${GCOL(e.grade)}"><div class="crumb"><a href="#/essay">서술형·증명</a> › ${e.title}</div>${tag(e.grade)}<h1>${e.title}</h1></div>
    <div class="card"><div class="qrow"><p style="font-size:1.08rem"><b>문제.</b> ${md(e.q)}</p>${nfs?`<div id="pf-box">${proofFig("essay",id,0)}</div>`:proofFig("essay",id,null)}</div>${nfs?'<p class="muted small">✏️ 그림을 보고 먼저 쓰세요. 모범 답안을 열면 단계마다 그림이 채워집니다.</p>':""}<div class="box warn"><b>생각 열기:</b> ${md(e.prompt)}</div>
    <h3>1단계 · 내 풀이를 쓴다</h3><textarea id="ans" rows="7" placeholder="증명·풀이를 자기 말로 써 보세요. 수식은 글로 풀어 써도 됩니다.">${esc(r.text)}</textarea>
    <div class="row" style="margin-top:8px"><button class="btn" id="reveal">썼다 → 모범 답안 보기</button><span class="muted">쓴 내용은 이 브라우저(로그인 시 계정)에 저장됩니다.</span></div></div>
    <div id="model" ${r.score===null&&!r.text?"hidden":""}><h2>2단계 · 모범 답안과 비교</h2>${nfs?`<div class="concept-row"><ol class="steps pf-steps">${e.model.map((m,i)=>`<li data-st="${Math.min(nfs,Math.round((i+1)*nfs/e.model.length))}" class="${i===e.model.length-1?"on":""}">${md(m)}</li>`).join("")}</ol><div id="pf-box2">${proofFig("essay",id,nfs)}</div></div>`:`<ol class="steps">${e.model.map(m=>`<li>${md(m)}</li>`).join("")}</ol>`}
    <h2>3단계 · 채점 기준으로 자기 채점</h2><ul class="check rubric">${e.rubric.map(([t,p],i)=>`<li><input type="checkbox" data-i="${i}" data-p="${p}" ${r.checks&&r.checks[i]?"checked":""}><span>${md(t)}</span><b class="pts">${p}점</b></li>`).join("")}</ul>
    <div class="box ok"><b>내 점수: <span id="score">${r.score??0}</span> / ${e.pts}</b> — 빠진 항목이 바로 다음에 보완할 지점입니다.</div>
    <h2>4단계 · 자기설명</h2><p class="muted">모범 답안에서 <b>가장 이해가 안 되는 한 줄</b>을 골라, 왜 그 줄이 나오는지 자기 말로 써 보세요.</p><textarea id="selfx" rows="3" placeholder="예: 2단계에서 (b/2a)² 을 더하는 이유는 …">${esc(r.selfx||"")}</textarea>
    ${aiPanel("ai-essay","AI 첨삭 — 채점 기준별 ✅⚠️❌ 와 다음 한 걸음","1단계에 쓴 내 풀이와 자기설명을 로컬 AI 가 채점 기준에 맞춰 첨삭합니다.")}
    <div class="row" style="margin-top:10px">${l?`<a class="btn ghost" href="#/study/${l.unit}/${l.id}">📘 ${l.title}</a>`:""}<a class="btn ghost" href="#/essay">목록</a></div></div>`);
    aiBind("ai-essay",()=>aiCall("/api/tad/review",{q:e.q,model:e.model,rubric:e.rubric,student:$("#ans").value,selfx:($("#selfx")||{}).value||""}));
    const save=()=>{ const checks=[...main.querySelectorAll(".rubric input")].map(c=>c.checked); const score=[...main.querySelectorAll(".rubric input")].reduce((a,c)=>a+(c.checked?Number(c.dataset.p):0),0); st[id]={text:$("#ans").value,selfx:($("#selfx")||{}).value||"",checks,score:main.querySelector("#model").hidden?null:score}; store.set("essay",st); if($("#score"))$("#score").textContent=score; };
    $("#reveal").onclick=()=>{ $("#model").hidden=false; save(); typeset(); $("#model").scrollIntoView({behavior:"smooth"}); };
    main.querySelectorAll(".pf-steps li").forEach(li=>li.onclick=()=>{ main.querySelectorAll(".pf-steps li").forEach(x=>x.classList.remove("on")); li.classList.add("on"); $("#pf-box2").innerHTML=proofFig("essay",id,+li.dataset.st); });
    main.addEventListener("change",e=>{ if(e.target.matches(".rubric input")) save(); });
    main.addEventListener("input",e=>{ if(e.target.id==="ans"||e.target.id==="selfx") save(); });
  }

  // ---------- 하루 10분 코스 ----------
  function daily(){
    const today=new Date().toISOString().slice(0,10); const log=store.get("daily",{}); const streak=(()=>{ let n=0; const d=new Date(); for(;;){ const k=d.toISOString().slice(0,10); if(log[k]) { n++; d.setDate(d.getDate()-1); } else break; } return n; })();
    const due=srsDue().slice(0,3); const stories=lessonsAll.filter(l=>l.story); const st=stories[new Date().getDate()%stories.length];
    render(`<div class="crumb"><a href="#/">홈</a> › 하루 10분</div><h1>⏱ 하루 10분 코스</h1><p class="lead">매일 같은 순서: 암기 카드 3장(간격 반복) → 섞어 풀기 6문제(교차·인출) → 이야기 1편(이해). 끝내면 오늘 칸에 도장이 찍힙니다.</p>
    <div class="stats"><div><b>${streak}</b>연속 일수</div><div><b>${Object.keys(log).length}</b>총 완료일</div><div><b>${log[today]?"✅":"—"}</b>오늘</div></div>
    <ol class="steps daily">
      <li><b>① 암기 카드 ${due.length?due.length+"장":"(오늘 복습 없음)"}</b> — ${due.length?due.map(r=>byFormula(r.f).title).join(", "):"내일 다시"} <a class="btn sm" href="#/recall/run">시작</a></li>
      <li><b>② 섞어 풀기 6문제</b> — 서로 다른 단원에서. 단원 식별 → 풀기 <a class="btn sm" href="#/mix">시작</a></li>
      <li><b>③ 오늘의 이야기</b> — <a href="#/study/${st.unit}/${st.id}">${st.title}</a>: ${md(st.story[0].h)} <a class="btn sm ghost" href="#/study/${st.unit}/${st.id}">읽기</a></li>
    </ol>
    <div class="row"><button class="btn" id="done">오늘 코스 완료 도장 ✔</button>${log[today]?'<span class="muted">오늘은 이미 찍혔습니다.</span>':''}</div>
    <h2>최근 2주</h2><div class="heat">${Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);const k=d.toISOString().slice(0,10);return `<span class="${log[k]?"on":""}" title="${k}">${d.getDate()}</span>`;}).join("")}</div>`);
    $("#done").onclick=()=>{ if(!log[today]) earnTok(10,"하루 10분 코스"); log[today]=true; store.set("daily",log); daily(); };
  }

  // ---------- 교사 대시보드 ----------
  function teacher(){
    const code=store.get("class","");
    render(`<div class="crumb"><a href="#/">홈</a> › 교사 대시보드</div><h1>🏫 교사 대시보드</h1><p class="lead">학생이 로그인 후 <b>학급 코드</b>를 입력하면 진단 결과·퀴즈 정답률·섞어 풀기·오답 노트 요약이 이 화면에 모입니다. 학생 기록은 요약만 공유되고, 상세 기록은 본인만 볼 수 있습니다.</p>
    ${window.SYNC&&window.SYNC.enabled?`<div class="card"><label>학급 코드 <input id="cc" value="${esc(code)}" placeholder="예: 3-2"></label> <button class="btn sm" id="load">불러오기</button> <span class="muted">학생은 로그인 → 👤 버튼 → 학급 코드 입력</span></div><div id="dash"></div>`:`<div class="box warn">동기화(Firebase)가 설정되어야 사용할 수 있습니다.</div>`}`);
    if(!(window.SYNC&&window.SYNC.enabled)) return;
    $("#load").onclick=async()=>{ const c=$("#cc").value.trim(); store.set("class",c); $("#dash").innerHTML='<p class="muted">불러오는 중…</p>'; const rows=await window.SYNC.readClass(c); if(!rows){ $("#dash").innerHTML='<div class="box warn">읽을 수 없습니다. 로그인했는지, Firebase 규칙에 classes 항목을 추가했는지 확인하세요.</div>'; return; }
      const arr=Object.values(rows); if(!arr.length){ $("#dash").innerHTML='<p class="muted">아직 이 학급 코드로 공유한 학생이 없습니다.</p>'; return; }
      const broken={}; arr.forEach(r=>{ if(r.broken){ broken[r.broken]=(broken[r.broken]||0)+1; } });
      $("#dash").innerHTML=`<h2>끊긴 고리 분포 (${arr.length}명)</h2><div class="row">${Object.entries(broken).sort((a,b)=>b[1]-a[1]).map(([n,c])=>`<span class="chip">${nodeOf(n)?nodeOf(n).label:n} <b>${c}</b></span>`).join("")||'<span class="muted">진단 기록 없음</span>'}</div>
      <h2>학생별 요약</h2><table><tr><th>아이디</th><th>최근 진단</th><th>끊긴 고리</th><th>퀴즈 정답률</th><th>섞어 풀기</th><th>오답</th><th>10분 코스</th><th>목표율</th><th>주간 테스트</th><th>서바이벌</th><th>최근 활동</th></tr>${arr.sort((a,b)=>(b.mastery||0)-(a.mastery||0)).map(r=>`<tr><td>${esc(r.id||"")}</td><td>${r.diagScore??"-"}</td><td>${r.broken?(nodeOf(r.broken)?nodeOf(r.broken).label:r.broken):"없음"}</td><td>${r.quizPct!=null?r.quizPct+"% ("+r.quizN+")":"-"}</td><td>${r.mix||"-"}</td><td>${r.notes??"-"}</td><td>${r.dailyDays??0}일</td><td>${r.mastery!=null?r.mastery+"%":"-"}</td><td>${r.weekly||"-"}</td><td>${r.survival||"-"}</td><td>${r.updated?new Date(r.updated).toLocaleDateString("ko"):"-"}</td></tr>`).join("")}</table>`; };
    if(code) $("#load").click();
  }

  // ---------- 개념 사전 ----------
  function concepts(q){ const p=new URLSearchParams(q||""); const g=p.get("grade"); const list=D.concepts.filter(c=>!g||c.grade===g).sort((a,b)=>a.term.localeCompare(b.term,"ko"));
    render(`<div class="crumb"><a href="#/">홈</a> › 개념 사전</div><h1>📖 개념 사전</h1><p class="lead">용어 ${D.concepts.length}개. 정의 한 줄과 영어 이름, 그리고 그 개념이 있는 자리.</p><div class="pill-row"><a class="pill ${!g?"on":""}" href="#/concepts">전체</a>${GORDER.filter(x=>D.concepts.some(c=>c.grade===x)).map(x=>`<a class="pill ${g===x?"on":""}" href="#/concepts?grade=${x}">${G[x]}</a>`).join("")}</div>
    <div class="grid wide">${list.map(c=>`<div class="card">${tag(c.grade)}<h3>${c.term} <span class="muted" style="font-weight:400;font-size:.85rem">${c.en}</span></h3><p>${md(c.def)}</p><a href="#/roadmap/${c.node}">🗺 ${nodeOf(c.node).label}</a>${lessonsOfNode(c.node).slice(0,1).map(l=>` · <a href="#/study/${l.unit}/${l.id}">📘 ${l.title}</a>`).join("")}</div>`).join("")}</div>`); }

  // ---------- 공식 암기법 (간격 반복) ----------
  function srsAll(){ return store.get("srs",{}); }
  function srsDue(){ const s=srsAll(); const now=Date.now(); return D.recall.filter(r=>!s[r.f]||s[r.f].due<=now); }
  function recall(mode){
    const s=srsAll(); const due=srsDue();
    if(mode!=="run"){ return render(`<div class="crumb"><a href="#/">홈</a> › 공식 암기법</div><h1>🧠 공식 암기법</h1><p class="lead">외울 것과 되살릴 것을 나누고, 외울 것에는 기억 장치를 붙입니다. 카드를 넘기면 <b>간격 반복</b>으로 내일·3일 뒤·일주일 뒤 다시 묻습니다. (기록은 이 브라우저에만)</p>
      <div class="row"><a class="btn" href="#/recall/run">▶ 오늘의 카드 ${due.length}장 시작</a><button class="btn ghost" id="reset">기록 초기화</button></div>
      <h2>외울 것 vs 되살릴 것</h2><div class="grid wide"><div class="card"><h3>🔑 정말 외울 것 (${D.formulas.filter(f=>f.core).length})</h3><ul>${D.formulas.filter(f=>f.core).map(f=>`<li><a href="#/formulas/${f.id}">${f.title}</a></li>`).join("")}</ul></div><div class="card"><h3>↻ 유도 한 줄로 되살릴 것 (${D.formulas.filter(f=>!f.core).length})</h3><p class="muted">${D.formulas.filter(f=>!f.core).map(f=>`<a href="#/formulas/${f.id}">${f.title}</a>`).join(" · ")}</p></div></div>
      <h2>기억 장치 모음</h2><div class="grid wide">${D.recall.map(r=>{const f=byFormula(r.f); const st=s[r.f]; return `<div class="card"><h3><a href="#/formulas/${f.id}">${f.title}</a></h3><div class="formula">$${texCard(f.tex)}$</div><p>🧠 ${md(r.mnemonic)}</p><p class="muted">📜 ${md(r.story)}</p>${st?`<p class="muted" style="font-size:.8rem">다음 복습: ${new Date(st.due).toLocaleDateString("ko")} · 단계 ${st.n}</p>`:""}</div>`;}).join("")}</div>`), $("#reset").onclick=()=>{ if(confirm("암기 기록을 지울까요?")){store.set("srs",{});recall();} }; }
    const queue=shuffle(due); let i=0;
    function card(){ if(i>=queue.length) return render(`<h1>오늘 복습 끝 🎉</h1><p class="lead">${queue.length}장을 넘겼습니다. 내일 다시 오세요.</p><a class="btn" href="#/recall">목록으로</a>`);
      const r=queue[i], f=byFormula(r.f); let flipped=false;
      render(`<div class="crumb"><a href="#/recall">공식 암기법</a> › ${i+1}/${queue.length}</div><div class="progress"><i style="width:${i/queue.length*100}%"></i></div><div class="flash"><div class="face" id="face"><div class="eyebrow">${f.title}</div><p>이 공식을 떠올려 보세요. 되살리는 한 줄: <i>${md(f.tip)}</i></p><button class="btn" id="flip">뒤집기</button></div></div>`);
      $("#flip").onclick=()=>{ flipped=true; $("#face").innerHTML=`<div class="eyebrow">${f.title}</div><div class="formula" style="font-size:1.5rem">$$${texCard(f.tex)}$$</div><p>🧠 ${md(r.mnemonic)}</p><div class="row" style="justify-content:center"><button class="btn ghost" data-g="0">😵 몰랐음</button><button class="btn ghost" data-g="1">🤔 애매</button><button class="btn" data-g="2">😎 바로 떠오름</button></div>`; typeset();
        main.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ const g=Number(b.dataset.g); const st=s[r.f]||{n:0}; const days=g===0?0.5:g===1?Math.max(1,st.n*1.5):[1,3,7,14,30,60][Math.min(5,st.n)]; s[r.f]={n:g===0?0:st.n+1,due:Date.now()+days*864e5}; store.set("srs",s); if(g>=2) earnTok(1,"공식 카드 복습"); i++; card(); }); }; }
    card();
  }

  // ---------- 시험 전 훑기 ----------
  function exam(id){
    const chk=store.get("exam",{});
    if(!id) return render(`<div class="crumb"><a href="#/">홈</a> › 중간·기말 전 훑기</div><h1>📝 중간·기말고사 전 훑기</h1><p class="lead">시험 범위의 핵심을 한 줄씩 체크합니다. 막히는 줄은 소단원으로 바로 이어집니다. 학교마다 범위가 다르니 단원으로 맞춰 보세요.</p><div class="grid wide">${D.exam.map(e=>{const d=(chk[e.id]||[]).filter(Boolean).length; return `<a class="card link" href="#/exam/${e.id}">${tag(e.grade)}<h3>${e.title}</h3><p class="muted">${e.range}</p><div class="progress"><i style="width:${d/e.items.length*100}%"></i></div><p class="muted">${d}/${e.items.length} 확인</p></a>`;}).join("")}</div>`);
    const e=D.exam.find(x=>x.id===id); if(!e) return notFound(); const st=chk[id]||[];
    render(`<div class="crumb"><a href="#/exam">시험 전 훑기</a> › ${e.title}</div>${tag(e.grade)}<h1>${e.title}</h1><p class="lead">${e.range}</p><div class="progress"><i id="pb" style="width:${st.filter(Boolean).length/e.items.length*100}%"></i></div>
    <ul class="check">${e.items.map((it,i)=>{const l=byLesson(it.l); return `<li class="${st[i]?"done":""}"><input type="checkbox" data-i="${i}" ${st[i]?"checked":""}><span>${md(it.t)}</span> ${l?`<a href="#/study/${l.unit}/${l.id}" style="white-space:nowrap">📘 ${l.title}</a>`:""}</li>`;}).join("")}</ul>
    <div class="box">전부 체크했다면 <a href="#/diagnostic">진단</a>으로 실제로 풀리는지 확인하고, 틀린 것은 <a href="#/notes">오답 노트</a>에 모입니다.</div>`);
    main.querySelectorAll(".check input").forEach(c=>c.addEventListener("change",()=>{ st[Number(c.dataset.i)]=c.checked; chk[id]=st; store.set("exam",chk); c.closest("li").classList.toggle("done",c.checked); $("#pb").style.width=st.filter(Boolean).length/e.items.length*100+"%"; }));
  }

  // ---------- 생활 속 수학 / 인물 ----------
  function life(q){
    const pr=new URLSearchParams(q||""); const cat=pr.get("cat")||"전체";
    const list=D.life.filter(x=>cat==="전체"||x.cat===cat);
    const fig=x=>{ if(!x.fig||!window.FIG||!window.FIG[x.fig]) return ""; try{ return `<div class="figwrap">${window.FIG[x.fig](x.figp||{})}</div>`; }catch(e){ return ""; } };
    render(`<div class="crumb"><a href="#/">홈</a> › 생활 속 수학</div><h1>🌍 생활 속 수학</h1><p class="lead">교과서 밖에서 같은 공식이 어떻게 쓰이는지. ${D.life.length}편, 도면과 계산 과정 포함. 영역별로 보되 각 글은 개념 지도의 한 자리에 연결됩니다.</p>
    <div class="pill-row"><a class="pill ${cat==="전체"?"on":""}" href="#/life">전체 ${D.life.length}</a>${D.lifeCats.map(c=>`<a class="pill ${cat===c?"on":""}" href="#/life?cat=${encodeURIComponent(c)}">${c} ${D.life.filter(x=>x.cat===c).length}</a>`).join("")}</div>
    <div class="grid wide">${list.map((x,i)=>`<div class="card life ${nodeOf(x.node).col}">${fig(x)}<div class="row" style="gap:6px"><span class="tag">${x.cat}</span><span class="tag">${x.tag}</span>${tag(nodeOf(x.node).col)}</div><h3>${x.title}</h3><p>${md(x.body)}</p>
      ${x.calc?`<details class="sol"><summary>계산해 보기</summary><ol class="steps">${x.calc.map(c=>`<li>${md(c)}</li>`).join("")}</ol></details>`:""}
      <p class="muted" style="margin:8px 0 0"><a href="#/roadmap/${x.node}">🗺 ${nodeOf(x.node).label}</a>${lessonsOfNode(x.node).slice(0,1).map(l=>` · <a href="#/study/${l.unit}/${l.id}">📘 ${l.title}</a>`).join("")}</p></div>`).join("")}</div>`);
  }
  function people(){ render(`<div class="crumb"><a href="#/">홈</a> › 수학 인물</div><h1>👤 수학 인물</h1><p class="lead">이 범위의 공식 뒤에 있는 사람들. 시대순.</p><div class="grid wide">${D.people.map(p=>{const l=byLesson(p.link); return `<div class="card person"><div class="row">${p.img?`<img class="ico avatar" src="${p.img}" alt="${p.name}" style="object-fit:cover;padding:0">`:ico("1F3DB","ico avatar")}<div><div class="eyebrow">${p.years}</div><h3 style="margin:0">${p.name}</h3></div></div><p>${md(p.body)}</p>${l?`<a href="#/study/${l.unit}/${l.id}">📘 ${l.title}</a>`:""} · <a href="#/roadmap/${p.node}">🗺 ${nodeOf(p.node).label}</a></div>`;}).join("")}</div>`); }


  // ---------- 수능 패턴 도감 ----------
  function patterns(id,qs){
    const SU=D.suneung; const pr=new URLSearchParams(qs||""); const subj=pr.get("s")||"m1"; const seen=store.get("pat",{});
    if(id==="game") return patternGame();
    if(!id){
      const list=SU.patterns.filter(x=>x.subject===subj);
      return render(`<div class="crumb"><a href="#/">홈</a> › 수능 패턴 도감</div><h1>🧭 수능 패턴 도감</h1>
      <p class="lead">최근 10년(2016~2025학년도) 수능·모의평가에서 <b>해마다 다시 나온 ${SU.patterns.length}가지 구조</b>를 패턴으로 정리했습니다. 문제를 '겉모습' 이 아니라 <b>구조</b>로 알아보는 것이 전문가의 눈(Chi 외, 1981). 각 패턴마다 ① 알아보는 신호 ② 첫 수(첫 줄에 쓰는 식) ③ 동형 문제를 힌트 → 첫 수 → 전체 풀이의 3단계로 열어 봅니다.</p>
      <div class="box ok"><b>공부법</b> — 풀이를 외우지 말고 <b>신호 → 첫 수</b>만 외우세요. 그다음 <a href="#/patterns/game">패턴 알아맞히기</a>로 문장만 보고 패턴을 고르는 연습을 하면, 시험장에서 '아, 이건 그 패턴' 이 먼저 떠오릅니다. 풀이를 단계별로 숨기고 여는 방식은 '풀이 예시 흐리기(faded worked example)' 연구(Renkl·Atkinson)에서 효과가 확인된 방법입니다.</div>
      <div class="row" style="margin:10px 0"><a class="btn" href="#/patterns/game">🎮 패턴 알아맞히기</a><span class="muted">익힘 ${Object.keys(seen).length}/${SU.patterns.length}</span></div>
      <div class="pill-row">${SU.subjects.map(x=>`<a class="pill ${x.id===subj?"on":""}" href="#/patterns?s=${x.id}">${x.name} <span class="muted">${SU.patterns.filter(p=>p.subject===x.id).length}</span></a>`).join("")}</div>
      <p class="muted">${SU.subjects.find(x=>x.id===subj).desc}</p>
      <div class="grid wide">${list.map(x=>`<a class="card link pat ${seen[x.id]?"done":""}" href="#/patterns/${x.id}"><div class="pat-h"><span class="pat-emoji">${x.emoji}</span><div><h3>${x.name}</h3><div class="muted" style="font-size:.82rem">${x.slot}</div></div></div>${x.scope==="out"?`<span class="tag">2028 수능 범위 밖</span>`:`<span class="tag ok">🎯 2028 범위</span>`}<div class="freq" title="10년 중 출제 학년도 수">${"●".repeat(x.freq)}${"○".repeat(10-x.freq)} <span class="muted">${x.freq}/10년</span></div><div class="chain">${x.signal.slice(0,2).map(t=>`<span class="chip sm">${md(t)}</span>`).join("")}</div>${seen[x.id]?'<div class="eyebrow" style="color:var(--ok)">✓ 익힘</div>':""}</a>`).join("")}</div>`);
    }
    const x=SU.patterns.find(p=>p.id===id); if(!x) return notFound(); const subjName=SU.subjects.find(s=>s.id===x.subject).name; const ls=byLesson(x.lesson);
    render(`<div class="lhead ${GCOL(x.subject==="m1"?"h2a":x.subject==="m2"?"h2c":x.subject==="pr"?"h2p":x.subject==="ca"?"h3c":"h3g")}"><div class="crumb"><a href="#/">홈</a> › <a href="#/patterns?s=${x.subject}">수능 패턴 도감</a> › ${subjName}</div><span class="tag">${subjName}</span> <span class="tag">${x.slot}</span><h1>${x.emoji} ${x.name}</h1><p class="lead">출제: ${x.years} · <span class="freq">${"●".repeat(x.freq)}${"○".repeat(10-x.freq)}</span></p></div>
    ${x.csat?`<div class="box ok">🎯 <b>2028 체제 기준 패턴</b>: <a href="#/csat/p/${x.csat}">수능 전략 센터 › ${esc(((D.csatPatterns||[]).find(c=>c.id===x.csat)||{}).name||x.csat)}</a> — 동형 문제 · 판서 해설 · 간격 복습이 이어집니다.</div>`:`<div class="box warn">이 패턴의 과목은 <b>2028학년도 이후 수능 범위 밖</b>입니다(심화수학 제외 확정). 내신·수리논술 대비용으로 보세요.</div>`}
    <div class="grid"><div class="card"><h3>👀 알아보는 신호</h3><ul>${x.signal.map(t=>`<li>${md(t)}</li>`).join("")}</ul></div><div class="card first-move"><h3>♟ 첫 수</h3><p>${md(x.first)}</p></div></div>
    <h2>동형 문제 <span class="muted" style="font-size:.9rem">실제 기출과 같은 구조, 다른 숫자</span></h2>
    <div class="card"><div class="qrow"><p style="font-size:1.08rem">${md(x.q)}</p>${figAny(x,"qfig")}</div>
      <div class="reveal" id="rv"><button class="btn sm ghost" data-step="1">① 힌트 보기</button><button class="btn sm ghost" data-step="2">② 첫 줄만 보기</button><button class="btn sm" data-step="3">③ 전체 풀이</button></div>
      <div class="rv-box" id="rv1" hidden><b>힌트</b> — ${md(x.hint)}</div>
      <div class="rv-box" id="rv2" hidden><b>첫 줄</b> — ${md(x.steps[0])}</div>
      <div class="rv-box" id="rv3" hidden><ol class="steps">${x.steps.map(st=>`<li>${md(st)}</li>`).join("")}</ol><p><b>답:</b> ${md(x.ans)}</p></div></div>
    <div class="grid"><div class="card"><h3>⚠️ 이 패턴의 함정</h3><p>${md(x.trap)}</p></div><div class="card"><h3>🔁 변형(킬러 축소판)</h3><p>${md(x.twist)}</p></div></div>
    <div class="row" style="margin-top:14px"><button class="btn ${seen[id]?"ghost":""}" id="mark">${seen[id]?"✓ 익힘 취소":"✓ 익혔어요"}</button>${ls?`<a class="btn ghost" href="#/study/${ls.unit}/${ls.id}">📘 ${ls.title}</a><a class="btn ghost" href="#/practice/${ls.id}">➕ 기본 유형 생성</a>`:""}<a class="btn ghost" href="#/roadmap/${x.node}">🗺 개념의 자리</a><a class="btn ghost" href="#/patterns/game">🎮 알아맞히기</a></div>
    <div class="row" style="margin-top:10px">${(()=>{const l=SU.patterns.filter(p=>p.subject===x.subject);const i=l.indexOf(x);return `${l[i-1]?`<a class="btn sm ghost" href="#/patterns/${l[i-1].id}">← ${l[i-1].name}</a>`:""}${l[i+1]?`<a class="btn sm ghost" href="#/patterns/${l[i+1].id}">${l[i+1].name} →</a>`:`<a class="btn sm ghost" href="#/patterns?s=${x.subject}">목록</a>`}`;})()}</div>`);
    main.querySelectorAll("#rv [data-step]").forEach(b=>b.onclick=()=>{ const n=+b.dataset.step; for(let i=1;i<=n;i++){ const el=$("#rv"+i); if(el) el.hidden=false; } typeset(); });
    $("#mark").onclick=()=>{ const sm=store.get("pat",{}); if(sm[id]) delete sm[id]; else sm[id]=Date.now(); store.set("pat",sm); patterns(id,qs); };
  }
  function patternGame(){
    const SU=D.suneung; let score=0, n=0, cur=null; const total=8; const pool=shuffle(SU.patterns.slice());
    function next(){ if(n>=total||!pool.length) return finish(); cur=pool.pop(); n++; const others=shuffle(SU.patterns.filter(p=>p.id!==cur.id&&p.subject===cur.subject)).slice(0,3); const opts=shuffle([cur,...others]);
      render(`<div class="crumb"><a href="#/patterns">수능 패턴 도감</a> › 패턴 알아맞히기</div><div class="row"><span class="score">점수 ${score}</span><span class="muted">${n} / ${total}</span></div><div class="progress"><i style="width:${n/total*100}%"></i></div>
      <div class="card game"><div class="eyebrow">이 문제는 어느 패턴일까요? (풀지 말고 구조만 보세요)</div><div class="qrow"><p style="font-size:1.05rem">${md(cur.q)}</p>${figAny(cur,"qfig")}</div><div class="quiz" style="border:0"><div class="opts">${opts.map((o,j)=>`<button class="go" data-j="${j}">${o.emoji} ${o.name}</button>`).join("")}</div></div><div id="fb" class="muted"></div></div>`);
      main.querySelectorAll(".go").forEach(b=>b.onclick=()=>{ const ok=opts[+b.dataset.j].id===cur.id; if(ok){ score+=10; b.classList.add("ok"); $("#fb").innerHTML=`✅ 신호: ${md(cur.signal[0])} → 첫 수: ${md(cur.first)}`; } else { b.classList.add("bad"); $("#fb").innerHTML=`❌ 정답은 <b>${cur.emoji} ${cur.name}</b> — ${md(cur.signal[0])}`; } typeset(); main.querySelectorAll(".go").forEach(x=>x.disabled=true); setTimeout(next,ok?1400:2600); }); }
    function finish(){ const best=store.get("best:pattern",0); if(score>best) store.set("best:pattern",score); render(`<div class="crumb"><a href="#/patterns">수능 패턴 도감</a></div><h1>🎯 ${score} / ${total*10}</h1><p class="lead">${score>=70?"구조가 보이기 시작했습니다. 이제 각 패턴의 '첫 수' 를 소리 내어 말해 보세요.":"틀린 패턴의 '알아보는 신호' 를 다시 읽고 한 번 더."} 최고 ${Math.max(best,score)}점</p><div class="row"><a class="btn" href="#/patterns/game" onclick="location.reload()">다시</a><a class="btn ghost" href="#/patterns">도감으로</a></div>`); }
    next();
  }


  // ---------- 올림피아드 퀴즈 ----------
  function nonsulData(){
    const N=D.nonsul; if(N._ready) return N;
    if(!N.types.find(t=>t.id==="med")) N.types.push({id:"med",name:"의·약학 계열",desc:(D.nonsulMed&&D.nonsulMed.note)||"의·치·한·약학 논술 — 수리 + 과학(물리·화학·생명) + 의학논술.",color:"h3"});
    N.univs.forEach(u=>{ if(u.problems) return; const base={subj:"수리",yr:"대표 유형",theme:u.topics[0],lesson:u.lesson,node:u.node,q:u.q,model:u.model,rubric:u.rubric,pitfalls:u.pitfalls}; u.problems=[base].concat((D.nonsulExtra||{})[u.id]||[]); });
    if(D.nonsulMed) D.nonsulMed.univs.forEach(m=>{ if(!N.univs.find(u=>u.id===m.id)) N.univs.push(m); });
    N._ready=true; return N;
  }
  function nonsul(id,qs){
    const N=nonsulData(); const pr=new URLSearchParams(qs||""); const ty=pr.get("t")||""; const rec=store.get("ns",{});
    const typeOf=t=>N.types.find(x=>x.id===t); const cls={think:"h2a",text:"h2b",deep:"h1a",basic:"g32",med:"h2a"};
    const solved=u=>u.problems.filter((_,i)=>rec[u.id+":"+i]).length;
    if(id==="guide"){ return render(`<div class="crumb"><a href="#/">홈</a> › <a href="#/nonsul">대학별 수리논술</a> › 답안 쓰기 트레이너</div><h1>✍️ 논술 답안 쓰기 트레이너</h1>
      <p class="lead">수리논술은 <b>답이 아니라 논리</b>를 채점합니다. 같은 답이라도 "왜" 가 빠지면 반점. 아래 5줄 구조를 몸에 붙이면 어느 대학 문항에도 통합니다.</p>
      <h2>답안의 5줄 구조</h2><ol class="steps">${N.trainer.structure.map(([h,t])=>`<li><b>${h}</b> — ${md(t)}</li>`).join("")}</ol>
      <h2>제출 전 체크리스트</h2><ul class="check">${N.trainer.checklist.map((c,i)=>`<li><label><input type="checkbox" data-c="${i}"> ${md(c)}</label></li>`).join("")}</ul>
      <h2>채점자가 가장 많이 깎는 6가지</h2><div class="grid">${N.trainer.penalties.map(([a,b])=>`<div class="card"><h3>⚠️ ${md(a)}</h3><p>${md(b)}</p></div>`).join("")}</div>
      <h2>의·약학 논술(의학논술) 답안 구조</h2><ol class="steps"><li><b>문제 재정의</b> — 제시문의 갈등을 '무엇과 무엇의 충돌' 인지 한 문장으로.</li><li><b>원칙 제시</b> — 자율성·선행·무해·정의 중 어느 원칙이 적용되는지 명시.</li><li><b>입장 + 근거 2개</b> — 추상적 선의가 아니라 구체적 행동(설명·확인·조정)으로.</li><li><b>예상 반론과 재반론</b> — 반론을 가장 강한 형태로 쓰고 답한다.</li><li><b>결론</b> — 첫 문장의 질문에 같은 말로 답한다.</li></ol>
      <div class="row" style="margin-top:14px"><a class="btn" href="#/nonsul">🎓 대학별 문제로</a><a class="btn ghost" href="#/nonsul?t=med">🩺 의·약학 계열</a><a class="btn ghost" href="#/essay">📝 서술형 연습</a></div>`); }
    if(!id){ const list=N.univs.filter(u=>!ty||u.type===ty); const total=N.univs.reduce((a,u)=>a+u.problems.length,0);
      return render(`<div class="crumb"><a href="#/">홈</a> › 대학별 수리논술</div><h1>🎓 대학별 수리논술</h1>
      <p class="lead">수리논술을 치르는 주요 대학의 <b>최근 10년 출제 경향</b>을 유형·범위·시간별로 정리하고, 대학마다 자주 나온 주제를 <b>연도별로 순환</b>시킨 동형 서술형 문제 ${total}개(대학별 3~6개)와 모범 답안, 채점 기준(루브릭), 감점 포인트를 붙였습니다. 의·약학 계열은 과학논술·의학논술까지 별도 탭. 문제는 기출 원문이 아니라 같은 구조의 새 문제이며, 전형 정보는 2025~2026학년도 기준이므로 <b>지원 연도의 모집요강을 반드시 확인</b>하세요.</p>
      <div class="grid"><a class="card link" href="#/nonsul/guide">${ico("270D")}<h3>✍️ 답안 쓰기 트레이너</h3><p class="muted">5줄 구조 · 제출 전 체크리스트 · 채점자가 가장 많이 깎는 6가지 · 의학논술 구조</p></a></div>
      <div class="pill-row"><a class="pill ${!ty?"on":""}" href="#/nonsul">전체 ${N.univs.length}</a>${N.types.map(t=>`<a class="pill ${ty===t.id?"on":""}" href="#/nonsul?t=${t.id}">${t.id==="med"?"🩺 ":""}${t.name} ${N.univs.filter(u=>u.type===t.id).length}</a>`).join("")}</div>
      ${ty?`<p class="muted">${md(typeOf(ty).desc)}</p>`:""}
      <div class="grid wide">${list.map(u=>{ const t=typeOf(u.type); const n=solved(u); return `<a class="card link ns ${n===u.problems.length?"done":""}" href="#/nonsul/${u.id}"><div class="row" style="justify-content:space-between"><span class="tag">${t.name}</span><span class="tag">난이도 ${u.level}</span></div><h3>${u.name}</h3><p class="muted">${u.time} · ${u.items}<br>${u.range}</p><div class="eyebrow ${n?"":"muted"}" ${n?'style="color:var(--ok)"':""}>문제 ${u.problems.length}개${n?` · 자기채점 ${n}/${u.problems.length}`:""}</div></a>`; }).join("")}</div>
      <p class="muted" style="margin-top:18px">출처: 지역내일 「2025학년도 대학별 수리논술 분석」·「2026학년도 의대 입학전형」, 베리타스알파 모의논술 일정, 각 대학 입학처 선행학습영향평가 보고서(2016~2025). 유형 분류는 자료마다 다를 수 있습니다.</p>`); }
    const u=N.univs.find(o=>o.id===id); if(!u) return notFound(); const t=typeOf(u.type);
    let pi=Math.min(Math.max(+(pr.get("p")||0),0),u.problems.length-1); let stage=0;
    function draw(){ const P=u.problems[pi]; const key=id+":"+pi; const cur=store.get("ns",{})[key]; const max=P.rubric.reduce((a,b)=>a+b[1],0); const ls=P.lesson?byLesson(P.lesson):null; if(cur&&stage===0) stage=1;
      render(`<div class="lhead ${cls[u.type]}"><div class="crumb"><a href="#/">홈</a> › <a href="#/nonsul?t=${u.type}">${u.type==="med"?"의·약학 논술":"대학별 수리논술"}</a> › ${t.name}</div><span class="tag">${t.name}</span> <span class="tag">${u.time}</span> <span class="tag">${u.items}</span> <span class="tag">난이도 ${u.level}</span><h1>${u.name}</h1><p class="lead muted">출제 범위: ${u.range}</p></div>
      <div class="card"><h3>🔍 10년 출제 경향</h3><p>${md(u.note)}</p><ul class="bul">${u.topics.map(x=>`<li>${md(x)}</li>`).join("")}</ul></div>
      <h2>동형 서술형 문제 <span class="muted" style="font-weight:400;font-size:.9rem">— 자주 나온 주제를 연도별로 순환</span></h2>
      <div class="pill-row">${u.problems.map((p,i)=>{ const r=store.get("ns",{})[id+":"+i]; return `<a class="pill ${i===pi?"on":""}" href="#/nonsul/${id}?p=${i}">${r?"✓ ":""}${i+1}. ${p.subj!=="수리"?p.subj+" · ":""}${p.theme}</a>`; }).join("")}</div>
      <div class="card ns-q"><div class="row" style="justify-content:space-between"><span class="tag">${P.subj}</span><span class="tag">${P.yr}</span></div><div class="qrow"><div class="ns-text">${P.q.split("\n").map(l=>`<p>${md(l)}</p>`).join("")}</div>${figAny(P,"qfig")}</div>
        <div class="ns-write" ${stage>0?"hidden":""}><p class="muted">먼저 종이에 답안을 완성하세요 (권장 ${Math.max(15,Math.round(parseInt(u.time)/(parseInt(u.items)||3))||25)}분). 다 쓴 뒤 모범 답안을 열어 루브릭으로 자기채점합니다.</p><button class="btn" id="ns-open">모범 답안 · 채점 기준 열기</button></div>
        <div id="ns-sol" ${stage>0?"":"hidden"}><h3>모범 답안</h3><ol class="steps">${P.model.map(x=>`<li>${md(x)}</li>`).join("")}</ol>
          <h3>채점 기준 (루브릭) — 내 답안에 있으면 체크</h3><table class="fig-table rubric"><thead><tr><th>채점 요소</th><th>배점</th><th>내 답안</th></tr></thead><tbody>${P.rubric.map(([c,p],i)=>`<tr><td>${md(c)}</td><td>${p}</td><td><input type="checkbox" data-p="${p}" ${cur&&cur.got&&cur.got[i]?"checked":""}></td></tr>`).join("")}</tbody></table>
          <div class="row"><button class="btn" id="ns-score">자기채점 저장</button><span id="ns-res" class="muted">${cur?`저장됨 ${cur.score}/${max}`:""}</span></div>
          <h3>감점 포인트</h3><div class="grid">${P.pitfalls.map(x=>`<div class="box warn">⚠️ ${md(x)}</div>`).join("")}</div>
          ${aiPanel("ai-ns","AI 첨삭 — 내 답안의 논리 구멍 찾기","종이에 쓴 답안을 요약해 붙여 넣으세요 (식·결론·근거 순). 루브릭 기준으로 첨삭하고 예상 점수를 줍니다.",true)}</div>
      </div>
      <div class="row" style="margin-top:14px">${pi<u.problems.length-1?`<a class="btn" href="#/nonsul/${id}?p=${pi+1}">다음 문제 →</a>`:`<a class="btn" href="#/nonsul?t=${u.type}">목록</a>`}<a class="btn ghost" href="#/nonsul/guide">✍️ 답안 쓰기 트레이너</a>${ls?`<a class="btn ghost" href="#/study/${ls.unit}/${ls.id}">📘 ${ls.title}</a><a class="btn ghost" href="#/practice/${ls.id}">➕ 기본 유형 생성</a>`:""}${P.node?`<a class="btn ghost" href="#/roadmap/${P.node}">🗺 개념의 자리</a>`:""}</div>`);
      const ob=$("#ns-open"); if(ob) ob.onclick=()=>{ stage=1; draw(); };
      aiBind("ai-ns",txt=>aiCall("/api/tad/review",{q:P.q,model:P.model,rubric:P.rubric,student:txt,selfx:""}));
      const sb=$("#ns-score"); if(sb) sb.onclick=()=>{ const boxes=[...main.querySelectorAll(".rubric input")]; const got=boxes.map(b=>b.checked); const score=boxes.reduce((a,b)=>a+(b.checked?+b.dataset.p:0),0); const rr=store.get("ns",{}); if(!rr[key]&&score>=max*0.7) earnTok(5,"논술 합격권"); rr[key]={score,max,got,when:Date.now()}; store.set("ns",rr); $("#ns-res").textContent=`저장됨 ${score}/${max}`+(score===max?" 🎉 만점!":score>=max*0.7?" 👍 합격권":" — 감점 포인트를 다시 읽어 보세요"); };
      typeset(); }
    draw();
  }
  function olympiad(id,qs){
    const O=D.olympiad; const pr=new URLSearchParams(qs||""); const band=pr.get("b")||"중등"; const theme=pr.get("th")||""; const rec=store.get("oly",{});
    const MEDAL=l=>["","🥉","🥈","🥇"][l]; const LV=["","동 (입문)","은 (도전)","금 (올림피아드)"];
    const medalsOf=()=>{ const m={1:0,2:0,3:0}; O.items.forEach(x=>{ if(rec[x.id]&&rec[x.id].ok) m[x.level]++; }); return m; };
    if(id==="random"){ const pool=O.items.filter(x=>!(rec[x.id]&&rec[x.id].ok)); const pick=(pool.length?pool:O.items)[rnd(0,(pool.length?pool:O.items).length-1)]; location.hash="#/olympiad/"+pick.id; return; }
    if(!id){ const m=medalsOf(); const list=O.items.filter(x=>x.band===band&&(!theme||x.theme===theme));
      return render(`<div class="crumb"><a href="#/">홈</a> › 올림피아드 퀴즈</div><h1>🏅 올림피아드 퀴즈</h1>
      <p class="lead">최근 10년 KMO(한국수학올림피아드)·KJMO·AMC 에서 되풀이되는 <b>'생각의 기술' ${O.items.length}가지</b>를 교과 범위 안의 퀴즈로 다시 만들었습니다. 계산보다 <b>발상</b> — 비둘기집, 홀짝 불변량, 색칠, 보조선, 치환, 짝 짓기. 힌트는 3단계: 안 보고 맞히면 100점, 힌트를 열 때마다 70 → 40 → 20점.</p>
      <div class="oly-board"><span>🥇 ${m[3]}</span><span>🥈 ${m[2]}</span><span>🥉 ${m[1]}</span><span class="muted">해결 ${Object.values(rec).filter(r=>r.ok).length}/${O.items.length}</span><a class="btn" href="#/olympiad/random">🎲 아무 문제나 도전</a></div>
      <div class="pill-row"><a class="pill ${band==="중등"?"on":""}" href="#/olympiad?b=중등${theme?"&th="+theme:""}">중등 ${O.items.filter(x=>x.band==="중등").length}</a><a class="pill ${band==="고등"?"on":""}" href="#/olympiad?b=고등${theme?"&th="+theme:""}">고등 ${O.items.filter(x=>x.band==="고등").length}</a></div>
      <div class="pill-row"><a class="pill ${!theme?"on":""}" href="#/olympiad?b=${band}">전체</a>${O.themes.map(t=>`<a class="pill ${theme===t.id?"on":""}" href="#/olympiad?b=${band}&th=${t.id}">${t.emoji} ${t.name}</a>`).join("")}</div>
      ${theme?`<p class="muted">${O.themes.find(t=>t.id===theme).desc}</p>`:""}
      <div class="grid wide">${list.map(x=>{ const r=rec[x.id]; const th=O.themes.find(t=>t.id===x.theme); return `<a class="card link oly ${r&&r.ok?"done":""}" href="#/olympiad/${x.id}"><div class="row" style="justify-content:space-between"><span class="tag">${th.emoji} ${th.name}</span><span class="tag">${MEDAL(x.level)} ${LV[x.level]}</span></div><h3>${x.title}</h3><p class="muted">${teaser(x.q,70)}</p>${r&&r.ok?`<div class="eyebrow" style="color:var(--ok)">✓ 해결 · ${r.score}점</div>`:""}</a>`; }).join("")}</div>`);
    }
    const x=O.items.find(o=>o.id===id); if(!x) return notFound(); const th=O.themes.find(t=>t.id===x.theme); const ls=byLesson(x.lesson); const r=rec[id]||{};
    let hintsUsed=r.ok?3:0, done=!!r.ok;
    const SC=[100,70,40,20];
    function draw(){ const cur=store.get("oly",{})[id]||{}; render(`<div class="lhead ${x.band==="중등"?"g22":"h2a"}"><div class="crumb"><a href="#/">홈</a> › <a href="#/olympiad?b=${x.band}">올림피아드 퀴즈</a> › ${th.emoji} ${th.name}</div><span class="tag">${x.band}</span> <span class="tag">${MEDAL(x.level)} ${LV[x.level]}</span><h1>${x.title}</h1><p class="lead muted">${x.src}</p></div>
      <div class="card oly-q"><div class="qrow"><p style="font-size:1.12rem">${md(x.q)}</p>${figAny(x,"qfig")}</div>
        <div class="oly-answer" ${done?"hidden":""}><input id="oly-in" placeholder="답 입력" autocomplete="off"><button class="btn" id="oly-go">정답 확인</button><span class="muted">지금 맞히면 <b id="oly-sc">${SC[hintsUsed]}</b>점</span></div>
        <div id="oly-fb" class="oly-fb"></div>
        <div class="oly-hints">${x.hints.map((h,i)=>`<div class="hint ${i<hintsUsed?"open":""}" data-i="${i}"><button class="btn sm ghost" ${i>hintsUsed||done?"disabled":""}>💡 힌트 ${i+1}${i>=hintsUsed&&!done?` (−${SC[i]-SC[i+1]}점)`:""}</button><span class="hint-t">${i<hintsUsed?md(h):""}</span></div>`).join("")}</div>
        <div id="oly-sol" ${done?"":"hidden"}><h3>풀이</h3><ol class="steps">${x.sol.map(t=>`<li>${md(t)}</li>`).join("")}</ol><div class="box ok"><b>💡 아하!</b> ${md(x.aha)}</div><p class="muted">정답: ${md(x.ans)}${done?` · 이 문제 ${cur.score!=null?cur.score:0}점`:""}</p></div>
      </div>
      <div class="row" style="margin-top:14px"><a class="btn" href="#/olympiad/random">🎲 다음 문제</a>${ls?`<a class="btn ghost" href="#/study/${ls.unit}/${ls.id}">📘 ${ls.title}</a><a class="btn ghost" href="#/practice/${ls.id}">➕ 교과 유사 문제</a>`:""}<a class="btn ghost" href="#/roadmap/${x.node}">🗺 개념의 자리</a><a class="btn ghost" href="#/olympiad?b=${x.band}">목록</a></div>`);
      main.querySelectorAll(".oly-hints .hint button").forEach(b=>b.onclick=()=>{ const i=+b.closest(".hint").dataset.i; if(i!==hintsUsed) return; hintsUsed++; draw(); });
      const inp=$("#oly-in"); if(inp){ inp.focus(); const check=()=>{ const v=inp.value.trim().replace(/\s/g,""); if(!v) return; const norm=t=>String(t).replace(/\s/g,"").replace(/°/g,"").toLowerCase(); let ok=false; const nv=Number(v.replace(/[^0-9.\-\/]/g,"")); const na=Number(String(x.ans).replace(/[^0-9.\-]/g,"")); if(norm(v)===norm(x.ans)) ok=true; else if(/^-?\d+\/\d+$/.test(v)&&/^-?\d+\/\d+$/.test(x.ans)){ const f=t=>t.split("/").map(Number); const [a,b]=f(v),[c,d]=f(x.ans); ok=a*d===b*c; } else if(!isNaN(nv)&&!isNaN(na)&&/^-?[\d.]+$/.test(v)) ok=Math.abs(nv-na)<=(x.tol||1e-9);
        if(ok){ done=true; const sc=SC[hintsUsed]; const rr=store.get("oly",{}); const prev=rr[id]; if(!prev||!prev.ok) earnTok(5,"올림피아드 정답"); if(!prev||!prev.ok||prev.score<sc) rr[id]={ok:true,score:sc,when:Date.now()}; store.set("oly",rr); draw(); $("#oly-fb").innerHTML=`<div class="box ok">🎉 정답! <b>${sc}점</b> ${MEDAL(x.level)} — 아래 '아하' 를 꼭 읽어 보세요.</div>`; $("#oly-sol").scrollIntoView({behavior:"smooth",block:"center"}); }
        else { $("#oly-fb").innerHTML=`<div class="box warn">❌ 아직 아니에요. ${hintsUsed<3?"힌트를 하나 열어 볼까요?":"풀이를 보고 싶으면 아래 버튼을."}</div>${hintsUsed>=3?'<button class="btn sm ghost" id="oly-show">풀이 보기 (0점)</button>':""}`; const sb=$("#oly-show"); if(sb) sb.onclick=()=>{ done=true; const rr=store.get("oly",{}); if(!rr[id]||!rr[id].ok) rr[id]={ok:true,score:0,when:Date.now()}; store.set("oly",rr); draw(); }; } };
        $("#oly-go").onclick=check; inp.addEventListener("keydown",e=>{ if(e.key==="Enter") check(); }); }
      typeset(); }
    draw();
  }
  // ---------- 학교 시험 필수 문제 ----------
  function schooltest(qs){
    const SE=D.schoolExams; const pr=new URLSearchParams(qs||""); const grade=pr.get("g")||"m11"; const term=pr.get("t")||"mid"; const done=store.get("st",{});
    const grades=GORDER.filter(g=>SE.some(e=>e.grade===g)); const sets=SE.filter(e=>e.grade===grade); const cur=sets.find(e=>e.term===term)||sets[0];
    const TN={mid:"중간고사",final:"기말고사",mock:"학력평가"};
    render(`<div class="crumb"><a href="#/">홈</a> › 학교 시험 필수 문제</div><h1>🏫 학교 시험 필수 문제</h1>
    <p class="lead">학년·학기별 중간·기말고사(고등은 학력평가 포함)에서 교육과정상 <b>반드시 출제되는 유형</b>을 서술형 풀이와 함께 모았습니다. 각 문제에 '출제 의도' 를 적어 두었으니 <b>왜 이 문제가 나오는지</b>부터 읽으세요. 총 ${SE.reduce((a,e)=>a+e.items.length,0)}문항.</p>
    <div class="box"><b>쓰는 법</b> — ① 풀이를 가리고 직접 푼다 → ② '풀이 보기' 로 단계를 맞춰 본다(틀린 단계가 곧 복습 지점) → ③ 맞혔으면 체크. 시험 1주 전에는 체크 안 된 문제만 다시.</div>
    <div class="pill-row">${grades.map(g=>`<a class="pill ${g===grade?"on":""}" href="#/schooltest?g=${g}">${G[g]}</a>`).join("")}</div>
    <div class="pill-row">${sets.map(e=>`<a class="pill ${e.term===cur.term?"on":""}" href="#/schooltest?g=${grade}&t=${e.term}">${TN[e.term]}</a>`).join("")}</div>
    <h2>${cur.title} <span class="muted" style="font-size:.9rem;font-weight:400">${cur.range}</span></h2>
    <div class="st-list">${cur.items.map((it,i)=>{ const k=cur.grade+":"+cur.term+":"+i; const l=byLesson(it.l); return `<div class="card stq ${done[k]?"done":""}"><div class="st-h"><span class="qn">${i+1}</span>${it.kind?`<span class="tag kind">[${it.kind}]</span>`:""}<span class="tag">${it.pts}점</span><span class="eyebrow">출제 의도 · ${it.intent}</span><label class="st-chk"><input type="checkbox" data-k="${k}" ${done[k]?"checked":""}> 맞힘</label></div><div class="qrow"><p style="font-size:1.05rem">${md(it.q)}</p>${figAny(it,"qfig")}</div>${it.opts?`<div class="choices" data-a="${it.a}">${it.opts.map((o,j)=>`<button class="choice" data-j="${j}"><span class="num">${["①","②","③","④","⑤"][j]}</span> ${md(o)}</button>`).join("")}</div>`:'<p class="muted" style="font-size:.85rem">✍️ 서술형 — 풀이 과정을 쓰고 아래와 비교하세요.</p>'}<details class="sol"><summary>풀이 보기</summary><ol class="steps">${it.steps.map(s=>`<li>${md(s)}</li>`).join("")}</ol><p><b>답:</b> ${md(it.ans)}</p>${l?`<p class="muted">📘 <a href="#/study/${l.unit}/${l.id}">${l.title}</a> 에서 개념 다시 보기 · <a href="#/practice/${l.id}">➕ 유사 문제 생성</a></p>`:""}</details></div>`; }).join("")}</div>
    <div class="row" style="margin-top:14px"><a class="btn" href="#/paper?g=${grade}&t=${cur.term}">🖨 시험지로 보기·인쇄</a><a class="btn ghost" href="#/exam">📝 시험 전 훑기(체크리스트)</a><a class="btn ghost" href="#/mix">🔀 섞어 풀기</a>${["h11","h12","h2a","h2c","h2p","h3c","h3g"].includes(grade)?`<a class="btn" href="#/patterns">🧭 수능 패턴 도감</a>`:""}</div>`);
    main.querySelectorAll(".choices").forEach(box=>box.querySelectorAll(".choice").forEach(b=>b.onclick=()=>{ if(box.dataset.done) return; box.dataset.done=1; const ok=+b.dataset.j===+box.dataset.a; b.classList.add(ok?"ok":"bad"); if(!ok) box.querySelector(`.choice[data-j="${box.dataset.a}"]`).classList.add("ok"); const card=box.closest(".card"); if(ok){ const c=card.querySelector(".st-chk input"); if(c&&!c.checked){ c.checked=true; c.dispatchEvent(new Event("change")); } } else card.querySelector("details.sol").open=true; }));
    main.querySelectorAll(".st-chk input").forEach(c=>c.onchange=()=>{ const d=store.get("st",{}); if(c.checked){ if(!d[c.dataset.k]) earnTok(1,"학교 시험 문제"); d[c.dataset.k]=Date.now(); } else delete d[c.dataset.k]; store.set("st",d); c.closest(".card").classList.toggle("done",c.checked); });
  }
  // ---------- 시험지 모드 (실제 시험지 형식 + 인쇄) ----------
  function paper(qs){
    const pr=new URLSearchParams(qs||""); const grade=pr.get("g")||"g22", term=pr.get("t")||"final"; const set=D.schoolExams.find(e=>e.grade===grade&&e.term===term)||D.schoolExams[0];
    const TN={mid:"중간고사",final:"기말고사",mock:"학력평가"}; const total=set.items.reduce((a,it)=>a+it.pts,0);
    render(`<div class="crumb noprint"><a href="#/">홈</a> › <a href="#/schooltest?g=${grade}&t=${term}">학교 시험 필수 문제</a> › 시험지</div>
    <div class="row noprint" style="margin-bottom:10px"><button class="btn" id="print">🖨 인쇄 / PDF 저장</button><button class="btn ghost" id="toggle-ans">정답·풀이 숨기기</button><a class="btn ghost" href="#/schooltest?g=${grade}&t=${term}">← 문제 풀기 화면</a></div>
    <div class="paper" id="paper">
      <div class="paper-head"><div class="paper-top"><span>TAD 공부방</span><span>${G[grade]} · ${TN[set.term]}</span></div><h1>${set.title} 대비 필수 문제</h1><div class="paper-sub">[ 수 학 ] · 시험 범위: ${set.range}</div><div class="paper-info"><span>학년 &nbsp; 반 &nbsp; 번호</span><span>이름:</span><span>점수: &nbsp; / ${total}</span></div><ul class="paper-notes"><li>각 문항의 배점은 문제 끝에 표시되어 있습니다.</li><li>선택형은 ①~⑤ 중 하나를 고르고, 서술형은 풀이 과정을 씁니다.</li></ul></div>
      <div class="paper-body">${set.items.map((it,i)=>`<div class="pq"><div class="pq-q"><b>${i+1}.</b> ${it.kind?`<b>[${it.kind}]</b> `:""}${md(it.q)} <b>[${it.pts}점]</b></div>${figAny(it,"pfig")}${it.opts?`<div class="pq-opts">${it.opts.map((o,j)=>`<span>${["①","②","③","④","⑤"][j]} ${md(o)}</span>`).join("")}</div>`:'<div class="pq-blank"></div>'}</div>`).join("")}</div>
      <div class="paper-ans" id="ans"><h2>정답 및 풀이</h2><ol>${set.items.map(it=>`<li>${it.opts?`<b>${["①","②","③","④","⑤"][it.a]}</b> — `:""}${it.steps.map(s=>md(s)).join(" ")} <b>답: ${md(it.ans)}</b></li>`).join("")}</ol></div>
    </div>`);
    $("#print").onclick=()=>window.print(); $("#toggle-ans").onclick=e=>{ const a=$("#ans"); a.hidden=!a.hidden; e.target.textContent=a.hidden?"정답·풀이 보이기":"정답·풀이 숨기기"; };
  }

  // ---------- 오답 노트 ----------
  function notes(){ const n=store.get("notes",[]); const TAGS=["계산 실수","개념 오류","문제 해석","풀이 못함"]; const tags=store.get("notetags",{});
    const key=x=>x.key+"#"+x.i+"#"+x.when; const cnt={}; n.forEach(x=>{const t=tags[key(x)]; if(t) cnt[t]=(cnt[t]||0)+1;}); const byUnitC={}; n.forEach(x=>{const l=byLesson(x.key.replace("lesson:","")); if(l){ byUnitC[l.unitTitle]=(byUnitC[l.unitTitle]||0)+1; }});
    const cal=calStats(30); const illTop=(()=>{ const m={}; cal.ill.forEach(x=>{ const id=lessonOfKey(x.k); if(!id) return; m[id]=(m[id]||0)+1; }); return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,c])=>({l:byLesson(id),c})).filter(x=>x.l); })();
    render(`<div class="crumb"><a href="#/">홈</a> › 오답 노트</div><h1>📒 내 오답 노트</h1><p class="lead">퀴즈·섞어 풀기에서 틀린 문제가 자동으로 모입니다. 각 문제에 <b>틀린 이유</b>를 붙이세요 — 어떤 유형의 실수가 반복되는지 아는 것이 점수를 가장 빨리 올립니다.</p>
    <div class="card"><h3>🎯 확신도 보정 — 최근 30일 ${cal.tot?`<span class="muted" style="font-weight:400;font-size:.85rem">(확신 표시한 ${cal.tot}문제 · 보정률 ${cal.rate}%)</span>`:""}</h3>
    ${cal.tot?`<div class="calgrid"><div class="ill"><b>${cal.n.ill}</b>😎→✗ 착각 — 확신했는데 틀림. <b style="font-size:.9rem;display:inline">최우선</b> 복습</div><div class="lucky"><b>${cal.n.lucky}</b>🎲→✓ 운 — 맞혔지만 확신 없음. 재출제 대상</div><div class="sure"><b>${cal.n.sure}</b>😎→✓ 안정 — 복습 간격 늘려도 됨</div><div><b>${cal.n.miss}</b>🎲→✗ 미학습 — 개념부터</div></div>
    ${illTop.length?`<p class="muted small">착각이 몰린 소단원: ${illTop.map(x=>`<a href="#/study/${x.l.unit}/${x.l.id}">${x.l.title}</a> ${x.c}건`).join(" · ")} — '오개념' 탭을 먼저 읽고 생성 문제 3개로 확인하세요.</p>`:""}
    <p class="muted small">보정률 = (확신하고 맞힘 + 찍고 틀림) ÷ 전체. 자신의 앎을 정확히 아는 학생이 같은 공부 시간으로 더 오릅니다(Koriat 2012; Dunlosky & Rawson 2012). 시험장에서 '확신+오답' 유형이 가장 비싼 실수입니다.</p>`
    :`<p class="muted">퀴즈에서 답을 고르기 전에 <b>😎 확실 · 🤔 반반 · 🎲 찍음</b> 중 하나를 누르면 여기에 '착각'과 '운'이 나뉘어 쌓입니다. <a href="#/study">소단원 퀴즈</a>에서 시작하세요.</p>`}</div>
    ${n.length?`<div class="grid"><div class="card"><h3>틀린 이유 분포</h3>${TAGS.map(t=>`<div class="row" style="justify-content:space-between"><span>${t}</span><b>${cnt[t]||0}</b></div><div class="progress"><i style="width:${n.length?(cnt[t]||0)/n.length*100:0}%"></i></div>`).join("")}<p class="muted" style="font-size:.85rem">미분류 ${n.length-Object.values(cnt).reduce((a,b)=>a+b,0)}</p></div><div class="card"><h3>단원별</h3>${Object.entries(byUnitC).sort((a,b)=>b[1]-a[1]).map(([u,c])=>`<div class="row" style="justify-content:space-between"><span>${u}</span><b>${c}</b></div>`).join("")}</div><div class="card"><h3>처방</h3><p class="muted">계산 실수 → 검산 습관(답을 식에 대입)<br>개념 오류 → 그 소단원 '오개념' 다시 읽기<br>문제 해석 → 문제를 그림·표로 옮기기<br>풀이 못함 → '왜 그런지'와 예제부터</p></div></div>`:""}
    <div class="row" style="margin:12px 0"><button class="btn ghost" id="exp">내보내기</button><button class="btn ghost" id="clr">모두 지우기</button></div>
    ${n.length?`<table><tr><th>날짜</th><th>문제</th><th>소단원</th><th>틀린 이유</th></tr>${n.map(x=>{const l=byLesson(x.key.replace("lesson:","")); const sh=x.key.startsWith("sub:")?subLesson(x.key.slice(4)):null; const k=key(x); return `<tr><td>${new Date(x.when).toLocaleDateString("ko")}</td><td>${esc(x.q)}</td><td>${l?`<a href="#/study/${l.unit}/${l.id}">${l.title}</a>`:sh?`<a href="#/sub/${sh.s.id}/${sh.l.id}">${sh.s.name} · ${sh.l.title}</a>`:""}</td><td><select data-k="${k}"><option value="">—</option>${TAGS.map(t=>`<option ${tags[k]===t?"selected":""}>${t}</option>`).join("")}</select></td></tr>`;}).join("")}</table>`:`<p class="muted">아직 비어 있습니다. <a href="#/study">소단원 퀴즈</a>나 <a href="#/mix">섞어 풀기</a>를 해 보세요.</p>`}`);
    main.querySelectorAll("select[data-k]").forEach(sel=>sel.onchange=()=>{ tags[sel.dataset.k]=sel.value; store.set("notetags",tags); });
    $("#exp").onclick=()=>{ const blob=new Blob([JSON.stringify({notes:n,notetags:tags,quiz:store.get("quiz",{}),diag:store.get("diag",[]),srs:store.get("srs",{}),exam:store.get("exam",{}),essay:store.get("essay",{}),daily:store.get("daily",{})},null,2)],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="my-math-record.json"; a.click(); };
    $("#clr").onclick=()=>{ if(confirm("오답 노트를 비울까요?")){store.set("notes",[]);notes();} }; }


  // ---------- 틀린 풀이 찾기 (오류 예시 학습 — Booth 외 2013) ----------
  function spot(id){
    const S=store.get("spot",{}); const items=D.spot||[];
    if(!id){ const done=Object.keys(S).length; return render(`<div class="crumb"><a href="#/">홈</a> › 틀린 풀이 찾기</div><h1>🔍 틀린 풀이 찾기 — 채점자 되기</h1>
      <p class="lead">풀이 한 편에 <b>틀린 줄이 하나</b> 숨어 있습니다. 그 줄을 찾고, 왜 틀렸는지 고르고, 바른 줄을 자기 말로 설명하세요. 남의 오류를 잡는 연습이 자기 오류를 막는 가장 빠른 길이라는 것이 실험으로 확인된 학습법입니다(Booth 외 2013; Große & Renkl 2007). 내신 서술형에서 <b>어느 줄에서 점수가 깎이는지</b> 를 채점자의 눈으로 익힙니다.</p>
      <p class="muted small">진행 ${done}/${items.length} · 오류 줄 적중 ${Object.values(S).filter(r=>r.ok).length} · 이유 적중 ${Object.values(S).filter(r=>r.why).length}</p>
      ${GORDER.filter(g=>items.some(e=>e.grade===g)).map(g=>`<h2>${G[g]}</h2><div class="grid wide">${items.filter(e=>e.grade===g).map(e=>{ const r=S[e.id]; const l=byLesson(e.lesson); return `<a class="card link ${GCOL(g)}" href="#/spot/${e.id}">${tag(g)}${r?`<span class="tag">${r.ok?"✅ 오류 찾음":"❌ 다시"}${r.why?" · 이유 ✓":""}</span>`:""}<h3>${e.title}</h3><p class="muted">${l?l.title:""}</p></a>`; }).join("")}</div>`).join("")}`); }
    const e=items.find(x=>x.id===id); if(!e) return notFound(); const r=S[id]||null; const l=byLesson(e.lesson); const idx=items.indexOf(e); const nx=items[idx+1];
    render(`<div class="lhead ${GCOL(e.grade)}"><div class="crumb"><a href="#/spot">틀린 풀이 찾기</a> › ${e.title}</div>${tag(e.grade)}<h1>🔍 ${e.title}</h1>${l?`<p class="muted">소단원: <a href="#/study/${l.unit}/${l.id}">${l.title}</a></p>`:""}</div>
    <div class="card"><p style="font-size:1.05rem"><b>문제.</b> ${md(e.q)}</p>
    <h3>1단계 · 틀린 줄을 누르세요</h3><ol class="steps spot-steps">${e.steps.map((st,i)=>`<li data-i="${i}" tabindex="0">${md(st)}</li>`).join("")}</ol><div id="sp-1"></div>
    <div id="sp-2" hidden><h3>2단계 · 왜 틀렸을까요?</h3><div class="quiz" style="margin:0"><div class="opts">${e.why.map((w,j)=>`<button type="button" data-j="${j}">${["①","②","③","④"][j]} ${md(w)}</button>`).join("")}</div></div><div id="sp-2fb"></div></div>
    <div id="sp-3" hidden><h3>3단계 · 바른 줄과 설명</h3><div class="box ok"><b>바른 줄:</b> ${md(e.fix)}</div><p>${md(e.exp)}</p><div class="box warn"><b>🧑‍🏫 채점자 시선:</b> ${md(e.grader)}</div>
      <h3>4단계 · 내 말로 한 줄</h3><p class="muted small">바른 줄이 '왜' 그렇게 되는지 자기 말로 쓰세요. 설명할 수 있어야 시험장에서 같은 자리에서 멈추지 않습니다(자기설명, Chi 외 1994).</p><textarea id="sp-text" rows="3" placeholder="예: 합동에는 세 조건이 필요한데 공통변 AD 가 세 번째 조건이라서…">${esc(r&&r.text||"")}</textarea>
      <div class="row" style="margin-top:8px"><button class="btn" id="sp-save">저장</button>${l?`<a class="btn ghost" href="#/study/${l.unit}/${l.id}#pit">이 소단원 오개념 보기</a>`:""}${nx?`<a class="btn ghost" href="#/spot/${nx.id}">다음 편 →</a>`:`<a class="btn ghost" href="#/spot">목록으로</a>`}</div></div></div>`);
    const st={ok:r?r.ok:false,why:r?!!r.why:false}; let picked=r?true:false;
    const fin=()=>{ $("#sp-2").hidden=false; };
    main.querySelectorAll(".spot-steps li").forEach(li=>{ const go=()=>{ if(picked) return; picked=true; const i=+li.dataset.i; const ok=i===e.wrong; st.ok=ok; main.querySelectorAll(".spot-steps li").forEach(x=>{ x.classList.toggle("bad",+x.dataset.i===e.wrong); x.classList.toggle("pick",x===li&&!ok); }); $("#sp-1").innerHTML=`<p class="${ok?"box ok":"box warn"}">${ok?"✅ 맞습니다. 이 줄이 틀렸습니다.":`❌ 틀린 줄은 <b>${e.wrong+1}번</b> 입니다. 고른 줄은 사실 옳은 줄 — 왜 옳은지도 말할 수 있어야 합니다.`}</p>`; fin(); logQ("spot:"+e.id,"line",ok); }; li.onclick=go; li.onkeydown=ev=>{ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); go(); } }; });
    if(r){ main.querySelectorAll(".spot-steps li").forEach(x=>x.classList.toggle("bad",+x.dataset.i===e.wrong)); $("#sp-2").hidden=false; $("#sp-3").hidden=false; }
    main.querySelectorAll("#sp-2 .opts button").forEach(b=>b.onclick=()=>{ if(main.querySelector("#sp-2 .opts button:disabled")) return; const ok=+b.dataset.j===e.whyA; st.why=ok; main.querySelectorAll("#sp-2 .opts button").forEach(x=>{ x.disabled=true; if(+x.dataset.j===e.whyA) x.classList.add("ok"); }); if(!ok) b.classList.add("bad"); $("#sp-2fb").innerHTML=`<p class="muted">${ok?"✅ 정확한 이유입니다.":"❌ 이유가 다릅니다 — 초록색이 바른 이유입니다."}</p>`; $("#sp-3").hidden=false; logQ("spot:"+e.id,"why",ok); const rec={ok:st.ok,why:ok,when:Date.now(),text:(r&&r.text)||""}; S[id]=rec; store.set("spot",S); if(st.ok&&ok&&!(r&&r.ok&&r.why)) earnTok(3,"틀린 풀이 찾기: "+e.title); typeset(); });
    const sv=$("#sp-save"); if(sv) sv.onclick=()=>{ const rec=S[id]||{ok:st.ok,why:st.why,when:Date.now()}; rec.text=$("#sp-text").value; rec.when=Date.now(); S[id]=rec; store.set("spot",S); sv.textContent="저장됨 ✓"; };
  }

  // ---------- 주간 돌아보기 (자기조절학습 — Zimmerman 2002; 실행 의도 if-then — Gollwitzer & Sheeran 2006) + 학부모 공유 요약 ----------
  const weekKey=d=>{ const x=new Date(d||Date.now()); const wd=(x.getDay()+6)%7; x.setDate(x.getDate()-wd); return todayKey(x); };
  function weekStats(){ const p=profile()||{}; const M={}; lessonsAll.forEach(l=>M[l.id]=mastery(l)); const ls=lessonsAll.filter(l=>l.grade===p.grade); const avg=Math.round(ls.reduce((a,l)=>a+M[l.id].pct,0)/Math.max(1,ls.length));
    const L=store.get("qlog",[]); const wk=L.filter(x=>Date.now()-x.t<7*864e5); const days=new Set(wk.map(x=>todayKey(new Date(x.t)))).size; const acc=wk.length?Math.round(100*wk.filter(x=>x.ok).length/wk.length):null;
    const sn=store.get("snap",{}); const ago=Object.keys(sn).sort().filter(k=>k<=todayKey(new Date(Date.now()-7*864e5))).pop(); const prev=ago?sn[ago]:null;
    const weekly=store.get("weekly",[])[0]; const cal=calStats(7); const byL={}; wk.forEach(x=>{ const id=lessonOfKey(x.k); if(!id) return; const r=byL[id]||(byL[id]={n:0,ok:0}); r.n++; if(x.ok) r.ok++; }); const weak=Object.entries(byL).filter(([id,r])=>r.n>=3&&r.ok/r.n<0.6).map(([id])=>byLesson(id)).filter(Boolean);
    return {p,avg,prev,days,n:wk.length,acc,weekly:weekly&&Date.now()-weekly.when<8*864e5?weekly:null,cal,weak,M}; }
  function shareText(){ const w=weekStats(); const rv=store.get("review",{})[weekKey()]; const d=new Date(); const lines=[`📘 TAD 공부방 주간 요약 (${d.getMonth()+1}/${d.getDate()})${w.p.name?" · "+w.p.name:""}${w.p.grade?" · "+G[w.p.grade]:""}`,
      `학습일 ${w.days}/7 · 푼 문제 ${w.n} · 정답률 ${w.acc!=null?w.acc+"%":"—"} · 학기 목표율 ${w.avg}%${w.prev!=null?`(${w.avg>=w.prev?"+":""}${w.avg-w.prev})`:""}`,
      `주간 테스트 ${w.weekly?`${w.weekly.score}/${w.weekly.n} (추정 ${w.weekly.grade}등급)`:"미응시"} · 확신 보정: 착각 ${w.cal.n.ill}·운 ${w.cal.n.lucky}·안정 ${w.cal.n.sure}`,
      `약점: ${w.weak.length?w.weak.slice(0,3).map(l=>l.title).join(", "):"없음"}`];
    if(rv){ if(rv.good) lines.push(`잘된 것: ${rv.good}`); if(rv.stuck) lines.push(`막힌 것: ${rv.stuck}`); if(rv.ifc&&rv.then) lines.push(`다음 주 다짐: 만약 ${rv.ifc} 이면 ${rv.then}`); }
    lines.push("— cncnature.github.io/tad-math"); return lines.join("\n"); }
  async function shareNow(btn){ const t=shareText(); try{ if(navigator.share){ await navigator.share({title:"TAD 공부방 주간 요약",text:t}); btn.textContent="공유됨 ✓"; return; } }catch(e){} try{ await navigator.clipboard.writeText(t); btn.textContent="복사됨 ✓ (카톡·문자에 붙여넣기)"; }catch(e){ prompt("아래 내용을 복사하세요", t); } }
  function review(){ const p=profile(); if(!p) return setup(); const R=store.get("review",{}); const k=weekKey(); const cur=R[k]||{}; const w=weekStats(); const hist=Object.keys(R).sort().reverse().filter(x=>x!==k).slice(0,4);
    const IFS=["학교에서 돌아와 책상에 앉으면","문제를 틀리면","확신 없이 맞히면(🎲→✓)","시험 범위 소단원이 60% 아래면","주말 아침이면"]; const THENS=["그 소단원 생성 문제 3개를 푼다","'오개념' 탭을 읽고 오답 노트에 이유를 단다","클리닉 1건을 끝낸다","하루 10분 코스를 먼저 한다","서바이벌 20문항을 친다"];
    render(`<div class="crumb"><a href="#/me">내 학습</a> › 주간 돌아보기</div><h1>🪞 주간 돌아보기</h1>
    <p class="lead">일요일 저녁 5분. 숫자는 사이트가 세었으니, 학생은 <b>세 문장</b>만 씁니다. 세 번째 문장은 '만약 ~이면 ~한다' 꼴 — 목표를 상황에 묶어 두면 실행률이 2~3배 오른다는 것이 94개 연구의 메타분석 결과입니다(Gollwitzer & Sheeran 2006).</p>
    <div class="stats"><div><b>${w.days}</b>학습일 / 7</div><div><b>${w.n}</b>푼 문제</div><div><b>${w.acc!=null?w.acc+"%":"—"}</b>정답률</div><div><b>${w.avg}%</b>목표율 ${w.prev!=null?`<small style="color:${w.avg>=w.prev?"var(--ok)":"var(--bad)"}">(${w.avg>=w.prev?"+":""}${w.avg-w.prev})</small>`:""}</div><div><b>${w.cal.n.ill}</b>착각(😎→✗)</div><div><b>${w.cal.n.lucky}</b>운(🎲→✓)</div></div>
    ${w.weak.length?`<p class="muted small">이번 주 정답률 60% 미만: ${w.weak.map(l=>`<a href="#/study/${l.unit}/${l.id}">${l.title}</a>`).join(" · ")}</p>`:""}
    <div class="card"><h3>1. 이번 주 잘된 것 하나</h3><input id="rv-good" placeholder="예: 닮음비 넓이비를 더 이상 헷갈리지 않는다" value="${esc(cur.good||"")}">
    <h3>2. 막힌 것 하나 (어느 소단원의 어떤 줄에서?)</h3><input id="rv-stuck" placeholder="예: 이차함수 완전제곱에서 더한 수를 빼는 걸 자꾸 잊음" value="${esc(cur.stuck||"")}">
    <h3>3. 다음 주 다짐 — 만약 ___ 이면 ___ 한다</h3>
    <div class="row" style="gap:6px;flex-wrap:wrap">${IFS.map(x=>`<button type="button" class="chip rv-if">${x}</button>`).join("")}</div><input id="rv-if" placeholder="만약 (상황)" value="${esc(cur.ifc||"")}" style="margin-top:6px">
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${THENS.map(x=>`<button type="button" class="chip rv-then">${x}</button>`).join("")}</div><input id="rv-then" placeholder="이면 (행동)" value="${esc(cur.then||"")}" style="margin-top:6px">
    <div class="row" style="margin-top:12px"><button class="btn" id="rv-save">저장</button><button class="btn ghost" id="rv-share">📣 학부모에게 5줄 요약 보내기</button><a class="btn ghost" href="#/report">📄 리포트</a></div>
    <p class="muted small" id="rv-msg">${cur.when?`마지막 저장 ${new Date(cur.when).toLocaleString("ko")}`:"이번 주 아직 쓰지 않았습니다."}</p></div>
    ${hist.length?`<h2>지난 다짐</h2><table><tr><th>주</th><th>잘된 것</th><th>막힌 것</th><th>다짐</th></tr>${hist.map(x=>{ const r=R[x]; return `<tr><td>${x.slice(5)}~</td><td>${esc(r.good||"")}</td><td>${esc(r.stuck||"")}</td><td>${r.ifc?`만약 ${esc(r.ifc)} 이면 ${esc(r.then||"")}`:""}</td></tr>`; }).join("")}</table>`:""}
    <div class="card"><h3>📣 보낼 내용 미리보기</h3><pre class="muted small" id="rv-pre" style="white-space:pre-wrap">${esc(shareText())}</pre></div>`);
    main.querySelectorAll(".rv-if").forEach(b=>b.onclick=()=>{ $("#rv-if").value=b.textContent; }); main.querySelectorAll(".rv-then").forEach(b=>b.onclick=()=>{ $("#rv-then").value=b.textContent; });
    $("#rv-save").onclick=()=>{ R[k]={good:$("#rv-good").value.trim(),stuck:$("#rv-stuck").value.trim(),ifc:$("#rv-if").value.trim(),then:$("#rv-then").value.trim(),when:Date.now()}; store.set("review",R); $("#rv-msg").textContent="저장됨 ✓ "+new Date().toLocaleString("ko"); $("#rv-pre").textContent=shareText(); if(R[k].ifc&&R[k].then) earnTok(2,"주간 돌아보기"); };
    $("#rv-share").onclick=()=>shareNow($("#rv-share")); }

  // ---------- 전 과목 (국어·영어·과학·사회·역사) — 2022 개정 성취기준 기반, 수학과 같은 구조 ----------
  const SUBJ=()=>Object.values(D.subjects||{});
  const subLesson=id=>{ for(const s of SUBJ()) for(const u of s.units) for(const l of u.lessons) if(l.id===id) return {s,u,l}; return null; };
  const subScore=l=>{ const prog=store.get("quiz",{}); let c=0,n=l.quiz.length; l.quiz.forEach((q,i)=>{ if(prog["sub:"+l.id+"#"+i]) c++; }); return {c,n}; };
  function subjects(){ const p=profile(); if(!p) return setup(); const S=SUBJ();
    render(`<div class="crumb"><a href="#/">홈</a> › 전 과목</div><h1>📚 전 과목 — 내신·학평 핵심</h1>
    ${(D.dailyConfig&&D.dailyConfig.textbooks)?`<p class="muted small">🏫 ${esc(D.dailyConfig.school||"우리 학교")} 교과서: ${Object.entries(D.dailyConfig.textbooks).map(([k,v])=>`${k} ${esc(v)}`).join(" · ")} — 단원 순서는 이 교과서 차례에 맞춰 두었습니다(차례와 다르면 알려 주세요).</p>`:""}
    <p class="lead">수학과 같은 목표로 만든 <b>국어·영어·과학·사회·역사(세계사·한국사)</b>. 2022 개정 교육과정 <b>성취기준</b> 단위로 핵심 개념 → 오개념·함정 → 출제 포인트 → 풀이 패턴 → 확인 퀴즈 3(확신도 체크 포함). 교과서(출판사)마다 단원 순서가 달라 성취기준 코드로 묶었으니 학교 진도와 맞춰 고르세요. 현재 범위: 중2 2학기.</p>
    ${S.map(s=>`<h2>${s.icon} ${s.name} <span class="muted" style="font-weight:400;font-size:.9rem">${s.units.length}단원 · ${s.units.reduce((a,u)=>a+u.lessons.length,0)}차시</span></h2>
      ${(()=>{ const GO=["g22","g31","g32","h1","h11","h12","h2","h3"]; const gl={g22:"중2-2",g31:"중3-1",g32:"중3-2",h1:"고1 (공통과목)",h2:"고2 (수능 출제 과목)",h3:"고3"}; const us=[...s.units].sort((a,b)=>GO.indexOf(a.grade||s.grade)-GO.indexOf(b.grade||s.grade)); let last=null; return us.map(u=>{ const g=u.grade||s.grade; const head=g!==last?`<h3 class="eyebrow" style="margin:14px 0 6px">${gl[g]||g}</h3>`:""; last=g; return head+`<div class="card"><h3>${u.title}${u.tb?` <span class="tag">📘 ${esc(u.tb)}</span>`:""}${u.track?` <span class="tag">${u.track==="world"?"세계사(역사①)":"한국사(역사②)"}</span>`:""} <span class="muted small">${(u.std||[]).map(c=>"["+c+"]").join(" ")}</span></h3><p class="muted small">🏫 ${esc(u.exam||"")}</p><div class="grid wide">${u.lessons.map(l=>{ const r=subScore(l); return `<a class="card link" href="#/sub/${s.id}/${l.id}"><h3 style="font-size:1rem">${l.title}</h3><p class="muted small">${teaser(l.memo||l.concept[0],70)}</p><span class="tag">퀴즈 ${r.c}/${r.n}</span></a>`; }).join("")}</div></div>`; }).join(""); })()}
      <p class="muted small">근거: ${(s.src||[]).map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p>`).join("")}
    <div class="box warn"><b>주의.</b> 성취기준 코드와 단원 배치는 공개 자료(교육부 고시·교과서 목차·2차 정리 자료)를 바탕으로 했고, 일부는 원문 대조가 안 된 추정입니다(각 과목 파일 머리말에 표시). 학교 시험 범위는 반드시 교과서 차례와 선생님 공지로 확인하세요.</div>`); }
  function sub(sid,lid){ const p=profile(); if(!p) return setup(); const s=(D.subjects||{})[sid]; if(!s) return notFound(); if(!lid){ location.hash="#/subjects"; return; }
    const hit=subLesson(lid); if(!hit||hit.s.id!==sid) return notFound(); const {u,l}=hit; const idx=u.lessons.findIndex(x=>x.id===lid); const prev=u.lessons[idx-1], next=u.lessons[idx+1]; const r=subScore(l);
    render(`<div class="lhead ${GCOL(s.grade)}"><div class="crumb"><a href="#/subjects">전 과목</a> › ${s.icon} ${s.name} › ${u.title}</div>${tag(s.grade)} <span class="tag">${idx+1}/${u.lessons.length}</span> <span class="tag">퀴즈 ${r.c}/${r.n}</span><h1>${l.title}</h1><p class="muted small">🏫 ${esc(u.exam||"")}</p>${(l.std||[]).length?`<ul class="muted small" style="margin:6px 0 0;padding-left:18px">${l.std.map(c=>`<li><code>[${c}]</code> ${esc(((D.standardsAll||{}).texts||{})[c]||"")}</li>`).join("")}</ul><p class="muted small">— 2022 개정 교육과정 고시 원문 성취기준${D.standardsAll?` (동기화 ${esc(D.standardsAll.synced)})`:""}</p>`:""}</div>
    <div class="pill-row">${[["c","핵심 개념"],["vis","한눈에 보기"],["why","왜 그런지"],["pit","오개념"],["pt","출제 포인트"],["pat","풀이 패턴"],["quiz","퀴즈"]].map(([k,n])=>`<button class="pill" data-to="${k}">${n}</button>`).join("")}</div>
    <h2 id="c">핵심 개념</h2><ul class="bul">${l.concept.map(c=>`<li>${md(c)}</li>`).join("")}</ul>
    ${l.memo?`<div class="box ok"><b>꼭 외울 한 줄:</b> ${md(l.memo)}</div>`:""}
    ${l.visuals&&l.visuals.length?`<h2 id="vis">🖼 한눈에 보기</h2>${window.VIS.renderAll(l.visuals)}`:""}
    ${l.why?`<h2 id="why">왜 그런지</h2><p>${md(l.why)}</p>`:""}
    ${l.pitfalls&&l.pitfalls.length?`<h2 id="pit">⚠️ 흔한 오개념 · 함정</h2><ul class="pit">${l.pitfalls.map(c=>`<li>${md(c)}</li>`).join("")}</ul>`:""}
    ${l.points&&l.points.length?`<h2 id="pt">🎯 출제 포인트</h2><ul class="bul">${l.points.map(c=>`<li>${md(c)}</li>`).join("")}</ul>`:""}
    ${l.pattern&&l.pattern.length?`<h2 id="pat">🧭 문제 풀이 패턴</h2><ol class="steps">${l.pattern.map(c=>`<li>${md(c)}</li>`).join("")}</ol>`:""}
    <h2 id="quiz">확인 퀴즈 <span class="muted" style="font-weight:400;font-size:.9rem">답 고르기 전에 확신도를 먼저</span></h2>${quizHtml(l.quiz,"sub:"+l.id)}
    <div class="row" style="margin-top:14px">${prev?`<a class="btn ghost" href="#/sub/${s.id}/${prev.id}">← ${prev.title}</a>`:""}${next?`<a class="btn ghost" href="#/sub/${s.id}/${next.id}">${next.title} →</a>`:`<a class="btn ghost" href="#/subjects">목록으로</a>`}<a class="btn ghost" href="#/today">📬 오늘의 5줄</a></div>
    <p class="muted small" style="margin-top:12px">근거: ${(s.src||[]).slice(0,3).map(([t,u2])=>`<a href="${u2}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p>`);
    main.querySelectorAll(".pill[data-to]").forEach(b=>b.onclick=()=>{ const el=document.getElementById(b.dataset.to); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); }); }
  // ---------- 오늘의 5줄 (텔레그램과 같은 내용 + 답·풀이 링크) ----------
  function today(qs){ const p=profile(); if(!p) return setup(); const pr=new URLSearchParams(qs||""); const date=pr.get("d")||todayKey(); const cfg=D.dailyConfig||{};
    const mine=schedGet().exams.map(e=>({name:e.name||EXAM_TYPES[e.type],date:e.date,type:e.type,subjects:e.subjects||[]})); const exams=mine.length?mine:(cfg.exams||[]);
    const b=window.BRIEF.build({D,date,grade:p.grade,name:p.name||"",exams,daily:cfg.daily||[]});
    const L=["①","②","③","④"];
    render(`<div class="crumb"><a href="#/me">내 학습</a> › 오늘의 5줄</div><h1>📬 ${esc(b.head.replace("📘 ",""))}</h1><p class="lead">${esc(b.exam)} ${mine.length?"":'<span class="muted small">(시험 일정은 <a href="#/schedule">일정·스케줄</a>에 등록하면 내 일정으로 바뀝니다)</span>'}</p>
    ${b.blocks.map(x=>{ const hit=x.href.startsWith("#/sub/")?subLesson(x.href.split("/").pop()):null; const ml=!hit?byLesson(x.href.split("/").pop()):null; const q=hit?hit.l.quiz[0]:(ml?ml.quiz[0]:null);
      return `<div class="card"><h3>${esc(x.subject)} · <a href="${x.href}">${esc(x.title)}</a> ${(x.std||[]).map(c=>`<code class="tcode">${c}</code>`).join(" ")}</h3>
      <p>✅ <b>꼭:</b> ${md(x.need)}</p>${x.trap?`<p>⚠️ <b>함정:</b> ${md(x.trap)}</p>`:""}${x.pattern?`<p>🎯 <b>출제·풀이:</b> ${md(x.pattern)}</p>`:""}
      ${q?quizHtml([q],(hit?"sub:":"lesson:")+(hit?hit.l.id:ml.id)):""}<a class="btn ghost sm" href="${x.href}">차시 전체 보기 →</a></div>`; }).join("")}
    <div class="card"><h3>📌 오늘 할 일</h3><ul class="bul">${b.todo.map(t=>`<li>${esc(t)}</li>`).join("")}</ul><p class="muted small">단계는 시험 D-day 로 자동 결정(개념 21일 전 → 유형 8~21일 → 실전 7일 이내 → 복기). <a href="#/schedule">일정·스케줄</a>의 하루 계획과 같은 규칙입니다.</p></div>
    <div class="card"><h3>📨 텔레그램으로 매일 아침 받기</h3><p class="muted small">같은 내용이 매일 07:00 에 텔레그램으로 옵니다. 설정은 저장소 <code>docs/DAILY-BRIEF.md</code> (봇 토큰·채팅 ID 를 GitHub Secrets 에 넣으면 끝). 시험 일정은 <code>data/daily-config.js</code>.</p><details><summary>오늘 메시지 원문</summary><pre class="muted small" style="white-space:pre-wrap">${esc(b.text)}</pre></details></div>`); }
  // ---------- 검색 ----------
  function search(q){ q=(q||"").trim().toLowerCase(); if(!q) return render(`<h1>검색</h1>`);
    const L=lessonsAll.filter(l=>(l.title+l.concept.join(" ")).toLowerCase().includes(q)); const F=D.formulas.filter(f=>(f.title+f.tex).toLowerCase().includes(q)); const Cc=D.concepts.filter(c=>(c.term+c.def+c.en).toLowerCase().includes(q)); const Lf=D.life.filter(x=>(x.title+x.body).toLowerCase().includes(q)); const P=D.people.filter(p=>(p.name+p.body).toLowerCase().includes(q));
    const SL=[]; SUBJ().forEach(s=>s.units.forEach(u=>u.lessons.forEach(l=>{ if((l.title+" "+l.concept.join(" ")+" "+(l.memo||"")).toLowerCase().includes(q)) SL.push({s,u,l}); })));
    render(`<h1>🔍 "${esc(q)}" 검색 결과</h1>${SL.length?`<h2>과목 차시</h2><ul>${SL.map(({s,u,l})=>`<li>${s.icon} <a href="#/sub/${s.id}/${l.id}">${esc(l.title)}</a> <span class="muted">${esc(u.title)}</span></li>`).join("")}</ul>`:""}${L.length?`<h2>수학 소단원</h2><ul>${L.map(l=>`<li><a href="#/study/${l.unit}/${l.id}">${l.title}</a> <span class="muted">${l.unitTitle}</span></li>`).join("")}</ul>`:""}${F.length?`<h2>공식</h2><ul>${F.map(f=>`<li><a href="#/formulas/${f.id}">${f.title}</a></li>`).join("")}</ul>`:""}${Cc.length?`<h2>개념</h2><ul>${Cc.map(c=>`<li><b>${c.term}</b> — ${md(c.def)}</li>`).join("")}</ul>`:""}${Lf.length?`<h2>생활 속 수학</h2><ul>${Lf.map(x=>`<li><a href="#/life">${x.title}</a></li>`).join("")}</ul>`:""}${P.length?`<h2>인물</h2><ul>${P.map(p=>`<li><a href="#/people">${p.name}</a></li>`).join("")}</ul>`:""}${!(SL.length+L.length+F.length+Cc.length+Lf.length+P.length)?`<p class="muted">결과가 없습니다.</p>`:""}`); }
  $("#q").addEventListener("keydown",e=>{ if(e.key==="Enter"){ location.hash="#/search?q="+encodeURIComponent(e.target.value); } });

  function about(){ const OL=((D.overrides||{}).log||[]).slice().reverse().slice(0,20); const SA=D.standardsAll; render(`<h1>사이트 소개</h1>${SA?`<div class="card"><h3>📐 성취기준 자동 동기화</h3><p class="muted small">사이트가 쓰는 성취기준 ${SA.count}개의 문장을 교육부·국가교육위원회 고시 원문 공개 데이터셋(${esc(SA.version)})과 매일 대조합니다. 마지막 동기화 ${esc(SA.synced)}${SA.unknown&&SA.unknown.length?` · 미확인 코드 ${SA.unknown.length}개`:" · 전부 일치"}.</p></div>`:""}${OL.length?`<div class="card"><h3>🛠 최근 데이터 수정 기록</h3><table><tr><th>날짜</th><th>내용</th><th>근거</th></tr>${OL.map(x=>`<tr><td>${esc(x.date||"")}</td><td>${esc(x.what||"")}${x.why?` <span class="muted small">— ${esc(x.why)}</span>`:""}</td><td>${x.src?`<a href="${esc(x.src)}" target="_blank" rel="noopener">출처</a>`:""}</td></tr>`).join("")}</table></div>`:""}<div class="card"><p><b>TAD 공부방</b>은 중1부터 고3까지 <b>국어·영어·수학·과학·사회·역사</b>를 2022 개정 교육과정 성취기준 단위로 익히는 무료·오픈소스 학습 사이트입니다. 과목마다 단원 노트(학습 목표·교과서 핵심 요약·시험 경향) → 차시(핵심 개념·오개념·출제 포인트·풀이 패턴·시각 자료) → ① 기본 ② 실력(내신형) ③ 1등급(학평·수능형·서술형) → 단원 테스트 → 복습 큐(간격 반복)의 한 가지 설계를 쓰고, 수학은 개념 지도·공식 되살리기·생성 문제가 더 있습니다. 학교 교과서(출판사)를 고르면 대조표가 있는 과목은 그 차례 순서로 바뀝니다. 로그인·결제가 없고, 학습 기록은 사용자의 브라우저(localStorage)에만 저장됩니다.</p>
    <h3>단원 체계의 근거</h3><p>교육부 고시 2022 개정 수학과 교육과정(중학교 2·3학년 영역: 수와 연산, 변화와 관계, 도형과 측정, 자료와 가능성)의 성취기준을 따르며, 2015 개정 교육과정과 공통인 범위(이등변삼각형·사각형·닮음·피타고라스·확률 / 제곱근·인수분해·이차방정식·이차함수 / 삼각비·원·통계)를 다룹니다. 상자그림은 2022 개정에서 중3 통계에 추가된 내용입니다. 학교별 진도·범위는 교과서 차례로 확인하세요.</p>
    <h3>기술</h3><p>정적 HTML/CSS/JS, 수식 렌더링은 KaTeX(MIT), 위젯은 순수 Canvas 2D. 빌드 도구 없이 GitHub Pages 에서 그대로 동작합니다. 콘텐츠는 <code>data/*.js</code> 파일을 고치면 바로 반영됩니다.</p>
    <h3>저작권</h3><p>본문·문항·위젯 코드는 이 저장소의 저작자가 작성했으며 MIT 라이선스로 공개합니다. 사이트 구조(개념 지도·공식 되살리기·끊긴 고리 진단 등)는 공개된 수학 학습 사이트들의 접근 방식을 참고하되 텍스트·코드·이미지를 복제하지 않았습니다. 인물 정보는 일반적으로 알려진 수학사 사실에 근거합니다.</p>
    <h3>이미지 출처</h3><p>아이콘·일러스트는 <a href="https://openmoji.org" target="_blank" rel="noopener">OpenMoji</a> (CC BY-SA 4.0) 를 사용했습니다. 원본 파일과 라이선스는 <code>assets/openmoji/</code> 에 있습니다. 수학 인물의 초상은 퍼블릭 도메인 이미지를 <code>scripts/fetch-portraits.md</code> 의 안내대로 추가할 수 있습니다.</p><h3>검증</h3><p>모든 문항의 정답·풀이는 작성 후 재검산했고, 위젯의 기하(원주각 = 중심각의 절반, 무게중심 2:1, 합차 공식의 넓이 보존, 상대도수의 수렴 등)는 수치 판독값으로 확인됩니다. 오류를 발견하면 GitHub 이슈로 알려 주세요.</p><h3>기여</h3><p>오류 제보와 문항·위젯 추가는 GitHub 이슈/PR 로 환영합니다. README 의 "콘텐츠 추가 방법" 을 참고하세요.</p></div>`); }
  function notFound(){ render(`<h1>페이지를 찾을 수 없습니다</h1><a href="#/">홈으로</a>`); }

  // ---------- 학년 자동 전환 (B안 6단계, 2026-12-19) ----------
  // 서버 브리핑(scripts/auto-update.js)과 같은 날짜 규칙: 3/1·9/1 에 다음 학기 키로. 고2부터는 학교마다 과목 순서가 달라 자동 전환하지 않고 안내만 한다.
  // gradeSince 가 없으면(예전 프로필) 오늘을 기록만 하고 바꾸지 않는다. 바뀌면 안내 띠에 '되돌리기'를 둔다.
  const GNEXT={m11:["m12","09-01"],m12:["m21","03-01"],m21:["g22","09-01"],g22:["g31","03-01"],g31:["g32","09-01"],g32:["h11","03-01"],h11:["h12","09-01"],h12:["h2a","03-01"]};
  function autoGrade(){ const p=store.get("me",null); if(!p||!p.grade) return; const today=todayKey();
    if(!/^\d{4}-\d{2}-\d{2}$/.test(p.gradeSince||"")){ store.set("me",{...p,gradeSince:today}); return; }
    let g=p.grade, since=p.gradeSince; const from=g; let moved=false;
    for(let k=0;k<12&&GNEXT[g];k++){ const [ng,when]=GNEXT[g]; let y=+since.slice(0,4); let next=`${y}-${when}`; if(next<=since) next=`${y+1}-${when}`; if(today<next) break; g=ng; since=next; moved=true; }
    if(moved){ store.set("me",{...p,grade:g,gradeSince:since,gradeLog:[...(p.gradeLog||[]),{from,to:g,date:since}].slice(-10)}); store.set("gradeNote",{from,to:g,date:since,hi:g==="h2a"}); } }
  function gradeBanner(){ const n=store.get("gradeNote",null); const old=document.getElementById("grade-note"); if(old) old.remove(); if(!n) return;
    const el=document.createElement("div"); el.id="grade-note"; el.className="grade-note";
    el.innerHTML=`📅 <b>학년이 바뀌었습니다</b> — ${esc(G[n.from]||n.from)} → <b>${esc(G[n.to]||n.to)}</b> (${esc(n.date)}). 홈·과목·브리핑이 새 학기 단원으로 바뀝니다.${n.hi?" 고2 수학 과목 순서는 학교마다 다르니 내 공부방에서 맞게 고르세요.":""} <button class="btn sm" data-a="ok">확인</button> <button class="btn sm ghost" data-a="undo">되돌리기</button> <a class="btn sm ghost" href="#/setup">학년 고르기</a>`;
    el.addEventListener("click",e=>{ const a=e.target.dataset&&e.target.dataset.a; if(!a) return; if(a==="undo"){ const p=store.get("me",{}); store.set("me",{...p,grade:n.from,gradeSince:todayKey()}); } store.set("gradeNote",null); el.remove(); if(a==="undo") route(); });
    const hd=document.querySelector("header.topbar"); if(hd) hd.after(el); else document.body.prepend(el); }

  // ---------- 라우터 ----------
  function route(){
    const h=location.hash.replace(/^#\/?/,""); const [path,qs]=h.split("?"); const p=path.split("/").filter(Boolean);
    const r=p[0]||"";
    // B안 5단계: 이 화면에 필요한 묶음(수능·시각 자료·강의)이 아직이면 먼저 불러온 뒤 다시 그린다
    if(window.PACKS&&!window.PACKS.ready(r,p)){ const want=location.hash; main.innerHTML=`<div class="box" style="margin:30px 0">⏳ 불러오는 중…</div>`; window.PACKS.load(r,p).then(()=>{ if(location.hash===want) route(); }).catch(e=>{ main.innerHTML=`<div class="box warn">자료를 불러오지 못했습니다. 인터넷 연결을 확인하고 <a href="javascript:location.reload()">새로고침</a>하세요.<br><span class="muted small">${esc(e.message)}</span></div>`; }); return; }
    if(window.CSAT&&window.CSAT.route(r,p,qs)) return;
    if(window.HSPREP&&window.HSPREP.route(r,p,qs)) return;
    if(window.NAV&&window.NAV.route(r,p,qs)) return;
    if(window.RPG&&window.RPG.route(r,p,qs)) return;
    if(window.PARENT&&window.PARENT.route(r,p,qs)) return;
    if(window.ROOM&&window.ROOM.route(r,p,qs)) return;
    if(r==="") return home();
    if(r==="me") return me(qs);
    if(r==="mathme") return me(qs);
    if(r==="setup") return setup();
    if(r==="intro") return intro();
    if(r==="practice") return practice(p[1],qs);
    if(r==="forge") return forge(p[1],qs);
    if(r==="weekly") return weekly(qs);
    if(r==="clinic") return clinic(p[1]);
    if(r==="tokens") return tokens();
    if(r==="survival") return survival(qs);
    if(r==="types") return types(qs);
    if(r==="track") return track();
    if(r==="report") return report();
    if(r==="schedule") return schedule(qs);
    if(r==="advisor") return advisor(qs);
    if(r==="admissions") return admissions(qs);
    if(r==="lectures"&&window.LECTURE){ render(window.LECTURE.hub()); return; }
    if(r==="study") return p[2]?lesson(p[1],p[2]):p[1]?unit(p[1]):location.replace("#/s/math"+(qs?"?"+qs:""));   // B안 4단계: 수학 입구는 #/s/math 하나
    if(r==="roadmap") return roadmap(p[1]);
    if(r==="formulas") return p[1]?formula(p[1]):formulas(qs);
    if(r==="ecosystem") return ecosystem();
    if(r==="diagnostic") return diagnostic(p[1]);
    if(r==="lab") return lab(p[1]);
    if(r==="slides") return slides(p[1]);
    if(r==="play") return play(p[1]);
    if(r==="bridge") return bridge(p[1]);
    if(r==="essay") return essay(p[1]);
    if(r==="spot") return spot(p[1]);
    if(r==="review") return review();
    if(r==="subjects") return subjects();
    if(r==="sub") return sub(p[1],p[2]);
    if(r==="today") return today(qs);
    if(r==="daily") return daily();
    if(r==="teacher") return teacher();
    if(r==="mix") return mix(qs);
    if(r==="concepts") return concepts(qs);
    if(r==="recall") return recall(p[1]);
    if(r==="exam") return exam(p[1]);
    if(r==="life") return life(qs);
    if(r==="people") return people();
    if(r==="patterns") return patterns(p[1],qs);
    if(r==="olympiad") return olympiad(p[1],qs);
    if(r==="nonsul") return nonsul(p[1],qs);
    if(r==="schooltest") return schooltest(qs);
    if(r==="paper") return paper(qs);
    if(r==="notes") return notes();
    if(r==="search") return search(decodeURIComponent((new URLSearchParams(qs||"")).get("q")||""));
    if(r==="about") return about();
    notFound();
  }
  window.addEventListener("hashchange",route);
  // 모바일 메뉴
  $("#navtoggle").onclick=()=>$("#nav").classList.toggle("open");
  window.addEventListener("hashchange",()=>$("#nav").classList.remove("open"));
  // 테마
  const applyTheme=t=>{ document.documentElement.dataset.theme=t; const b=$("#theme"); if(b){ b.textContent=t==="dark"?"☀️":"🌙"; b.title=t==="dark"?"라이트 모드로":"다크 모드로"; } const mc=document.querySelector('meta[name="theme-color"]'); if(mc) mc.content=t==="dark"?"#0f1420":"#f7f9fc"; };
  const th=store.get("theme",null)||(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"); applyTheme(th);
  $("#theme").onclick=()=>{ const cur=document.documentElement.dataset.theme==="dark"?"light":"dark"; applyTheme(cur); store.set("theme",cur); };
  // KaTeX 가 늦게 로드될 수 있으므로 로드 후 한 번 더 조판
  window.addEventListener("load",()=>setTimeout(typeset,50));
  // 전 과목 공부방(js/room.js)에 공통 도구를 넘기고 라우터에 끼운다
  window.APP={D,main,store,render,esc,md,tag,G,quizHtml,mastery,STATUS,profile,setup,lessonsAll,byLesson,byUnit,subLesson,subScore,SUBJ,todayKey,dayDiff,nextExam,schedGet,earnTok,logQ,calStats,typeset,aiPanel,aiBind,aiCall,notFound,activeDays};
  if(window.ROOM_INIT) try{ window.ROOM_INIT(window.APP); }catch(e){ console.error("ROOM init",e); }
  if(window.CSAT_INIT) try{ window.CSAT_INIT(window.APP); }catch(e){ console.error("CSAT init",e); }
  if(window.NAV_INIT) try{ window.NAV_INIT(window.APP); }catch(e){ console.error("NAV init",e); }
  if(window.HSPREP_INIT) try{ window.HSPREP_INIT(window.APP); }catch(e){ console.error("HSPREP init",e); }
  autoGrade(); gradeBanner();
  route();
  if(window.PACKS) window.PACKS.prefetch();
})();
