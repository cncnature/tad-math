/* TAD 공부방 — 부모 대시보드 (#/parent) · js/parent.js (지연 로딩 묶음 'parent' = data/parent-guide.js + 이 파일)
   - 로그인: 기본 아이디 admin / 비밀번호 admin. 비밀번호는 평문이 아니라 SHA-256 해시로 비교하고, 바꾼 해시는 imm:parentAuth 에 저장(동기화됨).
     주의: 정적 사이트라 서버 인증이 아니다. 아이가 설정을 바꾸지 못하게 막는 잠금 정도로 쓰고, 처음 로그인 후 비밀번호를 바꾼다.
   - 로그인 상태는 이 탭(sessionStorage)에만 12시간 유지.
   - 탭: 📊 성취도 · 🗺 로드맵 · 📚 수능·대입·고입 정보 · ✅ 체크리스트 · ⚙️ 설정(게임 시간 제한, 비밀번호)
   - 게임 시간 제한 설정 imm:parentCfg {gameLimit:false} — 기본 '제한 없음'. 에델란 연대기(js/rpg.js)와 일평제국(같은 cncnature.github.io 출처)이 함께 읽는다. */
window.PARENT_INIT=function(A){
  const {store,render,esc,profile,lessonsAll,byLesson,subLesson,G,schedGet,dayDiff,activeDays}=A;
  const $=s=>document.querySelector(s);
  const DEF_ID='admin';   // 처음 비밀번호 admin — 비교는 해시로
  const SKEY='tad:parent';
  const TABS=[["kid","📊 성취도"],["road","🗺 로드맵"],["info","📚 수능·대입·고입"],["check","✅ 체크리스트"],["set","⚙️ 설정"]];
  async function hashOf(id,pw){ const b=new TextEncoder().encode(`tad-parent|${id}|${pw}`); const h=await crypto.subtle.digest('SHA-256',b); return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join(''); }
  const authed=()=>{ try{ return +sessionStorage.getItem(SKEY)>Date.now(); }catch(e){ return false; } };
  const cfg=()=>Object.assign({gameLimit:false},store.get('parentCfg',{}));

  async function login(){ render(`<div class="pa-login card"><h1>👨‍👩‍👧 부모 대시보드</h1><p class="muted">아이의 성취도와 고입·대입·수능 정보를 한곳에서 봅니다.</p>
      <label>아이디<input id="pa-id" autocomplete="username" value=""></label><label>비밀번호<input id="pa-pw" type="password" autocomplete="current-password"></label>
      <div class="row"><button class="btn" id="pa-go">로그인</button></div><p id="pa-msg" class="bad"></p>
      <p class="muted small">처음 비밀번호는 안내받은 값입니다. 로그인한 뒤 ⚙️ 설정에서 꼭 바꿔 주세요. 이 화면은 공부방 안의 잠금이며 은행 같은 보안 로그인은 아닙니다.</p></div>`);
    const go=async()=>{ const id=$('#pa-id').value.trim(), pw=$('#pa-pw').value; const saved=store.get('parentAuth',null);
      const ok = saved ? (id===saved.id && await hashOf(id,pw)===saved.h) : (id===DEF_ID && await hashOf(id,pw)===await hashOf(DEF_ID,'admin'));
      if(!ok){ $('#pa-msg').textContent='아이디 또는 비밀번호가 맞지 않습니다.'; return; }
      try{ sessionStorage.setItem(SKEY,String(Date.now()+12*3600e3)); }catch(e){} const t=(location.hash.split('/')[2]||'kid').split('?')[0]; if(location.hash==='#/parent/'+t) route('parent',['parent',t]); else location.hash='#/parent/'+t; };
    $('#pa-go').onclick=go; $('#pa-pw').onkeydown=e=>{ if(e.key==='Enter') go(); }; $('#pa-id').focus(); }

  function shell(tab,body){ render(`<div class="pa"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h1 style="margin:0">👨‍👩‍👧 부모 대시보드</h1>
      <span class="row" style="gap:6px"><a class="btn ghost sm" href="#/report">📄 주간 리포트</a><button class="btn ghost sm" id="pa-out">로그아웃</button></span></div>
      <nav class="pa-tabs">${TABS.map(([k,n])=>`<a href="#/parent/${k}" class="${k===tab?'on':''}">${n}</a>`).join('')}</nav>${body}</div>`);
    $('#pa-out').onclick=()=>{ try{ sessionStorage.removeItem(SKEY); }catch(e){} location.hash='#/parent'; }; }

  // ---------- 📊 성취도 ----------
  const SUBN={math:'수학',kor:'국어',eng:'영어',sci:'과학',soc:'사회',his:'역사'};
  function subjOfKey(k){ const m=/^([a-z0-9]+):(.+)$/.exec(k||''); if(!m) return '기타'; const [,t,id]=m;
    if(/^(lesson|gen|mix|forge|spot)$/.test(t)) return '수학'; if(t==='hs') return '고교 선행 수학'; if(t==='csat'||t==='csatx') return '수능 전략';
    if(/^(sub|p2|p3|es)$/.test(t)){ const r=subLesson&&subLesson(id); if(r&&r.s) return r.s.name||SUBN[r.s.id]||r.s.id; const pre=id.split(/[-_]/)[0]; return SUBN[pre]||'과목'; }
    return '기타'; }
  const pct=(a,b)=>b?Math.round(100*a/b):null;
  function kid(){ const p=profile()||{}; const L=store.get('qlog',[]); const now=Date.now(); const in7=L.filter(x=>now-x.t<7*864e5), in30=L.filter(x=>now-x.t<30*864e5);
    const acc7=pct(in7.filter(x=>x.ok).length,in7.length), acc30=pct(in30.filter(x=>x.ok).length,in30.length);
    const days=n=>new Set(L.filter(x=>now-x.t<n*864e5).map(x=>new Date(x.t).toDateString())).size;
    const bySub={}; in30.forEach(x=>{ const s=subjOfKey(x.k); const r=bySub[s]||(bySub[s]={n:0,ok:0}); r.n++; if(x.ok) r.ok++; });
    const subs=Object.entries(bySub).sort((a,b)=>b[1].n-a[1].n);
    // 14일 막대
    const day14=[...Array(14)].map((_,i)=>{ const d=new Date(now-(13-i)*864e5); const ks=d.toDateString(); const xs=L.filter(x=>new Date(x.t).toDateString()===ks); return {lab:`${d.getMonth()+1}/${d.getDate()}`,n:xs.length,ok:xs.filter(x=>x.ok).length}; });
    const mx=Math.max(5,...day14.map(d=>d.n));
    // 약점 소단원(30일, 3문제 이상, 정답률 60% 미만)
    const byL={}; in30.forEach(x=>{ const m=/^(lesson|gen|mix|sub|p2|p3):(.+)$/.exec(x.k||''); if(!m) return; const r=byL[m[2]]||(byL[m[2]]={n:0,ok:0,t:m[1]}); r.n++; if(x.ok) r.ok++; });
    const nameOf=id=>{ const l=byLesson&&byLesson(id); if(l) return l.title; const r=subLesson&&subLesson(id); return r?`${r.s.name||''} · ${r.l.title}`:id; };
    const weak=Object.entries(byL).filter(([,r])=>r.n>=3&&r.ok/r.n<0.6).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n).slice(0,6);
    const due=window.LEARN?window.LEARN.total():0;
    const xl=store.get('xl',{})||{}; const exams=(xl.exams||[]).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3);
    const tok=store.get('tok',{bal:0,log:[]}); const tw=(tok.log||[]).filter(x=>now-x.t<7*864e5); const earn=tw.filter(x=>x.m>0).reduce((a,x)=>a+x.m,0), use=-tw.filter(x=>x.m<0).reduce((a,x)=>a+x.m,0);
    const ups=(schedGet?schedGet().exams:[]).map(e=>({e,dd:dayDiff(e.date)})).filter(x=>x.dd>=0).sort((a,b)=>a.dd-b.dd).slice(0,3);
    const streak=activeDays?activeDays():null;
    const col=a=>a==null?'var(--muted)':a>=80?'var(--ok)':a>=60?'#d79b00':'var(--bad)';
    shell('kid',`<p class="muted">${esc(p.name||'학생')} · ${G&&G[p.grade]?G[p.grade]:''} · 최근 7일/30일 기준. 문제 기록이 있는 기기(로그인 시 동기화)의 값입니다.</p>
      <div class="pa-stats"><div><b>${days(7)}</b><span>학습일 / 7일</span></div><div><b>${in7.length}</b><span>푼 문제(7일)</span></div><div><b style="color:${col(acc7)}">${acc7==null?'—':acc7+'%'}</b><span>정답률(7일)</span></div><div><b style="color:${col(acc30)}">${acc30==null?'—':acc30+'%'}</b><span>정답률(30일)</span></div><div><b>${due}</b><span>복습 대기</span></div><div><b>${earn}/${use}</b><span>게임 시간 획득/사용(분, 7일)</span></div></div>
      <div class="grid"><div class="card"><h3>📅 최근 14일 학습량</h3><div class="pa-bars">${day14.map(d=>`<div title="${d.lab}: ${d.n}문제, 정답 ${d.ok}"><i style="height:${Math.round(100*d.n/mx)}%"><u style="height:${d.n?Math.round(100*d.ok/d.n):0}%"></u></i><small>${d.lab.split('/')[1]}</small></div>`).join('')}</div><p class="muted small">막대 = 푼 문제 수, 진한 부분 = 맞힌 문제</p></div>
        <div class="card"><h3>📚 과목별 정답률(30일)</h3>${subs.length?subs.map(([s,r])=>{ const a=pct(r.ok,r.n); return `<div class="pa-sub"><span>${esc(s)}</span><i><u style="width:${a}%;background:${col(a)}"></u></i><b>${a}%</b><small>${r.n}문제</small></div>`; }).join(''):'<p class="muted">최근 30일 문제 기록이 없습니다.</p>'}</div></div>
      <div class="grid"><div class="card"><h3>🩹 약점 소단원(30일, 정답률 60% 미만)</h3>${weak.length?`<ul class="bul">${weak.map(([id,r])=>`<li><b>${esc(nameOf(id))}</b> — ${r.ok}/${r.n}</li>`).join('')}</ul><p class="muted small">아이와 함께 해당 차시의 '왜'·'오개념'을 다시 보게 해 주세요.</p>`:'<p class="muted">약점으로 잡힌 소단원이 없습니다(3문제 이상 기준).</p>'}</div>
        <div class="card"><h3>📝 학교 시험 기록</h3>${exams.length?exams.map(e=>`<p><b>${esc(e.name||'시험')}</b> <span class="muted">${esc(e.date||'')}</span><br>${Object.entries(e.subj||{}).map(([sid,s])=>`${esc(SUBN[sid]||sid)} ${s.score!=null?s.score:s.qs?Math.round(s.qs.reduce((a,q)=>a+(+q.got||0),0)):'—'}/${s.max||100}`).join(' · ')}</p>`).join(''):'<p class="muted">시험지 피드백 루프(#/exam-loop)에 시험을 올리면 여기에 보입니다.</p>'}
          ${ups.length?`<h4>다가오는 시험</h4>${ups.map(x=>`<span class="chip">${esc(x.e.name||'시험')} <b>D-${x.dd}</b></span>`).join(' ')}`:''}</div></div>
      ${streak&&streak.streak!=null?`<p class="muted">연속 학습 ${streak.streak}일</p>`:''}
      <div class="row" style="gap:6px;flex-wrap:wrap"><a class="btn ghost sm" href="#/report">📄 주간 리포트(인쇄)</a><a class="btn ghost sm" href="#/exam-loop">📝 시험 피드백 루프</a><a class="btn ghost sm" href="#/csat">🎯 수능 전략 센터</a><a class="btn ghost sm" href="#/hs">📐 고교 수학 선행</a></div>`); }

  // ---------- 🗺 로드맵 ----------
  function road(){ const P=window.DATA.parentGuide; const nowKey=new Date().toISOString().slice(0,7);
    shell('road',`<p class="muted">학생: ${P.student.now} → ${P.student.hsEntry}년 고1 → 수능 ${P.student.csat} → ${P.student.admission} 대입. <b>예상</b> 표시는 해당 연도 공고 전 추정 일정입니다(확인일 ${P.checked}).</p>
      <ol class="pa-road">${P.roadmap.map(r=>`<li class="${r.d<nowKey?'past':r.d.slice(0,7)===nowKey?'now':''}"><time>${r.d.replace('-','.')}</time><div><b>${esc(r.t)}</b>${r.est?' <span class="chip">예상</span>':''}<p>${esc(r.what)}</p></div></li>`).join('')}</ol>`); }

  // ---------- 📚 정보 ----------
  const ST={'확정':'ok','시행 중':'ok','검토 중':'warn','예상':'warn','참고':''};
  function info(){ const P=window.DATA.parentGuide;
    shell('info',`<p class="muted">공식 발표와 보도를 근거로 정리했습니다(확인일 ${P.checked}). 원서·일정은 반드시 해당 연도 공식 요강으로 다시 확인하세요.</p>
      ${P.sections.map(s=>`<h2>${s.icon} ${esc(s.title)}</h2><div class="grid">${s.items.map(it=>`<div class="card pa-info"><h3>${esc(it.h)} <span class="pa-st ${ST[it.status]||''}">${esc(it.status)}</span></h3><p>${esc(it.body)}</p><p class="small">출처: ${it.src.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(' · ')}</p></div>`).join('')}</div>`).join('')}
      <h2>🔗 공식 사이트</h2><div class="row" style="gap:6px;flex-wrap:wrap">${P.links.map(([n,u])=>`<a class="btn ghost sm" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>
      <div class="row" style="gap:6px;margin-top:10px"><a class="btn ghost sm" href="#/admissions">🎓 입시 컨설팅(수시·정시 전형 상세)</a><a class="btn ghost sm" href="#/csat">🎯 수능 전략 센터</a></div>`); }

  // ---------- ✅ 체크리스트 ----------
  function check(){ const P=window.DATA.parentGuide; const done=store.get('parentCheck',{});
    shell('check',`<p class="muted">눌러서 표시하면 이 기기(로그인 시 동기화)에 저장됩니다.</p>${P.checklist.map((c,ci)=>`<div class="card"><h3>${esc(c.when)}</h3>${c.items.map((t,ti)=>{ const k=ci+':'+ti; return `<label class="pa-ck"><input type="checkbox" data-k="${k}" ${done[k]?'checked':''}> ${esc(t)}</label>`; }).join('')}</div>`).join('')}`);
    document.querySelectorAll('.pa-ck input').forEach(i=>i.onchange=()=>{ const d=store.get('parentCheck',{}); if(i.checked) d[i.dataset.k]=Date.now(); else delete d[i.dataset.k]; store.set('parentCheck',d); }); }

  // ---------- ⚙️ 설정 ----------
  function set(){ const c=cfg(); const saved=store.get('parentAuth',null);
    shell('set',`<div class="card"><h3>🎮 게임 시간 제한</h3><p>에델란 연대기·일평제국의 플레이 시간 제한입니다. 지금: <b>${c.gameLimit?'제한 있음(공부로 번 시간만큼)':'제한 없음'}</b></p>
        <label class="pa-ck"><input type="checkbox" id="pa-lim" ${c.gameLimit?'checked':''}> 게임 시간 제한 켜기 (끄면 시간 제한 없이 플레이)</label><p class="muted small">이 설정은 아이 계정과 동기화되어 모든 기기에 적용됩니다(로그인해 둔 경우).</p></div>
      <div class="card"><h3>🎁 게임 아이템 지급</h3><p class="muted small">지급은 게임이 열려 있으면 2초 안에, 아니면 다음에 게임을 열 때 들어갑니다. 아이가 공부방에 로그인(동기화)해 두면 다른 기기에서 지급해도 아이 기기에 들어갑니다. 지급 하나는 기기마다 한 번만 들어갑니다.</p>
        <h4>⚔️ 에델란 연대기</h4><div class="pa-grant"><label>골드<input type="number" min="0" id="pg-gold" value="0"></label><label>영웅 소환권<input type="number" min="0" id="pg-hero" value="0"></label><label>펫 소환권<input type="number" min="0" id="pg-pet" value="0"></label></div>
        <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ghost" data-pre="ed">빠른 입력: 골드 1,000,000 · 소환권 각 100</button><button class="btn sm" id="pg-ed">에델란에 지급</button></div>
        <h4>🏰 일평제국</h4><div class="pa-grant"><label>코인(골드)<input type="number" min="0" id="pg-coin" value="0"></label><label>뽑기권<input type="number" min="0" id="pg-tix" value="0"></label></div>
        <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ghost" data-pre="op">빠른 입력: 코인 100,000 · 뽑기권 100</button><button class="btn sm" id="pg-op">일평제국에 지급</button></div>
        <p id="pg-msg"></p>${pendHtml()}</div>
      <div class="card"><h3>🔑 비밀번호 바꾸기</h3>${saved?'':'<p class="bad">아직 처음 비밀번호(admin)를 쓰고 있습니다. 바꿔 주세요.</p>'}
        <label>아이디<input id="pa-nid" value="${esc(saved?saved.id:DEF_ID)}"></label><label>새 비밀번호<input id="pa-npw" type="password" autocomplete="new-password"></label><label>새 비밀번호 확인<input id="pa-npw2" type="password" autocomplete="new-password"></label>
        <div class="row"><button class="btn" id="pa-save">저장</button></div><p id="pa-smsg"></p></div>`);
    const num=id=>Math.max(0,Math.min(1e9,Math.floor(+$(id).value||0)));
    document.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{ if(b.dataset.pre==='ed'){ $('#pg-gold').value=1000000; $('#pg-hero').value=100; $('#pg-pet').value=100; } else { $('#pg-coin').value=100000; $('#pg-tix').value=100; } });
    // 지급 목록은 imm:gameGrants(공부방 로그인 시 동기화) — 게임은 지급 id 로 한 번만 받는다
    const addGrant=(game,add,txt)=>{ const L=store.get('gameGrants',[])||[]; L.unshift(Object.assign({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),game,t:Date.now(),txt},add)); store.set('gameGrants',L.slice(0,100)); };
    $('#pg-ed').onclick=()=>{ const g={gold:num('#pg-gold'),hero:num('#pg-hero'),pet:num('#pg-pet')}; if(!g.gold&&!g.hero&&!g.pet) return; addGrant('ed',g,`골드 ${g.gold.toLocaleString()} · 영웅 ${g.hero} · 펫 ${g.pet}`); set(); $('#pg-msg').textContent='에델란 연대기에 지급했습니다. 게임에서 몇 초 안에 들어갑니다.'; $('#pg-msg').className='ok'; };
    $('#pg-op').onclick=()=>{ const g={coin:num('#pg-coin'),tix:num('#pg-tix')}; if(!g.coin&&!g.tix) return; addGrant('op',g,`코인 ${g.coin.toLocaleString()} · 뽑기권 ${g.tix}`); set(); $('#pg-msg').textContent='일평제국에 지급했습니다. 게임에서 몇 초 안에 들어갑니다.'; $('#pg-msg').className='ok'; };
    $('#pa-lim').onchange=e=>{ store.set('parentCfg',Object.assign(cfg(),{gameLimit:e.target.checked,changed:Date.now()})); set(); };
    $('#pa-save').onclick=async()=>{ const id=$('#pa-nid').value.trim(), a=$('#pa-npw').value, b=$('#pa-npw2').value; const m=$('#pa-smsg');
      if(!id||a.length<4){ m.textContent='아이디와 4자 이상 비밀번호를 넣어 주세요.'; m.className='bad'; return; } if(a!==b){ m.textContent='비밀번호 확인이 다릅니다.'; m.className='bad'; return; }
      store.set('parentAuth',{id,h:await hashOf(id,a),when:Date.now()}); m.textContent='저장했습니다. 다음 로그인부터 새 비밀번호를 쓰세요.'; m.className='ok'; }; }

  function pendHtml(){ const L=store.get('gameGrants',[])||[]; if(!L.length) return '';
    let doneE=[],doneO=[]; try{ doneE=JSON.parse(localStorage.getItem('edelan_grant_done')||'[]'); doneO=JSON.parse(localStorage.getItem('op:grant_done')||'[]'); }catch(e){}
    return `<details open><summary>지급 기록(최근 20개)</summary><ul class="bul">${L.slice(0,20).map(g=>{ const ok=(g.game==='ed'?doneE:doneO).includes(g.id); return `<li>${new Date(g.t).toLocaleString('ko')} · ${g.game==='ed'?'⚔️ 에델란':'🏰 일평제국'} · ${esc(g.txt||'')} · <span class="${ok?'ok':'muted'}">${ok?'이 기기 게임에 들어감':'게임을 열면 들어감'}</span></li>`; }).join('')}</ul></details>`; }
  function route(r,p){ if(r!=='parent') return false; if(!authed()){ login(); return true; }
    const tab=(p&&p[1])||'kid'; ({kid,road,info,check,set}[tab]||kid)(); return true; }
  window.PARENT={route};
};
