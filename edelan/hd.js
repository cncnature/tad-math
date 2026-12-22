// ============================================================
// 에델란 연대기 — 고해상도 그림 층 (Magnific AI로 만든 몬스터·바닥·효과)
// game.js 다음에 읽힌다. 그림이 아직 안 왔으면 원래 그림으로 그린다.
// ============================================================
(function () {
  const BASE = 'assets/hd/';
  const IMGS = {};
  function img(name) {
    if (IMGS[name]) return IMGS[name].ok ? IMGS[name].el : null;
    const el = new Image(); const rec = { el, ok: false }; IMGS[name] = rec;
    el.onload = () => { rec.ok = true; }; el.src = BASE + name + '.webp';
    return null;
  }
  // 필터 입힌 그림 캐시 (색 바꾼 몬스터, 맞을 때 흰 번쩍임)
  const TC = {};
  function filtered(name, filter) {
    const el = img(name); if (!el) return null; if (!filter) return el;
    const k = name + '|' + filter; if (TC[k]) return TC[k];
    const c = document.createElement('canvas'); c.width = el.naturalWidth; c.height = el.naturalHeight;
    const x = c.getContext('2d'); x.filter = filter; x.drawImage(el, 0, 0); TC[k] = c; return c;
  }

  // ---------- 몬스터 ----------
  const MON = {
    orc: 'orc', orc_archer: 'orc_archer', orc_elite: 'orc_elite', orc_heavy: 'orc_heavy',
    spider: 'spider', spider_large: 'spider', spider_giant: 'spider_giant', slime: 'slime', troll: 'troll',
    werebear: 'werebear', werebear_w: ['werebear', 'grayscale(0.7) brightness(1.35) hue-rotate(170deg) saturate(0.6)'], demon: 'demon',
    antlion_small: 'ant', antlion: 'ant_soldier', antlion_armored: 'ant_queen', fire_ant: 'ant_fire',
    ice_ant: ['ant', 'grayscale(0.4) sepia(0.4) hue-rotate(170deg) saturate(2.2) brightness(1.3)'],
    goblin: 'goblin', goblin_runner: 'goblin_spear', goblin_elite_runner: 'goblin_elite', goblin_elite: 'goblin_elite',
    zombie: 'zombie', zombie_dark: 'wraith', cursed_grave: 'grave', hobgoblin: 'hobgoblin', hobgoblin_archer: 'hob_archer',
    minotaur: 'minotaur', skeleton: 'skeleton', skeleton_weak: 'skeleton', skeleton_archer: 'skel_archer',
    skeleton_mage: 'skel_mage', skeleton_mage_boss: 'lich', skeleton_mage_high_boss: 'lich', skeleton_knight_boss: 'death_knight',
    wyvern: 'wyvern', wyvern_air: 'wyvern', wyvern_water: ['wyvern', 'hue-rotate(150deg) saturate(1.3)'], wyvern_fire: 'dragon',
    hd_wolf: 'wolf', hd_wolf_brown: ['wolf', 'sepia(0.8) saturate(1.4) brightness(0.9)'], hd_wolf_black: ['wolf', 'brightness(0.45) saturate(0.5)'],
    hd_wolf_red: ['wolf', 'sepia(1) hue-rotate(-30deg) saturate(3) brightness(0.9)'], hd_wolf_arctic: ['wolf', 'brightness(1.3) saturate(0.4)'],
    hd_knight_green: ['dark_knight', 'sepia(1) hue-rotate(50deg) saturate(2.5) brightness(0.8)'], hd_knight_red: 'dark_knight',
    hd_knight_black: ['dark_knight', 'brightness(0.6) saturate(0.7)'], hd_knight_gold: ['dark_knight', 'sepia(1) saturate(3.5) brightness(1.15)'],
    hd_skeleton: 'skeleton', hd_skeleton_ivory: ['skeleton', 'grayscale(0.6) sepia(0.35) brightness(1.4)'], hd_skeleton_ash: ['skeleton', 'grayscale(0.9) brightness(0.95)'],
    hd_skeleton_charred: ['skeleton', 'brightness(0.6) saturate(0.7)'], hd_skeleton_jade: ['skeleton', 'sepia(1) hue-rotate(50deg) saturate(2.5) brightness(0.8)'],
    hd_zombie: 'zombie',
  };
  // 몬스터 키 → 이름에 맞는 그림 [그림, 색(없으면 정의 색 사용, null이면 원색)]
  const KEY2D = {
    sand_crab: ['crab', null], scorpion: ['scorpion', null], gargoyle: ['gargoyle', null], stone_giant: ['golem', null],
    giant_king: ['golem', 'sepia(0.6) hue-rotate(-25deg) saturate(1.8) brightness(0.9)'], canyon_ogre: ['ogre', null], canyon_sling: ['hob_archer', 'brightness(0.8) sepia(0.3)'],
    mummy: ['mummy', null], shade: ['shade', null], antlion: ['antlion', null], sand_tyrant: ['antlion', 'sepia(0.8) saturate(2.2) brightness(1.15)'],
    goblin: ['goblin', null], goblin_scout: ['goblin', 'hue-rotate(160deg) saturate(1.3)'], gob_spear: ['goblin_spear', null], pirate_gob: ['goblin_spear', 'hue-rotate(180deg) saturate(0.9)'],
    gob_shaman: ['goblin', 'hue-rotate(250deg) saturate(1.3)'], gob_raider: ['goblin_elite', null], goblin_elite: ['goblin_elite', null], goblin_lord: ['goblin_elite', 'sepia(0.5) hue-rotate(-30deg) saturate(2) brightness(0.95)'],
    hobgoblin: ['hobgoblin', null], hob_archer: ['hob_archer', null], minotaur: ['minotaur', null],
    worker_ant: ['ant', null], ant_small: ['ant', null], soldier_ant: ['ant_soldier', null], ant_queen: ['ant_queen', null], karnya: ['ant_queen', 'grayscale(0.7) brightness(0.9) contrast(1.2)'],
    fire_ant: ['ant_fire', null], lava_ant: ['ant_fire', 'saturate(1.5) brightness(1.1)'], bog_ant: ['ant_fire', 'hue-rotate(90deg) saturate(1.2) brightness(0.9)'],
    frost_ant: ['ant', 'grayscale(0.4) sepia(0.4) hue-rotate(170deg) saturate(2.2) brightness(1.3)'],
    wyvernling: ['wyvern', 'hue-rotate(150deg) saturate(1.3)'], wyvern_w: ['wyvern', 'hue-rotate(150deg) saturate(1.3)'], wyvern: ['wyvern', null],
    wind_wyvern: ['wyvern', 'grayscale(0.6) hue-rotate(170deg) brightness(1.2)'], virga: ['wyvern', 'hue-rotate(230deg) saturate(1.4) brightness(0.85)'],
    young_drake: ['dragon', null], wyvern_f: ['dragon', 'brightness(0.95)'], fire_dragon: ['dragon', 'saturate(1.3) contrast(1.1)'],
    frost_wyrm: ['dragon', 'grayscale(1) sepia(0.5) hue-rotate(170deg) saturate(2) brightness(1.35)'],
    skel_mage: ['skel_mage', null], ice_mage: ['skel_mage', undefined], fire_mage: ['skel_mage', undefined],
    orc_grunt: ['orc', null], orc_archer: ['orc_archer', null], orc_elite: ['orc_elite', null], orc_heavy: ['orc_heavy', null], orc_chief: ['orc_elite', 'sepia(0.5) hue-rotate(-30deg) saturate(2) brightness(0.9)'],
    living_armor: ['dark_knight', 'grayscale(0.8) brightness(1.15)'], flame_knight: ['death_knight', 'sepia(0.6) hue-rotate(-30deg) saturate(2.4) brightness(1.05)'], bone_knight: ['death_knight', null],
    temple_guard: ['dark_knight', 'sepia(1) saturate(2.6) brightness(1.1)'], temple_lord: ['death_knight', 'sepia(1) saturate(2.6) brightness(1.15)'], dark_skel: ['death_knight', 'brightness(0.7) hue-rotate(200deg)'],
    zombie: ['zombie', null], swamp_ghoul: ['zombie', 'hue-rotate(60deg) saturate(1.3) brightness(0.9)'], ice_zombie: ['zombie', 'grayscale(0.5) hue-rotate(170deg) saturate(1.6) brightness(1.2)'], zombie_dark: ['wraith', null],
    green_knight: ['dark_knight', 'sepia(1) hue-rotate(50deg) saturate(2.5) brightness(0.85)'], red_knight: ['dark_knight', null], dark_knight: ['dark_knight', 'brightness(0.6) saturate(0.7)'],
    gold_knight: ['dark_knight', 'sepia(1) saturate(3.5) brightness(1.15)'],
    wraith_mage: ['lich', undefined], high_priest: ['lich', undefined], archmage: ['lich', undefined], noktar: ['lich', null],
  };
  ['crab', 'scorpion', 'gargoyle', 'golem', 'ogre', 'mummy', 'shade', 'antlion'].forEach(n => img('mon_' + n));
  // 종족별 몸 크기 (사람 = 1). 예전 스프라이트 크기 대신 이걸로 키를 정한다
  const BODY = { m_spider: 0.75, m_dragon: 0.85, m_wolf: 0.92, m_bandit: 1.05, m_lich: 1.05, m_orcboss: 1.12, mon_lich: 1.1, mon_orc: 1.1, mon_orc_archer: 1.05, mon_orc_elite: 1.12, mon_orc_heavy: 1.18, mon_dark_knight: 1.08, mon_death_knight: 1.12, mon_zombie: 1.0, mon_wraith: 1.05, mon_skel_mage: 1.0,
    mon_spider: 0.72, mon_spider_giant: 0.8, mon_ant: 0.6, mon_ant_soldier: 0.66, mon_ant_queen: 0.85, mon_ant_fire: 0.62, mon_antlion: 0.7, mon_crab: 0.62, mon_scorpion: 0.68,
    mon_slime: 0.55, mon_wyvern: 0.85, mon_dragon: 1, mon_gargoyle: 0.85, mon_golem: 1.3, mon_ogre: 1.25, mon_troll: 1.2, mon_werebear: 1.15, mon_minotaur: 1.2, mon_demon: 1.05,
    mon_grave: 0.8, mon_goblin: 0.8, mon_goblin_spear: 0.82, mon_goblin_elite: 0.9, mon_wolf: 0.78 };
  const SC_NORM = { wyvern: 0.6, wyvern_air: 0.6, wyvern_water: 0.6, wyvern_fire: 0.7 };
  function monH(mo, model) {
    const sc = (mo.def.sc || 1) / (SC_NORM[mo.def.spr0 || mo.def.spr] || 1);
    const f = mo.boss ? Math.max(1.4, Math.min(1.6, sc)) : Math.max(0.85, Math.min(1.2, sc));
    return 92 * CHAR_SCALE * (BODY[model] || 1) * f * (mo.golden ? 1.15 : 1);
  }
  window.HD_MONH = monH;
  // 원래 스프라이트 키 → [그림, 기본 색] (몬스터 정의의 tint는 hd 기본색이 있으면 그것을 쓴다)
  function monHd(spr0, sprNow, tint) {
    let e = MON[spr0] || MON[sprNow]; if (!e) return null;
    if (typeof e === 'string') return { name: 'mon_' + e, tint: (spr0 && spr0.startsWith('hd_')) ? null : tint };
    return { name: 'mon_' + e[0], tint: e[1] };
  }
  const FACE = {};   // 개체별 마지막 좌우 방향
  function faceRight(ent, dir) {
    if (dir === 4 || dir === 5 || dir === 6) FACE[ent.uid || ent.id || 0] = 1;
    else if (dir === 0 || dir === 1 || dir === 2) FACE[ent.uid || ent.id || 0] = 0;
    return FACE[ent.uid || ent.id || 0] === 1;
  }
  function baseHeight(sprKey) {
    const sp = ASSET_DATA.spr[sprKey]; if (!sp) return 70;
    const a = sp.anims.stance || Object.values(sp.anims)[0]; if (!a) return 70;
    const fr = a.f[0][7] || a.f[0][0]; return fr ? fr[5] : 70;
  }
  function drawHd(ent, hd, an, sx, sy, scale, extraFilter, alpha) {
    const el = filtered(hd.name, [hd.tint, extraFilter].filter(Boolean).join(' ') || null); if (!el) return false;
    const right = faceRight(ent, ent.dir);
    let H = hd.H || Math.max(42 * CHAR_SCALE, baseHeight(ent.sprKey) * scale * 1.05);
    if (ent.boss && !hd.H) H *= 1.08;
    const Wd = H * el.width / el.height;
    const t = an.t, nm = an.name;
    let ox = 0, oy = 0, rot = 0, sxk = 1, syk = 1, flash = 0;
    const dur = Math.max(120, animDuration(ent.sprKey, nm) || 400);
    const k = Math.min(1, Math.max(0, t / dur));
    if (nm === 'run') { const ph = t / 95; oy = -Math.abs(Math.sin(ph)) * 5; rot = Math.sin(ph) * 0.05; }
    else if (nm === 'swing' || nm === 'shoot' || nm === 'cast' || nm === 'power') {
      const lung = Math.sin(k * Math.PI); ox = (right ? 1 : -1) * lung * 12; oy = lung * 3; rot = (right ? 1 : -1) * lung * 0.1; sxk = 1 + lung * 0.06; syk = 1 - lung * 0.05;
      if (nm === 'cast') { ox = 0; rot = 0; syk = 1 + lung * 0.06; }
    } else if (nm === 'hit') { ox = Math.sin(t * 0.09) * 4 * (1 - k); flash = 0.35 * (1 - k); }
    else if (nm === 'die') { const d = Math.min(1, t / 500); rot = (right ? 1 : -1) * d * 1.25; oy = d * H * 0.18; syk = 1 - d * 0.15; }
    else { const b = Math.sin((t + (ent.uid || 0) * 131) / 420); syk = 1 + b * 0.018; sxk = 1 - b * 0.008; }
    const c = ctx;
    // 그림자
    if (nm !== 'die' || t < 600) { c.save(); c.globalAlpha = (alpha === undefined ? 1 : alpha) * 0.28; c.fillStyle = "#000"; const shw = Math.min(Wd * 0.3, H * 0.42); c.beginPath(); c.ellipse(sx, sy + 2, shw, shw * 0.32, 0, 0, 7); c.fill(); c.restore(); }
    c.save();
    if (alpha !== undefined && alpha < 1) c.globalAlpha = alpha;
    c.translate(sx + ox, sy + 4 + oy); c.rotate(rot); c.scale((right ? -1 : 1) * sxk, syk);
    c.drawImage(el, -Wd / 2, -H, Wd, H);
    if (flash > 0) { const w = filtered(hd.name, 'brightness(0) invert(1)'); if (w) { c.globalAlpha = flash * (alpha === undefined ? 1 : alpha); c.globalCompositeOperation = 'lighter'; c.drawImage(w, -Wd / 2, -H, Wd, H); } }
    c.restore();
    return true;
  }
  const _drawMonster = drawMonster;
  drawMonster = function (mo, sx, sy) {
    const k2 = KEY2D[mo.key] && img('mon_' + KEY2D[mo.key][0]) ? KEY2D[mo.key] : null;
    const m3 = !k2 && window.HD3D_MON && window.HD3D_MON(mo);
    if (m3 && sheet3d(m3[0])) { let an3 = actAnim(mo); let al3; if (mo.dead && G.now > mo.removeAt - 1500) al3 = Math.max(0, (mo.removeAt - G.now) / 1500); if (mo.stunUntil > G.now) al3 = 0.85;
      const gold = mo.golden ? 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.35)' : null; const H3h = monH(mo, m3[0]);
      draw3d(m3[0], mo, sx, sy, H3h, gold || [m3[1], ((mo.def.spr0 || '').startsWith('hd_') || MON3D_KEY[mo.key]) ? null : mo.def.tint].filter(Boolean).join(' ') || null, al3, an3.name === 'hit' ? 0.35 * (1 - Math.min(1, an3.t / 140)) : 0);
      if (mo.boss && !mo.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,40,20,0.12)'; ctx.beginPath(); ctx.ellipse(sx, sy, 60 * monScale(mo) / 1.3, 28 * monScale(mo) / 1.3, 0, 0, 7); ctx.fill(); ctx.restore(); }
      return; }
    const hd = k2 ? { name: 'mon_' + k2[0], tint: k2[1] === undefined ? mo.def.tint : k2[1] } : monHd(mo.def.spr0, mo.def.spr, mo.def.tint); if (!hd) return _drawMonster(mo, sx, sy);
    hd.H = monH(mo, hd.name) * (mo.boss ? 1 : 1);
    let an = actAnim(mo); if (mo.hsT && G.now < mo.hsT + 90) { if (!mo.hsF || mo.hsF.k !== mo.hsT) mo.hsF = { k: mo.hsT, an }; an = mo.hsF.an; } let alpha;
    if (mo.dead && G.now > mo.removeAt - 1500) alpha = Math.max(0, (mo.removeAt - G.now) / 1500);
    if (mo.stunUntil > G.now) alpha = 0.85;
    const gold = mo.golden ? 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.35)' : null;
    if (!drawHd(mo, gold ? { name: hd.name, tint: null, H: hd.H } : hd, an, sx, sy, monScale(mo), gold, alpha)) return _drawMonster(mo, sx, sy);
    if (mo.boss && !mo.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,40,20,0.12)'; ctx.beginPath(); ctx.ellipse(sx, sy, 60 * monScale(mo) / 1.3, 28 * monScale(mo) / 1.3, 0, 0, 7); ctx.fill(); ctx.restore(); }
    if (mo.golden && !mo.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,200,40,${0.18 + 0.1 * Math.sin(G.now / 150)})`; ctx.beginPath(); ctx.ellipse(sx, sy, 50, 24, 0, 0, 7); ctx.fill(); ctx.restore(); }
  };
  // 펫도 같은 그림으로
  const _drawAlly = drawAlly;
  drawAlly = function (a, sx, sy) {
    if (a.dead || !a.ref || a.ref.kind !== 'pet') return _drawAlly(a, sx, sy);
    const sp = a.ref.sp; let key = sp.spr;
    if (/늑대|흑랑/.test(sp.name || '')) key = { '흑랑': 'hd_wolf_black', '갈색 늑대': 'hd_wolf_brown', '붉은 늑대': 'hd_wolf_red', '설원 늑대': 'hd_wolf_arctic' }[sp.name] || 'hd_wolf';
    const hd = monHd(key, sp.spr, sp.tint); if (!hd || !img(hd.name)) return _drawAlly(a, sx, sy);
    // 등급 고리는 원래 함수로 (그림만 빼고)
    const keep = a.sprKey; a.sprKey = '__none__'; _drawAlly(a, sx, sy); a.sprKey = keep;
    drawHd(a, hd, actAnim(a), sx, sy, (sp.sc || 0.9) * CHAR_SCALE, null);
  };
  Object.keys(MON).forEach(k => { const e = MON[k]; img('mon_' + (typeof e === 'string' ? e : e[0])); });

  // ---------- 바닥 ----------
  const GTX = { 0: 'meadow', 1: 'meadow', 2: 'cavedirt', 4: 'cobble', 5: 'dungeon', 6: 'canyon', 7: 'cavedirt', 9: 'beach' };
  // 필드·던전마다 전용 바닥 (g_*: Magnific 생성 테마 바닥, 이미 색이 맞춰져 있어 테마 색조를 덧입히지 않는다)
  const D = (t, extra) => Object.assign({ 2: t, 5: t, 7: t }, extra || {});
  const F = (t, extra) => Object.assign({ 0: t, 1: t }, extra || {});
  const THEME_GT = {
    town: F('meadow', { 2: 'g_road', 4: 'g_town' }), plains: F('g_plains', { 2: 'g_road', 4: 'g_town' }),
    forest: F('g_forest', { 2: 'g_road' }), ash: F('g_ash', { 2: 'g_ash', 4: 'g_ash', 7: 'g_ash', 9: 'g_ash', 6: 'g_canyon' }),
    isle: F('g_isle', { 2: 'g_isle', 9: 'g_shore' }), fort: F('g_fort', { 2: 'g_fort', 4: 'g_road', 6: 'g_canyon' }),
    swamp: F('g_swamp', { 2: 'g_swamp' }), desert: F('g_desert', { 2: 'g_desert', 9: 'g_desert', 6: 'g_canyon' }),
    canyon: F('g_canyon', { 2: 'g_canyon', 6: 'g_canyon', 9: 'g_desert' }), snow: F('g_snow', { 2: 'g_snow', 6: 'g_snow', 9: 'g_snow' }),
    valley: F('g_valley', { 2: 'g_valley', 4: 'g_valley', 7: 'g_valley', 9: 'g_valley', 6: 'g_canyon' }), orcwood: F('g_orcwood', { 2: 'g_orcwood' }),
    cave: D('g_crystal', { 6: 'g_cave', 0: 'g_cave', 1: 'g_cave' }), crypt: D('g_crypt', { 4: 'g_crypt' }), antnest: D('g_antnest', { 6: 'g_antnest' }),
    tower: D('g_tower', { 4: 'g_tower' }), lava: D('g_lava', { 6: 'g_lava', 0: 'g_lava', 1: 'g_lava' }), temple: D('g_temple', { 4: 'g_temple' }),
    // 1단계(v7.6) 새 테마
    redband: F('g_orcwood', { 2: 'g_redsash', 4: 'g_road', 5: 'g_fort', 6: 'g_canyon', 7: 'g_redsash', 9: 'g_redsash' }),
    ruin: F('g_ash', { 2: 'g_castle', 4: 'g_castle', 5: 'g_castle', 6: 'g_valley', 7: 'g_castle', 9: 'g_ash' }),
    throne: D('g_throne', { 4: 'g_throne' }), nest: F('g_dragonnest', { 2: 'g_dragonnest', 4: 'g_dragonnest', 6: 'g_lava', 7: 'g_dragonnest', 9: 'g_ash' }),
    spider: D('g_spider', { 6: 'g_cave' }), abyss: D('g_abyss', { 6: 'g_abyss', 4: 'g_abyss' }),
  };
  const MAP_GT = {
    market: D('g_market', { 4: 'g_market' }),
    redband_plain: F('g_redsash', { 2: 'g_redsash', 4: 'g_road', 5: 'g_fort', 6: 'g_canyon', 7: 'g_redsash', 9: 'g_redsash' }),
    silver: F('g_silversnow', { 2: 'g_silversnow', 6: 'g_snow', 9: 'g_snow' }),
    castle_crypt: D('g_royaltomb', { 4: 'g_royaltomb' }),
    nest2: D('g_dragonnest', { 6: 'g_dragonnest', 0: 'g_dragonnest', 1: 'g_dragonnest' }),
  };
  ['town', 'plains', 'forest', 'ash', 'crystal', 'crypt', 'isle', 'antnest', 'fort', 'swamp', 'desert', 'canyon', 'snow', 'tower', 'valley', 'lava', 'temple', 'orcwood', 'spider', 'abyss', 'market', 'road', 'shore', 'cave', 'redsash', 'silversnow', 'castle', 'royaltomb', 'throne', 'dragonnest'].forEach(n => img('g_' + n));
  ['meadow', 'forest', 'swamp', 'dunes', 'canyon', 'snow', 'lava', 'marble', 'dungeon', 'cavedirt', 'cobble', 'beach'].forEach(n => img('ground_' + n));
  const PAT = {};
  const GADJ = { dunes: 'saturate(0.7) brightness(0.82)', canyon: 'saturate(0.8) brightness(0.85)', beach: 'brightness(0.9)', snow: 'brightness(0.92)' };
  function pattern(name, tint) {
    const k = name + '|' + (tint || ''); if (PAT[k]) return PAT[k];
    const el = filtered(name.startsWith('g_') ? name : 'ground_' + name, tint); if (!el) return null;
    return (PAT[k] = ctx.createPattern(el, 'repeat'));
  }
  let paths = null;
  window.HDG = {
    begin(m) {
      if (!window.HD_GROUND_ON) return null;
      const over = MAP_GT[m.id] || THEME_GT[m.theme] || {}; paths = {};
      const tint0 = (typeof THEME_TINT !== 'undefined' && THEME_TINT[m.theme]) || null;
      return (i, x, y) => {
        const g = m.g[i]; if (g === 3 || g === 8) return false;
        const tx = over[g] || GTX[g]; if (!tx) return false;
        let p = pattern(tx, tx.startsWith('g_') ? null : ([tint0, GADJ[tx]].filter(Boolean).join(' ') || null));
        if (!p && tx.startsWith('g_')) { const f = GTX[g]; p = f && pattern(f, [tint0, GADJ[f]].filter(Boolean).join(' ') || null); }
        if (!p) return false;
        let P = paths[tx]; if (!P) P = paths[tx] = { p, path: new Path2D() };
        const s = toScreen(x, y);   // 칸의 위쪽 꼭짓점
        P.path.moveTo(s.x, s.y - 0.5); P.path.lineTo(s.x + TW / 2 + 0.5, s.y + TH / 2); P.path.lineTo(s.x, s.y + TH + 0.5); P.path.lineTo(s.x - TW / 2 - 0.5, s.y + TH / 2); P.path.closePath();
        return true;
      };
    },
    end() {
      if (!paths) return; const o = toScreen(0, 0); const K = 128;   // 텍스처 512px = 4칸
      for (const tx in paths) {
        const P = paths[tx]; P.p.setTransform(new DOMMatrix([TW / 2 / K, TH / 2 / K, -TW / 2 / K, TH / 2 / K, o.x, o.y]));
        ctx.fillStyle = P.p; ctx.fill(P.path);
      }
      paths = null;
    },
  };
  window.HD_GROUND_ON = true;

  // ---------- 효과 ----------
  const FXN = ['slash', 'claw', 'arrow', 'fireball', 'explode', 'frost', 'lightning', 'shadow', 'heal', 'buff', 'rune', 'shield', 'icespear', 'orb_blue', 'orb_red', 'levelup'];
  FXN.forEach(n => img('fx_' + n));
  const S = () => CHAR_SCALE;
  // kind: burst(가운데서 터짐) / ground(바닥에서 솟음) / follow(몸에 붙는 버프) / circle(바닥 마법진) / slash / claw
  const FXMAP = {
    blast: ['explode', 'burst', 120], hd_fire_burst: ['explode', 'burst', 130], quake: ['explode', 'burst', 150], fireball: ['explode', 'burst', 110],
    hd_frost_burst: ['frost', 'burst', 120], freeze: ['frost', 'burst', 115], icicle: ['frost', 'burst', 95],
    lightning: ['lightning', 'burst', 140], hd_energy: ['lightning', 'burst', 110], spark_blue: ['orb_blue', 'burst', 80], plasmaball: ['lightning', 'burst', 100],
    hd_shadow: ['shadow', 'burst', 120], dark_mist: ['shadow', 'burst', 115],
    heal: ['heal', 'ground', 150], spark_green: ['heal', 'ground', 130], sparkle: ['buff', 'ground', 140], spark_red: ['buff', 'ground', 130], spark_orange: ['buff', 'ground', 130], channel: ['buff', 'ground', 140],
    runes: ['rune', 'circle', 130], runes_blue: ['rune', 'circle', 140], hd_portal: ['rune', 'circle', 160],
    shield: ['shield', 'ground', 120], immunity: ['shield', 'ground', 125], hd_level_up: ['levelup', 'ground', 230],
    cleave: ['slash', 'slash', 150], hd_slash: ['slash', 'slash', 105], hd_claw: ['claw', 'claw', 85],
  };
  const TINTFX = { spark_red: 'hue-rotate(-40deg) saturate(1.6)', spark_orange: 'hue-rotate(-15deg)', runes: 'hue-rotate(-150deg) saturate(1.2)', spark_green: null, hd_portal: 'hue-rotate(60deg)', icicle: null };
  const SXI = {}, SXT = {};
  function sxSheet(n) { let r = SXI[n]; if (!r) { r = SXI[n] = { el: new Image(), ok: false }; r.el.onload = () => r.ok = true; r.el.src = 'assets/hd3d/' + n + '.webp'; } return r.ok ? r.el : null; }
  function tintSX(n, el, f) { const k = n + f; if (SXT[k]) return SXT[k]; const c = document.createElement('canvas'); c.width = el.width; c.height = el.height; const x = c.getContext('2d'); x.filter = f; x.drawImage(el, 0, 0); return (SXT[k] = c); }
  ['sx_explode', 'sx_frost', 'sx_shadow', 'sx_lightning', 'sx_heal', 'sx_buff', 'sx_levelup', 'sx_slash', 'sx_claw'].forEach(sxSheet);
  window.HDFX_fx = function (f, s) {
    const d = FXMAP[f.key]; if (!d) return false;
    const SXN = { explode: 'sx_explode', frost: 'sx_frost', shadow: 'sx_shadow', lightning: 'sx_lightning', heal: 'sx_heal', buff: 'sx_buff', levelup: 'sx_levelup', slash: 'sx_slash', claw: 'sx_claw' }[d[0]];
    const SX = SXN && sxSheet(SXN);
    if (SX) {
      const k = Math.min(0.999, (G.now - f.t0) / (f.dur || 500)); if ((G.now - f.t0) >= (f.dur || 500)) return true;
      const fi = Math.floor(k * 10), sc = (f.scale || 1) * S(), sz = d[2] * sc * (d[1] === 'ground' ? 1.5 : 1.35);
      const el = f.tint ? tintSX(SXN, SX, f.tint) : SX; const c = ctx; c.save(); c.globalCompositeOperation = 'lighter';
      let y = s.y - (f.dz || 0) - (d[1] === 'ground' ? sz * 0.32 : 38 * S());
      c.translate(s.x, y); if (d[1] === 'slash') c.rotate((f.ang === undefined ? 0 : f.ang) + (f.flip ? Math.PI : 0) * 0);
      if (d[1] === 'slash' && f.flip) c.scale(1, -1);
      c.drawImage(el, fi * 192, 0, 192, 192, -sz / 2, -sz / 2, sz, sz); c.restore(); return true;
    }
    const el = filtered('fx_' + d[0], f.tint || TINTFX[f.key] || null); if (!el) return false;
    const k = Math.min(1, (G.now - f.t0) / (f.dur || 500)); if (k >= 1) return true;
    const sc = (f.scale || 1) * S(); const base = d[2] * sc; const asp = el.width / el.height;
    const c = ctx; c.save(); c.globalCompositeOperation = 'lighter';
    let w, h, x = s.x, y = s.y - (f.dz || 0), a = 1;
    if (d[1] === 'burst') {
      const g = 0.55 + 0.6 * (1 - Math.pow(1 - k, 3)); h = base * g; w = h * asp; a = k < 0.15 ? k / 0.15 : 1 - Math.pow((k - 0.15) / 0.85, 1.6);
      c.globalAlpha = Math.max(0, a); c.drawImage(el, x - w / 2, y - 38 * S() - h / 2, w, h);
    } else if (d[1] === 'ground') {
      h = base * (0.85 + 0.15 * Math.sin(k * Math.PI)); w = h * asp; a = k < 0.15 ? k / 0.15 : k > 0.7 ? (1 - k) / 0.3 : 1;
      c.globalAlpha = Math.max(0, a); c.drawImage(el, x - w / 2, y + 10 - h, w, h);
    } else if (d[1] === 'circle') {
      w = base * (0.8 + 0.25 * k); h = w / asp; a = k < 0.2 ? k / 0.2 : k > 0.7 ? (1 - k) / 0.3 : 1;
      c.globalAlpha = Math.max(0, a); c.translate(x, y); c.drawImage(el, -w / 2, -h / 2, w, h);
    } else if (d[1] === 'slash') {
      const ang = f.ang === undefined ? -0.4 : f.ang; h = base; w = h * asp;
      a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8; c.globalAlpha = Math.max(0, a);
      c.translate(x, y - 40 * S()); c.rotate(ang + (k - 0.5) * 1.1 * (f.flip ? -1 : 1)); if (f.flip) c.scale(1, -1);
      c.drawImage(el, -w * 0.7, -h / 2, w, h);
    } else { // claw
      h = base * (0.7 + 0.4 * Math.min(1, k * 3)); w = h * asp; a = 1 - k; c.globalAlpha = Math.max(0, a);
      c.translate(x, y - 40 * S()); c.rotate(f.ang || 0); c.drawImage(el, -w / 2, -h / 2, w, h);
    }
    c.restore(); return true;
  };
  const PROJ = { arrows: ['arrow', 74, true], fireball: ['fireball', 96, true], icicle: ['icespear', 82, true], plasmaball: ['orb_blue', 46, false], spark_red: ['orb_red', 46, false], spark_blue: ['orb_blue', 44, false] };
  window.HDFX_proj = function (pr, s) {
    const d = PROJ[pr.fx]; if (!d) return false; const el = img('fx_' + d[0]); if (!el) return false;
    const tg = pr.tg || pr; const t = toScreen(tg.x, tg.y); const ang = Math.atan2(t.y - s.y, t.x - s.x);
    const c = ctx; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(s.x, s.y - 40 * S());
    if (d[2]) { const w = d[1] * S(), h = w * el.height / el.width; c.rotate(ang); c.drawImage(el, -w * 0.75, -h / 2, w, h); }
    else { const w = d[1] * S() * (1 + 0.08 * Math.sin(G.now / 60)); c.rotate(G.now / 120); c.drawImage(el, -w / 2, -w / 2, w, w); }
    c.restore(); return true;
  };
  // 근접 타격 효과: 칼질(플레이어·동료) / 할퀴기(몬스터)
  const SLASH_TINT = { '': null, '90,170,255': null, '190,110,255': 'hue-rotate(60deg) saturate(1.4)', '255,210,90': 'hue-rotate(175deg) saturate(1.6) brightness(1.1)', '255,70,50': 'hue-rotate(140deg) saturate(2)' };
  function slashAt(from, to, key) {
    const a = toScreen(from.x, from.y), b = toScreen(to.x, to.y); const ang = Math.atan2(b.y - a.y, b.x - a.x);
    try { sfx(key === 'hd_claw' ? 'hd_claw' : 'hd_sword', key === 'hd_claw' ? 0.45 : 0.4); } catch (e) { }
    G.fx.push({ key, x: to.x, y: to.y, t0: G.now, dur: key === 'hd_claw' ? 320 : 280, scale: 1, dir: 0, ang: key === 'hd_claw' ? ang * 0.3 : ang, flip: Math.random() < 0.5, tint: key === 'hd_slash' && from === G.p ? SLASH_TINT[(window.HD_ENCH_TINT && window.HD_ENCH_TINT(G.p)) || ''] : null, scale: key === 'hd_slash' && from === G.p && window.HD_ENCH_TINT && window.HD_ENCH_TINT(G.p) ? 1.25 : 1 });
  }
  const _rph = resolvePlayerHit;
  resolvePlayerHit = function (p, mo, arrow, mult, forceHit) {
    const hp = mo && mo.hp; const r = _rph.apply(this, arguments);
    if (mo && mo.hp < hp) { if (!arrow) slashAt(p, mo, 'hd_slash');
      const an = actAnim(p); p.hsT = G.now; p.hsA = an.t; mo.hsT = G.now;
      const big = (hp - mo.hp) > (mo.maxHp || 100) * 0.15 || mo.dead; try { SHAKE = Math.max(SHAKE || 0, big ? 7 : 3); } catch (e) { } }
    return r;
  };
  const _rmh = resolveMonHit;
  resolveMonHit = function (mo, p, magic) {
    const hp = p && p.hp; const r = _rmh.apply(this, arguments);
    if (!magic && p && p.hp < hp) slashAt(mo, p, 'hd_claw'); return r;
  };
  const _ah = allyHit;
  allyHit = function (a, mo) {
    const hp = mo && mo.hp; const r = _ah.apply(this, arguments);
    if (mo && mo.hp < hp && Math.hypot(a.x - mo.x, a.y - mo.y) < 2.2) slashAt(a, mo, a.ref && a.ref.kind === 'pet' ? 'hd_claw' : 'hd_slash'); return r;
  };
  const _as = allyStruck;
  allyStruck = function (mo, a, magic) {
    const hp = a && a.hp; const r = _as.apply(this, arguments);
    if (!magic && a && a.hp < hp && Math.hypot(a.x - mo.x, a.y - mo.y) < 2.2) slashAt(mo, a, 'hd_claw'); return r;
  };


  // ---------- 3D 렌더 8방향 시트 (assets/hd3d, meta.js) ----------
  const H3 = {};
  function sheet3d(key) {
    const M = window.HD3D_META && window.HD3D_META[key]; if (!M) return null;
    let r = H3[key]; if (!r) { r = H3[key] = { el: new Image(), ok: false }; r.el.onload = () => r.ok = true; r.el.src = 'assets/hd3d/' + key + '.webp' + (M.v ? '?v=' + M.v : ''); }
    return r.ok ? { M, el: r.el } : null;
  }
  const TC3 = {};
  function tinted3(key, el, filter) {
    if (!filter) return el; const k = key + '|' + filter; if (TC3[k]) return TC3[k];
    const c = document.createElement('canvas'); c.width = el.naturalWidth; c.height = el.naturalHeight; const x = c.getContext('2d'); x.filter = filter; x.drawImage(el, 0, 0); return (TC3[k] = c);
  }
  // 동작 이름 → [애니, 프레임]
  function frame3d(M, ent, an) {
    const A = M.anims, nm = an.name, t = an.t;
    const pick = (a, f) => { const r = A[a] || A.idle; return r[0] + Math.max(0, Math.min(r[1] - 1, f)); };
    if (nm === 'run') { const n = A.walk ? A.walk[1] : 8; return pick('walk', Math.floor(t / 105) % n); }
    if (nm === 'swing' || nm === 'shoot' || nm === 'cast' || nm === 'power') {
      let now = G.now; if (ent.hsT && now < ent.hsT + 90) now = ent.hsT;
      const k = ent.actDur ? (now - ent.actT) / ent.actDur : t / 400;
      const n = A.attack ? A.attack[1] : 8; return pick('attack', Math.floor(Math.min(0.999, Math.max(0, k)) * n));
    }
    if (nm === 'hit') { const n = A.hit ? A.hit[1] : 4; const k = ent.actDur ? (G.now - ent.actT) / ent.actDur : t / 140; return pick('hit', Math.floor(Math.min(0.999, Math.max(0, k)) * n)); }
    if (nm === 'die') { const n = A.die ? A.die[1] : 8; return pick('die', Math.floor(t / 95)); }
    const n = A.idle ? A.idle[1] : 4; return pick('idle', Math.floor((t + (ent.uid || 0) * 97) / 260) % n);
  }
  function draw3d(key, ent, sx, sy, bodyH, filter, alpha, flash) {
    const S = sheet3d(key); if (!S) return false;
    const M = S.M, an = actAnim(ent), row = frame3d(M, ent, an), dir = ent.dir < 0 ? 7 : (ent.dir | 0);
    const k = bodyH / M.px, el = tinted3(key, S.el, filter);
    const c = ctx, A = alpha === undefined ? 1 : alpha;
    c.save(); c.globalAlpha = A * 0.3; c.fillStyle = '#000'; c.beginPath(); c.ellipse(sx, sy + 1, bodyH * 0.2, bodyH * 0.07, 0, 0, 7); c.fill(); c.restore();
    c.save(); c.globalAlpha = A;
    const dx = sx - M.ax * k, dy = sy - M.ay * k, dw = M.cw * k, dh = M.ch * k;
    c.drawImage(el, dir * M.cw, row * M.ch, M.cw, M.ch, dx, dy, dw, dh);
    if (flash > 0) { const w = tinted3(key, S.el, 'brightness(0) invert(1)'); c.globalAlpha = A * flash; c.globalCompositeOperation = 'lighter'; c.drawImage(w, dir * M.cw, row * M.ch, M.cw, M.ch, dx, dy, dw, dh); }
    c.restore(); return true;
  }
  window.HD3D = { draw3d, sheet3d };
  function MON3D_KEY_TINT(mo) { const t = mo.def.tint; return (mo.def.spr0 === 'zombie' || mo.def.spr === 'zombie') ? (t || null) : null; }
  // 몬스터 → 3D 시트 (키 우선, 없으면 스프라이트 이름)
  const MON3D_SPR = { hd_wolf: ['m_wolf', null], hd_wolf_brown: ['m_wolf', 'sepia(0.8) saturate(1.4) brightness(0.85)'], hd_wolf_black: ['m_wolf', 'brightness(0.4) saturate(0.4)'], hd_wolf_red: ['m_wolf', 'sepia(1) hue-rotate(-30deg) saturate(3) brightness(0.85)'], hd_wolf_arctic: ['m_wolf', 'brightness(1.35) saturate(0.3)'],
    spider: ['m_spider', null], spider_large: ['m_spider', null], spider_giant: ['m_spider', null],
    antlion_small: ['m_spider', 'sepia(1) hue-rotate(-25deg) saturate(2.5) brightness(1.3)'], antlion: ['m_spider', 'sepia(1) hue-rotate(-25deg) saturate(2.2) brightness(1.2)'], antlion_armored: ['m_spider', 'sepia(1) hue-rotate(-30deg) saturate(2.5) brightness(1.1)'], fire_ant: ['m_spider', 'sepia(1) hue-rotate(-40deg) saturate(3.5) brightness(1.4)'], ice_ant: ['m_spider', 'sepia(1) hue-rotate(170deg) saturate(2) brightness(1.6)'],
    wyvern: ['m_dragon', 'grayscale(0.85) brightness(0.8)'], wyvern_air: ['m_dragon', 'grayscale(1) sepia(0.6) hue-rotate(170deg) saturate(1.4) brightness(1.25)'], wyvern_water: ['m_dragon', 'grayscale(1) sepia(1) hue-rotate(150deg) saturate(2) brightness(1.1)'], wyvern_fire: ['m_dragon', 'saturate(1.3) brightness(0.8) contrast(1.2)'],
    orc: ['m_orcboss', null], orc_archer: ['m_orcboss', 'brightness(0.95)'], orc_elite: ['m_orcboss', null], orc_heavy: ['m_orcboss', 'brightness(0.8) contrast(1.1)'],
    goblin: ['m_orcboss', 'hue-rotate(20deg) saturate(1.3)'], goblin_runner: ['m_orcboss', 'hue-rotate(20deg) saturate(1.3)'], goblin_elite: ['m_orcboss', 'hue-rotate(15deg)'], goblin_elite_runner: ['m_orcboss', 'hue-rotate(15deg)'],
    hobgoblin: ['m_orcboss', 'sepia(0.5) hue-rotate(-20deg) saturate(1.4)'], hobgoblin_archer: ['m_orcboss', 'sepia(0.5) hue-rotate(-20deg) saturate(1.4)'],
    minotaur: ['m_orcboss', 'grayscale(0.85) brightness(0.9) contrast(1.15)'],
    skeleton_mage: ['m_lich', null], skeleton_mage_boss: ['m_lich', null], skeleton_mage_high_boss: ['m_lich', 'hue-rotate(-40deg) saturate(1.4)'] };
  const MON3D_KEY = { sand_raider: ['m_bandit', null], fire_dragon: ['m_dragon', 'saturate(1.4) brightness(0.75) contrast(1.25)'], frost_wyrm: ['m_dragon', 'grayscale(1) sepia(1) hue-rotate(165deg) saturate(2.2) brightness(1.3)'], virga: ['m_dragon', 'hue-rotate(250deg) saturate(1.2) brightness(0.8)'] };
  window.HD3D_MON = function (mo) { const e = MON3D_KEY[mo.key] || MON3D_SPR[mo.def.spr0] || MON3D_SPR[mo.def.spr]; return e && window.HD3D_META && window.HD3D_META[e[0]] ? e : null; };

  // ---------- 플레이어·영웅 동료: 고화질 캐릭터 + 강화 오라 ----------
  ['knight', 'elf', 'wizard', 'darkelf'].forEach(c => ['m', 'f'].forEach(g => { img('hero_' + c + '_' + g); img('herosheet_' + c + '_' + g); }));
  ['blue', 'purple', 'gold', 'red'].forEach(n => img('aura_' + n));
  function itemOf(p, slot) { const u = p.equip && p.equip[slot]; return u ? (p.inv || []).find(i => i.uid === u) : null; }
  // 무기 강화 단계 → 오라 (리니지식: +7 파랑, +9 보라, +10 금빛, +12 붉은빛)
  function auraOf(ench) { return ench >= 12 ? 'red' : ench >= 10 ? 'gold' : ench >= 9 ? 'purple' : ench >= 7 ? 'blue' : null; }
  const AURA_RGB = { blue: '90,170,255', purple: '190,110,255', gold: '255,210,90', red: '255,70,50' };
  window.HD_ENCH_TINT = function (p) { const w = p && itemOf(p, 'weapon'); const a = auraOf((w && w.ench) || 0); return a ? AURA_RGB[a] : null; };
  function armorEnch(p) { let t = 0; for (const k of ['armor', 'helm', 'shield', 'boots', 'gloves', 'cloak']) { const it = itemOf(p, k); if (it) t += it.ench || 0; } return t; }
  // 방향: dir 0=SW 1=W 2=NW 3=N 4=NE 5=E 6=SE 7=S → [열, 좌우반전]
  const POSE = { 0: [0, 0], 1: [0, 0], 2: [1, 0], 3: [3, 0], 4: [1, 1], 5: [0, 1], 6: [0, 1], 7: [2, 0] };
  function drawHero(ent, cls, g, sx, sy, scale, wEnch, aEnch, alpha) {
    if (window.HD3D_META && window.HD3D_META[cls + '_' + g] && sheet3d(cls + '_' + g)) return drawHero3d(ent, cls + '_' + g, sx, sy, scale, wEnch, aEnch, alpha);
    const sheet = img('herosheet_' + cls + '_' + g);
    const name = sheet ? 'herosheet_' + cls + '_' + g : 'hero_' + cls + '_' + g; const el = sheet || img(name); if (!el) return false;
    const an = actAnim(ent); const pose = POSE[ent.dir < 0 ? 7 : ent.dir] || [0, 0];
    let col = pose[0], right = sheet ? !!pose[1] : faceRight(ent, ent.dir);
    const walking = an.name === 'run';
    const back = col === 1 || col === 3;
    const attacking = an.name === 'swing' || an.name === 'shoot' || an.name === 'cast';
    if (sheet && walking) col = (back ? 8 : 4) + (Math.floor(an.t / 140) % 4);
    if (sheet && attacking) {
      // 준비(예비 동작) → 타격(번짐) → 따라가기 → 회복 : 타격 순간 정지(히트스톱) 반영
      let ta = an.t; if (ent.hsT && G.now < ent.hsT + 90) ta = Math.min(ta, (ent.hsA || ta));
      const kk = Math.min(0.999, Math.max(0, ta / 400));
      const ph = kk < 0.3 ? 0 : kk < 0.5 ? 1 : kk < 0.78 ? 2 : 3;
      col = (back ? 16 : 12) + ph;
    }
    const CW = 300, CHh = 260;
    const H = 92 * scale * (sheet ? 260 / 236 : 1), Wd = sheet ? H * CW / CHh : H * el.width / el.height; const t = an.t, nm = an.name;
    let ox = 0, oy = 0, rot = 0, sxk = 1, syk = 1, flash = 0;
    const k = Math.min(1, Math.max(0, t / 420));
    if (nm === 'run') { if (!sheet) { const ph = t / 90; oy = -Math.abs(Math.sin(ph)) * 4; rot = Math.sin(ph) * 0.04; } else { oy = -Math.abs(Math.sin(t / 140 * Math.PI / 2)) * 2; } }
    else if ((nm === 'swing' || nm === 'shoot' || nm === 'cast') && !sheet) { const l = Math.sin(k * Math.PI); if (nm === 'cast') syk = 1 + l * 0.05; else { ox = (right ? 1 : -1) * l * 10; rot = (right ? 1 : -1) * l * 0.08; } }
    else if (nm === 'hit') { ox = Math.sin(t * 0.09) * 3 * (1 - k); flash = 0.3 * (1 - k); }
    else if (nm === 'die') { const d = Math.min(1, t / 500); rot = (right ? 1 : -1) * d * 1.3; oy = d * H * 0.18; }
    else { const b = Math.sin(t / 480); syk = 1 + b * 0.015; }
    const c = ctx, A = alpha === undefined ? (c.globalAlpha || 1) : alpha;
    const au = auraOf(wEnch);
    // 바닥 고리: 방어구 강화 합이 높을수록 진하게
    c.save(); c.globalAlpha = A * 0.3; c.fillStyle = '#000'; c.beginPath(); const bw = sheet ? H * 0.45 : Wd; c.ellipse(sx, sy + 2, bw * 0.3, bw * 0.1, 0, 0, 7); c.fill(); c.restore();
    if (aEnch >= 10) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = A * Math.min(0.7, 0.25 + aEnch / 80) * (0.8 + 0.2 * Math.sin(G.now / 300)); c.strokeStyle = 'rgb(' + (au ? AURA_RGB[au] : '200,220,255') + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(sx, sy + 2, (sheet ? H * 0.45 : Wd) * 0.42, (sheet ? H * 0.45 : Wd) * 0.14, 0, 0, 7); c.stroke(); c.restore(); }
    // 뒤쪽 오라
    if (au && nm !== 'die') { const ae = img('aura_' + au); if (ae) { const ah = H * 1.25, aw = ah * ae.width / ae.height; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = A * (0.55 + 0.2 * Math.sin(G.now / 220)); c.drawImage(ae, sx - aw / 2, sy + 10 - ah, aw, ah); c.restore(); } }
    c.save(); c.globalAlpha = A; c.translate(sx + ox, sy + 4 + oy); c.rotate(rot); c.scale((right ? -1 : 1), syk);
    const yo = sheet ? H * 10 / 260 : 0;
    if (sheet) c.drawImage(el, col * CW, 0, CW, CHh, -Wd / 2, -H + yo, Wd, H); else c.drawImage(el, -Wd / 2, -H, Wd, H);
    if (flash > 0) { const w = filtered(name, 'brightness(0) invert(1)'); if (w) { c.globalAlpha = A * flash; c.globalCompositeOperation = 'lighter'; if (sheet) c.drawImage(w, col * CW, 0, CW, CHh, -Wd / 2, -H + yo, Wd, H); else c.drawImage(w, -Wd / 2, -H, Wd, H); } }
    // 강화 +4 이상: 몸 둘레 반짝임 / +7 이상은 오라 색
    if (wEnch >= 4 && nm !== 'die') {
      const rgb = au ? AURA_RGB[au] : '230,240,255'; c.globalCompositeOperation = 'lighter';
      const n = Math.min(10, wEnch); for (let i = 0; i < n; i++) { const ph = (G.now / 900 + i / n) % 1; const px = Math.sin(i * 2.4 + G.now / 700) * (sheet ? H * 0.45 : Wd) * 0.35, py = -H * (0.15 + ph * 0.85);
        c.globalAlpha = A * (1 - ph) * 0.9; c.fillStyle = 'rgb(' + rgb + ')'; c.beginPath(); c.arc(px, py, 1.6 + (wEnch >= 9 ? 1 : 0), 0, 7); c.fill(); }
    }
    c.restore(); return true;
  }

  function drawHero3d(ent, key, sx, sy, scale, wEnch, aEnch, alpha, filter) {
    const an = actAnim(ent), A = alpha === undefined ? (ctx.globalAlpha || 1) : alpha, bodyH = 96 * scale, c = ctx;
    const au = auraOf(wEnch), dead = an.name === 'die';
    if (aEnch >= 10 && !dead) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = A * Math.min(0.7, 0.25 + aEnch / 80) * (0.8 + 0.2 * Math.sin(G.now / 300)); c.strokeStyle = 'rgb(' + (au ? AURA_RGB[au] : '200,220,255') + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(sx, sy + 2, bodyH * 0.3, bodyH * 0.1, 0, 0, 7); c.stroke(); c.restore(); }
    if (au && !dead) { const ae = img('aura_' + au); if (ae) { const ah = bodyH * 1.3, aw = ah * ae.width / ae.height; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = A * (0.5 + 0.2 * Math.sin(G.now / 220)); c.drawImage(ae, sx - aw / 2, sy + 10 - ah, aw, ah); c.restore(); } }
    const flash = an.name === 'hit' ? 0.3 * (1 - Math.min(1, an.t / 140)) : 0;
    draw3d(key, ent, sx, sy, bodyH, filter || null, A, flash);
    if (wEnch >= 4 && !dead) { const rgb = au ? AURA_RGB[au] : '230,240,255'; c.save(); c.globalCompositeOperation = 'lighter'; const n = Math.min(10, wEnch);
      for (let i = 0; i < n; i++) { const ph = (G.now / 900 + i / n) % 1; c.globalAlpha = A * (1 - ph) * 0.9; c.fillStyle = 'rgb(' + rgb + ')'; c.beginPath(); c.arc(sx + Math.sin(i * 2.4 + G.now / 700) * bodyH * 0.18, sy - bodyH * (0.15 + ph * 0.85), 1.6 + (wEnch >= 9 ? 1 : 0), 0, 7); c.fill(); } c.restore(); }
    return true;
  }
  function genderOf(p) { return p.gender || (typeof bodyOf === 'function' && bodyOf(p) === 'male' ? 'm' : 'f'); }
  // 3D 캐릭터 외형(하프엘프 기사·용혈 마법사): 시트가 준비됐으면 [시트, 밝기], 아니면 null → 원래 모습으로 그린다
  function heroSkin(k) { const s = k && window.HERO_SKIN && window.HERO_SKIN[k]; return s && sheet3d(s[0]) ? s : null; }
  function playerSkin(p) { const k = p.quests && p.quests._p1 && p.quests._p1.look, S = k && typeof P1_SKINS !== 'undefined' && P1_SKINS[k]; return S && S.cls.includes(p.cls) ? heroSkin(S.spr) : null; }
  // 캐릭터 생성 화면: 고른 3D 외형을 직업 카드 미리보기에 그린다(0.12초마다 다시 불림)
  const _drawCP = drawCreatePreviews;
  drawCreatePreviews = function () {
    _drawCP(); const sk = CREATE.look && typeof P1_SKINS !== 'undefined' && P1_SKINS[CREATE.look] && heroSkin(P1_SKINS[CREATE.look].spr); if (!sk) return;
    const S = sheet3d(sk[0]), M = S.M, k = 165 / M.px, f = Math.floor(performance.now() / 260) % M.anims.idle[1];
    for (const c of document.querySelectorAll('#create-classes canvas')) { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.save(); x.filter = sk[1]; x.drawImage(S.el, 7 * M.cw, (M.anims.idle[0] + f) * M.ch, M.cw, M.ch, 80 - M.ax * k, 188 - M.ay * k, M.cw * k, M.ch * k); x.restore(); }
  };
  const _drawPlayer = drawPlayer;
  drawPlayer = function (p, sx, sy) {
    const sk = playerSkin(p);
    if (!sk && G.opts && G.opts.hdHero === false) return _drawPlayer(p, sx, sy);
    let alpha; if (!p.dead && p.buffs && p.buffs.veil > G.now) alpha = 0.6; if (!p.dead && p.invis) alpha = 0.35 + 0.08 * Math.sin(G.now / 200);
    const w = itemOf(p, 'weapon');
    if (sk) return drawHero3d(p, sk[0], sx, sy, CHAR_SCALE, (w && w.ench) || 0, armorEnch(p), alpha, sk[1]);
    if (!drawHero(p, p.cls, genderOf(p), sx, sy, CHAR_SCALE, (w && w.ench) || 0, armorEnch(p), alpha)) return _drawPlayer(p, sx, sy);
  };
  // 신화 10부위 완성 효과: 어떤 외형이든 캐릭터를 그린 뒤 한 번 (원본은 키 120px 기준이라 3D 캐릭터 키에 맞춰 키운다)
  const _drawPlayerFx = drawPlayer;
  drawPlayer = function (p, sx, sy) {
    _drawPlayerFx(p, sx, sy);
    const fs = !p.dead && !p.invis && mythicFull(p); if (!fs) return;
    ctx.save(); ctx.globalAlpha = 1; ctx.translate(sx, sy); ctx.scale(CHAR_SCALE * 0.85, CHAR_SCALE * 0.85); drawSetAura(ctx, 0, 0, MYTHIC_SETS[fs].col, G.now); ctx.restore();
  };
  const _drawAlly2 = drawAlly;
  drawAlly = function (a, sx, sy) {
    if (a.dead || !a.ref || a.ref.kind === 'pet' || !a.ref.cls) return _drawAlly2(a, sx, sy);
    const sk = heroSkin(a.ref.skin);
    if (!sk && !img('hero_' + a.ref.cls + '_' + (a.ref.g || 'm')) && !img('herosheet_' + a.ref.cls + '_' + (a.ref.g || 'm'))) return _drawAlly2(a, sx, sy);
    const keepS = a.sprKey, keepL = a.layers; a.sprKey = '__none__'; a.layers = { L: {}, F: {} }; _drawAlly2(a, sx, sy); a.sprKey = keepS; a.layers = keepL;
    const gi = a.ref.gi || 0, en = gi >= 9 ? 12 : gi >= 7 ? 10 : gi >= 5 ? 9 : gi >= 3 ? 7 : gi >= 1 ? 4 : 0;
    if (sk) drawHero3d(a, sk[0], sx, sy, CHAR_SCALE * 0.95, en, 0, undefined, sk[1]); else drawHero(a, a.ref.cls, a.ref.g || 'm', sx, sy, CHAR_SCALE * 0.95, en, 0);
  };


  // 인벤토리·장비 칸: 강화 단계별 빛 테두리
  (function () {
    const st = document.createElement('style'); st.textContent = `
      .ench-4{box-shadow:inset 0 0 6px rgba(230,240,255,.55)} .ench-4 .en{color:#e8f0ff}
      .ench-7{box-shadow:inset 0 0 8px rgba(90,170,255,.9),0 0 6px rgba(90,170,255,.7)} .ench-7 .en{color:#7cc0ff;text-shadow:0 0 4px #39f}
      .ench-9{box-shadow:inset 0 0 9px rgba(190,110,255,.95),0 0 8px rgba(190,110,255,.8)} .ench-9 .en{color:#d39bff;text-shadow:0 0 5px #a4f}
      .ench-10{box-shadow:inset 0 0 10px rgba(255,210,90,1),0 0 10px rgba(255,200,60,.85);animation:enchp 1.6s infinite} .ench-10 .en{color:#ffd860;text-shadow:0 0 6px #fa0}
      .ench-12{box-shadow:inset 0 0 12px rgba(255,70,50,1),0 0 12px rgba(255,60,40,.9);animation:enchp 1.1s infinite} .ench-12 .en{color:#ff7a5a;text-shadow:0 0 6px #f30}
      @keyframes enchp{50%{filter:brightness(1.35)}}`;
    document.head.appendChild(st);
    const mark = () => { for (const en of document.querySelectorAll('.en')) { const c = en.parentElement; const v = parseInt(en.textContent.replace('+', '')) || 0;
      const k = v >= 12 ? 12 : v >= 10 ? 10 : v >= 9 ? 9 : v >= 7 ? 7 : v >= 4 ? 4 : 0; const want = k ? 'ench-' + k : '';
      if (c.dataset.ek !== want) { c.classList.remove('ench-4', 'ench-7', 'ench-9', 'ench-10', 'ench-12'); if (want) c.classList.add(want); c.dataset.ek = want; } } };
    new MutationObserver(() => { clearTimeout(mark.t); mark.t = setTimeout(mark, 50); }).observe(document.body, { childList: true, subtree: true });
  })();


  // ---------- 고화질 아이템 아이콘 (icons_hd.webp: 128px 칸, 8열 — 기존 번호 그대로 + 새 칸 256~265) ----------
  (function () {
    const hi = new Image(); hi.onload = () => {
      iconStyle = function (idx) { const x = (idx % 8) * 64, y = Math.floor(idx / 8) * 64; return `background-image:url(assets/ui/icons_hd.webp);background-size:512px 2304px;background-position:-${x}px -${y}px;`; };
      const SET = { flame_sword: 259, thunder_staff: 260, holy_mace: 261, elven_bow: 262, crossbow: 263, abyss_blade: 264, drake_scale: 265, dragon_sword: 264 };
      for (const k in ITEMS) { const d = ITEMS[k]; if (SET[k]) d.icon = SET[k]; else if (d.slot === 'belt') d.icon = 256; else if (d.slot === 'earring') d.icon = 257; else if (d.slot === 'shirt') d.icon = 258; }
      const SP = ['energy_bolt','heal','shield','ice_dagger','teleport','fireball','greater_heal','haste','chain_light','meteor','multi_shot','wind_grace','earth_ward','spirit_arrow','bash','iron_wall','whirlwind','shadow_strike','venom_blade','shadow_veil','blade_storm'];
      const SPI = {}; SP.forEach((k, i) => SPI[k] = 266 + i);
      const _si = spellIcon; spellIcon = function (id) { return SPI[id] !== undefined ? SPI[id] : _si(id); };
      for (const k in ITEMS) { const d = ITEMS[k]; if (d.type === 'book' && SPI[d.spell] !== undefined) d.icon = SPI[d.spell]; }
      try { if (G.started) { renderHotbar(); UI.refresh && UI.refresh(); } } catch (e) { }
    }; hi.src = 'assets/ui/icons_hd.webp';
  })();


  // ---------- 지능형 자동 사냥: 가방 아이템·배운 마법을 상황 판단으로 사용 ----------
  (function () {
    if (typeof autoSpell !== 'function') return;
    const avg = (r) => r ? (r[0] + r[1]) / 2 : 0;
    function weaponAvg(p) { const w = p.d.weapon; return (w && w.dmg ? avg(w.dmg) : 4) + (p.d.dmg || 0); }
    function nearCount(x, y, r) { return G.map.mons.filter(mo => !mo.dead && Math.hypot(mo.x - x, mo.y - y) <= r).length; }
    function aggroCount(p) { return G.map.mons.filter(mo => !mo.dead && mo.target === p && Math.hypot(mo.x - p.x, mo.y - p.y) < 6).length; }
    // 회복: 모자란 만큼에 맞는 물약 (비싼 물약 낭비 방지), 위급하면 가장 센 것
    bestHeal = function (p) {
      const miss = p.maxHp - p.hp, urgent = p.hp < p.maxHp * 0.3;
      const pots = ['red_potion', 'orange_potion', 'clear_potion'].map(k => p.inv.find(i => i.key === k)).filter(Boolean);
      if (!pots.length) return null;
      if (urgent) return pots[pots.length - 1];
      return pots.find(it => avg(ITEMS[it.key].heal) >= miss * 0.7) || pots[pots.length - 1];
    };
    // 버프: 가방의 버프 물약 전부 + 버프 마법, 상황별
    autoBuffs = function (p) {
      const t = G.now, fighting = aggroCount(p) > 0 || (p.target && !p.target.dead);
      const canUse = (k) => { const d = ITEMS[k]; return d && (!d.cls || d.cls.includes(p.cls)); };
      for (const it of p.inv) {
        const d = ITEMS[it.key]; if (!d || d.type !== 'potion' || !d.buff || !canUse(it.key)) continue;
        if (d.buff === 'mana') { if (p.mp > p.maxMp * (p.buffs.mana > t ? 0.35 : 0.6)) continue; }   // 파란 물약은 즉시 MP도 채우므로 MP가 낮으면 버프 중에도 마신다
        else if (p.buffs[d.buff] > t + 2000) continue;
        if (d.buff === 'haste' && p.d.hasteItem) continue;
        useItem(p, it); return true;
      }
      if (G.now >= p.nextCast && p.action === 'idle') for (const id of p.spells) {
        const sp = SPELLS[id]; if (sp.kind !== 'buff' || p.mp < sp.mp || p.buffs[sp.buff] > t + 3000) continue;
        if (sp.buff === 'haste' && (p.buffs.haste > t || p.d.hasteItem)) continue;
        if (sp.buff === 'ironwall' && !(fighting && (p.hp < p.maxHp * 0.7 || (p.target && p.target.boss) || aggroCount(p) >= 3))) continue;
        if ((sp.buff === 'veil' || sp.buff === 'venom') && !fighting) continue;
        castSpell(id); return true;
      }
      // 위급 탈출: 체력 25% 미만 + 3마리 이상에게 둘러싸임
      if (p.hp < p.maxHp * 0.25 && aggroCount(p) >= 3) {
        if (p.spells.includes('teleport') && p.mp >= SPELLS.teleport.mp && t >= p.nextCast) { castSpell('teleport'); return true; }
        const ts = p.inv.find(i => i.key === 'teleport_scroll'); if (ts) { useItem(p, ts); return true; }
      }
      return false;
    };
    // 공격 마법: 상황 점수 = 예상 피해 × 맞을 적 수 (남은 체력까지만), 보스면 최대 피해, 마력 부족하면 효율
    autoSpell = function (p, tg) {
      if (!tg) return null;
      const m = G.map, wa = weaponAvg(p), sp0 = (p.d.sp || 0);
      let best = null, bestS = 0;
      const lowMp = p.mp < p.maxMp * 0.45;
      for (const id of p.spells) {
        const sp = SPELLS[id]; if (sp.mp > p.mp) continue;
        let per = 0, n = 1;
        if (sp.kind === 'bolt') per = avg(sp.dmg) + sp0 * 2;
        else if (sp.kind === 'aoe') { per = avg(sp.dmg) + sp0 * 2; n = nearCount(tg.x, tg.y, sp.radius); }
        else if (sp.kind === 'chain') { per = avg(sp.dmg) + sp0 * 2; n = Math.min(1 + sp.jumps, nearCount(tg.x, tg.y, 4)); }
        else if (sp.kind === 'multi') { if (!p.d.ranged) continue; per = wa * sp.shots; }
        else if (sp.kind === 'stun') { if (cheb(p, tg) > 1 || tg.stunUntil > G.now) continue; per = wa * sp.mult + (tg.boss || tg.target === p ? wa : 0); }
        else if (sp.kind === 'selfaoe') { n = nearCount(p.x, p.y, sp.radius); if (n < 2 && !(tg.boss && cheb(p, tg) <= 1)) continue; per = wa * sp.mult; }
        else continue;
        // 남은 체력 이상은 의미 없음 (잡몹에 메테오 낭비 방지)
        const useful = Math.min(per, tg.boss ? per : Math.max(tg.hp, per * 0.35));
        let score = useful * n;
        if (sp.slow && tg.target === p && p.d.ranged) score *= 1.25;           // 다가오는 적은 둔화
        if (n >= 3 && (sp.kind === 'aoe' || sp.kind === 'chain' || sp.kind === 'selfaoe')) score *= 1.3;
        if (lowMp && !tg.boss) score /= Math.max(1, sp.mp / 6);                  // 마력 아낄 때는 효율 우선
        if (!tg.boss && n === 1 && tg.hp <= wa * 1.3) score *= 0.2;              // 한두 대면 죽을 적엔 마법 아낌
        if (score > bestS) { bestS = score; best = id; }
      }
      return best;
    };
  })();

  // 시작 화면 배경음악 (첫 클릭 뒤 — 브라우저 자동재생 제한)
  setTimeout(() => { try { if (typeof G !== 'undefined' && !G.started && SND.on) playMusic('title_theme'); } catch (e) { } }, 300);
  document.addEventListener('pointerdown', function t() {
    if (typeof G !== 'undefined' && !G.started && SND.on) { SND.musicName = null; playMusic('title_theme'); }
    document.removeEventListener('pointerdown', t);
  });
})();

// 1단계 3D 몬스터 (웹판 hd.js 뒤에 읽기). 시트: assets/hd3d/m3_*.webp (8방향 x 32프레임, knight_m과 같은 형식)
(function () {
  // v: 시트를 바꿀 때 올린다(칸 크기가 바뀐 새 시트와 옛 캐시가 섞이지 않게)
  var META = {"m3_orc_axe": {"cw": 360, "ch": 217, "ax": 180.0, "ay": 129.2, "px": 110.0, "anims": {"idle": [0, 4], "walk": [4, 8], "attack": [12, 8], "hit": [20, 4], "die": [24, 8]}, "v": 2}, "m3_orc_brawler": {"cw": 340, "ch": 235, "ax": 170.0, "ay": 144.9, "px": 118.0, "anims": {"idle": [0, 4], "walk": [4, 8], "attack": [12, 8], "hit": [20, 4], "die": [24, 8]}, "v": 2}, "m3_undead": {"cw": 286, "ch": 234, "ax": 143.0, "ay": 153.6, "px": 106.0, "anims": {"idle": [0, 4], "walk": [4, 8], "attack": [12, 8], "hit": [20, 4], "die": [24, 8]}, "v": 2}, "m3_king": {"cw": 293, "ch": 225, "ax": 146.5, "ay": 137.4, "px": 118.0, "anims": {"idle": [0, 4], "walk": [4, 8], "attack": [12, 8], "hit": [20, 4], "die": [24, 8]}, "v": 2}, "m3_prowler": {"cw": 198, "ch": 148, "ax": 99.0, "ay": 90.0, "px": 100.0, "anims": {"idle": [0, 4], "walk": [4, 8], "attack": [12, 8], "hit": [20, 4], "die": [24, 8]}, "v": 2}, "m3_elder": {"cw": 284, "ch": 177, "ax": 142.0, "ay": 106.4, "px": 72.0, "anims": {"idle": [0, 4], "walk": [4, 8], "attack": [12, 8], "hit": [20, 4], "die": [24, 8]}, "v": 2}, "m3_lange": {"cw": 277, "ch": 213, "ax": 138.5, "ay": 139.5, "px": 118.0, "anims": {"idle": [0, 4], "walk": [4, 8], "attack": [12, 8], "hit": [20, 4], "die": [24, 8]}, "v": 1}, "m3_sorc": {"cw": 269, "ch": 196, "ax": 134.5, "ay": 135.1, "px": 118.0, "anims": {"idle": [0, 4], "walk": [4, 8], "attack": [12, 8], "hit": [20, 4], "die": [24, 8]}, "v": 1}};
  window.HD3D_META = window.HD3D_META || {};
  for (var k in META) window.HD3D_META[k] = META[k];
  // 플레이어 외형·동료 영웅 (P1_SKINS 의 spr 이름 → 시트, 밝기)
  window.HERO_SKIN = { en_g3_lange: ['m3_lange', 'brightness(1.5)'], en_g3_sorc: ['m3_sorc', 'brightness(1.7)'] };
  var BY_SPR = { g3_orc_axe: 'm3_orc_axe', g3_orc_brawler: 'm3_orc_brawler', g3_undead: 'm3_undead', g3_king: 'm3_king', g3_prowler: 'm3_prowler', g3_elder: 'm3_elder' };
  var LIGHT = { m3_undead: 'brightness(1.8)', m3_prowler: 'brightness(1.45)', m3_elder: 'brightness(1.5)', m3_king: 'brightness(1.2)' };
  var prev = window.HD3D_MON;
  window.HD3D_MON = function (mo) {
    var s = BY_SPR[mo.def.spr];
    // 색조(mo.def.tint)는 hd.js 가 따로 더하므로 여기서는 어두운 시트의 밝기만 올린다
    if (s && window.HD3D_META[s]) return [s, LIGHT[s] || null];
    return prev ? prev(mo) : null;
  };
})();
