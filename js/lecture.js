/* TAD 공부방 — 수학 개념 강의 (js/lecture.js)
   D.lectures[소단원 id] = { title, min(분), hook(첫 질문), chapters:[{tag:"개념"|"원리"|"푸는 법"|"함정"|"응용", title, motion}], check:[{q,opts,a,exp}] }
   챕터마다 모션 무대(2D 좌표·도형·3D 입체·표)를 나레이션과 함께 한 단계씩 재생한다. 한 챕터가 끝나면 다음 챕터로 넘어가고, 마지막엔 확인 문제.
   강의 설계(인지 부하·멀티미디어 원리): 질문으로 열기 → 한 단계 한 생각(분절) → 말과 그림 동시(시간 근접) → 강조 신호 → 실수 짚기 → 바로 인출(확인 문제).
   근거: Mayer 2009 Multimedia Learning(분절·신호·개인화·음성 원리), Sweller 인지 부하 이론, Roediger & Karpicke 2006 인출 연습. */
(function(){
  const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/==(.+?)==/g,"<mark>$1</mark>");
  const LS="imm:lec"; const get=()=>{ try{ return JSON.parse(localStorage.getItem(LS))||{}; }catch(e){ return {}; } }; const put=o=>{ try{ localStorage.setItem(LS,JSON.stringify(o)); }catch(e){} };
  const TAGC={"개념":"#2f6fed","원리":"#7c3aed","푸는 법":"#16a34a","함정":"#dc2626","응용":"#d97706"};
  const dark=()=>{ try{ return localStorage.getItem('imm:lecdark')!=='0'; }catch(e){ return true; } };
  function done(id){ return get()[id]||[]; }
  function section(l,opt={}){ const L=((window.DATA||{}).lectures||{})[l.id]; if(!L||!window.MOTION) return ""; const d=done(l.id);
    return `<section class="lec card" id="lec" data-lec="${esc(l.id)}"><div class="lec-head"><div><div class="lec-kick">🎓 개념 강의 · ${L.chapters.length}챕터 · 약 ${L.min||Math.round(L.chapters.reduce((a,c)=>a+c.motion.steps.length,0)*0.35)}분</div><h2>${md(L.title)}</h2>${L.hook?`<p class="lec-hook">❓ ${md(L.hook)}</p>`:""}</div>
      <div><button class="btn lec-all">▶ 처음부터 강의 듣기</button> <button class="btn ghost sm lec-mode" title="무대 색 바꾸기">${dark()?"☀️ 밝은 무대":"🌙 어두운 무대"}</button></div></div>
      <div class="lec-tabs" role="tablist">${L.chapters.map((c,i)=>`<button role="tab" class="lec-tab${i===0?" on":""}${d.includes(i)?" done":""}" data-i="${i}" style="--tc:${TAGC[c.tag]||"#2f6fed"}"><b>${i+1}</b> <em>${esc(c.tag)}</em> ${esc(c.title)}</button>`).join("")}${(L.check||[]).length?`<button role="tab" class="lec-tab" data-i="q" style="--tc:#0f766e"><b>✓</b> <em>확인</em> 문제 ${L.check.length}개</button>`:""}</div>
      <div class="lec-stage"></div><p class="muted small lec-tip">🔊 나레이션은 기기 음성으로 읽어요. 3D 입체는 손가락·마우스로 끌어서 돌려 볼 수 있어요. ◀ ▶ 키로 한 단계씩.</p></section>`; }
  function bind(l){ const root=document.querySelector(`.lec[data-lec="${CSS.escape(l.id)}"]`); if(!root) return; const L=window.DATA.lectures[l.id]; const stage=root.querySelector(".lec-stage"); let auto=false, cur=0;
    function mark(i){ const g=get(); const a=new Set(g[l.id]||[]); a.add(i); g[l.id]=[...a]; put(g); const t=root.querySelector(`.lec-tab[data-i="${i}"]`); if(t) t.classList.add("done"); }
    function show(i,play){ root.querySelectorAll(".lec-tab").forEach(t=>t.classList.toggle("on",t.dataset.i===String(i)));
      if(i==="q"){ stage.innerHTML=quiz(L); bindQuiz(stage); auto=false; return; }
      const c=L.chapters[i]; stage.innerHTML=window.MOTION.render({...c.motion,voice:true,dark:dark(),title:`${i+1}. ${c.tag} — ${c.title}`}); cur=i; window.MOTION.mount(stage); const fig=stage.querySelector("figure.motion");
      fig.addEventListener("motion:end",()=>{ mark(i); if(!auto) return; if(i+1<L.chapters.length) setTimeout(()=>show(i+1,true),700); else if((L.check||[]).length) setTimeout(()=>show("q"),700); });
      if(play&&fig.motionPlay) fig.motionPlay(); }
    root.querySelectorAll(".lec-tab").forEach(t=>t.onclick=()=>{ auto=false; show(t.dataset.i==="q"?"q":+t.dataset.i,false); });
    root.querySelector(".lec-all").onclick=()=>{ auto=true; show(0,true); root.scrollIntoView({behavior:"smooth",block:"start"}); };
    root.querySelector('.lec-mode').onclick=e=>{ try{ localStorage.setItem('imm:lecdark',dark()?'0':'1'); }catch(x){} e.target.textContent=dark()?'☀️ 밝은 무대':'🌙 어두운 무대'; show(cur,false); };
    show(0,false); }
  function quiz(L){ const C="①②③④⑤"; return `<div class="lec-quiz">${L.check.map((q,k)=>`<div class="lec-q" data-a="${q.a}"><p><b>Q${k+1}.</b> ${md(q.q)}</p><div class="lec-opts">${q.opts.map((o,j)=>`<button class="btn ghost sm" data-j="${j}">${C[j]} ${md(String(o))}</button>`).join("")}</div><div class="lec-exp" hidden>${md(q.exp||"")}</div></div>`).join("")}</div>`; }
  function bindQuiz(el){ el.querySelectorAll(".lec-q").forEach(q=>q.querySelectorAll("button").forEach(b=>b.onclick=()=>{ const ok=+b.dataset.j===+q.dataset.a; q.querySelectorAll("button").forEach(x=>{ x.disabled=true; if(+x.dataset.j===+q.dataset.a) x.classList.add("ok"); }); if(!ok) b.classList.add("no"); const e=q.querySelector(".lec-exp"); e.hidden=false; e.insertAdjacentHTML("afterbegin",`<b>${ok?"⭕ 정답!":"❌ 다시 보기:"}</b> `); }));
    if(window.renderMathInElement) renderMathInElement(el,{delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false}],throwOnError:false}); }
  // 강의 목록 (#/lectures)
  function hub(){ const D=window.DATA; const LE=D.lectures||{}; const g=get(); const units=(D.curriculum.units||[]).map(u=>({u,ls:u.lessons.filter(l=>LE[l.id])})).filter(x=>x.ls.length);
    return `<p class="crumb"><a href="#/">내 공부방</a> › 개념 강의</p><h1>🎓 수학 개념 강의</h1><p class="muted">개념 → 원리 → 푸는 법 → 함정 순서로, 그림이 움직이며 선생님이 설명합니다. 마지막엔 확인 문제. 시험 범위부터 차례로 늘어납니다.</p>
      ${units.map(({u,ls})=>`<h2>${esc(u.title)} <span class="muted small">${esc(u.grade||"")}</span></h2><div class="grid lec-grid">${ls.map(l=>{ const L=LE[l.id]; const n=(g[l.id]||[]).length, N=L.chapters.length; return `<a class="card lec-card" href="#/study/${u.id}/${l.id}"><div class="lec-kick">${N}챕터${n?` · ${n}/${N} 들음`:""}</div><b>${esc(l.title)}</b><p class="small muted">${md(L.hook||L.title)}</p><div class="bar"><i style="width:${Math.round(100*n/N)}%"></i></div><div class="lec-tags">${L.chapters.map(c=>`<span style="--tc:${TAGC[c.tag]||"#2f6fed"}">${esc(c.tag)}</span>`).join("")}</div></a>`; }).join("")}</div>`).join("")}`; }
  window.LECTURE={section,bind,hub};
})();
