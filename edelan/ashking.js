// ============================================================
//  에델란 연대기 — 「증발자의 왕」 (v8.1, game.js·hd.js·fieldfx.js 다음에 읽는다)
//  - 강화에 실패해 증발한 장비를 캐릭터마다 기록한다 (저장 위치: p.quests._ash → 기존 저장 형식 그대로)
//  - 망국의 왕 에르반이 그 장비를 부위별로 골라 실제로 착용하고, 그만큼 강해진다
//  - 쓰러뜨리면 왕이 입고 있던 장비 중 하나를 골라 '재련된' 모습으로 되찾는다
//  - 증발하면 재가 늘 같은 방향(성채 쪽)으로 날아가고, 옥좌의 방에서 반대로 날아와 장비로 뭉친다
//  - 외부 그림·코드는 쓰지 않는다. 아이콘은 게임에 있는 그림을 잘게 나눠 재처럼 흩뜨린다
// ============================================================
(function () {
  if (typeof G === 'undefined' || typeof breakItem !== 'function' || window.ADMIN_PAGE || !MONS.p1_king_erban) return;

  const KING = 'p1_king_erban', THRONE = 'throne', KILL_KEY = 'ash_king';
  const MAX_REC = 60, MAX_LOG = 40;
  const WIND = { x: 1, y: -0.3 };          // 재가 날아가는 화면 방향 (오른쪽 위)
  const SLOTS = [['weapon', '무기'], ['helm', '투구'], ['armor', '갑옷'], ['shield', '방패'], ['cloak', '망토'], ['gloves', '장갑'], ['boots', '부츠'],
    ['shirt', '티셔츠'], ['amulet', '목걸이'], ['earring', '귀걸이'], ['belt', '벨트'], ['ring', '반지'], ['ring2', '반지']];

  // ---------- 기록 ----------
  // rec: 증발한 장비 [{ id, k: 아이템 키, e: 강화 수치, rf: 재련 여부, t: 시각, m: 장소 }], log: 강화 시도, c: 횟수, pick: 고를 수 있는 보상
  function state(p) {
    const q = p.quests || (p.quests = {}), s = q._ash || (q._ash = {});
    s.rec = (s.rec || []).filter(r => ITEMS[r.k]); s.log = s.log || []; s.c = Object.assign({ tries: 0, ok: 0, gone: 0, back: 0, kills: 0 }, s.c); s.id = s.id || 1;
    return s;
  }
  const recItem = r => ({ key: r.k, ench: r.e, rf: r.rf, qty: 1 });
  const slotOf = k => ITEMS[k].type === 'weapon' ? 'weapon' : ITEMS[k].slot;
  function score(r) { const d = ITEMS[r.k]; return Math.max(0, r.e) + (d.mythic ? 8 : d.unique ? 4 : d.tier || 1) + (r.rf ? 1 : 0); }
  // 왕이 입을 장비: 부위마다 가장 좋은 것 하나 (반지는 둘)
  function outfit(p) {
    const o = {};
    for (const r of state(p).rec.slice().sort((a, b) => score(b) - score(a) || b.id - a.id)) {
      let s = slotOf(r.k); if (s === 'ring' && o.ring) s = 'ring2';
      if (!o[s]) o[s] = r;
    }
    return SLOTS.filter(([s]) => o[s]).map(([s]) => ({ slot: s, r: o[s] }));
  }
  function addRecord(p, it) {
    const s = state(p), r = { id: s.id++, k: it.key, e: it.ench || 0, t: Date.now(), m: G.map ? G.map.id : 'town' };
    if (it.rf) r.rf = 1;
    s.rec.push(r); s.c.gone++;
    const keep = new Set(s.pick ? s.pick.ids : []);
    while (s.rec.length > MAX_REC) {        // 너무 많으면 가장 값싼 기록부터 지운다 (고르는 중인 보상은 남긴다)
      const c = s.rec.filter(x => x !== r && !keep.has(x.id)); if (!c.length) break;
      const worst = c.reduce((a, b) => score(b) < score(a) ? b : a); s.rec.splice(s.rec.indexOf(worst), 1);
    }
    return s;
  }
  const break0 = breakItem;
  breakItem = function (p, it, name) {
    const r = break0.apply(this, arguments);
    if (!p || !p.isPlayer) return r;
    const s = addRecord(p, it);
    ashScatter(p, ITEMS[it.key].icon);
    if (!s.told) {
      s.told = 1;
      msg('【재의 나라】', 'rare');
      msg('재가 바람을 거슬러 한쪽으로 날아간다. 망국의 성채가 있는 방향이다. 증발한 장비는 사라지지 않는다. 옥좌의 왕이 그것을 주워 입는다. (기록 창: R)', 'info');
    } else msg(`${name}의 재가 망국의 성채 쪽으로 날아갑니다. (기록 창: R)`, 'info');
    return r;
  };
  const enchant0 = doEnchant;
  doEnchant = function (p, scroll, target) {
    const n0 = countItem(p, scroll.key), e0 = target.ench || 0, name = itemName(target);
    const r = enchant0.apply(this, arguments);
    if (countItem(p, scroll.key) < n0) {
      const s = state(p), e1 = target.ench || 0, res = !p.inv.includes(target) ? 'gone' : e1 > e0 ? 'ok' : e1 < e0 ? 'down' : 'same';
      s.c.tries++; if (res === 'ok') s.c.ok++;
      s.log.unshift({ n: name, r: res, e: e1, t: Date.now() }); s.log.length = Math.min(s.log.length, MAX_LOG);
    }
    return r;
  };

  // ---------- '재련된' 장비 ----------
  const name0 = itemName;
  itemName = function (it) { return (it.rf ? '재련된 ' : '') + name0(it); };
  const bonusText = d => d.type === 'weapon' ? '추가 타격 +3 · 명중 +2' : isAcc(d) ? '마법 방어 +4' : 'AC -1';
  const recalc0 = recalc;
  recalc = function (p) {
    const r = recalc0.apply(this, arguments); let glow = false;
    for (const slot in p.equip) {
      const it = eqItem(p, slot); if (!it || !it.rf) continue; const d = ITEMS[it.key]; glow = true;
      if (d.type === 'weapon') { p.d.dmg += 3; p.d.hit += 2; } else if (isAcc(d)) p.d.mr += 4; else p.d.ac -= 1;
    }
    p.d.ember = glow; return r;
  };
  const tip0 = itemTip;
  itemTip = function (it) { const h = tip0(it); return it.rf ? h + `<br><span style="color:#ffb070">재련됨: ${bonusText(ITEMS[it.key])}</span><br><span class="dim">증발자의 왕에게서 되찾은 장비</span>` : h; };
  const inv0 = renderInv;
  renderInv = function () {
    inv0.apply(this, arguments); const p = G.p;
    document.querySelectorAll('#win-inv .grid .cell').forEach((c, i) => { if (p.inv[i] && p.inv[i].rf) c.classList.add('rf'); });
    document.querySelectorAll('#win-inv .eslot').forEach((c, i) => { const it = EQ_SLOTS[i] && eqItem(p, EQ_SLOTS[i][0]); if (it && it.rf) c.classList.add('rf'); });
  };
  // 바닥에 버렸다 주워도 재련 상태가 남게 한다
  const drop0 = dropItem;
  dropItem = function (it) { const n = G.map.items.length; drop0.apply(this, arguments); if (it.rf && G.map.items.length > n) G.map.items[G.map.items.length - 1].rf = 1; };
  const add0 = addItem;
  function addReforged(p, key, ench) { if (!add0(p, key, 1, ench, true)) return null; const it = p.inv[p.inv.length - 1]; it.rf = 1; recalc(p); return it; }
  const pickup0 = pickup;
  pickup = function (p, it) {
    const r = pickup0.apply(this, arguments);
    if (it.rf && !G.map.items.includes(it)) { p.inv[p.inv.length - 1].rf = 1; recalc(p); }
    return r;
  };

  // ---------- 재 이펙트 ----------
  const FX = [];            // 흩어지는 재 / 모이는 재
  const zones = [];         // 바닥 위험 표시
  let icons = null; { const im = new Image(); im.onload = () => { icons = im; }; im.src = 'assets/ui/icons_hd.webp'; }
  function iconSrc(idx) {   // [그림, x, y, 한 칸 크기]
    if (icons) return [icons, (idx % 8) * 128, Math.floor(idx / 8) * 128, 128];
    const im = IMG['assets/ui/icons.webp']; return im ? [im, (idx % 8) * 64, Math.floor(idx / 8) * 64, 64] : null;
  }
  function drawIcon(c, idx, x, y, size, rot) {
    const s = iconSrc(idx); if (!s) return;
    if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(s[0], s[1], s[2], s[3], s[3], -size / 2, -size / 2, size, size); c.restore(); }
    else c.drawImage(s[0], s[1], s[2], s[3], s[3], x - size / 2, y - size / 2, size, size);
  }
  const N = 9;              // 아이콘을 N×N 조각으로 나눈다
  function pieces() {
    const a = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++)
      a.push({ i, j, d: (N - 1 - i) / N * 0.45 + j / N * 0.12 + Math.random() * 0.12, sp: v3rand(0.7, 1.35), w: v3rand(-1, 1), ph: Math.random() * 6.28 });
    return a;
  }
  function ashScatter(p, icon) {
    FX.push({ kind: 'out', x: p.x, y: p.y, z: 196, icon, size: 76, t0: G.now, dur: 3000, ps: pieces() });
    sfx('x8_curse', 0.4); emberBurst(p.x, p.y, 120, 16);
  }
  function ashGather(mo, w) { FX.push({ kind: 'in', follow: mo, w, icon: ITEMS[w.r.k].icon, size: 40, t0: G.now, dur: 1100, ps: pieces() }); sfx('x8_portal', 0.3); }
  function emberBurst(x, y, z, n) {
    if (!v3on()) return;
    for (let i = 0; i < n; i++) v3part({ x, y, z: z + v3rand(-14, 14), vx: v3rand(-0.4, 1.4), vy: v3rand(-1.4, 0.2), vz: v3rand(10, 90), g: -20, life: v3rand(500, 1300), size: v3rand(2, 5), col: i % 3 ? 'rgba(255,130,40,1)' : 'rgba(255,220,140,1)', kind: 'glow', drag: 0.8 });
  }
  function drawAsh(c, f) {
    const k = (G.now - f.t0) / f.dur, s0 = iconSrc(f.icon); if (k >= 1 || k < 0 || !s0) return;
    const out = f.kind === 'out', o = f.follow || f, s = toScreen(o.x, o.y), sz = f.size, cell = sz / N, src = s0[3] / N;
    let cx = s.x, cy = s.y - f.z;
    if (!out) { const q = orbit(f.follow, f.w); cx = s.x + q.x; cy = s.y + q.y; }
    for (const p of f.ps) {
      // q: 0 = 장비에 붙어 있음, 1 = 완전히 날아감
      const q = out ? clamp((k - 0.12 - p.d * 0.55) / 0.5, 0, 1) : clamp(1 - (k - p.d * 0.45) / 0.6, 0, 1);
      const e = q * q, far = (out ? 330 : 260) * p.sp * e;
      const dirX = out ? 1 : -1, dirY = out ? 1 : -1;   // 모일 때는 바람을 타고 왼쪽 아래에서 들어온다
      const x = cx + (p.i + 0.5 - N / 2) * cell + dirX * WIND.x * far + Math.sin(p.ph + q * 7) * 10 * q;
      const y = cy + (p.j + 0.5 - N / 2) * cell + dirY * WIND.y * far + p.w * 46 * e + Math.cos(p.ph + q * 6) * 8 * q;
      const a = 1 - q * e * q, r = cell * (1 - q * 0.5);
      if (a <= 0.02) continue;
      if (q < 0.35) { c.globalAlpha = a; c.drawImage(s0[0], s0[1] + p.i * src, s0[2] + p.j * src, src, src, x - r / 2, y - r / 2, r + 0.6, r + 0.6); }
      if (q > 0.01) {                                      // 불씨 → 재
        c.globalAlpha = a * Math.min(1, q * 4); c.fillStyle = q < 0.3 ? '#ff9a3c' : q < 0.5 ? '#b0603a' : p.w > 0 ? '#a8a29a' : '#6e6862';
        c.fillRect(x - r / 2, y - r / 2, r, r);
      }
    }
    c.globalAlpha = 1;
  }

  // ---------- 증발자의 왕 ----------
  const TAKE_GAP = 900, SLAM_CD = 9000, SLAM_WARN = 1300, SLAM_R = 1.7;
  // 왕 둘레의 장비 위치. 무기만 오른손 쪽에 크게 떠 있고 나머지는 몸을 따라 돈다
  function orbit(mo, w) {
    if (w.slot === 'weapon') return { x: 66, y: -112 + Math.sin(G.now / 420) * 5, front: true, size: 72, rot: Math.sin(G.now / 600) * 0.14 };
    const rest = mo.ash.worn.filter(x => x.slot !== 'weapon'), i = Math.max(0, rest.indexOf(w)), a = G.now / 1500 + i / Math.max(1, rest.length) * Math.PI * 2;
    return { x: Math.cos(a) * 74, y: -84 + Math.sin(a) * 26 + Math.sin(G.now / 380 + i) * 3, front: Math.sin(a) > 0, size: 44 + Math.sin(a) * 8 };
  }
  // 입은 장비만큼 강해진다. 상한: 타격 +50%, 체력 +60%, AC -14, 보상 +80%
  function power(worn) {
    let dmg = 0, hp = 0, ac = 0, rw = 0, spd = 0;
    for (const w of worn) {
      const d = ITEMS[w.r.k], e = clamp(w.r.e, 0, 15), top = d.mythic ? 1 : 0; rw += 0.04 + e * 0.005 + top * 0.03;
      if (w.slot === 'weapon') dmg += 0.12 + e * 0.02 + top * 0.08; else if (isAcc(d)) { hp += 0.02; spd += 0.02; } else { ac += 1 + Math.floor(e / 4); hp += 0.03 + e * 0.004; }
    }
    return { dmg: Math.min(0.5, dmg), hp: Math.min(0.6, hp), ac: Math.min(14, ac), rw: Math.min(0.8, rw), spd: Math.min(0.1, spd) };
  }
  function applyPower(mo) {
    const b = MONS[KING], w = power(mo.ash.worn);
    mo.def = Object.assign({}, b, { name: '증발자의 왕 에르반', hp: Math.round(b.hp * (1 + w.hp)), ac: b.ac - w.ac, dmg: b.dmg.map(v => Math.round(v * (1 + w.dmg))), atk: Math.round(b.atk * (1 - w.spd)),
      exp: Math.round(b.exp * (1 + w.rw)), gold: b.gold.map(v => Math.round(v * (1 + w.rw))) });
    const add = mo.def.hp - mo.maxHp; if (add > 0) { mo.maxHp += add; mo.hp += add; }
  }
  function kingTick(m, mo) {
    const p = G.p, t = G.now, A = mo.ash || (mo.ash = { worn: [], queue: [], next: 0, slam: 0, engaged: false });
    if (A.light) { A.light.x = mo.x; A.light.y = mo.y; }
    if (!mo.target) { A.engaged = false; return; }
    if (!A.engaged) {                                     // 싸움이 시작될 때 기록을 읽어 새로 입을 장비를 정한다
      A.engaged = true; const have = new Set(A.worn.map(w => w.slot));
      A.queue = outfit(p).filter(w => !have.has(w.slot)); A.next = t + 300; A.slam = Math.max(A.slam, t + 6000);
      if (!A.worn.length && A.queue.length) {
        const top = A.queue.find(w => w.slot === 'weapon') || A.queue.reduce((a, b) => score(b.r) > score(a.r) ? b : a);
        msg('재가 바람을 타고 옥좌로 모여듭니다...', 'warn');
        msg(`에르반: "${itemName(recItem(top.r))}. 네가 욕심내다 버린 것이다. 내가 잘 쓰고 있지."`, 'rare');
        shake(8);
      }
    }
    if (A.queue.length && t >= A.next) {
      const w = A.queue.shift(); A.next = t + TAKE_GAP; w.at = t + 1100; A.worn.push(w); ashGather(mo, w); applyPower(mo);
      if (!A.light && m.lights) { A.light = { x: mo.x, y: mo.y, r: 4 }; m.lights.push(A.light); }
      msg(`증발자의 왕이 ${itemName(recItem(w.r))}을(를) 걸칩니다.`, 'warn');
    }
    // 재의 일격: 내가 잃은 무기가 하늘에서 떨어진다. 붉은 원에서 벗어나면 피할 수 있다
    const wp = A.worn.find(w => w.slot === 'weapon');
    if (wp && mo.target === p && t >= A.slam && t >= mo.stunUntil && !p.dead && tileDist(mo, p) <= 9) {
      A.slam = t + SLAM_CD; const n = mo.hp < mo.maxHp / 2 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const a = i * 3.1 + Math.random(), d = i ? 2.6 : 0;
        zones.push({ mo, map: m, x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: SLAM_R, t0: t + i * 220, icon: ITEMS[wp.r.k].icon });
      }
      if (!A.warned) { A.warned = 1; msg('붉은 원이 나타나면 벗어나세요! 잃어버린 무기가 떨어집니다.', 'warn'); }
      sfx('x8_curse', 0.35);
    }
  }
  const upd0 = updateMonster;
  updateMonster = function (m, mo, dt) { const r = upd0.apply(this, arguments); if (mo.key === KING && !mo.dead && G.p) kingTick(m, mo); return r; };
  function updateZones() {
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i]; if (z.map !== G.map || z.mo.dead) { zones.splice(i, 1); continue; }
      if (G.now < z.t0 + SLAM_WARN) continue;
      zones.splice(i, 1); const p = G.p; shake(10); sfx('powers_quake', 0.5);
      if (v3on()) {
        v3shape({ type: 'flash', x: z.x, y: z.y, z: 20, r: 80, col: 'rgba(255,130,60,1)', dur: 240 }); v3shape({ type: 'ring', x: z.x, y: z.y, r0: 0.3, r1: 2.3, col: '255,120,50', w: 7, dur: 460 });
        v3shape({ type: 'scorch', x: z.x, y: z.y, r: 1.5, dur: 2000 }); v3smoke(z.x, z.y, 6, 9, 'rgba(70,64,60,0.45)', { sp: 1.8 }); emberBurst(z.x, z.y, 10, 18);
      }
      if (!p.dead && Math.hypot(p.x - z.x, p.y - z.y) <= z.r) {
        let d = Math.round(rnd(z.mo.def.dmg[0], z.mo.def.dmg[1]) * 1.4); if (p.buffs.ironwall > G.now) d = Math.round(d * 0.7);
        damagePlayer(p, d, { def: { name: z.mo.def.name, ranged: 1 } });
      }
    }
  }
  function drawZones(c) {
    for (const z of zones) {
      const k = (G.now - z.t0) / SLAM_WARN; if (k < 0) continue; const s = toScreen(z.x, z.y), rx = z.r * TW / Math.SQRT2, ry = z.r * TH / Math.SQRT2;
      c.globalAlpha = 0.28; c.fillStyle = '#ff2010'; c.beginPath(); c.ellipse(s.x, s.y, rx, ry, 0, 0, 6.283); c.fill();
      c.globalAlpha = 0.4; c.beginPath(); c.ellipse(s.x, s.y, rx * Math.min(1, k), ry * Math.min(1, k), 0, 0, 6.283); c.fill();
      c.globalAlpha = 0.95; c.strokeStyle = '#ff5030'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(s.x, s.y, rx, ry, 0, 0, 6.283); c.stroke();
      if (k > 0.72) { const q = Math.min(1, (k - 0.72) / 0.28); c.globalAlpha = 0.5 + q * 0.5; drawIcon(c, z.icon, s.x, s.y - 40 - 420 * (1 - q * q), 96, 2.36); }
    }
    c.globalAlpha = 1;
  }

  // ---------- 그리기 연결 ----------
  function drawWorn(mo, sx, sy, front) {
    for (const w of mo.ash.worn) {
      if (G.now < w.at) continue; const q = orbit(mo, w), r = q.size * 0.8; if (q.front !== front) continue;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3;
      ctx.drawImage(v3glow(w.r.rf ? 'rgba(255,190,90,1)' : 'rgba(210,70,30,1)'), sx + q.x - r, sy + q.y - r, r * 2, r * 2); ctx.restore();
      ctx.save(); ctx.globalAlpha = front ? 1 : 0.75; drawIcon(ctx, ITEMS[w.r.k].icon, sx + q.x, sy + q.y, q.size, q.rot); ctx.restore();
    }
  }
  const isWorn = mo => mo.key === KING && !mo.dead && mo.ash && mo.ash.worn.length > 0;
  // 앞쪽 장비는 조명을 입힌 뒤에 그려야 붉은 조명에 묻히지 않는다
  const over0 = drawOverlays;
  drawOverlays = function (m) { for (const mo of m.mons) if (isWorn(mo)) { const s = toScreen(mo.x, mo.y); drawWorn(mo, s.x, s.y, true); } return over0.apply(this, arguments); };
  const mon0 = drawMonster;
  drawMonster = function (mo, sx, sy) {
    if (!isWorn(mo)) return mon0.apply(this, arguments);
    drawWorn(mo, sx, sy, false); mon0.apply(this, arguments);
    if (v3on() && Math.random() < 0.35) v3part({ x: mo.x + v3rand(-0.5, 0.5), y: mo.y + v3rand(-0.5, 0.5), z: v3rand(10, 120), vx: 0.35, vy: -0.35, vz: v3rand(20, 60), g: 0, life: v3rand(600, 1200), size: v3rand(2, 5), col: 'rgba(255,110,40,1)', kind: 'glow', drag: 0 });
  };
  const player0 = drawPlayer;
  drawPlayer = function (p) {
    player0.apply(this, arguments);
    if (p.d && p.d.ember && !p.dead && !p.invis && v3on() && Math.random() < 0.12) v3part({ x: p.x + v3rand(-0.35, 0.35), y: p.y + v3rand(-0.35, 0.35), z: v3rand(10, 80), vx: 0.2, vy: -0.2, vz: v3rand(20, 50), g: 0, life: v3rand(500, 1000), size: v3rand(2, 4), col: 'rgba(255,170,70,1)', kind: 'glow', drag: 0 });
  };
  const v30 = drawV3;
  drawV3 = function () {
    updateZones(); ctx.save(); ctx.globalCompositeOperation = 'source-over'; drawZones(ctx); ctx.restore();
    v30.apply(this, arguments);
    ctx.save(); ctx.globalCompositeOperation = 'source-over';
    for (let i = FX.length - 1; i >= 0; i--) { if (G.now - FX[i].t0 >= FX[i].dur || (FX[i].follow && FX[i].follow.dead)) FX.splice(i, 1); else drawAsh(ctx, FX[i]); }
    ctx.restore();
  };
  const map0 = changeMap;
  changeMap = function (id) { const from = G.map; const r = map0.apply(this, arguments); if (G.map !== from) { FX.length = 0; zones.length = 0; } return r; };

  // ---------- 되찾기 ----------
  const kill0 = killMonster;
  killMonster = function (mo) {
    const first = !mo.dead, A = mo.key === KING ? mo.ash : null, r = kill0.apply(this, arguments);
    if (!first || !A) return r;
    if (A.light) { const L = G.map.lights, i = L.indexOf(A.light); if (i >= 0) L.splice(i, 1); }
    if (!A.worn.length) return r;
    const p = G.p, s = state(p); s.c.kills++;
    const ids = A.worn.map(w => w.r.id), old = s.pick;
    s.pick = { n: (old ? old.n : 0) + 1, ids: [...new Set((old ? old.ids : []).concat(ids))] };
    for (const w of A.worn) emberBurst(mo.x, mo.y, 90, 6);
    msg('왕이 걸쳤던 장비가 재 속에서 다시 빛납니다. 하나를 되찾을 수 있습니다. (기록 창: R)', 'rare');
    questKill(p, KILL_KEY); saveGame();
    setTimeout(() => { if (G.p === p && !p.dead) UI.toggle('ash', true); }, 1600);
    return r;
  };
  function choices(s) { return s.pick ? s.pick.ids.map(id => s.rec.find(r => r.id === id)).filter(Boolean) : []; }
  function takeBack(p, id) {
    const s = state(p), r = choices(s).find(x => x.id === id); if (!r) return;
    const it = addReforged(p, r.k, r.e); if (!it) return;             // 가방이 가득 차면 권리는 그대로 남는다
    s.rec.splice(s.rec.indexOf(r), 1); s.c.back++; s.pick.n--; s.pick.ids = s.pick.ids.filter(x => x !== id);
    if (s.pick.n <= 0 || !choices(s).length) delete s.pick;
    msg(`${itemName(it)}을(를) 되찾았습니다! (${bonusText(ITEMS[it.key])})`, 'level');
    if (v3on()) V3FX.levelup(p); sfx('x8_bless', 0.6); saveGame(); UI.dirty();
  }

  // ---------- 의뢰 ----------
  const at = QUESTS.findIndex(q => q.id === 'c4b');
  QUESTS.splice(at + 1, 0, { id: 'c4c', name: '[4장] 증발자의 왕', desc: '강화에 실패해 증발한 내 장비를 걸친 에르반 처치 (기록 창: R)', mon: KILL_KEY, n: 1, lvl: 62,
    reward: { gold: 1000000, items: [['bew_scroll', 2], ['bea_scroll', 2], ['eacc_scroll', 2]].filter(([k]) => ITEMS[k]) } });

  // ---------- 기록 창 (R) ----------
  const RES = { ok: ['성공', '#9f9'], same: ['변화 없음', '#ccc'], down: ['하락', '#c9f'], gone: ['증발', '#ff9070'] };
  const when = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  let tab = 'rec';
  function row(r, right) {
    const e = el('div', 'srow'); e.innerHTML = `<span class="ib"><i class="ico" style="${iconStyle(ITEMS[r.k].icon)}"></i></span><span class="nm">${itemName(recItem(r))}<br><small class="dim">${when(r.t)} · ${WORLD[r.m] ? WORLD[r.m].name : ''}</small></span>`;
    e.onmouseenter = ev => showTip(ev, itemTip(recItem(r))); e.onmousemove = moveTip; e.onmouseleave = hideTip;
    if (right) e.appendChild(right); return e;
  }
  function renderAsh() {
    const p = G.p, s = state(p), w = $('#win-ash .body'); w.innerHTML = ''; const pick = choices(s), fit = outfit(p), pw = power(fit), pc = v => Math.round(v * 100);
    if (pick.length) {
      const b = el('div', 'ashpick', `<b>되찾을 장비를 ${s.pick.n}개 고르세요</b><br><small>고른 장비는 강화 수치 그대로 돌아오고 재련 효과가 붙습니다. 나머지는 왕이 계속 가지고 있습니다.</small>`);
      for (const r of pick) { const bt = el('button', 'hot', '되찾기'); bt.onclick = () => { hideTip(); takeBack(p, r.id); }; b.appendChild(row(r, bt)); }
      w.appendChild(b);
    }
    w.appendChild(el('div', 'ashsum', `강화 시도 <b>${s.c.tries}</b> · 성공 <b>${s.c.ok}</b> · 증발 <b>${s.c.gone}</b> · 되찾음 <b>${s.c.back}</b>`));
    const tabs = el('div', 'tabs');
    for (const [k, n] of [['rec', `증발한 장비 (${s.rec.length})`], ['log', '최근 강화']]) { const b = el('button', tab === k ? 'on' : '', n); b.onclick = () => { tab = k; renderAsh(); }; tabs.appendChild(b); }
    w.appendChild(tabs);
    const list = el('div', 'shoplist');
    if (tab === 'log') {
      if (!s.log.length) list.appendChild(el('div', 'dim small', '아직 강화 기록이 없습니다.'));
      for (const g of s.log) { const [n, col] = RES[g.r] || RES.same; list.appendChild(el('div', 'srow', `<span class="nm">${g.n}</span><span style="color:${col}">${n}${g.r === 'ok' || g.r === 'down' ? ` → ${g.e > 0 ? '+' : ''}${g.e}` : ''}</span><small class="dim">${when(g.t)}</small>`)); }
    } else if (!s.rec.length) list.appendChild(el('div', 'dim small', '증발한 장비가 없습니다. 강화에 실패해 장비가 증발하면 여기에 남고, 옥좌의 방의 에르반이 그것을 입고 나타납니다.'));
    else {
      list.appendChild(el('div', 'ashking', `에르반은 부위마다 가장 좋은 장비를 골라 <b>${fit.length}개</b>를 입습니다.<br>체력 +${pc(pw.hp)}% · 타격 +${pc(pw.dmg)}% · AC -${pw.ac} · 경험치와 골드 +${pc(pw.rw)}%`));
      const on = new Set(fit.map(f => f.r.id)), done = new Set();
      for (const f of fit) { list.appendChild(row(f.r, el('span', 'ashon', `왕이 착용 · ${SLOTS.find(x => x[0] === f.slot)[1]}`))); done.add(f.r.id); }
      for (const r of s.rec.slice().reverse()) if (!on.has(r.id) && !done.has(r.id)) list.appendChild(row(r));
      if (G.map.id !== THRONE) { const b = el('button', '', '옥좌의 방으로 이동'); b.title = '텔레포트 ' + teleFee(THRONE).toLocaleString() + ' 골드'; b.onclick = () => teleportTo(THRONE); list.appendChild(b); }
    }
    w.appendChild(list);
  }
  const render0 = UI.render;
  UI.render = function (id) { if (id === 'ash') return renderAsh(); return render0.apply(this, arguments); };
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || !G.started || G.p.dead || e.ctrlKey || e.metaKey || e.repeat) return; if (e.key.toLowerCase() === 'r' || e.key === 'ㄱ') UI.toggle('ash'); });
  const start0 = startGame;
  startGame = function (p) {
    const r = start0.apply(this, arguments);
    if (choices(state(p)).length) msg('증발자의 왕에게서 되찾을 장비를 아직 고르지 않았습니다. (기록 창: R)', 'rare');
    return r;
  };
  window.ASHKING = { state, outfit, power, takeBack, zones };
})();
