// ============================================================
//  에델란 연대기 — 핸드폰·태블릿(터치) 지원 (공개판 추가 파일, game.js 다음에 읽는다)
//  - 화면 터치 = 왼쪽 클릭(이동·공격·줍기·대화), 누르고 끌면 계속 이동
//  - 인벤 아이템 한 번 누르기 = 메뉴(사용·착용·버리기) · 마법 한 번 누르기 = 선택 → 아래 단축칸을 누르면 등록
//  - 작은 화면: 아래 정보창(HUD)·창 크기를 줄이고, 세로 화면이면 가로로 돌리라고 안내
// ============================================================
(function () {
  const TOUCH = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || 'ontouchstart' in window;
  const SMALL = '(max-width:950px),(max-height:540px)';

  // ---------- 작은 화면 배치 ----------
  const css = document.createElement('style');
  css.textContent = `
@media ${SMALL}{
  #hud{height:104px!important;padding:3px!important;gap:4px!important}
  #chatbox{width:26vw!important}#chatlog{font-size:10px!important;padding:3px 5px!important;line-height:1.3!important}
  #center{min-width:0!important;gap:3px!important}
  .bar{height:15px!important}.bar .txt{font-size:10px!important}#expbar{height:9px!important}#expbar .txt{font-size:8px!important}
  #lvorb{width:38px!important;height:38px!important}#lvorb span{font-size:11px!important}
  #hotbar{gap:2px!important}.slot{width:34px!important;height:34px!important}.slot .ico{transform:scale(.42)!important;left:3px!important;top:3px!important}
  .stats{gap:8px!important;font-size:10px!important}
  #right{width:28vw!important;gap:2px!important}#minimap{width:100%!important;height:40px!important}#mapinfo{font-size:10px!important}
  #btns{grid-template-columns:repeat(5,1fr)!important;gap:2px!important}#btns button{font-size:9.5px!important;padding:2px 0!important}
  .win{left:50%!important;right:auto!important;top:4px!important;margin-left:0!important;transform:translateX(-50%);width:min(96vw,var(--ww,520px))!important;min-width:0!important}
  .win .body{max-height:calc(100vh - 150px)!important}
  #win-comp{--ww:760px}#win-help{--ww:600px}#win-inv{--ww:372px}#win-char{--ww:330px}#win-spell{--ww:340px}#win-opt{--ww:300px}
  #minimap.big{width:80vw!important;height:70vh!important}
  #create .box{padding:8px 12px!important;max-height:96vh;overflow:auto}#create h1,#create h2{font-size:20px!important;margin:0 0 4px!important;letter-spacing:2px!important}#create-classes{flex-wrap:nowrap;gap:6px!important;margin:6px 0!important}.ccard{min-width:0;padding:4px!important}
  .ccard .por{width:52px!important;height:52px!important}.ccard canvas{display:none}.ccard small,.ccard .desc{display:none!important}.ccard b{font-size:13px!important}#create-stats{gap:2px 10px!important;margin:4px 0!important}
  .logo{font-size:32px!important}.menu{width:min(360px,80vw)!important}#loadwrap{width:80vw!important}
  #buffs{max-width:55vw}
}
#ec-rotate{display:none;position:fixed;inset:0;z-index:99;background:#0b0806;color:#f0d9a0;align-items:center;justify-content:center;flex-direction:column;gap:10px;font:16px "Malgun Gothic",sans-serif;text-align:center;padding:20px}
#ec-rotate b{font-size:44px}
@media (orientation:portrait) and (max-width:760px){#ec-rotate{display:flex}}
#ec-pick{position:fixed;left:50%;bottom:112px;transform:translateX(-50%);z-index:40;background:rgba(20,14,8,.92);border:1px solid #c9a45c;color:#ffe2a0;padding:4px 10px;border-radius:12px;font-size:12px;pointer-events:none}
.ci.hot8{display:flex;gap:3px;flex-wrap:wrap;padding:4px}.ci.hot8 button{padding:2px 7px}
`;
  document.head.appendChild(css);
  const rot = document.createElement('div'); rot.id = 'ec-rotate';
  rot.innerHTML = '<b>📱↻</b><div>핸드폰을 <b style="font-size:inherit;color:#ffe2a0">가로</b>로 돌려 주세요</div><small style="color:#9a907c">에델란 연대기는 가로 화면에서 할 수 있어요</small>';
  document.body.appendChild(rot);

  if (!TOUCH) return;
  document.documentElement.classList.add('touch');

  // ---------- 게임 화면 터치 → 마우스 ----------
  const fire = (type, target, t) => target.dispatchEvent(new MouseEvent(type, { clientX: t.clientX, clientY: t.clientY, button: 0, buttons: type === 'mouseup' ? 0 : 1, bubbles: true, cancelable: true }));
  function bindCanvas(c) {
    let id = null;
    c.addEventListener('touchstart', e => { if (id !== null) return; const t = e.changedTouches[0]; id = t.identifier; e.preventDefault(); fire('mousemove', c, t); fire('mousedown', c, t); }, { passive: false });
    c.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === id) { e.preventDefault(); fire('mousemove', c, t); } }, { passive: false });
    const end = e => { for (const t of e.changedTouches) if (t.identifier === id) { id = null; e.preventDefault(); fire('mouseup', window, t); } };
    c.addEventListener('touchend', end, { passive: false }); c.addEventListener('touchcancel', end, { passive: false });
  }
  const wait = setInterval(() => { const c = document.getElementById('game'); if (c && typeof G !== 'undefined') { clearInterval(wait); bindCanvas(c); } }, 200);

  // ---------- 인벤·마법 누르기, 단축칸 등록 ----------
  let pick = null, pickT = 0; let badge = null;
  const showPick = txt => { if (!badge) { badge = document.createElement('div'); badge.id = 'ec-pick'; document.body.appendChild(badge); } badge.textContent = txt; badge.style.display = txt ? 'block' : 'none'; };
  document.addEventListener('click', e => {
    if (typeof G === 'undefined' || !G.started) return;
    const cell = e.target.closest('#win-inv .cell');
    if (cell && G.hoverUI && G.hoverUI.item) {
      if (G.targetMode || (UI.open.shop && typeof SHOP_STATE !== 'undefined' && SHOP_STATE.tab === 'sell')) return;   // 강화 대상 고르기·판매는 원래대로
      pick = G.hoverUI; pickT = Date.now(); hideTip(); showCtx(e, G.hoverUI.item);
      showPick(`${ITEMS[pick.item.key].name} 선택 — 아래 단축칸을 누르면 등록`); setTimeout(() => showPick(''), 3500); return;
    }
    const sp = e.target.closest('#win-spell');
    if (sp && G.hoverUI && G.hoverUI.spell) { pick = G.hoverUI; pickT = Date.now(); showPick(`${SPELLS[pick.spell].name} 선택 — 아래 단축칸을 누르면 등록 · 두 번 누르면 시전`); setTimeout(() => showPick(''), 3500); }
  }, true);
  document.addEventListener('click', e => {
    const slot = e.target.closest('#hotbar .slot'); if (!slot || !pick || Date.now() - pickT > 8000) return;
    const i = Array.prototype.indexOf.call(slot.parentNode.children, slot); if (i < 0) return;
    e.stopPropagation(); e.preventDefault(); const keep = G.hoverUI; G.hoverUI = pick; bindHot(i); G.hoverUI = keep; pick = null; showPick(''); hideCtx(); UI.dirtyLight();
  }, true);

  // 메뉴가 화면 밖으로 나가지 않게
  const _sc = showCtx;
  showCtx = function (e, it) { _sc(e, it); const m = document.getElementById('ctxmenu'); const r = m.getBoundingClientRect();
    if (r.right > innerWidth - 4) m.style.left = Math.max(4, innerWidth - r.width - 4) + 'px'; if (r.bottom > innerHeight - 4) m.style.top = Math.max(4, innerHeight - r.height - 4) + 'px'; };

  // 도움말 첫 줄에 터치 조작 안내
  const help = document.querySelector('#win-help .body');
  if (help) help.insertAdjacentHTML('afterbegin', '<h4>📱 터치 조작</h4>화면 누르기: 이동·공격·줍기·대화 · 누른 채 끌기: 계속 이동 · 인벤 아이템 누르기: 메뉴(사용·착용) · 마법/아이템을 누른 다음 아래 단축칸을 누르면 등록 · 마법 두 번 누르기: 시전 · 아래 버튼: 인벤·캐릭·마법·의뢰·텔레·보스·자동 사냥<br>');
})();
