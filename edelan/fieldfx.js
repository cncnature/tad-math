// ============================================================
//  에델란 연대기 — 지역별 음악과 입장 그림 (game.js, hd.js 다음에 읽는다)
//  - 음악: 지역마다 다른 곡(assets/music/*_theme.ogg), 곡이 바뀔 때와 되풀이될 때 부드럽게 이어진다
//  - 그림: 새 지역에 들어가면 위쪽에 그림과 지역 이름이 잠깐 나타난다(assets/ui/field/*.webp)
//  - 파일이 없으면 음악은 원래 곡으로 돌아가고, 그림은 이름만 나온다
// ============================================================
(function () {
  if (typeof G === 'undefined' || typeof changeMap !== 'function' || window.ADMIN_PAGE) return;

  // ---------- 지역별 음악 ----------
  const MUSIC = {
    isle: 'coast', snow: 'snow', silver: 'snow', desert: 'desert', swamp: 'swamp',
    fort: 'warband', orcwood: 'warband', redband_plain: 'warband', redband_out: 'warband', redband_fort: 'warband',
    tower1: 'tower', tower2: 'tower', tower3: 'tower', tower4: 'tower',
    crypt1: 'crypt', crypt2: 'crypt', crypt3: 'crypt', crypt4: 'crypt', crypt5: 'crypt', castle_crypt: 'crypt', temple: 'crypt',
    valley: 'dragon', lair: 'dragon', nest1: 'dragon', nest2: 'dragon', castle_out: 'castle', throne: 'castle',
  };
  const RAID_LVL = 35;             // 이 레벨 이상의 우두머리는 대형 보스 음악
  const bad = {};                  // 읽지 못한 곡
  const musicFor0 = musicFor;
  musicFor = function (m) {
    const boss = m.mons && m.mons.find(x => x.boss && !x.dead && x.target === G.p);
    const n = boss ? (boss.def && boss.def.lvl >= RAID_LVL ? 'raid_theme' : null) : MUSIC[m.id] && MUSIC[m.id] + '_theme';
    return n && !bad[n] ? n : musicFor0(m);
  };

  // ---------- 부드럽게 이어지는 재생 ----------
  const FADE = 1600, LOOP = 2.5;   // 곡 전환(ms), 되풀이할 때 겹치는 시간(초)
  const fades = [];                // { a, from, to, t0, ms }
  let token = 0, looping = false;
  const setVol = (a, v) => { a.volume = Math.max(0, Math.min(1, v)); };
  function fade(a, to, ms) {
    const i = fades.findIndex(f => f.a === a); if (i >= 0) fades.splice(i, 1);
    fades.push({ a, from: a.volume, to, t0: performance.now(), ms });
  }
  function launch(name, ms, isLoop) {
    const my = ++token, old = SND.music;
    const a = new Audio('assets/music/' + name + '.ogg'); a.loop = true; setVol(a, 0);
    if (!isLoop) SND.music = a;
    if (!isLoop && old) { old.loop = false; fade(old, 0, ms); }
    a.play().then(() => {
      if (my !== token || !G.opts.music) { a.pause(); if (isLoop && my === token) looping = false; return; }
      if (isLoop) { SND.music = a; looping = false; if (old) { old.loop = false; fade(old, 0, ms); } }
      fade(a, SND.mvol, isLoop ? 600 : ms);
    }).catch(() => {
      if (my !== token) return;
      if (a.error) {                                   // 파일이 없거나 읽을 수 없음 → 원래 곡으로
        bad[name] = 1; looping = false;
        if (!isLoop) { SND.music = null; SND.musicName = null; if (G.started && G.map) playMusic(musicFor(G.map)); }
      } else if (isLoop) { looping = false; bad['loop:' + name] = 1; }   // 겹치기가 막힌 기기: 일반 반복으로
      else { SND.music = null; SND.pendingMusic = true; }                 // 첫 클릭을 기다린다
    });
  }
  playMusic = function (name) {
    if (SND.musicName === name) return;
    SND.musicName = name; looping = false;
    if (!name || !SND.on || !G.opts.music) { token++; if (SND.music) fade(SND.music, 0, 400); SND.music = null; return; }
    launch(name, FADE, false);
  };
  setInterval(() => {
    const t = performance.now();
    for (let i = fades.length - 1; i >= 0; i--) {
      const f = fades[i], k = Math.min(1, (t - f.t0) / f.ms);
      setVol(f.a, f.from + (f.to - f.from) * k);
      if (k >= 1) { fades.splice(i, 1); if (f.to === 0) f.a.pause(); }
    }
    const a = SND.music, n = SND.musicName;
    if (a && n && !a.paused && !looping && !bad['loop:' + n] && a.duration > 30 && a.duration - a.currentTime < LOOP) { looping = true; launch(n, LOOP * 1000, true); }
  }, 60);

  // ---------- 지역 입장 그림 ----------
  const ART = {
    town: 'town', market: 'market', plains: 'plains', forest: 'forest', wasteland: 'ash', cave1: 'crystal', cave2: 'crystal',
    crypt1: 'crypt', crypt2: 'crypt', crypt3: 'crypt', crypt4: 'crypt', crypt5: 'crypt', isle: 'coast', antnest1: 'antnest', antnest2: 'antnest',
    fort: 'fort', swamp: 'swamp', desert: 'desert', canyon: 'canyon', snow: 'snow', silver: 'snow', tower1: 'tower', tower2: 'tower', tower3: 'tower', tower4: 'tower',
    valley: 'valley', lair: 'lair', temple: 'temple', orcwood: 'orcwood', spiderden: 'spider',
    redband_plain: 'redsash', redband_out: 'redsash', redband_fort: 'redsash', castle_out: 'castle', castle_crypt: 'crypt', throne: 'castle', nest1: 'nest', nest2: 'nest',
  };
  const css = document.createElement('style');
  css.textContent = `
#fieldart{position:fixed;left:0;right:0;top:0;height:42vh;z-index:8;pointer-events:none;opacity:0;overflow:hidden;transition:opacity .7s ease;
  -webkit-mask-image:linear-gradient(#000 45%,transparent);mask-image:linear-gradient(#000 45%,transparent)}
#fieldart.on{opacity:1}
#fieldart img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;opacity:0;transition:opacity .5s}
#fieldart img.ok{opacity:.94}
#fieldart.on img{animation:fieldpan 6s ease-out both}
@keyframes fieldpan{from{transform:scale(1.1)}to{transform:scale(1)}}
#fieldname{position:fixed;left:0;right:0;top:9vh;z-index:9;pointer-events:none;text-align:center;opacity:0;transition:opacity .7s;font-family:"Nanum Myeongjo","Batang",serif;color:#f6e3b4;
  text-shadow:0 0 6px #000,0 2px 14px #000,0 0 30px #000}
#fieldname.on{opacity:1}
#fieldname b{display:block;font-size:clamp(24px,3.6vw,50px);letter-spacing:.12em}
#fieldname span{display:block;margin-top:.5em;font-size:clamp(13px,1.2vw,17px)}
#fieldname .hard{color:#ff9d84}
@media (prefers-reduced-motion:reduce){#fieldart.on img{animation:none}}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'fieldart';
  const label = document.createElement('div'); label.id = 'fieldname';
  document.body.append(box, label);
  let timer = 0; const seen = {};
  function hide() { box.classList.remove('on'); label.classList.remove('on'); }
  function showField(m) {
    clearTimeout(timer); hide();
    if (G.opts.fieldArt === false) return;
    box.textContent = ''; label.textContent = '';
    const b = document.createElement('b'); b.textContent = m.name; label.append(b);
    const lv = m.def && m.def.lv, s = document.createElement('span');
    const hard = lv && parseInt(lv, 10) > G.p.lvl;
    s.textContent = lv ? `적정 레벨 ${lv}` + (hard ? ' · 아직 위험한 곳입니다' : '') : '안전 지역'; if (hard) s.className = 'hard';
    if (lv || m.safe) label.append(s);
    if (ART[m.id]) {
      const im = new Image(); im.alt = ''; im.onload = () => im.classList.add('ok'); im.onerror = () => im.remove();
      im.src = 'assets/ui/field/' + ART[m.id] + '.webp'; box.append(im);
    }
    void box.offsetWidth; box.classList.add('on'); label.classList.add('on');
    timer = setTimeout(hide, seen[m.id] ? 2000 : 3600); seen[m.id] = 1;     // 다시 온 곳은 짧게
  }
  const changeMap0 = changeMap;
  changeMap = function (id, pos) {
    const before = G.map, r = changeMap0(id, pos);
    if (G.map && G.map !== before) { try { showField(G.map); } catch (e) { hide(); } }
    return r;
  };

  // ---------- 옵션 ----------
  const setupOptions0 = setupOptions;
  setupOptions = function () {
    const r = setupOptions0(), at = document.getElementById('o-mus');
    if (at && !document.getElementById('o-field')) {
      const l = document.createElement('label'); l.innerHTML = '<input type="checkbox" id="o-field"> 지역 입장 그림'; at.parentNode.after(l);
      const c = l.firstChild; c.checked = G.opts.fieldArt !== false; c.onchange = () => { G.opts.fieldArt = c.checked; if (!c.checked) hide(); };
    }
    return r;
  };
  if (document.getElementById('o-mus')) setupOptions();
  window.FIELDFX = { MUSIC, ART, showField };
})();
