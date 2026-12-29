/* TAD 공부방 — 「에델란 연대기」 쿼터뷰 RPG (#/rpg) · js/rpg.js (지연 로딩 묶음 'rpg')
   게임 본체: edelan/ (사용자가 직접 만든 PC용 에델란 연대기 v7.8 의 공개판). 같은 사이트 안에서 iframe 으로 연다.
   - 공개판: itch.io 개인용 HD 그림(공개 배포 금지)은 빼고 Flare·OpenGameArt 공개 그림으로 대신 그린다(edelan/game.js 끝 publicBuild).
   - 플레이 시간: 🎟 게임 시간 지갑(imm:tok)에서 10·20·30분씩 꺼내 쓴다(매일 무료 5분). 남은 시간은 imm:rpgTime.
     시간이 0 이 되면 게임을 저장(saveGame)하고 닫은 뒤 공부로 안내한다. 화면을 내리면(탭 숨김) 시간은 멈춘다.
   - 게임 저장은 게임 자체 저장(localStorage 'edelan_slot_0'~'7', 30초마다. 예전 단일 저장 'edelan_chronicle_save_v2' 은 게임이 슬롯으로 복사한다)을 그대로 쓴다. */
window.RPG_INIT=function(A){
  const {store,render,profile,setup}=A;
  const FREE_MIN=5, SRC='edelan/index.html';   // 열 때마다 ?t= 를 붙인다: 배포 직후 브라우저가 최대 10분 붙잡고 있는 옛 index.html 을 쓰지 않게
  const $=s=>document.querySelector(s);
  const today=()=>{ const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };
  let timeLeft=0, timer=null, wrap=null;
  const tok=()=>store.get('tok',{bal:0,earned:0,spent:0,day:{},log:[]});
  function spend(min){ const t=tok(); if(t.bal<min) return false; t.bal-=min; t.spent=(t.spent||0)+min; t.log=t.log||[]; t.log.unshift({m:-min,w:'에델란 연대기',t:Date.now()}); t.log=t.log.slice(0,100); store.set('tok',t); return true; }
  const meta=()=>store.get('rpgMeta',{freeDay:'',firstBonus:0});
  const fmt=s=>`${Math.floor(s/60)}분 ${String(Math.floor(s%60)).padStart(2,'0')}초`;
  // 보호자 설정(부모 대시보드 ⚙️): gameLimit 이 꺼져 있으면(기본) 시간 제한 없이 플레이
  const limited=()=>!!(store.get('parentCfg',{})||{}).gameLimit;
  const hasSave=()=>{ try{ if(localStorage.getItem('edelan_chronicle_save_v2')&&!localStorage.getItem('edelan_slots_imported')) return true; for(let i=0;i<8;i++) if(localStorage.getItem('edelan_slot_'+i)) return true; }catch(e){} return false; };

  const FIRST_MIN=60;   // 첫 입장 보너스(한 번만)
  function lobby(){ close(true); if(!limited()) return lobbyFree(); const t=tok(), m=meta(); timeLeft=store.get('rpgTime',0); const freeOk=m.freeDay!==today();
    let firstMsg=''; if(!m.firstBonus){ m.firstBonus=Date.now(); store.set('rpgMeta',m); timeLeft+=FIRST_MIN*60; store.set('rpgTime',timeLeft); firstMsg=`<p style="color:#2a8a3a;font-weight:700">🎁 첫 모험 보너스 ${FIRST_MIN}분이 들어왔어요!</p>`; }
    render(`<div class="lhead"><div class="eyebrow">탐구실 · 쿼터뷰 RPG</div><h1>⚔️ 에델란 연대기</h1>
      <p class="lead">기사·요정·마법사·다크엘프로 에델란 대륙을 모험하는 쿼터뷰 RPG. 공부로 번 🎟 게임 시간만큼 플레이합니다.</p></div>
      <div class="card"><h3>⏱ 플레이 시간</h3>${firstMsg}<p>남은 시간 <b>${fmt(timeLeft)}</b> · 지갑 <b>${t.bal}분</b></p>
        <div class="row" style="gap:6px;flex-wrap:wrap">${freeOk?`<button class="btn sm" data-free>🎁 오늘의 무료 ${FREE_MIN}분 받기</button>`:''}
        ${[10,20,30].filter(n=>n<=t.bal).map(n=>`<button class="btn sm ghost" data-m="${n}">지갑에서 ${n}분 꺼내기</button>`).join("")}</div>
        ${t.bal<10&&!freeOk&&timeLeft<=0?'<p class="mut">지갑이 비었어요. 퀴즈·복습으로 게임 시간을 모아 오세요.</p>':''}</div>
      <div class="row" style="margin:12px 0;gap:8px;flex-wrap:wrap"><button class="btn" id="rpg-go" ${timeLeft>0?'':'disabled'}>⚔️ ${hasSave()?'이어서 모험하기':'모험 시작'}</button><a class="btn ghost" href="#/tokens">🎟 게임 시간 모으기</a></div>
      <div class="card"><h3>조작</h3><p class="mut">왼쪽 클릭: 이동·공격·줍기·대화 (누르고 있으면 계속 이동) · F5~F12 / 1~8 단축키 · I 인벤 · C 캐릭터 · S 마법 · Q 의뢰 · T 텔레포트 · B 보스 · R 강화 기록 · A 자동 사냥 · M 지도 · Esc 창 닫기</p>
        <p class="mut">📱 핸드폰: 가로로 돌려서 하세요. 화면 누르기 = 이동·공격, 누른 채 끌기 = 계속 이동, 아이템 누르기 = 메뉴, 마법·아이템을 누른 뒤 아래 단축칸을 누르면 등록. 처음 열 때 그림·소리(약 100MB)를 내려받아 1~2분 걸릴 수 있어요(와이파이 권장).</p>
        <p class="mut">그래픽·음악: Flare: Empyrean Campaign 외 OpenGameArt 작가들 (CC-BY-SA 3.0 / CC-BY 3.0 / CC0) · <a href="edelan/CREDITS.txt" target="_blank" rel="noopener">크레딧</a></p></div>`);
    document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ const n=+b.dataset.m; if(spend(n)){ timeLeft+=n*60; store.set('rpgTime',timeLeft); lobby(); } });
    const fb=document.querySelector('[data-free]'); if(fb) fb.onclick=()=>{ store.set('rpgMeta',Object.assign(meta(),{freeDay:today()})); timeLeft+=FREE_MIN*60; store.set('rpgTime',timeLeft); lobby(); };
    $('#rpg-go').onclick=start; }

  function lobbyFree(){ timeLeft=Infinity;
    render(`<div class="lhead"><div class="eyebrow">탐구실 · 쿼터뷰 RPG</div><h1>⚔️ 에델란 연대기</h1>
      <p class="lead">기사·요정·마법사·다크엘프로 에델란 대륙을 모험하는 쿼터뷰 RPG.</p></div>
      <div class="card"><h3>⏱ 플레이 시간</h3><p><b>제한 없음</b> <span class="muted">(보호자 설정)</span></p></div>
      <div class="row" style="margin:12px 0;gap:8px;flex-wrap:wrap"><button class="btn" id="rpg-go">⚔️ ${hasSave()?'이어서 모험하기':'모험 시작'}</button></div>
      <div class="card"><h3>조작</h3><p class="mut">왼쪽 클릭: 이동·공격·줍기·대화 (누르고 있으면 계속 이동) · F5~F12 / 1~8 단축키 · I 인벤 · C 캐릭터 · S 마법 · Q 의뢰 · T 텔레포트 · B 보스 · R 강화 기록 · A 자동 사냥 · M 지도 · Esc 창 닫기</p>
        <p class="mut">📱 핸드폰: 가로로 돌려서 하세요. 화면 누르기 = 이동·공격, 누른 채 끌기 = 계속 이동, 아이템 누르기 = 메뉴, 마법·아이템을 누른 뒤 아래 단축칸을 누르면 등록. 처음 열 때 그림·소리(약 100MB)를 내려받아 1~2분 걸릴 수 있어요(와이파이 권장).</p>
        <p class="mut">그래픽·음악: Flare: Empyrean Campaign 외 OpenGameArt 작가들 (CC-BY-SA 3.0 / CC-BY 3.0 / CC0) · <a href="edelan/CREDITS.txt" target="_blank" rel="noopener">크레딧</a></p></div>`);
    $('#rpg-go').onclick=start; }

  function start(){ if(timeLeft<=0&&limited()) return; if(!limited()) timeLeft=Infinity; close(true);
    wrap=document.createElement('div'); wrap.id='ed-wrap';
    wrap.innerHTML=`<iframe id="ed-frame" src="${SRC}?t=${Date.now()}" title="에델란 연대기" allow="autoplay; fullscreen" allowfullscreen></iframe>
      <div id="ed-bar"><b id="ed-time"></b><button id="ed-full" title="전체 화면">⛶</button><button id="ed-exit" title="저장하고 나가기">✕ 저장하고 나가기</button></div>`;
    document.body.appendChild(wrap); document.body.classList.add('ed-on');
    const fr=$('#ed-frame'); fr.onload=()=>{ try{ fr.contentWindow.focus(); }catch(e){} };
    $('#ed-exit').onclick=()=>{ close(); location.hash='#/rpg'; lobby(); };
    $('#ed-full').onclick=()=>{ const el=wrap; if(document.fullscreenElement) document.exitFullscreen(); else if(el.requestFullscreen) el.requestFullscreen().then(()=>{ try{ screen.orientation.lock('landscape').catch(()=>{}); }catch(e){} }).catch(()=>{}); };
    // 핸드폰: '모험 시작'을 누른 순간 전체 화면 + 가로 고정(브라우저가 허용하는 경우. 아이폰 사파리는 전체 화면 대신 가로로 돌리라는 안내만)
    if(matchMedia('(pointer:coarse)').matches){ try{ const q=wrap.requestFullscreen?wrap.requestFullscreen():null; if(q&&q.then) q.then(()=>{ try{ screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{}); }catch(e){} }).catch(()=>{}); }catch(e){} }
    tick(); timer=setInterval(tick,1000); }

  function tick(){ if(!wrap) return; if(timeLeft===Infinity){ const el=$('#ed-time'); if(el) el.textContent='∞ 시간 제한 없음'; return; } if(!document.hidden){ timeLeft=Math.max(0,timeLeft-1); if(timeLeft%5===0) store.set('rpgTime',timeLeft); }
    const el=$('#ed-time'); if(el){ el.textContent='⏱ '+fmt(timeLeft); el.classList.toggle('low',timeLeft<60); }
    if(timeLeft<=0) timeUp(); }

  function saveInGame(){ try{ const w=$('#ed-frame')&&$('#ed-frame').contentWindow; if(w&&typeof w.saveGame==='function') w.saveGame(); }catch(e){} }
  function close(silent){ if(timer){ clearInterval(timer); timer=null; } if(wrap){ saveInGame(); if(timeLeft!==Infinity) store.set('rpgTime',Math.max(0,timeLeft)); if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); wrap.remove(); wrap=null; document.body.classList.remove('ed-on'); } }
  function timeUp(){ close(); render(`<div class="lhead"><div class="eyebrow">탐구실 · 쿼터뷰 RPG</div><h1>⏱ 플레이 시간이 끝났어요</h1>
      <p class="lead">모험은 자동 저장되었습니다. 퀴즈·복습으로 게임 시간을 더 모아 오면 이어서 할 수 있어요.</p></div>
      <div class="row" style="gap:8px"><a class="btn" href="#/rq">📚 복습하러 가기</a><a class="btn ghost" href="#/tokens">🎟 게임 시간 지갑</a><button class="btn ghost" id="rpg-back">에델란 입구로</button></div>`);
    $('#rpg-back').onclick=lobby; }

  addEventListener('hashchange',()=>{ if(wrap&&!/^#\/rpg/.test(location.hash)) close(); });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden&&wrap){ if(timeLeft!==Infinity) store.set('rpgTime',timeLeft); saveInGame(); } });
  function route(r){ if(r!=='rpg') return false; if(!profile()){ setup(); return true; } if(!wrap) lobby(); return true; }
  window.RPG={route,_state:()=>({timeLeft,open:!!wrap}),_close:close};
};
