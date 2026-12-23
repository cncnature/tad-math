'use strict';
// ============================================================
//  DATA — 아이템 / 몬스터 / 마법 / 클래스 정의 (오리지널 세계관 "에델란")
// ============================================================

const CLASSES = {
  knight: { name: '기사', body: 'male', head: 'head_short', desc: '높은 체력과 강력한 근접 공격. 판금 갑옷과 양손검을 다룬다.',
    base: { STR: 16, DEX: 12, CON: 15, INT: 8, WIS: 9, CHA: 10 },
    hp: [11, 15], mp: [0, 2], startHp: 18, startMp: 2, atk: 640,
    color: '#9aa7b8', start: ['short_sword', 'leather_armor', 'leather_helm', 'red_potion*15', 'return_scroll*3'] },
  elf: { name: '요정', body: 'female', head: 'head_long', desc: '활의 명수. 정령 마법과 민첩한 원거리 공격.',
    base: { STR: 11, DEX: 17, CON: 12, INT: 11, WIS: 12, CHA: 9 },
    hp: [7, 10], mp: [3, 5], startHp: 14, startMp: 5, atk: 700,
    color: '#7fc77a', start: ['short_bow', 'arrow*800', 'dagger', 'leather_armor', 'red_potion*15', 'return_scroll*3'], spells: ['heal'] },
  wizard: { name: '마법사', body: 'male', head: 'head_bald', desc: '강력한 공격 마법과 회복·강화 마법의 대가.',
    base: { STR: 8, DEX: 9, CON: 11, INT: 17, WIS: 15, CHA: 10 },
    hp: [5, 8], mp: [5, 8], startHp: 12, startMp: 10, atk: 800,
    color: '#8f8be0', start: ['oak_staff', 'robe', 'red_potion*15', 'blue_potion*3', 'return_scroll*3'], spells: ['energy_bolt', 'heal'] },
  darkelf: { name: '다크엘프', body: 'female_dark', head: 'head_long', desc: '그림자 속의 암살자. 빠른 쌍수 공격과 치명타.',
    base: { STR: 14, DEX: 16, CON: 12, INT: 10, WIS: 9, CHA: 9 },
    hp: [8, 12], mp: [2, 4], startHp: 15, startMp: 4, atk: 600,
    color: '#b06ad0', start: ['dagger', 'leather_armor', 'red_potion*15', 'return_scroll*3'] },
};
const STAT_KEYS = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
const STAT_NAMES = { STR: '힘', DEX: '민첩', CON: '체력', INT: '지능', WIS: '지혜', CHA: '카리스마' };

// type: weapon/armor/potion/scroll/ammo/book/etc
// slot: weapon helm armor shield gloves boots cloak ring amulet
const ALL = ['knight', 'elf', 'wizard', 'darkelf'];
const ITEMS = {
  // ---- 무기 ----
  dagger:        { name: '단검', type: 'weapon', min: 1, max: 4, speed: 0.85, price: 60, cls: ALL, tier: 1, icon: 'dagger' },
  short_sword:   { name: '숏소드', type: 'weapon', min: 1, max: 6, speed: 1, price: 120, cls: ['knight', 'elf', 'darkelf'], tier: 1, icon: 'sword' },
  long_sword:    { name: '롱소드', type: 'weapon', min: 2, max: 9, speed: 1, price: 600, cls: ['knight', 'elf', 'darkelf'], tier: 2, icon: 'sword' },
  bastard_sword: { name: '바스타드 소드', type: 'weapon', min: 3, max: 11, speed: 1.05, price: 2200, cls: ['knight'], tier: 3, icon: 'sword' },
  two_hand:      { name: '양손검', type: 'weapon', min: 4, max: 15, speed: 1.15, twoHand: true, price: 4500, cls: ['knight'], tier: 3, icon: 'bigsword' },
  battle_axe:    { name: '전투 도끼', type: 'weapon', min: 3, max: 12, speed: 1.1, price: 2600, cls: ['knight'], tier: 3, icon: 'axe' },
  claw:          { name: '그림자 단도', type: 'weapon', min: 2, max: 8, speed: 0.8, price: 1800, cls: ['darkelf'], tier: 2, icon: 'claw' },
  dual_blade:    { name: '쌍날 이도류', type: 'weapon', min: 3, max: 11, speed: 0.8, twoHand: true, price: 5200, cls: ['darkelf'], tier: 3, icon: 'dual' },
  short_bow:     { name: '숏보우', type: 'weapon', min: 1, max: 5, speed: 1, ranged: true, twoHand: true, price: 150, cls: ['elf', 'knight'], tier: 1, icon: 'bow' },
  long_bow:      { name: '롱보우', type: 'weapon', min: 2, max: 8, speed: 1, ranged: true, twoHand: true, price: 1400, cls: ['elf'], tier: 2, icon: 'bow' },
  wind_bow:      { name: '바람결 장궁', type: 'weapon', min: 3, max: 11, speed: 0.9, ranged: true, twoHand: true, hit: 2, price: 6800, cls: ['elf'], tier: 3, icon: 'bow' },
  oak_staff:     { name: '참나무 지팡이', type: 'weapon', min: 1, max: 6, speed: 1, twoHand: true, sp: 1, price: 100, cls: ['wizard', 'elf'], tier: 1, icon: 'staff' },
  crystal_staff: { name: '수정 지팡이', type: 'weapon', min: 2, max: 7, speed: 1, twoHand: true, sp: 3, mpRegen: 2, price: 3800, cls: ['wizard'], tier: 3, icon: 'staff2' },
  // 유니크 (보스 드랍, 오리지널)
  nok_fang:      { name: '노크타르의 송곳니', type: 'weapon', min: 5, max: 18, speed: 1.05, twoHand: true, hit: 3, price: 30000, cls: ['knight'], tier: 5, unique: true, icon: 'bigsword' },
  frost_whisper: { name: '서리속삭임 지팡이', type: 'weapon', min: 3, max: 9, speed: 1, twoHand: true, sp: 6, mpRegen: 4, price: 30000, cls: ['wizard'], tier: 5, unique: true, icon: 'staff2' },
  dawn_bow:      { name: '새벽빛 장궁', type: 'weapon', min: 4, max: 14, speed: 0.85, ranged: true, twoHand: true, hit: 4, price: 30000, cls: ['elf'], tier: 5, unique: true, icon: 'bow' },
  dusk_edge:     { name: '황혼의 칼날', type: 'weapon', min: 4, max: 13, speed: 0.75, twoHand: true, hit: 3, crit: 8, price: 30000, cls: ['darkelf'], tier: 5, unique: true, icon: 'dual' },
  // ---- 방어구 ----
  leather_helm:  { name: '가죽 투구', type: 'armor', slot: 'helm', ac: 1, price: 50, cls: ALL, tier: 1, icon: 'helm' },
  iron_helm:     { name: '강철 투구', type: 'armor', slot: 'helm', ac: 2, price: 700, cls: ['knight', 'darkelf', 'elf'], tier: 2, icon: 'helm' },
  wizard_hat:    { name: '마법사의 모자', type: 'armor', slot: 'helm', ac: 1, mp: 10, price: 900, cls: ['wizard'], tier: 2, icon: 'hat' },
  robe:          { name: '로브', type: 'armor', slot: 'armor', ac: 1, mp: 5, price: 80, cls: ALL, tier: 1, icon: 'robe' },
  leather_armor: { name: '가죽 갑옷', type: 'armor', slot: 'armor', ac: 2, price: 100, cls: ALL, tier: 1, icon: 'armor' },
  ring_mail:     { name: '링 메일', type: 'armor', slot: 'armor', ac: 3, price: 600, cls: ['knight', 'elf', 'darkelf'], tier: 2, icon: 'armor' },
  chain_mail:    { name: '체인 메일', type: 'armor', slot: 'armor', ac: 4, price: 1600, cls: ['knight', 'elf', 'darkelf'], tier: 2, icon: 'armor' },
  plate_mail:    { name: '판금 갑옷', type: 'armor', slot: 'armor', ac: 7, price: 6000, cls: ['knight'], tier: 3, icon: 'plate' },
  mage_robe:     { name: '현자의 로브', type: 'armor', slot: 'armor', ac: 3, mp: 30, price: 5000, cls: ['wizard'], tier: 3, icon: 'robe' },
  shadow_garb:   { name: '그림자 복장', type: 'armor', slot: 'armor', ac: 5, dex: 1, price: 5500, cls: ['darkelf'], tier: 3, icon: 'armor' },
  round_shield:  { name: '원형 방패', type: 'armor', slot: 'shield', ac: 1, price: 120, cls: ['knight', 'elf', 'darkelf'], tier: 1, icon: 'shield' },
  tower_shield:  { name: '타워 실드', type: 'armor', slot: 'shield', ac: 3, price: 2500, cls: ['knight'], tier: 3, icon: 'shield' },
  leather_gloves:{ name: '가죽 장갑', type: 'armor', slot: 'gloves', ac: 1, price: 80, cls: ALL, tier: 1, icon: 'gloves' },
  power_gloves:  { name: '완력의 장갑', type: 'armor', slot: 'gloves', ac: 1, str: 1, price: 4000, cls: ALL, tier: 3, icon: 'gloves' },
  leather_boots: { name: '가죽 부츠', type: 'armor', slot: 'boots', ac: 1, price: 80, cls: ALL, tier: 1, icon: 'boots' },
  iron_boots:    { name: '강철 부츠', type: 'armor', slot: 'boots', ac: 2, price: 1200, cls: ['knight', 'darkelf'], tier: 2, icon: 'boots' },
  cloak:         { name: '여행자의 망토', type: 'armor', slot: 'cloak', ac: 1, price: 150, cls: ALL, tier: 1, icon: 'cloak' },
  mr_cloak:      { name: '저항의 망토', type: 'armor', slot: 'cloak', ac: 2, mr: 10, price: 5000, cls: ALL, tier: 3, icon: 'cloak' },
  ring_str:      { name: '힘의 반지', type: 'armor', slot: 'ring', ac: 0, str: 1, price: 8000, cls: ALL, tier: 4, icon: 'ring' },
  ring_guard:    { name: '수호의 반지', type: 'armor', slot: 'ring', ac: 1, price: 3000, cls: ALL, tier: 3, icon: 'ring' },
  amulet_wis:    { name: '지혜의 목걸이', type: 'armor', slot: 'amulet', ac: 0, wis: 1, mp: 15, price: 8000, cls: ALL, tier: 4, icon: 'amulet' },
  giant_hammer:  { name: '거인왕의 전투망치', type: 'weapon', min: 6, max: 17, speed: 1.1, twoHand: true, hit: 2, str: 1, price: 32000, cls: ['knight'], tier: 5, unique: true, icon: 'axe' },
  frostwing_bow: { name: '서리비룡의 활', type: 'weapon', min: 5, max: 15, speed: 0.8, ranged: true, twoHand: true, hit: 5, price: 45000, cls: ['elf'], tier: 6, unique: true, icon: 'bow' },
  archmage_staff:{ name: '대마법사의 홀', type: 'weapon', min: 3, max: 10, speed: 1, twoHand: true, sp: 8, mpRegen: 5, int: 1, price: 45000, cls: ['wizard'], tier: 6, unique: true, icon: 'staff2' },
  temple_blades: { name: '신전 수호자의 쌍검', type: 'weapon', min: 5, max: 15, speed: 0.7, twoHand: true, hit: 4, crit: 10, price: 50000, cls: ['darkelf'], tier: 6, unique: true, icon: 'dual' },
  dragon_sword:  { name: '화룡의 대검', type: 'weapon', min: 7, max: 21, speed: 1.05, twoHand: true, hit: 4, str: 1, price: 60000, cls: ['knight'], tier: 6, unique: true, icon: 'bigsword' },
  drake_scale:   { name: '화룡의 비늘 갑옷', type: 'armor', slot: 'armor', ac: 10, mr: 10, con: 1, price: 60000, cls: ALL, tier: 6, unique: true, icon: 'plate' },
  guardian_helm: { name: '수호기사의 투구', type: 'armor', slot: 'helm', ac: 4, price: 20000, cls: ALL, tier: 5, unique: true, icon: 'helm' },
  queen_carapace:{ name: '여왕개미의 등껍질 방패', type: 'armor', slot: 'shield', ac: 4, mr: 5, price: 15000, cls: ['knight', 'elf', 'darkelf'], tier: 4, unique: true, icon: 'shield' },
  sand_ring:     { name: '모래폭군의 반지', type: 'armor', slot: 'ring', ac: 2, dex: 1, price: 18000, cls: ALL, tier: 4, unique: true, icon: 'ring' },
  abyss_plate:   { name: '심연의 갑주', type: 'armor', slot: 'armor', ac: 9, con: 1, price: 30000, cls: ALL, tier: 5, unique: true, icon: 'plate' },
  // ---- 소모품 ----
  red_potion:    { name: '빨간 물약', type: 'potion', heal: [15, 22], price: 25, stack: true, color: '#d83030', icon: 'potion' },
  orange_potion: { name: '주홍 물약', type: 'potion', heal: [40, 55], price: 100, stack: true, color: '#f08020', icon: 'potion' },
  clear_potion:  { name: '맑은 물약', type: 'potion', heal: [75, 100], price: 250, stack: true, color: '#e8f0ff', icon: 'potion' },
  green_potion:  { name: '초록 물약', type: 'potion', buff: 'haste', dur: 300, price: 200, stack: true, color: '#30c040', icon: 'potion', desc: '이동·공격 속도 증가 (5분)' },
  brave_potion:  { name: '용기의 물약', type: 'potion', buff: 'brave', dur: 300, price: 450, stack: true, color: '#a020c0', icon: 'potion', cls: ['knight', 'darkelf'], desc: '공격 속도 추가 증가 (기사·다크엘프)' },
  forest_draught:{ name: '숲의 정수', type: 'potion', buff: 'brave', dur: 300, price: 450, stack: true, color: '#c0e040', icon: 'potion', cls: ['elf'], desc: '공격 속도 추가 증가 (요정)' },
  blue_potion:   { name: '파란 물약', type: 'potion', buff: 'mana', dur: 600, price: 500, stack: true, color: '#3060f0', icon: 'potion', mpInstant: 0.35, desc: '즉시 최대 MP의 35% 회복 + MP 회복 속도 증가 (10분)' },
  return_scroll: { name: '마을 귀환 주문서', type: 'scroll', effect: 'return', price: 40, stack: true, icon: 'scroll', color: '#e0d090' },
  teleport_scroll:{ name: '순간 이동 주문서', type: 'scroll', effect: 'teleport', price: 60, stack: true, icon: 'scroll', color: '#90c0f0' },
  ew_scroll:     { name: '무기 마법 주문서', type: 'scroll', effect: 'enchant_weapon', price: 3000, stack: true, icon: 'scroll', color: '#f07070', desc: '무기 강화 (안전 +6)' },
  ea_scroll:     { name: '갑옷 마법 주문서', type: 'scroll', effect: 'enchant_armor', price: 2500, stack: true, icon: 'scroll', color: '#70a0f0', desc: '방어구 강화 (안전 +4)' },
  bew_scroll:    { name: '축복받은 무기 마법 주문서', type: 'scroll', effect: 'enchant_weapon', blessed: true, price: 12000, stack: true, icon: 'scroll', color: '#ffd040', desc: '무기 +1~3 강화' },
  bea_scroll:    { name: '축복받은 갑옷 마법 주문서', type: 'scroll', effect: 'enchant_armor', blessed: true, price: 10000, stack: true, icon: 'scroll', color: '#ffe080', desc: '방어구 +1~3 강화' },
  arrow:         { name: '화살', type: 'ammo', dmg: 1, price: 1, stack: true, icon: 'arrow' },
  silver_arrow:  { name: '은 화살', type: 'ammo', dmg: 3, price: 4, stack: true, icon: 'arrow', undead: 3 },
  gold:          { name: '골드', type: 'gold', stack: true, icon: 'gold' },
};

// ---- 마법 ----
// kind: bolt(단일), aoe(대상 주변), selfaoe(자신 주변), heal, buff, stun, chain, multi, teleport
const SPELLS = {
  energy_bolt: { name: '에너지 볼트', cls: ['wizard'], lvl: 1, mp: 4, kind: 'bolt', dmg: [6, 12], color: '#9ad0ff', book: 900 },
  heal:        { name: '힐', cls: ['wizard', 'elf'], lvl: 1, mp: 5, kind: 'heal', heal: [14, 24], color: '#ffe680', book: 600 },
  shield:      { name: '실드', cls: ['wizard', 'elf'], lvl: 4, mp: 8, kind: 'buff', buff: 'shield', dur: 600, color: '#a0c8ff', book: 1500, desc: 'AC -2 (10분)' },
  ice_dagger:  { name: '아이스 대거', cls: ['wizard'], lvl: 8, mp: 8, kind: 'bolt', dmg: [12, 22], slow: 3, color: '#bff4ff', book: 3000 },
  teleport:    { name: '텔레포트', cls: ['wizard'], lvl: 10, mp: 10, kind: 'teleport', color: '#d0a0ff', book: 4000 },
  fireball:    { name: '파이어볼', cls: ['wizard'], lvl: 14, mp: 14, kind: 'aoe', radius: 1.8, dmg: [18, 32], color: '#ff8030', book: 8000 },
  greater_heal:{ name: '그레이터 힐', cls: ['wizard', 'elf'], lvl: 18, mp: 16, kind: 'heal', heal: [45, 70], color: '#fff0a0', book: 10000 },
  haste:       { name: '헤이스트', cls: ['wizard'], lvl: 22, mp: 20, kind: 'buff', buff: 'haste', dur: 600, color: '#80ff90', book: 15000, desc: '이동·공격 속도 증가 (10분)' },
  chain_light: { name: '체인 라이트닝', cls: ['wizard'], lvl: 28, mp: 24, kind: 'chain', dmg: [28, 46], jumps: 4, color: '#e0e8ff', book: 25000 },
  meteor:      { name: '메테오', cls: ['wizard'], lvl: 36, mp: 45, kind: 'aoe', radius: 2.6, dmg: [55, 95], color: '#ff5020', book: 45000 },
  // 요정
  multi_shot:  { name: '연사', cls: ['elf'], lvl: 10, mp: 10, kind: 'multi', shots: 3, color: '#d0ffa0', book: 5000, desc: '활로 화살 3발을 연속 발사' },
  wind_grace:  { name: '바람의 가호', cls: ['elf'], lvl: 15, mp: 15, kind: 'buff', buff: 'wind', dur: 600, color: '#a0ffe0', book: 9000, desc: '원거리 명중 +3, 피해 +2 (10분)' },
  earth_ward:  { name: '대지의 결계', cls: ['elf'], lvl: 20, mp: 18, kind: 'buff', buff: 'earth', dur: 600, color: '#c0a060', book: 12000, desc: 'AC -5 (10분)' },
  spirit_arrow:{ name: '정령의 화살', cls: ['elf'], lvl: 28, mp: 22, kind: 'bolt', dmg: [32, 52], color: '#80ffb0', book: 22000 },
  // 기사
  bash:        { name: '강타', cls: ['knight'], lvl: 15, mp: 4, kind: 'stun', mult: 1.6, stun: 2.0, color: '#ffd080', book: 8000, desc: '강력한 일격 + 기절 2초' },
  iron_wall:   { name: '철벽', cls: ['knight'], lvl: 20, mp: 6, kind: 'buff', buff: 'ironwall', dur: 120, color: '#d0d0d0', book: 12000, desc: '받는 피해 30% 감소 (2분)' },
  whirlwind:   { name: '회오리 베기', cls: ['knight'], lvl: 30, mp: 10, kind: 'selfaoe', radius: 1.8, mult: 1.3, color: '#ffffff', book: 25000 },
  // 다크엘프
  shadow_strike:{ name: '그림자 일격', cls: ['darkelf'], lvl: 10, mp: 6, kind: 'stun', mult: 2.0, stun: 0.6, color: '#c080ff', book: 5000, desc: '치명적인 기습 공격' },
  venom_blade: { name: '맹독 칼날', cls: ['darkelf'], lvl: 15, mp: 10, kind: 'buff', buff: 'venom', dur: 300, color: '#80ff40', book: 9000, desc: '공격 시 독 피해 (5분)' },
  shadow_veil: { name: '그림자 장막', cls: ['darkelf'], lvl: 20, mp: 14, kind: 'buff', buff: 'veil', dur: 300, color: '#6040a0', book: 12000, desc: '회피율 증가, AC -3 (5분)' },
  blade_storm: { name: '칼날 폭풍', cls: ['darkelf'], lvl: 30, mp: 16, kind: 'selfaoe', radius: 1.8, mult: 1.5, color: '#e0b0ff', book: 25000 },
};
const BUFF_NAMES = { haste: '가속', brave: '용기', mana: '마나 회복', shield: '실드', wind: '바람의 가호', earth: '대지의 결계',
  ironwall: '철벽', venom: '맹독 칼날', veil: '그림자 장막', slow: '둔화' };

// ---- 몬스터 ----  (spr: Flare 스프라이트 키, sc: 배율, tint: CSS 필터)
const T = {red: 'sepia(1) hue-rotate(-30deg) saturate(3) brightness(0.9)', green: 'sepia(1) hue-rotate(50deg) saturate(2.5) brightness(0.8)', sand: 'sepia(1) saturate(1.8) brightness(1.15)', ice: 'grayscale(0.4) sepia(0.4) hue-rotate(170deg) saturate(2.2) brightness(1.3)', ivory: 'grayscale(0.6) sepia(0.35) brightness(1.4)', gold: 'sepia(1) saturate(3.5) brightness(1.15)', violet: 'sepia(0.5) hue-rotate(230deg) saturate(2.5)', stone: 'grayscale(0.9) brightness(0.95) contrast(1.15)', dark: 'brightness(0.6) saturate(0.7)', purple: 'hue-rotate(250deg) saturate(1.6)'};
const MONS = {
  // ===== OpenGameArt 추가 몬스터 =====
  orc_grunt:  { name: '오크 전사', lvl: 12, hp: 110, ac: 4, dmg: [5, 12], exp: 85, step: 340, atk: 1150, aggro: 6, spr: 'orc', sc: 1.0, gold: [12, 40], drops: [['red_potion', 0.14], ['orange_potion', 0.05], ['ring_mail', 0.02], ['ea_scroll', 0.005]] },
  orc_archer: { name: '오크 궁수', lvl: 13, hp: 95, ac: 5, dmg: [5, 12], exp: 95, step: 340, atk: 1400, aggro: 8, ranged: 6, spr: 'orc_archer', sc: 1.0, gold: [12, 40], drops: [['arrow', 0.3, 40, 120], ['long_bow', 0.01], ['ew_scroll', 0.005]] },
  orc_elite:  { name: '오크 정예병', lvl: 16, hp: 170, ac: 2, dmg: [6, 15], exp: 150, step: 320, atk: 1100, aggro: 7, spr: 'orc_elite', sc: 1.0, gold: [20, 60], drops: [['orange_potion', 0.1], ['bastard_sword', 0.008], ['chain_mail', 0.012], ['ew_scroll', 0.008]] },
  orc_heavy:  { name: '오크 중갑병', lvl: 18, hp: 240, ac: 0, dmg: [7, 16], exp: 200, step: 380, atk: 1250, aggro: 6, spr: 'orc_heavy', sc: 1.05, gold: [25, 70], drops: [['orange_potion', 0.12], ['round_shield', 0.03], ['iron_helm', 0.02], ['ea_scroll', 0.01]] },
  orc_chief:  { name: '오크 대족장 우르가쉬', lvl: 22, hp: 2600, ac: -3, dmg: [13, 28], exp: 4200, step: 330, atk: 1050, aggro: 9, boss: true, spr: 'orc_elite', sc: 1.5, tint: T.red, gold: [1500, 3000],
    drops: [['ew_scroll', 1, 1, 3], ['ea_scroll', 1, 1, 3], ['bew_scroll', 0.2], ['bea_scroll', 0.2], ['power_gloves', 0.3], ['two_hand', 0.4], ['elixir_str', 0.1], ['elixir_con', 0.1]] },
  cave_spider:{ name: '동굴 거미', lvl: 14, hp: 110, ac: 4, dmg: [5, 12], exp: 100, step: 300, atk: 1050, aggro: 6, spr: 'spider', sc: 1.0, gold: [10, 35], drops: [['orange_potion', 0.08], ['green_potion', 0.03], ['ew_scroll', 0.006]] },
  venom_spider:{ name: '독거미', lvl: 17, hp: 180, ac: 3, dmg: [6, 15], exp: 160, step: 300, atk: 1050, aggro: 7, spr: 'spider_large', sc: 1.0, tint: T.green, gold: [15, 50], drops: [['orange_potion', 0.1], ['claw', 0.01], ['ea_scroll', 0.008]] },
  giant_spider:{ name: '거대 거미', lvl: 21, hp: 300, ac: 1, dmg: [9, 20], exp: 280, step: 320, atk: 1100, aggro: 7, spr: 'spider_giant', sc: 1.0, gold: [25, 80], drops: [['clear_potion', 0.05], ['ring_guard', 0.008], ['ew_scroll', 0.012]] },
  spider_queen:{ name: '거미 여왕 셀레스', lvl: 25, hp: 3400, ac: -4, dmg: [15, 32], exp: 6000, step: 320, atk: 1050, aggro: 9, ranged: 5, magic: true, boss: true, spr: 'spider_giant', sc: 1.55, tint: T.violet, gold: [2000, 4000],
    drops: [['ew_scroll', 1, 2, 3], ['ea_scroll', 1, 2, 3], ['bew_scroll', 0.25], ['bea_scroll', 0.25], ['invis_cloak', 0.15], ['elixir_dex', 0.12], ['elixir_int', 0.1]] },
  slime:      { name: '점액 괴물', lvl: 15, hp: 160, ac: 6, dmg: [5, 13], exp: 115, step: 460, atk: 1300, aggro: 4, spr: 'slime', sc: 0.75, gold: [5, 30], drops: [['green_potion', 0.04], ['blue_potion', 0.03], ['ea_scroll', 0.006]] },
  troll:      { name: '트롤', lvl: 28, hp: 560, ac: -1, dmg: [13, 30], exp: 540, step: 380, atk: 1350, aggro: 6, spr: 'troll', sc: 1.0, gold: [40, 140], drops: [['clear_potion', 0.1], ['battle_axe', 0.012], ['ew_scroll', 0.018], ['ea_scroll', 0.018]] },
  werebear:   { name: '웨어베어', lvl: 25, hp: 420, ac: 0, dmg: [12, 27], exp: 430, step: 340, atk: 1200, aggro: 7, spr: 'werebear', sc: 1.0, gold: [35, 120], drops: [['clear_potion', 0.08], ['chain_mail', 0.015], ['ew_scroll', 0.016]] },
  frost_bear: { name: '설원 웨어베어', lvl: 29, hp: 520, ac: -1, dmg: [13, 29], exp: 540, step: 340, atk: 1200, aggro: 7, spr: 'werebear_w', sc: 1.05, gold: [40, 140], drops: [['clear_potion', 0.1], ['steel_helm', 0.012], ['ea_scroll', 0.018]] },
  demon:      { name: '하급 마족', lvl: 46, hp: 950, ac: -6, dmg: [24, 48], exp: 1400, step: 320, atk: 1150, aggro: 9, ranged: 6, magic: true, spr: 'demon', sc: 1.0, gold: [150, 380], drops: [['clear_potion', 0.18], ['ew_scroll', 0.035], ['ea_scroll', 0.035], ['bew_scroll', 0.005], ['bea_scroll', 0.005], ['elixir_str', 0.004]] },
  // ===== 확장 사냥터 =====
  // 바람섬 해안 (초보)
  sand_crab:  { name: '모래게', lvl: 2, hp: 18, ac: 8, dmg: [1, 4], exp: 9, step: 420, atk: 1300, spr: 'antlion_small', sc: 0.7, tint: T.sand, gold: [3, 10], drops: [['red_potion', 0.1]] },
  pirate_gob: { name: '해적 고블린', lvl: 4, hp: 32, ac: 7, dmg: [2, 6], exp: 20, step: 330, atk: 1150, aggro: 5, spr: 'goblin_runner', sc: 0.95, gold: [6, 24], drops: [['red_potion', 0.12], ['dagger', 0.03], ['return_scroll', 0.05]] },
  wyvernling: { name: '새끼 물빛 와이번', lvl: 6, hp: 55, ac: 6, dmg: [3, 8], exp: 36, step: 340, atk: 1200, spr: 'wyvern_water', sc: 0.38, gold: [8, 26], drops: [['red_potion', 0.12], ['leather_gloves', 0.03], ['teleport_scroll', 0.04]] },
  // 붉은 개미굴
  worker_ant: { name: '일개미', lvl: 6, hp: 45, ac: 6, dmg: [3, 7], exp: 26, step: 380, atk: 1200, spr: 'antlion_small', sc: 0.85, tint: T.red, gold: [5, 18], drops: [['red_potion', 0.12], ['green_potion', 0.02]] },
  soldier_ant:{ name: '병정개미', lvl: 10, hp: 90, ac: 4, dmg: [4, 11], exp: 62, step: 340, atk: 1100, aggro: 6, spr: 'antlion', sc: 0.85, tint: T.red, gold: [8, 30], drops: [['orange_potion', 0.08], ['iron_helm', 0.012], ['ea_scroll', 0.004]] },
  ant_queen:  { name: '붉은 여왕개미 세르카', lvl: 18, hp: 1800, ac: -2, dmg: [11, 24], exp: 2600, step: 360, atk: 1100, aggro: 9, boss: true, spr: 'antlion_armored', sc: 1.2, tint: T.red, gold: [900, 1800],
    drops: [['ew_scroll', 1], ['ea_scroll', 1, 1, 2], ['bew_scroll', 0.12], ['queen_carapace', 0.35], ['green_potion', 0.8, 3, 6], ['elixir_con', 0.06]] },
  // 바위송곳 고블린 요새
  gob_spear:  { name: '고블린 창병', lvl: 8, hp: 70, ac: 5, dmg: [4, 10], exp: 45, step: 300, atk: 1100, aggro: 6, spr: 'goblin_runner', sc: 1, gold: [10, 32], drops: [['red_potion', 0.14], ['short_sword', 0.03], ['leather_armor', 0.03]] },
  gob_shaman: { name: '고블린 주술사', lvl: 11, hp: 70, ac: 6, dmg: [5, 12], exp: 80, step: 360, atk: 1700, aggro: 7, ranged: 6, magic: true, spr: 'goblin', sc: 1.05, tint: T.purple, gold: [14, 40], drops: [['blue_potion', 0.05], ['book_energy_bolt', 0.01], ['ea_scroll', 0.005]] },
  gob_raider: { name: '고블린 돌격대장', lvl: 12, hp: 110, ac: 3, dmg: [5, 13], exp: 90, step: 300, atk: 1050, aggro: 7, spr: 'goblin_elite_runner', sc: 1, gold: [15, 45], drops: [['orange_potion', 0.08], ['ring_mail', 0.02], ['long_sword', 0.012], ['ew_scroll', 0.006]] },
  goblin_lord:{ name: '고블린 군주 크라그', lvl: 19, hp: 2000, ac: -2, dmg: [12, 26], exp: 2800, step: 330, atk: 1050, aggro: 9, boss: true, spr: 'goblin_elite', sc: 1.6, tint: T.red, gold: [1000, 2000],
    drops: [['ew_scroll', 1, 1, 2], ['ea_scroll', 1], ['bew_scroll', 0.15], ['power_gloves', 0.3], ['bastard_sword', 0.3], ['brave_potion', 0.7, 2, 5], ['elixir_str', 0.06]] },
  // 흐느끼는 늪
  swamp_ghoul:{ name: '늪 구울', lvl: 15, hp: 160, ac: 5, dmg: [6, 14], exp: 120, step: 460, atk: 1300, aggro: 5, undead: true, spr: 'zombie', sc: 1.05, tint: T.green, gold: [15, 50], drops: [['orange_potion', 0.1], ['leather_boots', 0.03], ['ea_scroll', 0.007]] },
  bog_ant:    { name: '독개미', lvl: 16, hp: 150, ac: 3, dmg: [6, 15], exp: 130, step: 330, atk: 1100, aggro: 6, spr: 'fire_ant', sc: 0.95, tint: T.green, gold: [15, 50], drops: [['orange_potion', 0.1], ['claw', 0.01], ['ew_scroll', 0.007]] },
  moss_grave: { name: '이끼 낀 무덤', lvl: 18, hp: 220, ac: 2, dmg: [7, 16], exp: 170, step: 0, atk: 2100, aggro: 7, ranged: 6, magic: true, still: true, undead: true, spr: 'cursed_grave', sc: 0.95, tint: T.green, gold: [40, 110], drops: [['teleport_scroll', 0.2], ['ew_scroll', 0.012], ['ea_scroll', 0.012], ['ring_guard', 0.008]] },
  // 황금 모래 사막
  scorpion:   { name: '사막 전갈', lvl: 17, hp: 170, ac: 2, dmg: [7, 16], exp: 150, step: 330, atk: 1100, aggro: 6, spr: 'antlion', sc: 0.95, tint: T.sand, gold: [20, 60], drops: [['orange_potion', 0.1], ['green_potion', 0.03], ['ew_scroll', 0.008]] },
  mummy:      { name: '붕대 망자', lvl: 19, hp: 220, ac: 3, dmg: [8, 18], exp: 190, step: 480, atk: 1300, aggro: 5, undead: true, spr: 'zombie', sc: 1.05, tint: T.sand, gold: [20, 70], drops: [['clear_potion', 0.04], ['robe', 0.03], ['ea_scroll', 0.01]] },
  sand_raider:{ name: '사막 약탈자', lvl: 20, hp: 200, ac: 1, dmg: [8, 19], exp: 200, step: 300, atk: 1050, aggro: 7, spr: 'goblin_elite_runner', sc: 1.05, tint: T.sand, gold: [30, 90], drops: [['orange_potion', 0.12], ['chain_mail', 0.012], ['wind_bow', 0.004], ['ew_scroll', 0.01]] },
  sand_tyrant:{ name: '모래폭군 아크라브', lvl: 27, hp: 3200, ac: -4, dmg: [15, 32], exp: 6500, step: 340, atk: 1050, aggro: 9, boss: true, spr: 'antlion_armored', sc: 1.4, tint: T.gold, gold: [1800, 3500],
    drops: [['ew_scroll', 1, 2, 3], ['ea_scroll', 1, 2, 3], ['bew_scroll', 0.25], ['bea_scroll', 0.25], ['sand_ring', 0.35], ['elixir_dex', 0.12]] },
  // 거인의 협곡
  canyon_ogre:{ name: '협곡 오우거', lvl: 23, hp: 330, ac: 1, dmg: [11, 24], exp: 320, step: 380, atk: 1250, aggro: 6, spr: 'hobgoblin', sc: 1.3, tint: T.dark, gold: [30, 100], drops: [['clear_potion', 0.06], ['battle_axe', 0.012], ['iron_boots', 0.015], ['ew_scroll', 0.012]] },
  canyon_sling:{ name: '협곡 투척병', lvl: 23, hp: 280, ac: 2, dmg: [10, 22], exp: 300, step: 360, atk: 1400, aggro: 8, ranged: 6, spr: 'hobgoblin_archer', sc: 1.2, tint: T.dark, gold: [30, 100], drops: [['silver_arrow', 0.2, 30, 80], ['long_bow', 0.02], ['ea_scroll', 0.012]] },
  stone_giant:{ name: '바위 거인', lvl: 26, hp: 450, ac: -1, dmg: [12, 28], exp: 430, step: 420, atk: 1400, aggro: 6, spr: 'minotaur', sc: 1.0, tint: T.stone, gold: [40, 130], drops: [['clear_potion', 0.08], ['tower_shield', 0.012], ['plate_mail', 0.006], ['ew_scroll', 0.016], ['ea_scroll', 0.016]] },
  giant_king: { name: '거인왕 고르몬', lvl: 33, hp: 5200, ac: -5, dmg: [20, 42], exp: 12000, step: 380, atk: 1250, aggro: 9, boss: true, spr: 'minotaur', sc: 1.35, tint: T.red, gold: [3000, 6000],
    drops: [['ew_scroll', 1, 2, 4], ['ea_scroll', 1, 2, 4], ['bew_scroll', 0.3], ['bea_scroll', 0.3], ['giant_hammer', 0.35], ['ring_str', 0.2], ['elixir_str', 0.15], ['elixir_con', 0.15]] },
  // 서리바람 설원
  ice_zombie: { name: '얼어붙은 망자', lvl: 24, hp: 300, ac: 1, dmg: [10, 23], exp: 330, step: 480, atk: 1300, aggro: 6, undead: true, spr: 'zombie', sc: 1.05, tint: T.ice, gold: [30, 100], drops: [['clear_potion', 0.06], ['steel_helm', 0.01], ['ew_scroll', 0.012]] },
  ice_skel:   { name: '서리 해골', lvl: 26, hp: 320, ac: 0, dmg: [11, 25], exp: 370, step: 340, atk: 1100, aggro: 7, undead: true, spr: 'skeleton', sc: 1.05, tint: T.ice, gold: [35, 110], drops: [['clear_potion', 0.07], ['bastard_sword', 0.012], ['ea_scroll', 0.014]] },
  ice_mage:   { name: '빙결 술사', lvl: 27, hp: 280, ac: 1, dmg: [12, 26], exp: 400, step: 380, atk: 1700, aggro: 8, ranged: 6, magic: true, undead: true, spr: 'skeleton_mage', sc: 1.05, tint: T.ice, gold: [40, 120], drops: [['blue_potion', 0.08], ['wizard_hat', 0.02], ['book_ice_dagger', 0.01], ['ea_scroll', 0.014]] },
  frost_wyrm: { name: '서리비룡 힐다르', lvl: 35, hp: 6500, ac: -6, dmg: [22, 45], exp: 15000, step: 320, atk: 1150, aggro: 10, ranged: 6, magic: true, boss: true, spr: 'wyvern_air', sc: 0.95, tint: T.ice, gold: [3500, 7000],
    drops: [['ew_scroll', 1, 2, 4], ['ea_scroll', 1, 2, 4], ['bew_scroll', 0.3], ['bea_scroll', 0.3], ['frostwing_bow', 0.3], ['mr_cloak', 0.4], ['elixir_wis', 0.15], ['elixir_dex', 0.15]] },
  // 상아빛 마탑
  tower_guard:{ name: '마탑 경비 해골', lvl: 19, hp: 200, ac: 2, dmg: [8, 17], exp: 180, step: 350, atk: 1100, aggro: 7, undead: true, spr: 'skeleton', sc: 1.05, tint: T.ivory, gold: [25, 70], drops: [['clear_potion', 0.04], ['iron_helm', 0.02], ['ew_scroll', 0.01]] },
  fire_mage:  { name: '화염 술사', lvl: 21, hp: 200, ac: 2, dmg: [10, 21], exp: 230, step: 380, atk: 1700, aggro: 8, ranged: 6, magic: true, undead: true, spr: 'skeleton_mage', sc: 1.05, tint: T.red, gold: [30, 90], drops: [['blue_potion', 0.07], ['book_fireball', 0.006], ['crystal_staff', 0.006], ['ea_scroll', 0.012]] },
  living_armor:{ name: '살아있는 갑옷', lvl: 27, hp: 420, ac: -2, dmg: [12, 27], exp: 420, step: 360, atk: 1150, aggro: 7, spr: 'skeleton_knight_boss', sc: 0.85, tint: T.ivory, gold: [40, 130], drops: [['clear_potion', 0.08], ['plate_mail', 0.008], ['tower_shield', 0.01], ['ew_scroll', 0.018]] },
  gargoyle:   { name: '석상 가고일', lvl: 31, hp: 480, ac: -3, dmg: [14, 30], exp: 560, step: 320, atk: 1100, aggro: 8, spr: 'wyvern', sc: 0.55, tint: T.stone, gold: [50, 150], drops: [['clear_potion', 0.1], ['mage_robe', 0.008], ['amulet_wis', 0.004], ['ea_scroll', 0.02]] },
  archmage:   { name: '타락한 대마법사 벨리스', lvl: 42, hp: 10000, ac: -8, dmg: [26, 52], exp: 28000, step: 360, atk: 1300, aggro: 10, ranged: 6, magic: true, boss: true, undead: true, spr: 'skeleton_mage_high_boss', sc: 1.25, tint: T.violet, gold: [7000, 14000],
    drops: [['ew_scroll', 1, 3, 5], ['ea_scroll', 1, 3, 5], ['bew_scroll', 0.5, 1, 2], ['bea_scroll', 0.5, 1, 2], ['archmage_staff', 0.35], ['amulet_wis', 0.4], ['elixir_int', 0.25], ['elixir_wis', 0.25]] },
  // 용의 계곡 / 화룡의 둥지
  wind_wyvern:{ name: '바람 와이번', lvl: 31, hp: 480, ac: -2, dmg: [14, 30], exp: 560, step: 300, atk: 1100, aggro: 8, spr: 'wyvern_air', sc: 0.55, gold: [50, 150], drops: [['clear_potion', 0.1], ['wind_bow', 0.01], ['mr_cloak', 0.006], ['ew_scroll', 0.02]] },
  young_drake:{ name: '어린 화룡', lvl: 34, hp: 580, ac: -3, dmg: [15, 33], exp: 700, step: 320, atk: 1150, aggro: 8, ranged: 5, magic: true, spr: 'wyvern_fire', sc: 0.75, tint: T.red, gold: [60, 180], drops: [['clear_potion', 0.12], ['ea_scroll', 0.022], ['ew_scroll', 0.022], ['bew_scroll', 0.002]] },
  lava_ant:   { name: '용암 개미', lvl: 36, hp: 600, ac: -3, dmg: [16, 34], exp: 740, step: 320, atk: 1050, aggro: 7, spr: 'fire_ant', sc: 1.15, tint: T.red, gold: [60, 180], drops: [['clear_potion', 0.12], ['iron_boots', 0.02], ['ew_scroll', 0.022]] },
  flame_knight:{ name: '불꽃 해골 기사', lvl: 39, hp: 680, ac: -4, dmg: [18, 38], exp: 880, step: 330, atk: 1050, aggro: 8, undead: true, spr: 'skeleton_knight_boss', sc: 0.9, tint: T.red, gold: [80, 220], drops: [['clear_potion', 0.14], ['plate_mail', 0.01], ['dual_blade', 0.008], ['ew_scroll', 0.025], ['bea_scroll', 0.003]] },
  fire_dragon:{ name: '화룡 이그니르', lvl: 50, hp: 18000, ac: -12, dmg: [34, 68], exp: 60000, step: 330, atk: 1200, aggro: 11, ranged: 6, magic: true, boss: true, spr: 'wyvern_fire', sc: 1.55, tint: T.red, gold: [15000, 30000],
    drops: [['bew_scroll', 1, 2, 3], ['bea_scroll', 1, 2, 3], ['ew_scroll', 1, 4, 6], ['ea_scroll', 1, 4, 6], ['dragon_sword', 0.3], ['drake_scale', 0.3], ['elixir_str', 0.3], ['elixir_con', 0.3], ['elixir_int', 0.2]] },
  // 잊힌 지저 신전
  temple_guard:{ name: '신전 수호기사', lvl: 42, hp: 820, ac: -5, dmg: [20, 42], exp: 1050, step: 330, atk: 1050, aggro: 8, undead: true, spr: 'skeleton_knight_boss', sc: 0.95, tint: T.gold, gold: [100, 260], drops: [['clear_potion', 0.15], ['guardian_helm', 0.004], ['ew_scroll', 0.03], ['ea_scroll', 0.03], ['bew_scroll', 0.004]] },
  shade:      { name: '그림자 망령', lvl: 41, hp: 700, ac: -4, dmg: [19, 40], exp: 950, step: 300, atk: 1000, aggro: 8, undead: true, spr: 'zombie_dark', sc: 1.1, tint: T.violet, gold: [90, 240], drops: [['clear_potion', 0.15], ['shadow_garb', 0.01], ['ea_scroll', 0.03], ['bea_scroll', 0.004]] },
  high_priest:{ name: '타락한 대사제', lvl: 44, hp: 720, ac: -4, dmg: [22, 44], exp: 1150, step: 380, atk: 1600, aggro: 9, ranged: 6, magic: true, undead: true, spr: 'skeleton_mage_boss', sc: 0.9, tint: T.gold, gold: [120, 300], drops: [['clear_potion', 0.15], ['amulet_wis', 0.006], ['ew_scroll', 0.03], ['elixir_wis', 0.006]] },
  temple_lord:{ name: '신전의 주인 아스테르', lvl: 52, hp: 22000, ac: -14, dmg: [36, 72], exp: 80000, step: 340, atk: 1100, aggro: 11, boss: true, undead: true, spr: 'skeleton_knight_boss', sc: 1.35, tint: T.gold, gold: [20000, 40000],
    drops: [['bew_scroll', 1, 2, 4], ['bea_scroll', 1, 2, 4], ['ew_scroll', 1, 5, 8], ['ea_scroll', 1, 5, 8], ['temple_blades', 0.3], ['guardian_helm', 0.5], ['abyss_plate', 0.2], ['elixir_dex', 0.3], ['elixir_wis', 0.3]] },

  // 바람언덕 평원
  ant_small:  { name: '들개미', lvl: 1, hp: 12, ac: 9, dmg: [1, 3], exp: 6, step: 420, atk: 1300, spr: 'antlion_small', sc: 0.75, gold: [2, 8], drops: [['red_potion', 0.08]] },
  goblin:     { name: '고블린', lvl: 3, hp: 26, ac: 8, dmg: [2, 5], exp: 14, step: 360, atk: 1150, spr: 'goblin', sc: 1, gold: [5, 20], drops: [['red_potion', 0.12], ['dagger', 0.03], ['leather_helm', 0.03], ['return_scroll', 0.04]] },
  goblin_scout:{ name: '고블린 척후병', lvl: 4, hp: 30, ac: 7, dmg: [2, 6], exp: 18, step: 300, atk: 1100, aggro: 6, spr: 'goblin', sc: 0.95, tint: 'hue-rotate(160deg) saturate(1.3)', gold: [6, 22], drops: [['red_potion', 0.12], ['short_sword', 0.03], ['leather_boots', 0.03]] },
  hobgoblin:  { name: '홉고블린', lvl: 6, hp: 48, ac: 6, dmg: [3, 8], exp: 30, step: 360, atk: 1150, spr: 'hobgoblin', sc: 1, gold: [10, 30], drops: [['red_potion', 0.14], ['round_shield', 0.03], ['leather_gloves', 0.03], ['leather_armor', 0.03], ['ea_scroll', 0.003]] },
  hob_archer: { name: '홉고블린 궁수', lvl: 7, hp: 42, ac: 6, dmg: [3, 8], exp: 34, step: 360, atk: 1400, aggro: 7, ranged: 6, spr: 'hobgoblin_archer', sc: 1, gold: [10, 30], drops: [['arrow', 0.3, 30, 120], ['short_bow', 0.04], ['teleport_scroll', 0.05], ['ew_scroll', 0.003]] },
  antlion:    { name: '개미귀신', lvl: 8, hp: 70, ac: 5, dmg: [4, 10], exp: 44, step: 380, atk: 1250, spr: 'antlion', sc: 0.85, gold: [0, 10], drops: [['orange_potion', 0.06], ['green_potion', 0.03]] },
  goblin_elite:{ name: '고블린 정예병', lvl: 9, hp: 80, ac: 4, dmg: [4, 11], exp: 52, step: 340, atk: 1100, aggro: 6, spr: 'goblin_elite', sc: 1, gold: [15, 45], drops: [['red_potion', 0.15], ['orange_potion', 0.05], ['ring_mail', 0.02], ['iron_helm', 0.015], ['long_sword', 0.01], ['ea_scroll', 0.005], ['ew_scroll', 0.004]] },
  // 안개 숲 / 잿빛 황무지
  fire_ant:   { name: '불개미', lvl: 11, hp: 95, ac: 4, dmg: [5, 13], exp: 78, step: 330, atk: 1100, aggro: 6, spr: 'fire_ant', sc: 0.9, gold: [10, 35], drops: [['orange_potion', 0.1], ['chain_mail', 0.01], ['ew_scroll', 0.005]] },
  skel_weak:  { name: '떠도는 해골', lvl: 10, hp: 80, ac: 5, dmg: [4, 11], exp: 64, step: 380, atk: 1200, aggro: 5, undead: true, spr: 'skeleton_weak', sc: 1, gold: [15, 40], drops: [['red_potion', 0.12], ['short_sword', 0.03], ['iron_helm', 0.015], ['ew_scroll', 0.004]] },
  zombie:     { name: '썩은 망자', lvl: 12, hp: 120, ac: 7, dmg: [5, 13], exp: 82, step: 520, atk: 1500, aggro: 4, undead: true, spr: 'zombie', sc: 1, gold: [10, 40], drops: [['orange_potion', 0.08], ['leather_boots', 0.03], ['ea_scroll', 0.005]] },
  grave:      { name: '저주받은 무덤', lvl: 14, hp: 160, ac: 2, dmg: [6, 14], exp: 120, step: 0, atk: 2200, aggro: 7, ranged: 6, magic: true, still: true, undead: true, spr: 'cursed_grave', sc: 0.9, gold: [30, 90], drops: [['teleport_scroll', 0.2], ['ew_scroll', 0.01], ['ea_scroll', 0.01], ['ring_guard', 0.006]] },
  karnya:     { name: '철갑 여왕개미 카르냐', lvl: 20, hp: 1200, ac: -2, dmg: [12, 26], exp: 2200, step: 360, atk: 1100, aggro: 8, boss: true, spr: 'antlion_armored', sc: 1.25, gold: [800, 1500],
    drops: [['ew_scroll', 1], ['ea_scroll', 1], ['bew_scroll', 0.15], ['power_gloves', 0.25], ['brave_potion', 0.6, 2, 5], ['green_potion', 0.8, 3, 6], ['elixir_str', 0.05], ['elixir_dex', 0.05]] },
  // 망각의 지하묘지
  skeleton:   { name: '해골 병사', lvl: 13, hp: 115, ac: 4, dmg: [5, 13], exp: 95, step: 360, atk: 1150, aggro: 5, undead: true, spr: 'skeleton', sc: 1, gold: [15, 50], drops: [['red_potion', 0.12], ['long_sword', 0.015], ['round_shield', 0.03], ['ew_scroll', 0.006]] },
  skel_archer:{ name: '해골 궁수', lvl: 15, hp: 105, ac: 4, dmg: [5, 13], exp: 115, step: 380, atk: 1400, aggro: 7, ranged: 6, undead: true, spr: 'skeleton_archer', sc: 1, gold: [20, 60], drops: [['silver_arrow', 0.15, 20, 60], ['long_bow', 0.02], ['teleport_scroll', 0.06], ['ew_scroll', 0.006]] },
  skel_mage:  { name: '해골 마법사', lvl: 17, hp: 110, ac: 4, dmg: [7, 16], exp: 145, step: 380, atk: 1700, aggro: 7, ranged: 6, magic: true, undead: true, spr: 'skeleton_mage', sc: 1, gold: [25, 70], drops: [['blue_potion', 0.06], ['wizard_hat', 0.015], ['book_shield', 0.01], ['ea_scroll', 0.008]] },
  zombie_dark:{ name: '검은 망자', lvl: 22, hp: 260, ac: 2, dmg: [9, 21], exp: 290, step: 480, atk: 1300, aggro: 6, undead: true, spr: 'zombie_dark', sc: 1.05, gold: [30, 100], drops: [['clear_potion', 0.05], ['chain_mail', 0.015], ['ring_guard', 0.01], ['ew_scroll', 0.012], ['ea_scroll', 0.012]] },
  dark_skel:  { name: '타락한 해골 기사', lvl: 24, hp: 300, ac: 0, dmg: [10, 24], exp: 340, step: 340, atk: 1050, aggro: 7, undead: true, spr: 'skeleton', sc: 1.1, tint: 'brightness(0.55) sepia(0.6) hue-rotate(200deg)', gold: [40, 120], drops: [['clear_potion', 0.08], ['bastard_sword', 0.012], ['steel_helm', 0.01], ['iron_boots', 0.015], ['ew_scroll', 0.015]] },
  minotaur:   { name: '미궁의 우두머리', lvl: 27, hp: 480, ac: -1, dmg: [13, 30], exp: 480, step: 380, atk: 1350, aggro: 6, spr: 'minotaur', sc: 0.85, gold: [50, 150], drops: [['clear_potion', 0.1], ['two_hand', 0.012], ['battle_axe', 0.015], ['plate_mail', 0.006], ['ew_scroll', 0.018], ['ea_scroll', 0.018]] },
  bone_knight:{ name: '해골 기사단원', lvl: 30, hp: 520, ac: -3, dmg: [15, 32], exp: 600, step: 340, atk: 1050, aggro: 7, undead: true, spr: 'skeleton_knight_boss', sc: 0.85, gold: [60, 180], drops: [['clear_potion', 0.12], ['tower_shield', 0.012], ['plate_mail', 0.008], ['shadow_garb', 0.008], ['dual_blade', 0.006], ['ew_scroll', 0.02], ['bew_scroll', 0.002]] },
  wraith_mage:{ name: '망령술사', lvl: 31, hp: 420, ac: -1, dmg: [15, 32], exp: 620, step: 380, atk: 1600, aggro: 8, ranged: 6, magic: true, undead: true, spr: 'skeleton_mage_boss', sc: 0.85, gold: [80, 200], drops: [['clear_potion', 0.12], ['crystal_staff', 0.012], ['mage_robe', 0.01], ['amulet_wis', 0.004], ['ew_scroll', 0.02], ['ea_scroll', 0.02], ['bea_scroll', 0.002], ['elixir_int', 0.004]] },
  noktar:     { name: '심연의 감시자 노크타르', lvl: 42, hp: 9000, ac: -10, dmg: [28, 55], exp: 30000, step: 360, atk: 1200, aggro: 10, ranged: 5, magic: true, boss: true, undead: true, spr: 'skeleton_mage_high_boss', sc: 1.3, gold: [8000, 15000],
    drops: [['bew_scroll', 1, 1, 2], ['bea_scroll', 1, 1, 2], ['ew_scroll', 1, 3, 5], ['ea_scroll', 1, 3, 5], ['nok_fang', 0.25], ['frost_whisper', 0.25], ['dawn_bow', 0.25], ['dusk_edge', 0.25], ['abyss_plate', 0.3], ['ring_str', 0.3], ['elixir_str', 0.3], ['elixir_con', 0.3]] },
  // 수정 동굴
  frost_ant:  { name: '서리 개미', lvl: 18, hp: 190, ac: 2, dmg: [8, 18], exp: 210, step: 340, atk: 1100, aggro: 6, spr: 'ice_ant', sc: 0.9, gold: [30, 90], drops: [['orange_potion', 0.15], ['claw', 0.012], ['iron_boots', 0.015], ['ew_scroll', 0.01], ['ea_scroll', 0.01]] },
  wyvern_w:   { name: '물빛 와이번', lvl: 20, hp: 240, ac: 0, dmg: [9, 21], exp: 260, step: 320, atk: 1150, aggro: 7, spr: 'wyvern_water', sc: 0.6, gold: [30, 100], drops: [['clear_potion', 0.05], ['wizard_hat', 0.015], ['ring_guard', 0.01], ['ew_scroll', 0.012]] },
  wyvern:     { name: '와이번', lvl: 22, hp: 280, ac: 0, dmg: [10, 23], exp: 300, step: 320, atk: 1150, aggro: 7, spr: 'wyvern', sc: 0.6, gold: [40, 110], drops: [['clear_potion', 0.07], ['mr_cloak', 0.006], ['ew_scroll', 0.014]] },
  wyvern_f:   { name: '화염 와이번', lvl: 24, hp: 320, ac: -1, dmg: [11, 25], exp: 360, step: 320, atk: 1150, aggro: 7, ranged: 5, magic: true, spr: 'wyvern_fire', sc: 0.62, gold: [40, 120], drops: [['clear_potion', 0.08], ['wind_bow', 0.006], ['ew_scroll', 0.016], ['ea_scroll', 0.016]] },
  virga:      { name: '폭풍날개 비르가', lvl: 28, hp: 2600, ac: -4, dmg: [16, 34], exp: 6000, step: 320, atk: 1050, aggro: 9, ranged: 5, magic: true, boss: true, spr: 'wyvern_fire', sc: 0.95, tint: 'hue-rotate(220deg) saturate(1.4)', gold: [1500, 3000],
    drops: [['ew_scroll', 1, 2, 3], ['ea_scroll', 1, 2, 3], ['bew_scroll', 0.3], ['bea_scroll', 0.3], ['long_bow', 0.4], ['mr_cloak', 0.3], ['amulet_wis', 0.2], ['elixir_dex', 0.1], ['elixir_wis', 0.1]] },
};

// ---- 맵 스폰 테이블 ----
const ZONES = {
  field_near: [['ant_small', 4], ['goblin', 4], ['goblin_scout', 2], ['hobgoblin', 2]],
  field_mid:  [['hobgoblin', 3], ['hob_archer', 2], ['antlion', 2], ['goblin_elite', 2]],
  field_far:  [['goblin_elite', 2], ['fire_ant', 3], ['skel_weak', 2], ['zombie', 2], ['grave', 1]],
  d1: [['skel_weak', 3], ['zombie', 3], ['skeleton', 2]],
  d2: [['skeleton', 2], ['skel_archer', 3], ['skel_mage', 2], ['grave', 1]],
  d3: [['frost_ant', 3], ['wyvern_w', 3], ['wyvern', 1]],
  d3b:[['wyvern', 3], ['wyvern_f', 3], ['frost_ant', 1]],
  d4: [['zombie_dark', 3], ['dark_skel', 3], ['minotaur', 2]],
  d5: [['bone_knight', 3], ['wraith_mage', 3], ['minotaur', 1], ['demon', 1]],
  isle: [['sand_crab', 5], ['ant_small', 2], ['pirate_gob', 4], ['wyvernling', 2]],
  ant1: [['worker_ant', 5], ['ant_small', 2], ['soldier_ant', 2], ['antlion', 1]],
  ant2: [['soldier_ant', 4], ['worker_ant', 2], ['fire_ant', 3], ['antlion', 2]],
  fort: [['gob_spear', 4], ['goblin_elite', 3], ['gob_shaman', 2], ['gob_raider', 2], ['hob_archer', 2]],
  swamp:[['swamp_ghoul', 4], ['bog_ant', 3], ['zombie', 2], ['slime', 2], ['moss_grave', 1]],
  desert:[['scorpion', 4], ['mummy', 3], ['sand_raider', 3], ['fire_ant', 1]],
  canyon:[['canyon_ogre', 4], ['canyon_sling', 3], ['stone_giant', 3], ['troll', 2], ['minotaur', 1]],
  snow: [['ice_zombie', 3], ['ice_skel', 3], ['ice_mage', 2], ['frost_ant', 2], ['frost_bear', 2], ['troll', 1], ['wyvern_w', 1]],
  t1: [['tower_guard', 4], ['skel_mage', 3], ['fire_mage', 2]],
  t2: [['tower_guard', 2], ['fire_mage', 3], ['ice_mage', 3], ['living_armor', 2]],
  t3: [['living_armor', 3], ['ice_mage', 2], ['gargoyle', 3], ['wraith_mage', 1]],
  t4: [['gargoyle', 3], ['living_armor', 2], ['wraith_mage', 3], ['bone_knight', 2]],
  valley:[['wind_wyvern', 4], ['wyvern_f', 3], ['young_drake', 2], ['werebear', 2], ['minotaur', 2]],
  lair: [['lava_ant', 4], ['young_drake', 3], ['flame_knight', 3], ['fire_mage', 1]],
  temple:[['temple_guard', 3], ['shade', 3], ['high_priest', 2], ['bone_knight', 2], ['demon', 2]],
  orcwood:[['orc_grunt', 4], ['orc_archer', 3], ['orc_elite', 2], ['orc_heavy', 2]],
  spider:[['cave_spider', 4], ['venom_spider', 3], ['giant_spider', 2], ['slime', 2]],
};

// ===== HD 8방향 스프라이트 (itch.io 무료 팩, 개인 플레이용) =====
Object.assign(MONS, {
  wolf:        { name: '회색 늑대', lvl: 5, hp: 44, ac: 7, dmg: [3, 7], exp: 26, step: 290, atk: 1000, aggro: 6, spr: 'hd_wolf', sc: 0.78, gold: [3, 14], drops: [['red_potion', 0.12], ['leather_boots', 0.02], ['return_scroll', 0.04]] },
  wolf_brown:  { name: '굶주린 갈색 늑대', lvl: 9, hp: 78, ac: 6, dmg: [4, 10], exp: 52, step: 280, atk: 950, aggro: 7, spr: 'hd_wolf_brown', sc: 0.82, gold: [8, 26], drops: [['red_potion', 0.12], ['orange_potion', 0.04], ['leather_gloves', 0.02]] },
  wolf_black:  { name: '흑랑', lvl: 16, hp: 170, ac: 3, dmg: [7, 16], exp: 150, step: 260, atk: 900, aggro: 8, spr: 'hd_wolf_black', sc: 0.86, gold: [20, 60], drops: [['orange_potion', 0.08], ['ew_scroll', 0.01], ['ea_scroll', 0.01]] },
  wolf_red:    { name: '불모의 붉은 늑대', lvl: 22, hp: 260, ac: 2, dmg: [9, 21], exp: 270, step: 260, atk: 900, aggro: 8, spr: 'hd_wolf_red', sc: 0.9, gold: [25, 80], drops: [['clear_potion', 0.05], ['ew_scroll', 0.012]] },
  wolf_arctic: { name: '설원 늑대', lvl: 25, hp: 300, ac: 1, dmg: [10, 23], exp: 340, step: 260, atk: 900, aggro: 8, spr: 'hd_wolf_arctic', sc: 0.9, gold: [30, 90], drops: [['clear_potion', 0.05], ['ea_scroll', 0.012]] },
  green_knight:{ name: '배반한 숲의 기사', lvl: 15, hp: 190, ac: 2, dmg: [7, 16], exp: 160, step: 360, atk: 1100, aggro: 6, spr: 'hd_knight_green', sc: 1, gold: [25, 70], drops: [['orange_potion', 0.08], ['iron_helm', 0.02], ['round_shield', 0.02], ['ew_scroll', 0.01]] },
  red_knight:  { name: '붉은 기사단 기사', lvl: 23, hp: 340, ac: -1, dmg: [10, 23], exp: 330, step: 350, atk: 1100, aggro: 7, spr: 'hd_knight_red', sc: 1.05, gold: [40, 110], drops: [['clear_potion', 0.06], ['steel_helm', 0.01], ['ew_scroll', 0.015], ['ea_scroll', 0.015]] },
  dark_knight: { name: '흑기사', lvl: 30, hp: 520, ac: -3, dmg: [14, 30], exp: 620, step: 340, atk: 1050, aggro: 8, spr: 'hd_knight_black', sc: 1.1, gold: [60, 160], drops: [['clear_potion', 0.1], ['obsidian_plate', 0.002], ['ew_scroll', 0.02], ['ea_scroll', 0.02], ['bew_scroll', 0.002]] },
  gold_knight: { name: '몰락한 황금기사 발테르', lvl: 38, hp: 9000, ac: -9, dmg: [24, 50], exp: 26000, step: 330, atk: 1050, aggro: 10, boss: true, spr: 'hd_knight_gold', sc: 1.35, gold: [3000, 6000], drops: [['bew_scroll', 0.35], ['bea_scroll', 0.35], ['eacc_scroll', 0.5], ['commander_helm', 0.15], ['obsidian_plate', 0.08]] },
  jade_skel:   { name: '비취 해골', lvl: 20, hp: 230, ac: 1, dmg: [9, 19], exp: 220, step: 350, atk: 1100, aggro: 7, undead: true, spr: 'hd_skeleton_jade', sc: 1, gold: [25, 75], drops: [['clear_potion', 0.04], ['ew_scroll', 0.012]] },
});
// 기존 망자·해골을 HD 스프라이트로 교체
for (const [k, s, t] of [['skel_weak', 'hd_skeleton_ivory'], ['skeleton', 'hd_skeleton'], ['tower_guard', 'hd_skeleton_ash'], ['dark_skel', 'hd_skeleton_charred'],
  ['ice_skel', 'hd_skeleton_ivory', T.ice], ['zombie', 'hd_zombie'], ['swamp_ghoul', 'hd_zombie', T.green], ['zombie_dark', 'hd_zombie', T.dark], ['ice_zombie', 'hd_zombie', T.ice]]) {
  if (!MONS[k]) continue; MONS[k].spr = s; MONS[k].sc = 1; if (t) MONS[k].tint = t; else delete MONS[k].tint;
}
for (const [z, m, w] of [['field_near', 'wolf', 3], ['field_mid', 'wolf_brown', 3], ['field_mid', 'wolf', 1], ['field_far', 'wolf_brown', 2], ['orcwood', 'green_knight', 2], ['orcwood', 'wolf_black', 2],
  ['canyon', 'red_knight', 2], ['canyon', 'wolf_red', 2], ['desert', 'wolf_red', 2], ['snow', 'wolf_arctic', 3], ['fort', 'red_knight', 1], ['valley', 'dark_knight', 2], ['d4', 'dark_knight', 1],
  ['t3', 'dark_knight', 1], ['temple', 'jade_skel', 2], ['swamp', 'jade_skel', 1]]) if (ZONES[z]) ZONES[z].push([m, w]);


const NPCS = {
  smith:   { name: '대장장이 브론', shop: 'smith', color: '#b06030', greet: '좋은 쇠는 배신하지 않지. 무엇이 필요한가?' },
  grocer:  { name: '잡화상 미엘', shop: 'grocer', color: '#d0a040', greet: '물약 넉넉히 챙겨가요. 지하묘지는 만만한 곳이 아니에요.' },
  sage:    { name: '현자 오르웬', shop: 'sage', color: '#6070d0', greet: '마법은 지식을 탐하는 자에게만 응답한다네.' },
  teleporter: { name: '차원술사 세렌', talk: true, color: '#a070e0', greet: '먼 길을 단숨에 건너고 싶나요? 대가만 치르면 어디든 열어 드리죠.' },
  broker:  { name: '그림자 상인 루스', shop: 'all', color: '#707070', greet: '쉿... 여긴 없는 게 없는 곳이야. 값이 좀 비쌀 뿐이지.' },
  guard:   { name: '경비대장 카이른', talk: true, color: '#8090a0',
    greet: '은빛여울 마을에 온 걸 환영하네. 동쪽 들판 너머, 폐허가 된 수도원 아래에 "망각의 지하묘지"가 있지. 가장 깊은 곳의 감시자 노크타르가 깨어난 뒤로 망자들이 들끓고 있네. 실력을 쌓은 뒤 도전하게.' },
};
const SHOPS = {
  smith: ['dagger', 'short_sword', 'long_sword', 'bastard_sword', 'two_hand', 'claw', 'short_bow', 'long_bow', 'oak_staff',
    'leather_helm', 'iron_helm', 'steel_helm', 'mace', 'robe', 'leather_armor', 'ring_mail', 'chain_mail', 'round_shield', 'leather_gloves', 'leather_boots', 'iron_boots', 'cloak'],
  grocer: ['red_potion', 'orange_potion', 'clear_potion', 'green_potion', 'brave_potion', 'forest_draught', 'blue_potion',
    'return_scroll', 'teleport_scroll', 'arrow', 'silver_arrow', 'ew_scroll', 'ea_scroll'],
  sage: 'books',
  all: 'all',
};

// 경험치 표
function expNeed(lv) { return Math.floor(22 * Math.pow(lv, 2.25) + 30); }

// ---- 추가 아이템 ----
Object.assign(ITEMS, {
  mace:       { name: '철퇴', type: 'weapon', min: 2, max: 8, speed: 1, price: 700, cls: ['knight'], tier: 2, undeadBonus: 3 },
  steel_helm: { name: '판금 투구', type: 'armor', slot: 'helm', ac: 3, price: 2400, cls: ['knight'], tier: 3 },
  cew_scroll: { name: '저주받은 무기 마법 주문서', type: 'scroll', effect: 'enchant_weapon', cursed: true, price: 100, stack: true, desc: '무기 -1 (저주)' },
  elixir_str: { name: '힘의 엘릭서', type: 'elixir', stat: 'STR', price: 50000, stack: true, desc: '힘 +1 (영구)' },
  elixir_dex: { name: '민첩의 엘릭서', type: 'elixir', stat: 'DEX', price: 50000, stack: true, desc: '민첩 +1 (영구)' },
  elixir_con: { name: '체력의 엘릭서', type: 'elixir', stat: 'CON', price: 50000, stack: true, desc: '체력 +1 (영구)' },
  elixir_int: { name: '지능의 엘릭서', type: 'elixir', stat: 'INT', price: 50000, stack: true, desc: '지능 +1 (영구)' },
  elixir_wis: { name: '지혜의 엘릭서', type: 'elixir', stat: 'WIS', price: 50000, stack: true, desc: '지혜 +1 (영구)' },
});
for (const id in SPELLS) {
  const sp = SPELLS[id];
  ITEMS['book_' + id] = { name: '마법서 (' + sp.name + ')', type: 'book', spell: id, price: sp.book, cls: sp.cls, lvl: sp.lvl, icon: 225, loot: 'book' };
}
// ---- 아이콘 / 바닥 그림 / 착용 외형 (Flare 아바타 레이어) ----
// vis: head chest legs hands feet main off
const ITEM_VIS = {
  dagger: [96, 'dagger', { main: 'dagger' }], short_sword: [97, 'shortsword', { main: 'shortsword' }], long_sword: [98, 'longsword', { main: 'longsword' }],
  bastard_sword: [100, 'longsword', { main: 'longsword' }], two_hand: [99, 'greatsword', { main: 'greatsword' }], battle_axe: [119, 'battle_axe', { main: 'battle_axe' }],
  claw: [96, 'dagger', { main: 'dagger' }], dual_blade: [97, 'shortsword', { main: 'shortsword' }], mace: [111, 'mace', { main: 'mace' }],
  short_bow: [113, 'shortbow', { main: 'shortbow' }], long_bow: [114, 'longbow', { main: 'longbow' }], wind_bow: [115, 'greatbow', { main: 'greatbow' }],
  oak_staff: [104, 'staff', { main: 'staff' }], crystal_staff: [107, 'greatstaff', { main: 'greatstaff' }],
  nok_fang: [99, 'greatsword', { main: 'zweihander' }], frost_whisper: [106, 'greatstaff', { main: 'greatstaff' }], dawn_bow: [115, 'greatbow', { main: 'greatbow' }], dusk_edge: [98, 'longsword', { main: 'longsword' }],
  leather_helm: [136, 'leather_armor', { head: 'leather_hood' }], iron_helm: [152, 'steel_armor', { head: 'chain_coif' }], steel_helm: [160, 'steel_armor', { head: 'plate_helm' }],
  wizard_hat: [184, 'clothes', { head: 'mage_hood' }],
  robe: [193, 'clothes', { chest: 'mage_vest', legs: 'mage_skirt' }], leather_armor: [137, 'leather_armor', { chest: 'leather_chest', legs: 'leather_pants' }],
  ring_mail: [145, 'steel_armor', { chest: 'chain_cuirass', legs: 'leather_pants' }], chain_mail: [153, 'steel_armor', { chest: 'chain_cuirass', legs: 'chain_greaves' }],
  plate_mail: [161, 'steel_armor', { chest: 'plate_cuirass', legs: 'plate_greaves' }], mage_robe: [185, 'clothes', { chest: 'mage_vest_alt1', legs: 'mage_skirt_alt1' }],
  shadow_garb: [145, 'leather_armor', { chest: 'leather_chest', legs: 'leather_pants' }], abyss_plate: [161, 'steel_armor', { chest: 'plate_cuirass', legs: 'plate_greaves' }],
  round_shield: [120, 'buckler', { off: 'buckler' }], tower_shield: [122, 'shield', { off: 'kite_shield' }],
  leather_gloves: [138, 'belt', { hands: 'leather_gloves' }], power_gloves: [154, 'belt', { hands: 'chain_gloves' }],
  leather_boots: [140, 'boots', { feet: 'leather_boots' }], iron_boots: [164, 'boots', { feet: 'plate_boots' }],
  cloak: [144, 'clothes', {}], mr_cloak: [184, 'clothes', {}],
  ring_str: [207, 'ring', {}], ring_guard: [198, 'ring', {}], amulet_wis: [214, 'gem', {}],
  red_potion: [64, 'hp_potion'], orange_potion: [84, 'hp_potion'], clear_potion: [83, 'hp_potion'], green_potion: [80, 'hp_potion'],
  brave_potion: [81, 'mp_potion'], forest_draught: [82, 'mp_potion'], blue_potion: [65, 'mp_potion'],
  return_scroll: [72, 'scroll'], teleport_scroll: [73, 'scroll'], ew_scroll: [74, 'scroll'], ea_scroll: [75, 'scroll'], bew_scroll: [76, 'scroll'], bea_scroll: [77, 'scroll'], cew_scroll: [78, 'scroll'],
  arrow: [8, 'belt'], silver_arrow: [8, 'belt'], gold: [88, 'coins25'],
  elixir_str: [70, 'gem'], elixir_dex: [69, 'gem'], elixir_con: [71, 'gem'], elixir_int: [68, 'gem'], elixir_wis: [68, 'gem'],
};
Object.assign(ITEM_VIS, { giant_hammer: ITEM_VIS.battle_axe, frostwing_bow: ITEM_VIS.dawn_bow, archmage_staff: ITEM_VIS.frost_whisper, temple_blades: ITEM_VIS.dusk_edge,
  dragon_sword: ITEM_VIS.nok_fang, drake_scale: ITEM_VIS.abyss_plate, guardian_helm: ITEM_VIS.steel_helm, queen_carapace: ITEM_VIS.tower_shield, sand_ring: ITEM_VIS.ring_str });
for (const k in ITEM_VIS) { const [icon, loot, vis] = ITEM_VIS[k]; Object.assign(ITEMS[k], { icon, loot, vis: vis || null }); }
const ITEM_TINT = { abyss_plate: 'sepia(1) hue-rotate(-40deg) saturate(3) brightness(0.7)', shadow_garb: 'brightness(0.45) hue-rotate(240deg)', dusk_edge: 'hue-rotate(250deg) saturate(2)', frost_whisper: 'hue-rotate(180deg)',
  giant_hammer: 'sepia(0.6) brightness(0.8)', frostwing_bow: 'hue-rotate(170deg) brightness(1.2)', archmage_staff: 'hue-rotate(260deg) saturate(2)', temple_blades: 'sepia(1) saturate(3) brightness(1.1)',
  dragon_sword: 'sepia(1) hue-rotate(-30deg) saturate(4)', drake_scale: 'sepia(1) hue-rotate(-25deg) saturate(4) brightness(0.85)', guardian_helm: 'sepia(1) saturate(2.5) brightness(1.1)', queen_carapace: 'sepia(1) hue-rotate(-40deg) saturate(3)' };

// ============================================================
//  희귀 장비 확장 (부위별 · 특수 효과)
//  like: 아이콘/외형을 빌려올 기존 아이템, tint: 색, drop: [최소Lv, 최대Lv, 확률]
//  효과 키: haste(영구 가속) invis(투명화) drainHp drainMp proc(추가 타격) reflect(근접 반사율)
//           dmgB(추가 피해) cap(소지 무게) teleCtrl(순간이동 조종) hpRegenB
// ============================================================
const RARE = {
  // 부츠
  mithril_boots:  { name: '미스릴 부츠', slot: 'boots', ac: 3, dex: 1, cls: ALL, tier: 3, price: 9000, like: 'iron_boots', tint: 'grayscale(1) brightness(1.5) sepia(.2) hue-rotate(180deg)', drop: [18, 34, 0.004] },
  plate_boots:    { name: '판금 장화', slot: 'boots', ac: 4, cls: ['knight'], tier: 3, price: 8000, like: 'iron_boots', drop: [22, 40, 0.004] },
  elven_boots:    { name: '요정족 부츠', slot: 'boots', ac: 2, dex: 1, mr: 5, cls: ['elf'], tier: 3, price: 7000, like: 'leather_boots', tint: 'hue-rotate(60deg) saturate(1.4)', drop: [12, 28, 0.004] },
  shadow_boots:   { name: '그림자 장화', slot: 'boots', ac: 2, dex: 2, cls: ['darkelf'], tier: 4, price: 15000, like: 'leather_boots', tint: 'brightness(.45) hue-rotate(240deg)', drop: [20, 40, 0.003] },
  haste_boots:    { name: '속도의 부츠', slot: 'boots', ac: 1, haste: true, cls: ALL, tier: 4, price: 40000, like: 'leather_boots', tint: 'sepia(1) hue-rotate(60deg) saturate(3)', desc: '착용 중 항상 가속 상태 (초록 물약 효과)', drop: [20, 52, 0.0015] },
  gale_greaves:   { name: '질풍의 장화', slot: 'boots', ac: 3, dex: 1, haste: true, cls: ALL, tier: 5, unique: true, price: 70000, like: 'iron_boots', tint: 'sepia(1) hue-rotate(140deg) saturate(3) brightness(1.2)', desc: '항상 가속 · 바람을 밟는 자의 장화' },
  // 장갑
  mithril_gloves: { name: '미스릴 장갑', slot: 'gloves', ac: 2, cls: ALL, tier: 3, price: 7000, like: 'leather_gloves', tint: 'grayscale(1) brightness(1.5)', drop: [16, 34, 0.004] },
  gauntlets:      { name: '수호의 건틀릿', slot: 'gloves', ac: 3, con: 1, cls: ['knight'], tier: 4, price: 16000, like: 'leather_gloves', tint: 'grayscale(.8) brightness(1.1)', drop: [24, 46, 0.003] },
  mana_gloves:    { name: '마나의 장갑', slot: 'gloves', ac: 1, mp: 10, mpRegen: 2, cls: ALL, tier: 3, price: 9000, like: 'leather_gloves', tint: 'hue-rotate(200deg) saturate(2)', drop: [16, 36, 0.004] },
  archer_gloves:  { name: '궁수의 장갑', slot: 'gloves', ac: 1, hit: 2, dex: 1, cls: ['elf', 'darkelf'], tier: 4, price: 14000, like: 'leather_gloves', tint: 'hue-rotate(90deg)', drop: [18, 40, 0.003] },
  // 투구
  mithril_helm:   { name: '미스릴 투구', slot: 'helm', ac: 3, cls: ALL, tier: 3, price: 8000, like: 'steel_helm', tint: 'grayscale(1) brightness(1.5) sepia(.2) hue-rotate(180deg)', drop: [18, 36, 0.004] },
  mana_helm:      { name: '마나의 투구', slot: 'helm', ac: 2, mp: 25, mpRegen: 1, cls: ALL, tier: 4, price: 15000, like: 'wizard_hat', tint: 'hue-rotate(200deg) saturate(2)', drop: [20, 42, 0.003] },
  commander_helm: { name: '지휘관의 투구', slot: 'helm', ac: 3, hit: 2, dmgB: 1, cls: ['knight', 'darkelf', 'elf'], tier: 4, price: 22000, like: 'steel_helm', tint: 'sepia(1) saturate(2) hue-rotate(-20deg)', drop: [26, 50, 0.002] },
  ward_helm:      { name: '저항의 투구', slot: 'helm', ac: 2, mr: 15, cls: ALL, tier: 4, price: 18000, like: 'iron_helm', tint: 'hue-rotate(250deg) saturate(1.6)', drop: [22, 46, 0.003] },
  // 갑옷
  mithril_mail:   { name: '미스릴 사슬 갑옷', slot: 'armor', ac: 6, cls: ['knight', 'elf', 'darkelf'], tier: 4, price: 20000, light: true, like: 'chain_mail', tint: 'grayscale(1) brightness(1.5) sepia(.2) hue-rotate(180deg)', desc: '가볍고 단단한 갑옷 (무게 감소)', drop: [22, 44, 0.002] },
  elven_mail:     { name: '요정족 사슬 갑옷', slot: 'armor', ac: 5, dex: 1, mr: 5, cls: ['elf'], tier: 4, price: 18000, light: true, like: 'chain_mail', tint: 'hue-rotate(60deg) saturate(1.5) brightness(1.1)', drop: [18, 40, 0.002] },
  obsidian_plate: { name: '흑요석 판금 갑옷', slot: 'armor', ac: 9, cls: ['knight'], tier: 5, price: 45000, like: 'plate_mail', tint: 'brightness(.4) contrast(1.4) hue-rotate(250deg)', drop: [32, 52, 0.0012] },
  spirit_robe:    { name: '정령의 로브', slot: 'armor', ac: 4, mp: 40, mpRegen: 3, int: 1, cls: ['wizard'], tier: 4, price: 22000, like: 'mage_robe', tint: 'hue-rotate(160deg) saturate(1.8) brightness(1.15)', drop: [24, 46, 0.002] },
  assassin_garb:  { name: '암살자의 가죽옷', slot: 'armor', ac: 6, dex: 2, crit: 5, cls: ['darkelf'], tier: 5, price: 40000, like: 'shadow_garb', tint: 'brightness(.35) sepia(1) hue-rotate(-50deg) saturate(3)', drop: [30, 52, 0.0012] },
  // 방패
  mithril_shield: { name: '미스릴 방패', slot: 'shield', ac: 3, cls: ['knight', 'elf', 'darkelf'], tier: 3, price: 9000, like: 'round_shield', tint: 'grayscale(1) brightness(1.5)', drop: [18, 36, 0.004] },
  elven_shield:   { name: '요정족 방패', slot: 'shield', ac: 2, mr: 10, cls: ['elf'], tier: 3, price: 8000, like: 'round_shield', tint: 'hue-rotate(60deg) saturate(1.5)', drop: [14, 34, 0.004] },
  mirror_shield:  { name: '반사의 방패', slot: 'shield', ac: 4, reflect: 0.2, cls: ['knight'], tier: 5, price: 50000, like: 'tower_shield', tint: 'grayscale(1) brightness(1.8) contrast(1.3)', desc: '근접 피해의 20%를 공격자에게 되돌림', drop: [30, 52, 0.001] },
  // 망토
  invis_cloak:    { name: '투명 망토', slot: 'cloak', ac: 1, invis: true, cls: ALL, tier: 4, price: 30000, like: 'cloak', tint: 'grayscale(1) brightness(1.7) opacity(.7)', desc: '착용 후 [사용]하면 투명해져 몬스터가 알아보지 못함. 공격·마법 사용 시 풀림', drop: [12, 52, 0.0012] },
  guard_cloak:    { name: '보호의 망토', slot: 'cloak', ac: 3, cls: ALL, tier: 3, price: 9000, like: 'cloak', tint: 'hue-rotate(200deg)', drop: [16, 36, 0.004] },
  elven_cloak:    { name: '요정족 망토', slot: 'cloak', ac: 2, mr: 10, dex: 1, cls: ['elf'], tier: 4, price: 14000, like: 'cloak', tint: 'hue-rotate(60deg) saturate(1.6)', drop: [16, 40, 0.003] },
  vampire_cloak:  { name: '흡혈귀의 망토', slot: 'cloak', ac: 2, drainHp: 3, cls: ALL, tier: 5, price: 45000, like: 'mr_cloak', tint: 'sepia(1) hue-rotate(-40deg) saturate(4) brightness(.6)', desc: '공격 적중 시 HP 흡수', drop: [30, 52, 0.0012] },
  // 반지 (두 개 착용 가능)
  ring_hp:        { name: '체력의 반지', slot: 'ring', ac: 0, hp: 30, cls: ALL, tier: 3, price: 9000, like: 'ring_guard', tint: 'hue-rotate(-40deg) saturate(2)', drop: [14, 40, 0.003] },
  ring_mp:        { name: '마나의 반지', slot: 'ring', ac: 0, mp: 30, cls: ALL, tier: 3, price: 9000, like: 'ring_guard', tint: 'hue-rotate(200deg) saturate(2)', drop: [14, 40, 0.003] },
  ring_dex:       { name: '민첩의 반지', slot: 'ring', ac: 0, dex: 1, cls: ALL, tier: 4, price: 14000, like: 'ring_str', tint: 'hue-rotate(90deg)', drop: [20, 52, 0.0015] },
  ring_int:       { name: '지능의 반지', slot: 'ring', ac: 0, int: 1, cls: ALL, tier: 4, price: 14000, like: 'ring_str', tint: 'hue-rotate(220deg)', drop: [20, 52, 0.0015] },
  ring_wis:       { name: '지혜의 반지', slot: 'ring', ac: 0, wis: 1, cls: ALL, tier: 4, price: 14000, like: 'ring_str', tint: 'hue-rotate(160deg)', drop: [20, 52, 0.0015] },
  ring_con:       { name: '체력 강화 반지', slot: 'ring', ac: 0, con: 1, cls: ALL, tier: 4, price: 14000, like: 'ring_str', tint: 'hue-rotate(-30deg)', drop: [20, 52, 0.0015] },
  ring_mr:        { name: '저항의 반지', slot: 'ring', ac: 1, mr: 10, cls: ALL, tier: 4, price: 12000, like: 'ring_guard', tint: 'hue-rotate(260deg) saturate(1.5)', drop: [18, 46, 0.002] },
  ring_tele:      { name: '순간이동 조종 반지', slot: 'ring', ac: 0, teleCtrl: true, cls: ALL, tier: 4, price: 25000, like: 'ring_guard', tint: 'hue-rotate(180deg) saturate(3) brightness(1.3)', desc: '순간이동 시 마우스가 가리키는 곳으로 이동', drop: [10, 52, 0.001] },
  // 목걸이
  amulet_hp:      { name: '생명의 목걸이', slot: 'amulet', ac: 0, hp: 40, con: 1, cls: ALL, tier: 4, price: 16000, like: 'amulet_wis', tint: 'hue-rotate(-60deg) saturate(2)', drop: [22, 50, 0.0015] },
  amulet_mr:      { name: '수호의 목걸이', slot: 'amulet', ac: 1, mr: 15, cls: ALL, tier: 4, price: 15000, like: 'amulet_wis', tint: 'hue-rotate(250deg)', drop: [20, 50, 0.0015] },
  amulet_str:     { name: '투사의 목걸이', slot: 'amulet', ac: 0, str: 1, dmgB: 1, cls: ALL, tier: 4, price: 18000, like: 'amulet_wis', tint: 'hue-rotate(-30deg) saturate(3)', drop: [24, 52, 0.0012] },
  // 벨트 (새 부위)
  belt_leather:   { name: '가죽 벨트', slot: 'belt', ac: 0, cap: 150, cls: ALL, tier: 1, price: 600, like: 'leather_gloves', novis: true, desc: '소지 무게 +150' },
  belt_ogre:      { name: '오우거의 벨트', slot: 'belt', ac: 0, str: 1, cap: 400, cls: ALL, tier: 4, price: 18000, like: 'power_gloves', novis: true, tint: 'sepia(1) saturate(2)', desc: '소지 무게 +400', drop: [20, 40, 0.002] },
  belt_mana:      { name: '마나의 벨트', slot: 'belt', ac: 0, mp: 20, mpRegen: 1, cap: 100, cls: ALL, tier: 3, price: 9000, like: 'leather_gloves', novis: true, tint: 'hue-rotate(200deg) saturate(2)', drop: [14, 40, 0.003] },
  belt_guard:     { name: '수호 벨트', slot: 'belt', ac: 2, cap: 200, cls: ALL, tier: 4, price: 15000, like: 'leather_gloves', novis: true, tint: 'grayscale(1) brightness(1.5)', drop: [22, 50, 0.002] },
  // 귀걸이 (새 부위)
  earring_wis:    { name: '지혜의 귀걸이', slot: 'earring', ac: 0, wis: 1, mp: 10, cls: ALL, tier: 4, price: 14000, like: 'amulet_wis', novis: true, tint: 'hue-rotate(160deg)', drop: [18, 50, 0.0015] },
  earring_life:   { name: '생명의 귀걸이', slot: 'earring', ac: 0, hp: 25, hpRegenB: 1, cls: ALL, tier: 3, price: 9000, like: 'amulet_wis', novis: true, tint: 'hue-rotate(-60deg) saturate(2)', drop: [14, 46, 0.002] },
  earring_guard:  { name: '수호의 귀걸이', slot: 'earring', ac: 1, mr: 5, cls: ALL, tier: 3, price: 8000, like: 'amulet_wis', novis: true, tint: 'grayscale(1) brightness(1.4)', drop: [12, 44, 0.002] },
  // 티셔츠 (새 부위, 강화 가능)
  tshirt:         { name: '면 티셔츠', slot: 'shirt', ac: 1, cls: ALL, tier: 1, price: 500, like: 'robe', novis: true },
  tshirt_mr:      { name: '저항의 티셔츠', slot: 'shirt', ac: 1, mr: 8, cls: ALL, tier: 4, price: 16000, like: 'robe', novis: true, tint: 'hue-rotate(250deg) saturate(2)', drop: [20, 52, 0.0012] },
  // 무기
  mithril_dagger: { name: '미스릴 단검', type: 'weapon', min: 2, max: 8, speed: 0.75, hit: 2, cls: ALL, tier: 3, price: 6000, like: 'dagger', tint: 'grayscale(1) brightness(1.6)', drop: [12, 34, 0.003] },
  mana_dagger:    { name: '마나 흡수 단검', type: 'weapon', min: 2, max: 6, speed: 0.8, drainMp: 3, cls: ALL, tier: 4, price: 25000, like: 'dagger', tint: 'hue-rotate(200deg) saturate(3)', desc: '공격 적중 시 MP 흡수', drop: [16, 46, 0.0012] },
  vampire_sword:  { name: '흡혈의 검', type: 'weapon', min: 4, max: 13, speed: 1, drainHp: 4, cls: ['knight', 'darkelf'], tier: 5, price: 45000, like: 'long_sword', tint: 'sepia(1) hue-rotate(-40deg) saturate(4) brightness(.7)', desc: '공격 적중 시 HP 흡수', drop: [28, 52, 0.0008] },
  flame_sword:    { name: '화염의 검', type: 'weapon', min: 4, max: 12, speed: 1, proc: { ch: 0.22, dmg: [8, 18], fx: 'fireball', col: '#ff8030', name: '화염' }, cls: ['knight', 'darkelf'], tier: 5, price: 40000, like: 'long_sword', tint: 'sepia(1) hue-rotate(-30deg) saturate(5)', desc: '공격 시 22% 확률로 화염 추가 피해', drop: [26, 52, 0.0008] },
  thunder_staff:  { name: '뇌전의 지팡이', type: 'weapon', min: 3, max: 8, speed: 1, twoHand: true, sp: 5, proc: { ch: 0.25, dmg: [10, 22], fx: 'lightning', col: '#e0e8ff', name: '번개' }, cls: ['wizard'], tier: 5, price: 40000, like: 'crystal_staff', tint: 'hue-rotate(180deg) saturate(2) brightness(1.3)', desc: '공격 시 25% 확률로 번개 추가 피해', drop: [26, 52, 0.0008] },
  holy_mace:      { name: '축복받은 철퇴', type: 'weapon', min: 3, max: 10, speed: 1, undeadBonus: 8, cls: ['knight', 'wizard'], tier: 4, price: 15000, like: 'mace', tint: 'sepia(1) saturate(2.5) brightness(1.3)', drop: [14, 34, 0.002] },
  elven_bow:      { name: '요정족 활', type: 'weapon', min: 3, max: 10, speed: 0.85, ranged: true, twoHand: true, hit: 3, cls: ['elf'], tier: 4, price: 16000, like: 'long_bow', tint: 'hue-rotate(60deg) saturate(1.6)', drop: [16, 40, 0.002] },
  crossbow:       { name: '석궁', type: 'weapon', min: 3, max: 12, speed: 1.2, ranged: true, twoHand: true, hit: 1, cls: ['knight', 'elf', 'darkelf'], tier: 3, price: 5000, like: 'short_bow', tint: 'sepia(.8) brightness(.8)', drop: [10, 30, 0.004] },
  abyss_blade:    { name: '심연의 마검 그라벨', type: 'weapon', min: 8, max: 22, speed: 1, twoHand: true, crit: 10, drainHp: 4, hit: 3, cls: ['knight'], tier: 6, unique: true, price: 90000, like: 'two_hand', tint: 'brightness(.4) sepia(1) hue-rotate(220deg) saturate(4)', desc: '치명타 +10% · HP 흡수' },
};
const NEW_SLOTS = ['belt', 'earring', 'shirt'];
for (const k in RARE) {
  const d = RARE[k]; if (!d.type) d.type = 'armor';
  const base = ITEM_VIS[d.like] || ITEM_VIS.robe;
  ITEMS[k] = Object.assign({}, d, { icon: base[0], loot: base[1], vis: d.novis ? null : (base[2] || null) });
  if (d.tint) ITEM_TINT[k] = d.tint;
  if (d.drop) { const [lo, hi, ch] = d.drop; for (const mk in MONS) { const mo = MONS[mk]; if (!mo.boss && mo.lvl >= lo && mo.lvl <= hi) mo.drops.push([k, ch]); } }
}
// 보스 전용 드롭 추가
MONS.frost_wyrm.drops.push(['gale_greaves', 0.25], ['haste_boots', 0.3]);
MONS.temple_lord.drops.push(['abyss_blade', 0.25], ['invis_cloak', 0.4]);
MONS.noktar.drops.push(['abyss_blade', 0.15], ['vampire_cloak', 0.3]);
MONS.fire_dragon.drops.push(['flame_sword', 0.35], ['mirror_shield', 0.25], ['gale_greaves', 0.15]);
MONS.archmage.drops.push(['thunder_staff', 0.35], ['ring_tele', 0.3], ['spirit_robe', 0.3]);
MONS.giant_king.drops.push(['belt_ogre', 0.5], ['gauntlets', 0.4]);
MONS.sand_tyrant.drops.push(['invis_cloak', 0.2], ['haste_boots', 0.15]);
MONS.goblin_lord.drops.push(['belt_leather', 1], ['crossbow', 0.4]);
MONS.ant_queen.drops.push(['ring_hp', 0.3], ['ring_mp', 0.3]);
MONS.virga.drops.push(['invis_cloak', 0.2], ['elven_bow', 0.3]);
MONS.karnya.drops.push(['ring_tele', 0.08], ['mithril_dagger', 0.3]);
SHOPS.smith.push('crossbow', 'tshirt');
SHOPS.grocer.push('belt_leather', 'eacc_scroll');
// 장신구 강화 주문서 (반지·목걸이·벨트·귀걸이)  — 안전 강화 없음, 실패 시 증발
const ACC_SLOTS = ['ring', 'amulet', 'belt', 'earring'];
ITEMS.eacc_scroll  = { name: '장신구 마법 주문서', type: 'scroll', effect: 'enchant_acc', price: 20000, stack: true, color: '#c080ff', desc: '반지·목걸이·벨트·귀걸이 강화 (+1당 HP+5 MP+3 마법방어+1, +5부터 AC-1 추가) · 안전 강화 없음', icon: ITEM_VIS.ea_scroll[0], loot: 'scroll' };
ITEMS.beacc_scroll = { name: '축복받은 장신구 마법 주문서', type: 'scroll', effect: 'enchant_acc', blessed: true, price: 60000, stack: true, color: '#ffd040', desc: '장신구 강화 · 성공률 높음', icon: ITEM_VIS.bea_scroll[0], loot: 'scroll' };
ITEM_TINT.eacc_scroll = 'hue-rotate(250deg)';
for (const mk in MONS) { const mo = MONS[mk]; if (mo.boss) mo.drops.push(['eacc_scroll', 0.5]); else if (mo.lvl >= 15) mo.drops.push(['eacc_scroll', 0.0015]); }
'use strict';
// ============================================================
//  MYTHIC — 직업별 신화 장비 4세트 (세트 효과 3/6/9/10부위)
//  이름·세계관은 모두 오리지널
// ============================================================
const MYTHIC_SETS = {
  dawn:    { name: '여명의 맹세', cls: 'knight', col: '#ffd060',
    b: [[3, { ac: 3, hp: 60 }, 'AC +3, HP +60'], [6, { dmgB: 4, reflect: 0.1 }, '추가 피해 +4, 근접 피해 반사 10%'], [9, { all: 2, hp: 150, mp: 50, mr: 20 }, '모든 능력치 +2, HP +150, MP +50, MR +20'], [10, { ac: 4, hp: 200, dmgB: 4 }, 'AC +4, HP +200, 추가 피해 +4 · 여명의 빛 효과']] },
  sylvan:  { name: '바람숲의 노래', cls: 'elf', col: '#8ff0a0',
    b: [[3, { ac: 3, hp: 40, mp: 30 }, 'AC +3, HP +40, MP +30'], [6, { hit: 6, dmgB: 3 }, '명중 +6, 추가 피해 +3'], [9, { all: 2, hp: 120, mp: 100, mr: 25 }, '모든 능력치 +2, HP +120, MP +100, MR +25'], [10, { hit: 6, dmgB: 4, mp: 100 }, '명중 +6, 추가 피해 +4, MP +100 · 바람숲 효과']] },
  astral:  { name: '별의 서약', cls: 'wizard', col: '#a8c8ff',
    b: [[3, { ac: 2, mp: 80 }, 'AC +2, MP +80'], [6, { sp: 10, mpRegen: 5 }, '주문력 +10, MP 회복 +5'], [9, { all: 2, hp: 120, mp: 200, mr: 30 }, '모든 능력치 +2, HP +120, MP +200, MR +30'], [10, { sp: 12, mp: 200, mpRegen: 4 }, '주문력 +12, MP +200, MP 회복 +4 · 별빛 효과']] },
  newmoon: { name: '그믐달 밀약', cls: 'darkelf', col: '#d090ff',
    b: [[3, { ac: 3, hp: 50 }, 'AC +3, HP +50'], [6, { crit: 10, drainHp: 6 }, '치명타 +10%, HP 흡수'], [9, { all: 2, hp: 140, mp: 60, mr: 20 }, '모든 능력치 +2, HP +140, MP +60, MR +20'], [10, { crit: 8, dmgB: 4, hp: 150 }, '치명타 +8%, 추가 피해 +4, HP +150 · 그믐달 효과']] },
};
const MYTHIC = {
  // 기사 — 여명의 맹세
  m_dawn_sword:   { name: '여명검 솔라티스', type: 'weapon', min: 9, max: 24, speed: 0.95, hit: 5, dmgB: 2, proc: { ch: 0.2, dmg: [18, 36], fx: 'lightning', col: '#ffe080', name: '여명' }, set: 'dawn', like: 'long_sword', tint: 'sepia(1) saturate(4) hue-rotate(-10deg) brightness(1.5)', desc: '공격 시 20% 확률로 여명의 빛 추가 피해' },
  m_dawn_plate:   { name: '여명의 판금 갑옷', slot: 'armor', ac: 12, con: 2, hp: 80, set: 'dawn', like: 'plate_mail', tint: 'sepia(1) saturate(3) brightness(1.4)' },
  m_dawn_helm:    { name: '여명의 투구', slot: 'helm', ac: 5, hp: 40, set: 'dawn', like: 'steel_helm', tint: 'sepia(1) saturate(3) brightness(1.4)' },
  m_dawn_gaunt:   { name: '여명의 건틀릿', slot: 'gloves', ac: 4, str: 1, dmgB: 2, set: 'dawn', like: 'power_gloves', tint: 'sepia(1) saturate(3) brightness(1.4)' },
  m_dawn_boots:   { name: '여명의 철화', slot: 'boots', ac: 4, con: 1, haste: true, set: 'dawn', like: 'iron_boots', tint: 'sepia(1) saturate(3) brightness(1.4)', desc: '항상 가속' },
  m_dawn_shield:  { name: '여명의 성벽 방패', slot: 'shield', ac: 6, mr: 10, reflect: 0.15, set: 'dawn', like: 'tower_shield', tint: 'sepia(1) saturate(3) brightness(1.4)', desc: '근접 피해의 15%를 되돌림' },
  m_dawn_ring:    { name: '여명의 인장 반지', slot: 'ring', ac: 1, str: 2, hp: 40, set: 'dawn', like: 'ring_str', tint: 'sepia(1) saturate(4) brightness(1.4)' },
  m_dawn_amulet:  { name: '여명의 목걸이', slot: 'amulet', ac: 1, con: 2, hp: 60, set: 'dawn', like: 'amulet_wis', tint: 'sepia(1) saturate(4) brightness(1.4)' },
  m_dawn_earring: { name: '여명의 귀걸이', slot: 'earring', ac: 2, mr: 10, set: 'dawn', like: 'amulet_wis', novis: true, tint: 'sepia(1) saturate(4) brightness(1.4)' },
  // 요정 — 바람숲의 노래
  m_sylv_bow:     { name: '실바렌의 장궁', type: 'weapon', min: 8, max: 21, speed: 0.8, ranged: true, twoHand: true, hit: 8, dex: 1, proc: { ch: 0.22, dmg: [14, 30], fx: 'icicle', col: '#b0ffd0', name: '바람' }, set: 'sylvan', like: 'long_bow', tint: 'hue-rotate(70deg) saturate(2) brightness(1.3)', desc: '공격 시 22% 확률로 바람 화살 추가 피해' },
  m_sylv_mail:    { name: '바람숲 요정 갑옷', slot: 'armor', ac: 8, dex: 3, mr: 10, light: true, set: 'sylvan', like: 'chain_mail', tint: 'hue-rotate(70deg) saturate(2) brightness(1.3)' },
  m_sylv_circlet: { name: '바람숲 서클릿', slot: 'helm', ac: 4, dex: 1, mr: 10, set: 'sylvan', like: 'iron_helm', tint: 'hue-rotate(70deg) saturate(2) brightness(1.3)' },
  m_sylv_gloves:  { name: '바람숲 궁수 장갑', slot: 'gloves', ac: 3, dex: 1, hit: 4, set: 'sylvan', like: 'leather_gloves', tint: 'hue-rotate(70deg) saturate(2) brightness(1.3)' },
  m_sylv_boots:   { name: '바람숲 장화', slot: 'boots', ac: 3, dex: 1, haste: true, set: 'sylvan', like: 'leather_boots', tint: 'hue-rotate(70deg) saturate(2) brightness(1.3)', desc: '항상 가속' },
  m_sylv_cloak:   { name: '바람숲 망토', slot: 'cloak', ac: 4, dex: 1, mr: 15, set: 'sylvan', like: 'mr_cloak', tint: 'hue-rotate(70deg) saturate(2) brightness(1.3)' },
  m_sylv_ring:    { name: '바람숲 반지', slot: 'ring', ac: 1, dex: 2, mp: 30, set: 'sylvan', like: 'ring_str', tint: 'hue-rotate(70deg) saturate(3) brightness(1.3)' },
  m_sylv_amulet:  { name: '바람숲 목걸이', slot: 'amulet', ac: 1, wis: 2, mr: 15, set: 'sylvan', like: 'amulet_wis', tint: 'hue-rotate(70deg) saturate(3) brightness(1.3)' },
  m_sylv_earring: { name: '바람숲 귀걸이', slot: 'earring', ac: 1, hp: 30, mp: 30, set: 'sylvan', like: 'amulet_wis', novis: true, tint: 'hue-rotate(70deg) saturate(3) brightness(1.3)' },
  // 마법사 — 별의 서약
  m_astr_staff:   { name: '성장(星杖) 아스트라', type: 'weapon', min: 6, max: 14, speed: 1, twoHand: true, sp: 15, mpRegen: 3, proc: { ch: 0.3, dmg: [20, 40], fx: 'lightning', col: '#c8dcff', name: '별빛' }, set: 'astral', like: 'crystal_staff', tint: 'hue-rotate(200deg) saturate(2.5) brightness(1.4)', desc: '공격 시 30% 확률로 별빛 추가 피해' },
  m_astr_robe:    { name: '별의 로브', slot: 'armor', ac: 6, int: 3, mp: 120, mpRegen: 5, set: 'astral', like: 'mage_robe', tint: 'hue-rotate(200deg) saturate(2.5) brightness(1.3)' },
  m_astr_crown:   { name: '별의 관', slot: 'helm', ac: 3, int: 2, mp: 60, set: 'astral', like: 'wizard_hat', tint: 'hue-rotate(200deg) saturate(2.5) brightness(1.3)' },
  m_astr_gloves:  { name: '별의 장갑', slot: 'gloves', ac: 2, sp: 5, mpRegen: 3, set: 'astral', like: 'leather_gloves', tint: 'hue-rotate(200deg) saturate(2.5) brightness(1.3)' },
  m_astr_shoes:   { name: '별의 신발', slot: 'boots', ac: 2, haste: true, mp: 30, set: 'astral', like: 'leather_boots', tint: 'hue-rotate(200deg) saturate(2.5) brightness(1.3)', desc: '항상 가속' },
  m_astr_cloak:   { name: '별의 망토', slot: 'cloak', ac: 4, mr: 20, set: 'astral', like: 'mr_cloak', tint: 'hue-rotate(200deg) saturate(2.5) brightness(1.3)' },
  m_astr_ring:    { name: '별의 반지', slot: 'ring', ac: 0, int: 2, sp: 4, set: 'astral', like: 'ring_str', tint: 'hue-rotate(200deg) saturate(3) brightness(1.3)' },
  m_astr_amulet:  { name: '별의 목걸이', slot: 'amulet', ac: 0, wis: 2, mp: 80, set: 'astral', like: 'amulet_wis', tint: 'hue-rotate(200deg) saturate(3) brightness(1.3)' },
  m_astr_earring: { name: '별의 귀걸이', slot: 'earring', ac: 1, mr: 10, mpRegen: 4, set: 'astral', like: 'amulet_wis', novis: true, tint: 'hue-rotate(200deg) saturate(3) brightness(1.3)' },
  // 다크엘프 — 그믐달 밀약
  m_moon_blade:   { name: '그믐 쌍월도', type: 'weapon', min: 8, max: 20, speed: 0.7, crit: 15, drainHp: 5, hit: 4, proc: { ch: 0.2, dmg: [14, 30], fx: 'dark_mist', col: '#d0a0ff', name: '그믐' }, set: 'newmoon', like: 'dagger', tint: 'brightness(.5) sepia(1) hue-rotate(230deg) saturate(4)', desc: '치명타 +15% · HP 흡수 · 20% 확률로 그믐 추가 피해' },
  m_moon_garb:    { name: '그믐달 가죽옷', slot: 'armor', ac: 9, dex: 3, crit: 5, set: 'newmoon', like: 'shadow_garb', tint: 'brightness(.5) sepia(1) hue-rotate(230deg) saturate(4)' },
  m_moon_hood:    { name: '그믐달 두건', slot: 'helm', ac: 4, dex: 1, crit: 3, set: 'newmoon', like: 'leather_helm', tint: 'brightness(.5) sepia(1) hue-rotate(230deg) saturate(4)' },
  m_moon_gloves:  { name: '그믐달 장갑', slot: 'gloves', ac: 3, hit: 3, dmgB: 2, set: 'newmoon', like: 'leather_gloves', tint: 'brightness(.5) sepia(1) hue-rotate(230deg) saturate(4)' },
  m_moon_boots:   { name: '그믐달 장화', slot: 'boots', ac: 3, dex: 1, haste: true, set: 'newmoon', like: 'leather_boots', tint: 'brightness(.5) sepia(1) hue-rotate(230deg) saturate(4)', desc: '항상 가속' },
  m_moon_cloak:   { name: '그믐달 은신 망토', slot: 'cloak', ac: 4, invis: true, mr: 10, set: 'newmoon', like: 'cloak', tint: 'brightness(.5) sepia(1) hue-rotate(230deg) saturate(4)', desc: '착용 후 [사용]하면 투명해짐' },
  m_moon_ring:    { name: '그믐달 반지', slot: 'ring', ac: 0, dex: 2, crit: 5, set: 'newmoon', like: 'ring_str', tint: 'brightness(.6) sepia(1) hue-rotate(230deg) saturate(4)' },
  m_moon_amulet:  { name: '그믐달 목걸이', slot: 'amulet', ac: 0, str: 2, dmgB: 2, set: 'newmoon', like: 'amulet_wis', tint: 'brightness(.6) sepia(1) hue-rotate(230deg) saturate(4)' },
  m_moon_earring: { name: '그믐달 귀걸이', slot: 'earring', ac: 1, hit: 2, hp: 40, set: 'newmoon', like: 'amulet_wis', novis: true, tint: 'brightness(.6) sepia(1) hue-rotate(230deg) saturate(4)' },
  // 10번째 부위: 신화 벨트
  m_dawn_belt:  { name: '여명의 허리띠', slot: 'belt', ac: 2, str: 1, hp: 60, cap: 300, set: 'dawn', like: 'power_gloves', novis: true, tint: 'sepia(1) saturate(3) brightness(1.4)' },
  m_wind_belt:  { name: '바람숲의 허리띠', slot: 'belt', ac: 2, dex: 1, mp: 40, cap: 250, set: 'sylvan', like: 'power_gloves', novis: true, tint: 'sepia(1) hue-rotate(70deg) saturate(3) brightness(1.2)' },
  m_star_belt:  { name: '별의 허리띠', slot: 'belt', ac: 1, int: 1, mp: 80, cap: 200, set: 'astral', like: 'power_gloves', novis: true, tint: 'sepia(1) hue-rotate(180deg) saturate(3) brightness(1.3)' },
  m_moon_belt:  { name: '그믐달 허리띠', slot: 'belt', ac: 2, dex: 1, crit: 2, cap: 250, set: 'newmoon', like: 'power_gloves', novis: true, tint: 'brightness(.6) sepia(1) hue-rotate(230deg) saturate(4)' },
};
const MYTHIC_KEYS = Object.keys(MYTHIC);
for (const k of MYTHIC_KEYS) {
  const d = MYTHIC[k]; if (!d.type) d.type = 'armor';
  d.cls = [MYTHIC_SETS[d.set].cls]; d.tier = 7; d.unique = true; d.mythic = true;
  d.price = d.type === 'weapon' ? 400000 : ['ring', 'amulet', 'earring'].includes(d.slot) ? 200000 : 250000;
  const base = ITEM_VIS[d.like] || ITEM_VIS.robe;
  ITEMS[k] = Object.assign({}, d, { icon: base[0], loot: base[1], vis: d.novis ? null : (base[2] || null) });
  if (d.tint) ITEM_TINT[k] = d.tint;
}
// 신화 장비 드롭: 최상위 보스들이 아주 낮은 확률로 (보스 1회 처치당 약 15%로 신화 1개)
for (const bk of ['fire_dragon', 'temple_lord', 'noktar', 'archmage', 'frost_wyrm', 'giant_king', 'sand_tyrant'])
  if (MONS[bk]) for (const k of MYTHIC_KEYS) MONS[bk].drops.push([k, 0.0045]);
// 착용한 세트 수와 효과
function mythicSets(p) {
  const n = {};
  for (const slot in p.equip) { const it = eqItem(p, slot); const d = it && ITEMS[it.key]; if (d && d.set) n[d.set] = (n[d.set] || 0) + 1; }
  return n;
}

// 10부위 완성 효과: 세트 색의 빛기둥·발밑 고리·떠오르는 입자 (기본 외형·3D 외형 모두)
function mythicFull(p) { const s = p && p.sets; if (!s) return null; for (const k in s) if (s[k] >= 10) return k; return null; }
function drawSetAura(c, sx, sy, col, t) {
  const r = parseInt(col.slice(1, 3), 16), g = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16), rgb = r + ',' + g + ',' + b;
  c.save(); c.globalCompositeOperation = 'lighter';
  const pu = 0.5 + 0.5 * Math.sin(t / 380);
  const gr = c.createLinearGradient(0, sy - 120, 0, sy + 4); gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.7, `rgba(${rgb},${0.10 + 0.08 * pu})`); gr.addColorStop(1, `rgba(${rgb},${0.22 + 0.1 * pu})`);
  c.fillStyle = gr; c.beginPath(); c.ellipse(sx, sy - 50, 26, 70, 0, 0, 7); c.fill();
  for (let i = 0; i < 2; i++) { const k = ((t / 1400) + i / 2) % 1; c.globalAlpha = (1 - k) * 0.8; c.strokeStyle = `rgb(${rgb})`; c.lineWidth = 2; c.beginPath(); c.ellipse(sx, sy, 14 + k * 26, (14 + k * 26) / 2, 0, 0, 7); c.stroke(); }
  c.globalAlpha = 1; c.fillStyle = `rgb(${rgb})`;
  for (let i = 0; i < 10; i++) { const ph = (t / 1600 + i / 10) % 1, a = i * 2.39 + t / 900; c.globalAlpha = (1 - ph) * 0.9; c.beginPath(); c.arc(sx + Math.cos(a) * 18 * (1 - ph * 0.4), sy - ph * 100 + Math.sin(a) * 6, 1.8 + (1 - ph) * 1.2, 0, 7); c.fill(); }
  c.restore();
}
'use strict';
// ============================================================
//  CORE — 유틸, 월드/맵 생성, 길찾기
// ============================================================
const TW = 96, TH = 48;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = Math.random;
function rnd(a, b) { return a + Math.floor(R() * (b - a + 1)); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
let UID = 1; function uid() { return UID++; }
function iso(x, y) { return { x: (x - y) * TW / 2, y: (x + y) * TH / 2 }; }

// 값 노이즈 (맵 생성용)
function makeNoise(rng, w, h, cell) {
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = rng();
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy), tx = sm(fx - ix), ty = sm(fy - iy);
    const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
}

// 지면 타입
const GT = { GRASS: 0, GRASS2: 1, DIRT: 2, WATER: 3, COBBLE: 4, STONE: 5, ASH: 6, CAVE: 7, VOID: 8, SAND: 9 };
// 오브젝트 (막힘)
const OB = { NONE: 0, TREE: 1, ROCK: 2, WALL: 3, HOUSE: 4, DEADTREE: 5, CRYSTAL: 6, PILLAR: 7, FENCE: 8, TOWNWALL: 9 };
// 장식 (안 막힘)
const DC = { NONE: 0, FLOWER: 1, BONES: 2, TUFT: 3, TORCH: 4, CRACK: 5, SHROOM: 6, STAIRS_DOWN: 7, STAIRS_UP: 8, GATE: 9, RUNE: 10 };

// ---- 월드 정의 (오리지널 지명) ----
const WORLD = {
  town:      { name: '은빛여울 마을', type: 'town', w: 46, h: 46, seed: 11, safe: true, theme: 'town' },
  plains:    { name: '바람언덕 평원', type: 'field', w: 96, h: 96, seed: 21, theme: 'plains', spawn: ['field_near'], cap: 100, inner: true, lv: '1~7' },
  forest:    { name: '안개 숲', type: 'field', w: 96, h: 96, seed: 31, theme: 'forest', spawn: ['field_mid'], cap: 90, inner: true, lv: '5~11' },
  wasteland: { name: '잿빛 황무지', type: 'field', w: 104, h: 104, seed: 41, theme: 'ash', spawn: ['field_far'], cap: 95, inner: true, boss: 'karnya', lv: '9~16' },
  cave1:     { name: '수정 동굴 1층', type: 'dungeon', w: 64, h: 64, seed: 51, theme: 'cave', spawn: ['d3'], cap: 60, lv: '16~22' },
  cave2:     { name: '수정 동굴 2층 (폭풍의 둥지)', type: 'dungeon', w: 64, h: 64, seed: 52, theme: 'cave', spawn: ['d3b'], cap: 60, boss: 'virga', lv: '20~28' },
  crypt1:    { name: '망각의 지하묘지 1층', type: 'dungeon', w: 64, h: 64, seed: 61, theme: 'crypt', spawn: ['d1'], cap: 60, lv: '10~14' },
  crypt2:    { name: '망각의 지하묘지 2층', type: 'dungeon', w: 64, h: 64, seed: 62, theme: 'crypt', spawn: ['d2'], cap: 60, lv: '14~20' },
  crypt3:    { name: '망각의 지하묘지 3층', type: 'dungeon', w: 66, h: 66, seed: 63, theme: 'crypt', spawn: ['d4'], cap: 60, lv: '22~29' },
  crypt4:    { name: '망각의 지하묘지 4층', type: 'dungeon', w: 66, h: 66, seed: 64, theme: 'crypt', spawn: ['d5'], cap: 60, lv: '28~36' },
  isle:      { name: '바람섬 해안', type: 'field', w: 84, h: 84, seed: 81, theme: 'isle', gen: 'plains', water: 0.34, spawn: ['isle'], cap: 80, lv: '1~6' },
  antnest1:  { name: '붉은 개미굴 1층', type: 'dungeon', w: 64, h: 64, seed: 82, theme: 'antnest', gen: 'cave', spawn: ['ant1'], cap: 60, lv: '6~12' },
  antnest2:  { name: '붉은 개미굴 2층 (여왕의 방)', type: 'dungeon', w: 64, h: 64, seed: 83, theme: 'antnest', gen: 'cave', spawn: ['ant2'], cap: 60, boss: 'ant_queen', lv: '10~18' },
  fort:      { name: '바위송곳 고블린 요새', type: 'field', w: 96, h: 96, seed: 84, theme: 'fort', gen: 'ash', noVoid: true, treeDen: 0.04, spawn: ['fort'], cap: 100, boss: 'goblin_lord', lv: '8~16' },
  swamp:     { name: '흐느끼는 늪', type: 'field', w: 96, h: 96, seed: 85, theme: 'swamp', gen: 'forest', water: 0.3, treeDen: 0.3, inner: true, spawn: ['swamp'], cap: 95, lv: '14~21' },
  desert:    { name: '황금 모래 사막', type: 'field', w: 104, h: 104, seed: 86, theme: 'desert', gen: 'ash', sand: true, noVoid: true, treeDen: 0.03, inner: true, spawn: ['desert'], cap: 100, boss: 'sand_tyrant', lv: '16~27' },
  canyon:    { name: '거인의 협곡', type: 'field', w: 96, h: 96, seed: 87, theme: 'canyon', gen: 'ash', noVoid: true, spawn: ['canyon'], cap: 95, boss: 'giant_king', lv: '22~33' },
  snow:      { name: '서리바람 설원', type: 'field', w: 100, h: 100, seed: 88, theme: 'snow', gen: 'plains', water: 0.14, spawn: ['snow'], cap: 95, boss: 'frost_wyrm', lv: '24~35' },
  tower1:    { name: '상아빛 마탑 1층', type: 'dungeon', w: 60, h: 60, seed: 89, theme: 'tower', gen: 'crypt', spawn: ['t1'], cap: 60, lv: '18~24' },
  tower2:    { name: '상아빛 마탑 2층', type: 'dungeon', w: 60, h: 60, seed: 90, theme: 'tower', gen: 'crypt', spawn: ['t2'], cap: 60, lv: '22~28' },
  tower3:    { name: '상아빛 마탑 3층', type: 'dungeon', w: 60, h: 60, seed: 91, theme: 'tower', gen: 'crypt', spawn: ['t3'], cap: 60, lv: '27~34' },
  tower4:    { name: '상아빛 마탑 4층 (대마법사의 서재)', type: 'dungeon', w: 60, h: 60, seed: 92, theme: 'tower', gen: 'crypt', spawn: ['t4'], cap: 55, boss: 'archmage', lv: '32~42' },
  valley:    { name: '용의 계곡', type: 'field', w: 104, h: 104, seed: 93, theme: 'valley', gen: 'ash', noVoid: true, inner: true, spawn: ['valley'], cap: 95, boss: 'gold_knight', lv: '30~38' },
  lair:      { name: '화룡의 둥지', type: 'dungeon', w: 66, h: 66, seed: 94, theme: 'lava', gen: 'cave', spawn: ['lair'], cap: 60, boss: 'fire_dragon', lv: '36~50' },
  temple:    { name: '잊힌 지저 신전', type: 'dungeon', w: 66, h: 66, seed: 95, theme: 'temple', gen: 'crypt', spawn: ['temple'], cap: 60, boss: 'temple_lord', lv: '40~52' },
  orcwood:   { name: '오크 부족의 숲', type: 'field', w: 96, h: 96, seed: 96, theme: 'orcwood', gen: 'forest', treeDen: 0.4, inner: true, spawn: ['orcwood'], cap: 100, boss: 'orc_chief', lv: '10~20' },
  spiderden: { name: '거미 굴', type: 'dungeon', w: 64, h: 64, seed: 97, theme: 'spider', gen: 'cave', spawn: ['spider'], cap: 62, boss: 'spider_queen', lv: '14~25' },
  market:    { name: '은빛여울 지하 장터', type: 'dungeon', w: 26, h: 26, seed: 71, safe: true, market: true, theme: 'crypt' },
  crypt5:    { name: '망각의 지하묘지 5층 (심연의 문)', type: 'dungeon', w: 60, h: 60, seed: 65, theme: 'abyss', spawn: ['d5'], cap: 40, boss: 'noktar', lv: '35+' },
};
// [mapA, anchorA, mapB, anchorB]
const LINKS = [
  ['town', 'E', 'plains', 'W'],
  ['plains', 'N', 'forest', 'S'],
  ['plains', 'E', 'wasteland', 'W'],
  ['forest', 'inner', 'cave1', 'up'],
  ['cave1', 'down', 'cave2', 'up'],
  ['wasteland', 'inner', 'crypt1', 'up'],
  ['crypt1', 'down', 'crypt2', 'up'],
  ['crypt2', 'down', 'crypt3', 'up'],
  ['crypt3', 'down', 'crypt4', 'up'],
  ['crypt4', 'down', 'crypt5', 'up'],
  ['plains', 'S', 'isle', 'N'],
  ['plains', 'inner', 'antnest1', 'up'],
  ['antnest1', 'down', 'antnest2', 'up'],
  ['wasteland', 'N', 'fort', 'S'],
  ['forest', 'N', 'swamp', 'S'],
  ['swamp', 'inner', 'tower1', 'up'],
  ['tower1', 'down', 'tower2', 'up'],
  ['tower2', 'down', 'tower3', 'up'],
  ['tower3', 'down', 'tower4', 'up'],
  ['wasteland', 'E', 'desert', 'W'],
  ['desert', 'inner', 'temple', 'up'],
  ['desert', 'E', 'canyon', 'W'],
  ['canyon', 'N', 'snow', 'S'],
  ['canyon', 'E', 'valley', 'W'],
  ['valley', 'inner', 'lair', 'up'],
  ['forest', 'E', 'orcwood', 'W'],
  ['orcwood', 'inner', 'spiderden', 'up'],
];

function newMap(id) {
  const def = WORLD[id], w = def.w, h = def.h;
  return { id, def, name: def.name, type: def.type, theme: def.theme, gen: def.gen || def.theme, w, h, safe: !!def.safe, dark: def.type === 'dungeon',
    g: new Uint8Array(w * h), o: new Uint8Array(w * h), d: new Uint8Array(w * h), v: new Uint8Array(w * h),
    anchors: {}, portals: [], npcs: [], mons: [], items: [], lights: [], bossNext: 0, reach: null };
}
function M_idx(m, x, y) { return y * m.w + x; }
function inMap(m, x, y) { return x >= 0 && y >= 0 && x < m.w && y < m.h; }
function blocked(m, x, y) {
  if (!inMap(m, x, y)) return true;
  const i = y * m.w + x; const g = m.g[i];
  return g === GT.WATER || g === GT.VOID || m.o[i] !== 0;
}

function carve(m, x, y, ground) {
  if (!inMap(m, x, y)) return; const i = M_idx(m, x, y);
  m.o[i] = 0; if (ground !== undefined) m.g[i] = ground; else if (m.g[i] === GT.WATER || m.g[i] === GT.VOID) m.g[i] = GT.DIRT;
}
function carvePath(m, rng, a, b, ground, width) {
  let x = a.x, y = a.y; width = width || 1; let guard = 0;
  while ((x !== b.x || y !== b.y) && guard++ < 5000) {
    for (let dx = -width; dx <= width; dx++) for (let dy = -width; dy <= width; dy++) {
      if (Math.abs(dx) + Math.abs(dy) <= width) carve(m, x + dx, y + dy, ground);
    }
    const ddx = Math.sign(b.x - x), ddy = Math.sign(b.y - y);
    const r = rng();
    if (r < 0.15) { x += rng() < 0.5 ? 1 : -1; }
    else if (r < 0.3) { y += rng() < 0.5 ? 1 : -1; }
    else if (Math.abs(b.x - x) > Math.abs(b.y - y)) x += ddx; else y += ddy;
    x = clamp(x, 1, m.w - 2); y = clamp(y, 1, m.h - 2);
  }
  carve(m, b.x, b.y, ground);
}

// ---- 마을 ----
function genTown(m) {
  const rng = mulberry32(m.def.seed), w = m.w, h = m.h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; m.g[i] = rng() < 0.5 ? GT.GRASS : GT.GRASS2; m.v[i] = rng() * 4 | 0;
    if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) m.o[i] = OB.TOWNWALL;
    else if (rng() < 0.03) m.d[i] = DC.FLOWER; else if (rng() < 0.05) m.d[i] = DC.TUFT;
  }
  const cx = 23, cy = 23;
  // 광장과 길
  for (let y = cy - 7; y <= cy + 7; y++) for (let x = cx - 7; x <= cx + 7; x++) if (Math.hypot(x - cx, y - cy) < 7.5) { m.g[M_idx(m, x, y)] = GT.COBBLE; m.d[M_idx(m, x, y)] = 0; }
  for (let x = 2; x < w; x++) for (let dy = -1; dy <= 1; dy++) { m.g[M_idx(m, x, cy + dy)] = GT.COBBLE; m.d[M_idx(m, x, cy + dy)] = 0; }
  for (let y = 4; y < h - 4; y++) for (let dx = -1; dx <= 1; dx++) { m.g[M_idx(m, cx + dx, y)] = GT.COBBLE; m.d[M_idx(m, cx + dx, y)] = 0; }
  // 분수
  m.flats = [{ x: cx - 1, y: cy - 1, tile: 265, light: true }];
  // 동문
  for (let dy = -1; dy <= 1; dy++) { m.o[M_idx(m, w - 1, cy + dy)] = 0; m.o[M_idx(m, w - 2, cy + dy)] = 0; }
  // 집
  m.bigs = [];
  const huts = [[5, 11], [12, 10], [30, 11], [5, 37], [30, 37], [36, 18], [13, 38]];
  for (const [ax, ay] of huts) {
    for (let y = ay - 4; y <= ay - 1; y++) for (let x = ax + 1; x <= ax + 4; x++) { m.o[M_idx(m, x, y)] = OB.HOUSE; m.d[M_idx(m, x, y)] = 0; }
    m.bigs.push({ x: ax, y: ay, tile: 296, depth: ax + ay + 3 });
  }
  // 나무와 울타리
  for (let k = 0; k < 40; k++) { const x = rnd2(rng, 3, w - 4), y = rnd2(rng, 3, h - 4); const i = M_idx(m, x, y); if (m.g[i] !== GT.COBBLE && m.o[i] === 0 && Math.hypot(x - cx, y - cy) > 9) m.o[i] = OB.TREE; }
  for (let x = 4; x < 12; x++) m.o[M_idx(m, x, 40)] = OB.FENCE;
  m.anchors.E = { x: w - 1, y: cy };
  m.npcs.push({ key: 'smith', x: 9.5, y: 13.5 }, { key: 'grocer', x: 16.5, y: 12.5 }, { key: 'sage', x: 33.5, y: 13.5 }, { key: 'guard', x: 41.5, y: cy + 2.5 }, { key: 'teleporter', x: cx + 4.5, y: cy - 4.5 });
  // 노점 천막·상자
  for (const [x, y, t] of [[19, 15, 72], [26, 15, 73], [19, 30, 74], [27, 30, 75]]) { m.o[M_idx(m, x, y)] = OB.FENCE; m.ot_fixed = m.ot_fixed || []; m.ot_fixed.push([x, y, t]); }
  m.spawnPoint = { x: cx + 3.5, y: cy + 3.5 };
  m.lights.push({ x: cx, y: cy, r: 6 });
}
function rnd2(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }

// ---- 필드 ----
function genField(m) {
  const rng = mulberry32(m.def.seed), w = m.w, h = m.h, th = m.gen, D = m.def;
  const n1 = makeNoise(rng, w, h, 9), n2 = makeNoise(rng, w, h, 5), n3 = makeNoise(rng, w, h, 14);
  const treeDen = D.treeDen !== undefined ? D.treeDen : th === 'forest' ? 0.55 : th === 'ash' ? 0.12 : 0.18;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; m.v[i] = rng() * 4 | 0;
    const a = n1(x, y), b = n2(x, y), c = n3(x, y);
    let g;
    if (D.sand) g = a > 0.66 ? GT.DIRT : GT.SAND;
    else if (th === 'ash') g = a > 0.6 ? GT.DIRT : (b > 0.55 ? GT.ASH : GT.SAND);
    else if (th === 'forest') g = a > 0.62 ? GT.DIRT : GT.GRASS2;
    else g = a > 0.68 ? GT.DIRT : (b > 0.5 ? GT.GRASS : GT.GRASS2);
    const wl = D.water !== undefined ? D.water : th === 'ash' ? 0.14 : th === 'forest' ? 0.16 : 0.2;
    if (c < wl) g = th === 'ash' ? (D.noVoid ? (D.water ? GT.WATER : g) : GT.VOID) : GT.WATER; // 호수 / 균열
    m.g[i] = g;
    const edge = x < 2 || y < 2 || x >= w - 2 || y >= h - 2;
    if (edge) { m.o[i] = th === 'ash' ? OB.ROCK : OB.TREE; continue; }
    if (g === GT.WATER || g === GT.VOID) continue;
    const r = rng();
    if (th === 'forest') { if (b * rng() > 1 - treeDen) m.o[i] = OB.TREE; else if (r < 0.04) m.d[i] = DC.SHROOM; else if (r < 0.12) m.d[i] = DC.TUFT; }
    else if (th === 'ash') { if (r < 0.025) m.o[i] = OB.DEADTREE; else if (r < 0.05) m.o[i] = OB.ROCK; else if (r < 0.07) m.d[i] = DC.BONES; else if (r < 0.1) m.d[i] = DC.CRACK; }
    else { if (b > 0.55 && rng() < treeDen) m.o[i] = OB.TREE; else if (r < 0.01) m.o[i] = OB.ROCK; else if (r < 0.05) m.d[i] = DC.FLOWER; else if (r < 0.12) m.d[i] = DC.TUFT; }
  }
  const cx = w >> 1, cy = h >> 1;
  m.anchors.W = { x: 0, y: cy }; m.anchors.E = { x: w - 1, y: cy }; m.anchors.N = { x: cx, y: 0 }; m.anchors.S = { x: cx, y: h - 1 };
  if (D.inner && th === 'forest') m.anchors.inner = { x: cx + 18, y: 14 };
  if (D.inner && th === 'ash') m.anchors.inner = { x: w - 18, y: 16 };
  if (D.inner && th === 'plains') m.anchors.inner = { x: 16, y: h - 16 };
  const center = { x: cx, y: cy };
  for (const k in m.anchors) {
    const a = m.anchors[k]; const inner = { x: clamp(a.x, 1, w - 2), y: clamp(a.y, 1, h - 2) };
    carvePath(m, rng, center, inner, GT.DIRT, 1);
    carve(m, a.x, a.y, GT.DIRT);
    if (a.x === 0 || a.x === w - 1) { carve(m, a.x, a.y - 1, GT.DIRT); carve(m, a.x, a.y + 1, GT.DIRT); }
    if (a.y === 0 || a.y === h - 1) { carve(m, a.x - 1, a.y, GT.DIRT); carve(m, a.x + 1, a.y, GT.DIRT); }
  }
  // 내부 입구 (폐허 고리)
  if (m.anchors.inner) {
    const a = m.anchors.inner;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy); const i = M_idx(m, a.x + dx, a.y + dy);
      if (d < 3.3) { m.o[i] = 0; m.g[i] = GT.COBBLE; m.d[i] = 0; }
      if (d > 2.6 && d < 3.3 && (dx + dy) % 2 === 0 && !(dy === 3 || dx === 3)) m.o[i] = OB.PILLAR;
    }
  }
  if (m.def.boss) {
    const b = th === 'ash' ? { x: 24, y: h - 24 } : { x: cx, y: cy };
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (Math.hypot(dx, dy) < 4.5) { const i = M_idx(m, b.x + dx, b.y + dy); m.o[i] = 0; if (m.g[i] === GT.VOID || m.g[i] === GT.WATER) m.g[i] = GT.ASH; m.d[i] = rng() < 0.2 ? DC.BONES : 0; }
    carvePath(m, rng, center, b, GT.DIRT, 1);
    m.bossPos = b;
  }
  // 갇힌 곳 정리: 중앙에서 연결되지 않은 바닥은 스폰 제외
}

// ---- 던전 (방 + 통로) ----
function genDungeon(m) {
  const rng = mulberry32(m.def.seed), w = m.w, h = m.h, th = m.gen;
  const floorT = th === 'cave' ? GT.CAVE : GT.STONE;
  for (let i = 0; i < w * h; i++) { m.g[i] = GT.VOID; m.o[i] = 0; m.v[i] = rng() * 4 | 0; }
  const rooms = []; const boss = !!m.def.boss;
  let tries = 0;
  if (boss) { const bw = 16, bh = 16; rooms.push({ x: w - bw - 3, y: h - bh - 3, w: bw, h: bh, boss: true }); }
  while (rooms.length < 14 && tries++ < 400) {
    const rw = rnd2(rng, 6, 11), rh = rnd2(rng, 6, 11), rx = rnd2(rng, 2, w - rw - 3), ry = rnd2(rng, 2, h - rh - 3);
    if (rooms.some(r => rx < r.x + r.w + 2 && rx + rw + 2 > r.x && ry < r.y + r.h + 2 && ry + rh + 2 > r.y)) continue;
    rooms.push({ x: rx, y: ry, w: rw, h: rh });
  }
  // 보스방은 마지막에 연결되도록 순서 정리
  if (boss) rooms.push(rooms.shift());
  // 정렬: 왼쪽 위부터 (보스방 제외)
  const normal = boss ? rooms.slice(0, -1) : rooms.slice();
  normal.sort((a, b) => (a.x + a.y) - (b.x + b.y));
  const ordered = boss ? normal.concat([rooms[rooms.length - 1]]) : normal;
  for (const r of ordered) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) m.g[M_idx(m, x, y)] = floorT;
  const cen = r => ({ x: r.x + (r.w >> 1), y: r.y + (r.h >> 1) });
  const dig = (x, y) => { for (let d = 0; d <= 1; d++) { if (inMap(m, x + d, y)) m.g[M_idx(m, x + d, y)] = floorT; if (inMap(m, x, y + d)) m.g[M_idx(m, x, y + d)] = floorT; } };
  for (let k = 1; k < ordered.length; k++) {
    const a = cen(ordered[k - 1]), b = cen(ordered[k]);
    if (rng() < 0.5) { for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x++) dig(x, a.y); for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) dig(b.x, y); }
    else { for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) dig(a.x, y); for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x++) dig(x, b.y); }
  }
  // 추가 순환 통로
  for (let k = 0; k < 3; k++) {
    const a = cen(normal[rnd2(rng, 0, normal.length - 1)]), b = cen(normal[rnd2(rng, 0, normal.length - 1)]);
    for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x++) dig(x, a.y); for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) dig(b.x, y);
  }
  // 벽: 바닥에 인접한 VOID는 벽으로
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = M_idx(m, x, y); if (m.g[i] !== GT.VOID) continue;
    let near = false;
    for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) { if (inMap(m, x + dx, y + dy) && m.g[M_idx(m, x + dx, y + dy)] === floorT) { near = true; break; } }
    if (near) { m.g[i] = floorT; m.o[i] = th === 'cave' ? (rng() < 0.25 ? OB.CRYSTAL : OB.ROCK) : OB.WALL; }
  }
  // 장식, 기둥, 횃불
  for (const r of ordered) {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const i = M_idx(m, x, y); if (m.o[i]) continue; const q = rng();
      if (q < 0.04) m.d[i] = th === 'cave' ? DC.SHROOM : DC.BONES; else if (q < 0.1) m.d[i] = DC.CRACK;
    }
    if (r.w >= 8 && r.h >= 8 && !r.boss && rng() < 0.6) { for (const [px, py] of [[2, 2], [r.w - 3, 2], [2, r.h - 3], [r.w - 3, r.h - 3]]) m.o[M_idx(m, r.x + px, r.y + py)] = th === 'cave' ? OB.CRYSTAL : OB.PILLAR; }
    const c = cen(r);
    m.lights.push({ x: c.x + 0.5, y: c.y + 0.5, r: th === 'cave' ? 5 : 4, col: th === 'cave' ? 'cyan' : 'fire' });
  }
  if (boss) {
    const r = ordered[ordered.length - 1];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const dx = x - (r.x + r.w / 2), dy = y - (r.y + r.h / 2); if (Math.hypot(dx, dy) < 4 && Math.hypot(dx, dy) > 3) m.d[M_idx(m, x, y)] = DC.RUNE; }
    for (const [px, py] of [[2, 2], [r.w - 3, 2], [2, r.h - 3], [r.w - 3, r.h - 3]]) m.o[M_idx(m, r.x + px, r.y + py)] = OB.PILLAR;
    m.bossPos = cen(r); m.bossRoom = r;
    m.lights.push({ x: m.bossPos.x, y: m.bossPos.y, r: 8, col: 'blood' });
  }
  const first = ordered[0]; m.anchors.up = { x: first.x + 1, y: first.y + 1 };
  if (!boss) { const last = ordered[ordered.length - 1]; m.anchors.down = { x: last.x + last.w - 2, y: last.y + last.h - 2 }; }
  m.rooms = ordered;
}

// 지하 장터: 기둥과 횃불이 있는 넓은 지하실 하나 (안전 지역)
function genMarket(m) {
  const rng = mulberry32(m.def.seed), w = m.w, h = m.h;
  for (let i = 0; i < w * h; i++) { m.g[i] = GT.VOID; m.o[i] = 0; m.v[i] = rng() * 4 | 0; }
  const r = { x: 3, y: 3, w: w - 6, h: h - 6 };
  for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) {
    const i = M_idx(m, x, y); m.g[i] = GT.STONE;
    if (x < r.x || y < r.y || x >= r.x + r.w || y >= r.y + r.h) m.o[i] = OB.WALL;
  }
  for (const [px, py] of [[3, 3], [r.w - 4, 3], [3, r.h - 4], [r.w - 4, r.h - 4]]) m.o[M_idx(m, r.x + px, r.y + py)] = OB.PILLAR;
  const c = { x: r.x + (r.w >> 1), y: r.y + (r.h >> 1) };
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const d = Math.hypot(x - c.x, y - c.y); if (d < 3 && d > 2) m.d[M_idx(m, x, y)] = DC.RUNE; }
  m.anchors.up = { x: r.x + 1, y: r.y + 1 };
  m.spawnPoint = { x: r.x + 2.5, y: r.y + 2.5 };
  m.npcs.push({ key: 'broker', x: c.x + 0.5, y: c.y - 2.5 }, { key: 'teleporter', x: c.x - 2.5, y: c.y + 0.5 });
  for (const [lx, ly] of [[c.x, c.y], [r.x + 2, r.y + 2], [r.x + r.w - 3, r.y + r.h - 3], [r.x + 2, r.y + r.h - 3], [r.x + r.w - 3, r.y + 2]]) m.lights.push({ x: lx + 0.5, y: ly + 0.5, r: 6, col: 'fire' });
  m.rooms = [r];
}

// 연결성: 시작점에서 도달 가능한 타일 집합
function computeReach(m, sx, sy) {
  const reach = new Uint8Array(m.w * m.h); const q = [sy * m.w + sx]; reach[q[0]] = 1;
  while (q.length) {
    const i = q.pop(), x = i % m.w, y = (i / m.w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (!inMap(m, nx, ny)) continue; const j = ny * m.w + nx;
      if (!reach[j] && !blocked(m, nx, ny)) { reach[j] = 1; q.push(j); }
    }
  }
  m.reach = reach;
}

function buildWorld() {
  const maps = {};
  for (const id in WORLD) {
    const m = newMap(id); maps[id] = m;
    if (m.type === 'town') genTown(m); else if (m.def.market) genMarket(m); else if (m.type === 'field') genField(m); else genDungeon(m);
  }
  const inward = (m, a, key) => {
    if (key === 'W') return { x: a.x + 2.5, y: a.y + 0.5 };
    if (key === 'E') return { x: a.x - 1.5, y: a.y + 0.5 };
    if (key === 'N') return { x: a.x + 0.5, y: a.y + 2.5 };
    if (key === 'S') return { x: a.x + 0.5, y: a.y - 1.5 };
    // 계단: 인접한 빈 칸
    for (const [dx, dy] of [[1, 1], [1, 0], [0, 1], [-1, 1], [1, -1], [2, 0], [0, 2], [-1, 0], [0, -1]]) if (!blocked(m, a.x + dx, a.y + dy)) return { x: a.x + dx + 0.5, y: a.y + dy + 0.5 };
    return { x: a.x + 0.5, y: a.y + 1.5 };
  };
  for (const [a, ak, b, bk] of LINKS) {
    const ma = maps[a], mb = maps[b], pa = ma.anchors[ak], pb = mb.anchors[bk];
    const da = inward(mb, pb, bk), db = inward(ma, pa, ak);
    ma.portals.push({ x: pa.x, y: pa.y, to: b, tx: da.x, ty: da.y, kind: ak, label: mb.name });
    mb.portals.push({ x: pb.x, y: pb.y, to: a, tx: db.x, ty: db.y, kind: bk, label: ma.name });
    for (const [m, p, k] of [[ma, pa, ak], [mb, pb, bk]]) {
      const i = M_idx(m, p.x, p.y);
      if (k === 'down') m.d[i] = DC.STAIRS_DOWN; else if (k === 'up') m.d[i] = DC.STAIRS_UP; else if (k === 'inner') m.d[i] = DC.GATE; else m.d[i] = DC.GATE;
      m.o[i] = 0;
      // 가장자리 포털은 여러 칸
      if (k === 'W' || k === 'E') { for (const dy of [-1, 1]) { m.portals.push({ ...m.portals[m.portals.length - 1], y: p.y + dy }); } }
      if (k === 'N' || k === 'S') { for (const dx of [-1, 1]) { m.portals.push({ ...m.portals[m.portals.length - 1], x: p.x + dx }); } }
    }
  }
  // 지하 장터 → 마을 계단
  { const mk = maps.market, a = mk.anchors.up, t = maps.town; mk.portals.push({ x: a.x, y: a.y, to: 'town', tx: t.spawnPoint.x, ty: t.spawnPoint.y, kind: 'up', label: t.name }); mk.d[M_idx(mk, a.x, a.y)] = DC.STAIRS_UP; }
  for (const id in maps) skinMap(maps[id]);
  for (const id in maps) {
    const m = maps[id]; const s = m.spawnPoint || (m.anchors.up ? inward(m, m.anchors.up, 'up') : { x: m.w / 2 + .5, y: m.h / 2 + .5 });
    computeReach(m, Math.floor(s.x), Math.floor(s.y));
  }
  return maps;
}

// ---- A* 길찾기 (8방향, 코너 컷 금지) ----
function findPath(m, sx, sy, tx, ty, maxNodes, allowAdj, occ) {
  sx |= 0; sy |= 0; tx |= 0; ty |= 0;
  if (sx === tx && sy === ty) return [];
  const W = m.w, N = m.w * m.h;
  let goalOK = !blocked(m, tx, ty);
  if (!goalOK && !allowAdj) {
    // 가장 가까운 열린 칸
    let best = null, bd = 1e9;
    for (let r = 1; r < 4 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (!blocked(m, tx + dx, ty + dy)) { const d = Math.hypot(tx + dx - sx, ty + dy - sy); if (d < bd) { bd = d; best = [tx + dx, ty + dy]; } }
    }
    if (!best) return null; tx = best[0]; ty = best[1]; goalOK = true;
  }
  const gS = new Map(), came = new Map(); const open = [];
  const h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  const push = (n) => { open.push(n); let i = open.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (open[p].f <= open[i].f) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
  const pop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let s = i; if (l < open.length && open[l].f < open[s].f) s = l; if (r < open.length && open[r].f < open[s].f) s = r; if (s === i) break; [open[s], open[i]] = [open[i], open[s]]; i = s; } } return top; };
  const start = sy * W + sx; gS.set(start, 0); push({ i: start, f: h(sx, sy) });
  let nodes = 0, bestI = start, bestH = h(sx, sy);
  const goal = ty * W + tx;
  while (open.length && nodes++ < (maxNodes || 3000)) {
    const cur = pop(); const ci = cur.i; const cx = ci % W, cy = (ci / W) | 0;
    const ch = h(cx, cy); if (ch < bestH) { bestH = ch; bestI = ci; }
    if (ci === goal || (allowAdj && Math.max(Math.abs(cx - tx), Math.abs(cy - ty)) <= 1 && !(cx === tx && cy === ty))) { bestI = ci; break; }
    const cg = gS.get(ci);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy;
      if (blocked(m, nx, ny)) continue;
      if (occ && occ.has(ny * W + nx) && !(nx === tx && ny === ty)) continue;
      if (dx && dy && (blocked(m, cx + dx, cy) || blocked(m, cx, cy + dy))) continue;
      const ni = ny * W + nx, ng = cg + (dx && dy ? 1.414 : 1);
      if (ng < (gS.has(ni) ? gS.get(ni) : 1e9)) { gS.set(ni, ng); came.set(ni, ci); push({ i: ni, f: ng + h(nx, ny) }); }
    }
  }
  const path = []; let c = bestI;
  while (c !== start && came.has(c)) { path.push({ x: c % W + 0.5, y: ((c / W) | 0) + 0.5 }); c = came.get(c); }
  path.reverse();
  return path;
}

// 시야 (브레젠햄)
function los(m, x0, y0, x1, y1) {
  x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
  let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, n = 0;
  while (n++ < 60) {
    if (x0 === x1 && y0 === y1) return true;
    const i = y0 * m.w + x0; if (m.o[i] && m.o[i] !== OB.FENCE) return false;
    const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
  }
  return true;
}

// ============================================================
//  타일 스킨: 의미 단위(GT/OB/DC) → Flare 타일 번호
// ============================================================
const SKIN = {
  grass: { tileset: 'grass',
    ground: { [GT.GRASS]: [16, 31], [GT.GRASS2]: [16, 31], [GT.DIRT]: [32, 47], [GT.COBBLE]: [32, 47], [GT.ASH]: [16, 31], [GT.SAND]: [32, 47], [GT.WATER]: [176, 185] },
    trees: { plains: [252, 253, 254, 255, 240, 241], forest: [248, 249, 250, 251, 248, 252], ash: [244, 245, 246, 247], town: [252, 253, 254, 255, 240, 242] },
    rock: [132, 133, 134, 135], smallrock: [128, 129, 130, 131], plants: [112, 127], flower: [116, 117, 118, 119],
    grave: [140, 141, 142, 143], stump: [136, 137], sign: [138, 139], chest: [76, 77] },
  dungeon: { tileset: 'dungeon', floor: [16, 17, 18, 19, 16, 17, 18, 19, 37, 40, 43],
    wallX: [64, 68, 96, 64, 68, 100, 102, 104, 106, 108], wallY: [65, 69, 97, 65, 69, 101, 103, 105, 107, 109], wallXY: [77], wallN: [66],
    pillar: [110, 111], tomb: [118, 119, 120, 121, 122, 123], statue: [212, 213, 215, 217], bones: [176, 203], brazier: [151], runes: [60, 63], darkrunes: [56, 59],
    up: 284, down: 286, props: [144, 145, 146, 147, 148, 165] },
  cave: { tileset: 'cave', floor: [16, 31], wallX: [64, 68, 96, 100, 112, 64], wallY: [65, 69, 97, 101, 113, 65], wallXY: [98, 102, 114], wallN: [66, 67],
    pillar: [99, 103, 115, 148, 149, 150, 151], bones: [48, 57], shroom: [132, 135], rocks: [152, 157], up: 265, down: 265 },
};
const THEME_TINT = { forest: 'brightness(0.78) saturate(0.85) hue-rotate(8deg)', ash: 'sepia(0.55) saturate(0.55) brightness(0.72) contrast(1.05)',
  abyss: 'sepia(0.45) hue-rotate(-35deg) saturate(1.6) brightness(0.7)',
  orcwood: 'brightness(0.7) saturate(0.9) hue-rotate(-12deg) sepia(0.2)', spider: 'hue-rotate(250deg) saturate(0.5) brightness(0.7)',
  isle: 'brightness(1.08) saturate(1.2) hue-rotate(-8deg)', antnest: 'sepia(0.5) hue-rotate(-15deg) saturate(1.2) brightness(0.8)', lava: 'sepia(0.7) hue-rotate(-35deg) saturate(2.4) brightness(0.75)',
  fort: 'sepia(0.35) saturate(0.8) brightness(0.8)', swamp: 'hue-rotate(35deg) saturate(0.6) brightness(0.62)', desert: 'sepia(0.6) saturate(1.5) brightness(1.1)',
  canyon: 'sepia(0.7) hue-rotate(-25deg) saturate(1.7) brightness(0.85)', snow: 'grayscale(0.8) brightness(1.55) sepia(0.15) hue-rotate(170deg) saturate(1.4)',
  valley: 'sepia(0.4) hue-rotate(-10deg) saturate(1.1) brightness(0.8)', tower: 'grayscale(0.5) sepia(0.3) brightness(1.3) hue-rotate(220deg) saturate(1.2)', temple: 'sepia(0.8) saturate(1.8) brightness(0.85)', cave: 'hue-rotate(185deg) saturate(0.55) brightness(0.95)' };

function pickR(rng, a) { return Array.isArray(a) && a.length === 2 && a[1] - a[0] > 1 && a !== null && typeof a[0] === 'number' && a.__range !== false && a[1] > a[0] + 1 ? a[0] + Math.floor(rng() * (a[1] - a[0] + 1)) : a[Math.floor(rng() * a.length)]; }
function rangePick(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
function listPick(rng, l) { return l[Math.floor(rng() * l.length)]; }

function skinMap(m) {
  const rng = mulberry32(m.def.seed * 7 + 3), N = m.w * m.h;
  m.gt = new Uint16Array(N); m.ot = new Uint16Array(N); m.dt = new Uint16Array(N);
  const wallAt = (x, y) => !inMap(m, x, y) || m.o[M_idx(m, x, y)] === OB.WALL || (m.gen === 'cave' && (m.o[M_idx(m, x, y)] === OB.ROCK || m.o[M_idx(m, x, y)] === OB.CRYSTAL)) || m.g[M_idx(m, x, y)] === GT.VOID;
  if (m.type !== 'dungeon') {
    const S = SKIN.grass; m.tileset = 'grass';
    const treeL = S.trees[m.gen] || S.trees.plains;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const i = y * m.w + x, g = m.g[i];
      const r = S.ground[g] || S.ground[GT.GRASS];
      m.gt[i] = g === GT.VOID ? 0 : rangePick(rng, r[0], r[1]);
      const o = m.o[i];
      if (o === OB.TREE || o === OB.DEADTREE) m.ot[i] = listPick(rng, o === OB.DEADTREE ? S.trees.ash : treeL);
      else if (o === OB.ROCK || o === OB.TOWNWALL) m.ot[i] = (o === OB.TOWNWALL && rng() < 0.55) ? listPick(rng, treeL) : listPick(rng, S.rock);
      else if (o === OB.PILLAR) m.ot[i] = listPick(rng, S.grave);
      else if (o === OB.FENCE) m.ot[i] = listPick(rng, S.chest);
      const d = m.d[i];
      if (d === DC.FLOWER) m.dt[i] = listPick(rng, S.flower);
      else if (d === DC.TUFT) m.dt[i] = rangePick(rng, S.plants[0], S.plants[1]);
      else if (d === DC.SHROOM) m.dt[i] = rangePick(rng, 120, 127);
      else if (d === DC.BONES) m.dt[i] = listPick(rng, S.smallrock);
      else if (d === DC.CRACK) m.dt[i] = 0;
    }
    if (m.ot_fixed) for (const [x, y, t] of m.ot_fixed) m.ot[M_idx(m, x, y)] = t;
  } else {
    const S = m.gen === 'cave' ? SKIN.cave : SKIN.dungeon; m.tileset = S.tileset;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const i = y * m.w + x;
      if (m.g[i] === GT.VOID) { m.gt[i] = 0; continue; }
      m.gt[i] = S.floor.length === 2 ? rangePick(rng, S.floor[0], S.floor[1]) : listPick(rng, S.floor);
      const o = m.o[i];
      if (o === OB.WALL || (m.gen === 'cave' && (o === OB.ROCK || o === OB.CRYSTAL))) {
        const openX = !wallAt(x + 1, y), openY = !wallAt(x, y + 1);
        const diagFloor = inMap(m, x + 1, y + 1) && !wallAt(x + 1, y + 1);
        // 카메라 쪽(남·동)을 향한 앞벽은 그리지 않는다 (막힘은 유지) — 쿼터뷰 던전 관례
        m.ot[i] = openX && openY ? listPick(rng, S.wallXY) : openX ? listPick(rng, S.wallX) : openY ? listPick(rng, S.wallY) : diagFloor ? listPick(rng, S.wallN) : 0;
        if (!m.ot[i]) m.hiddenWall = (m.hiddenWall || 0) + 1;
      } else if (o === OB.PILLAR || o === OB.CRYSTAL) m.ot[i] = listPick(rng, S.pillar);
      const d = m.d[i];
      if (d === DC.BONES) m.dt[i] = m.gen === 'cave' ? (rng() < 0.5 ? rangePick(rng, S.shroom[0], S.shroom[1]) : rangePick(rng, S.bones[0], S.bones[1])) : rangePick(rng, S.bones[0], S.bones[1]);
      else if (d === DC.SHROOM) m.dt[i] = m.gen === 'cave' ? rangePick(rng, S.shroom[0], S.shroom[1]) : rangePick(rng, S.bones[0], S.bones[1]);
      else if (d === DC.RUNE) m.dt[i] = m.gen === 'cave' ? 0 : rangePick(rng, S.runes[0], S.runes[1]);
    }
    // 방마다 화로(빛) 하나씩
    if (m.gen !== 'cave') for (const r of m.rooms || []) {
      const bx = r.x + 1, by = r.y + r.h - 2; const i = M_idx(m, bx, by);
      if (!m.o[i] && !m.d[i]) { m.o[i] = OB.PILLAR; m.ot[i] = S.brazier[0]; m.lights.push({ x: bx + 0.5, y: by + 0.5, r: 4.5, col: 'fire' }); }
      if (r.w > 7 && rng() < 0.5) { const tx = r.x + r.w - 2, ty = r.y + 1, j = M_idx(m, tx, ty); if (!m.o[j]) { m.o[j] = OB.PILLAR; m.ot[j] = listPick(rng, rng() < 0.5 ? S.tomb : S.statue); } }
    }
  }
  // 포털 타일
  for (const p of m.portals) {
    const i = M_idx(m, p.x, p.y);
    if (p.kind === 'down') { m.dt[i] = m.gen === 'cave' ? 0 : SKIN.dungeon.down; m.portalFx = true; }
    if (p.kind === 'up' && m.gen !== 'cave') m.dt[i] = 0;
  }
}
'use strict';
// ============================================================
//  ASSETS — 이미지/사운드 로더, 스프라이트 그리기 (Flare 아틀라스)
// ============================================================
// ASSET_DATA 는 assets_data.js 에서 정의된다.
const IMG = {};          // path -> HTMLImageElement | canvas
const TINTED = {};       // key -> canvas
const DIR_INDEX = { SW: 0, W: 1, NW: 2, N: 3, NE: 4, E: 5, SE: 6, S: 7 };

function loadImage(path) {
  return new Promise((res) => {
    if (IMG[path]) return res(IMG[path]);
    const im = new Image(); let fin = false;
    const done = ok => { if (fin) return; fin = true; IMG[path] = ok ? im : null; if (!ok) { LOAD_FAIL.push(path); console.warn('이미지 로드 실패', path); } res(ok ? im : null); };
    im.onload = () => done(true);
    im.onerror = () => done(false);
    setTimeout(() => done(im.complete && im.naturalWidth > 0), 180000); // 공개판: 느린 인터넷에서도 기다린다(3분)
    im.src = path;
  });
}
const LOAD_FAIL = [];
async function loadAll(paths, onProgress) {
  // 공개판: 한꺼번에 183개를 받으면 느린 인터넷에서 모두 늦어진다 → 6개씩 차례로 받고, 실패한 파일은 2번 더 시도
  let done = 0; const uniq = [...new Set(paths.filter(Boolean))]; let i = 0;
  const one = async p => { for (let k = 0; k < 3; k++) { if (k) { delete IMG[p]; const at = LOAD_FAIL.indexOf(p); if (at >= 0) LOAD_FAIL.splice(at, 1); await new Promise(r => setTimeout(r, 800 * k)); } const im = await loadImage(p); if (im) break; } done++; try { onProgress && onProgress(done, uniq.length); } catch (e) { } };
  const worker = async () => { while (i < uniq.length) await one(uniq[i++]); };
  await Promise.all(Array.from({ length: 6 }, worker));
  return { total: uniq.length, fail: LOAD_FAIL.length };
}
// 필터를 미리 적용한 아틀라스 사본 (프레임마다 filter 쓰지 않도록)
function tinted(path, filter) {
  if (!filter) return IMG[path];
  const k = path + '|' + filter;
  if (TINTED[k] !== undefined) return TINTED[k];
  const src = IMG[path]; if (!src) return null;
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.filter = filter; x.drawImage(src, 0, 0);
  TINTED[k] = c; return c;
}

// 화면 벡터 → Flare 방향 인덱스
function dirFromVec(dx, dy) {
  // dx, dy: 타일 좌표 차 → 화면 벡터
  const sx = (dx - dy), sy = (dx + dy) / 2;
  if (Math.abs(sx) < 1e-6 && Math.abs(sy) < 1e-6) return -1;
  const a = Math.atan2(sy, sx) * 180 / Math.PI; // 0=E, 90=S
  const sector = ((Math.round(a / 45) % 8) + 8) % 8; // 0:E 1:SE 2:S 3:SW 4:W 5:NW 6:N 7:NE
  return [5, 6, 7, 0, 1, 2, 3, 4][sector];
}

// 애니메이션 프레임 계산
function animFrame(anim, t, loop) {
  if (!anim) return 0;
  const n = anim.n, dur = anim.dur || 400;
  if (anim.type === 'back_forth') {
    const cyc = (n * 2 - 2) || 1; let f = Math.floor((t / dur) * n) % cyc;
    return f < n ? f : cyc - f;
  }
  if (anim.type === 'play_once' && !loop) return Math.min(n - 1, Math.floor((t / dur) * n));
  return Math.floor((t / dur) * n) % n;
}

function drawFrame(ctx, imgEl, fr, x, y, scale, alpha) {
  if (!imgEl || !fr || fr[2] === 0) return;
  const s = scale || 1;
  if (alpha !== undefined && alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(imgEl, fr[0], fr[1], fr[2], fr[3], Math.round(x - fr[4] * s), Math.round(y - fr[5] * s), Math.round(fr[2] * s), Math.round(fr[3] * s));
  if (alpha !== undefined && alpha < 1) ctx.globalAlpha = 1;
}

// 스프라이트 키로 그리기 (몬스터/NPC/이펙트)
function drawSprite(ctx, key, animName, t, dir, x, y, scale, filter, alpha, hold) {
  const sp = ASSET_DATA.spr[key] || ASSET_DATA.fx[key]; if (!sp) return;
  const a = sp.anims[animName] || sp.anims.stance || sp.anims.power || Object.values(sp.anims)[0]; if (!a) return;
  const fi = animFrame(a, t, !hold && a.type !== 'play_once');
  const row = a.f[Math.min(fi, a.f.length - 1)];
  const fr = row[dir < 0 ? 0 : dir] || row[0];
  drawFrame(ctx, tinted(sp.img, filter), fr, x, y, scale, alpha);
}
function animDuration(key, animName) {
  const sp = ASSET_DATA.spr[key] || ASSET_DATA.fx[key]; if (!sp) return 400;
  const a = sp.anims[animName]; return a ? a.dur : 400;
}
function hasAnim(key, animName) { const sp = ASSET_DATA.spr[key]; return !!(sp && sp.anims[animName]); }

// 아바타 레이어 순서 (Flare hero_layers 기준)
const LAYER_ORDER = {
  0: ['main', 'feet', 'legs', 'hands', 'chest', 'off', 'head'], 1: ['main', 'feet', 'legs', 'hands', 'chest', 'off', 'head'],
  2: ['main', 'feet', 'legs', 'hands', 'chest', 'off', 'head'], 3: ['feet', 'legs', 'hands', 'chest', 'off', 'head', 'main'],
  4: ['feet', 'legs', 'hands', 'chest', 'off', 'head', 'main'], 5: ['feet', 'legs', 'hands', 'chest', 'off', 'head', 'main'],
  6: ['feet', 'legs', 'hands', 'main', 'chest', 'head', 'off'], 7: ['main', 'feet', 'legs', 'hands', 'chest', 'head', 'off'],
};
function avatarKey(body, file) {
  let k = `av_${body}_${file}`;
  if (!ASSET_DATA.spr[k] && body === 'female_dark') k = `av_female_${file}`;
  return ASSET_DATA.spr[k] ? k : null;
}
// layers: {head:'leather_hood', chest:..., legs, hands, feet, main, off}, filters: {slot: css}
function drawAvatar(ctx, body, layers, filters, animName, t, dir, x, y, alpha, hold, scale) {
  const order = LAYER_ORDER[dir < 0 ? 7 : dir];
  for (const slot of order) {
    const file = layers[slot]; if (!file) continue;
    const key = avatarKey(body, file); if (!key) continue;
    drawSprite(ctx, key, animName, t, dir, x, y, scale || 1, filters && filters[slot], alpha, hold);
  }
}

function tileImg(tileset, filter) { const T = ASSET_DATA.tiles[tileset]; return tinted(T.img, filter); }
function tileFrame(tileset, id) { return ASSET_DATA.tiles[tileset].t[id]; }

// 아이콘 (icons.webp, 64px, 8열)
function iconStyle(idx) {
  const x = (idx % 8) * 64, y = Math.floor(idx / 8) * 64;
  return `background-image:url(assets/ui/icons.webp);background-position:-${x}px -${y}px;`;
}

// ---- 사운드 ----
const SND = { on: true, music: null, vol: 0.55, mvol: 0.35, cache: {} };
function sfx(name, vol) {
  if (!SND.on) return;
  try {
    let a = SND.cache[name];
    if (!a) { a = SND.cache[name] = []; }
    let el = a.find(e => e.paused || e.ended);
    if (!el) { if (a.length > 5) return; el = new Audio('assets/sfx/' + name + '.ogg'); a.push(el); }
    el.volume = clamp((vol || 1) * SND.vol, 0, 1); el.currentTime = 0; el.play().catch(() => {});
  } catch (e) { }
}
function playMusic(name) {
  if (SND.musicName === name) return;
  SND.musicName = name;
  if (SND.music) { SND.music.pause(); SND.music = null; }
  if (!name || !SND.on) return;
  const a = new Audio('assets/music/' + name + '.ogg'); a.loop = true; a.volume = SND.mvol; SND.music = a;
  a.play().catch(() => { SND.pendingMusic = true; });
}
'use strict';
// ============================================================
//  GAME — 상태, 플레이어, 이동(칸 단위 8방향), 전투, AI, 마법, 아이템
// ============================================================
const G = { maps: null, map: null, p: null, now: 0, fx: [], proj: [], floaters: [], hover: null, mouse: { x: 0, y: 0, down: false, tile: null },
  opts: { dmgNum: true, sound: true, music: true }, started: false, targetMode: null, lastSave: 0 };
const SAVE_KEY = 'edelan_chronicle_save_v2';
const SAFE_W = 6, SAFE_A = 4;      // 안전 인챈트: 무기 +6, 방어구 +4
const BASE_STEP = 240;             // 기본 한 칸 이동 시간(ms)
const CAST_DELAY = 1000;           // 마법 후 딜레이

// ---------- 공통 ----------
function now() { return G.now; }
function d20() { return 1 + Math.floor(R() * 20); }
function cheb(a, b) { return Math.max(Math.abs(a.tx - b.tx), Math.abs(a.ty - b.ty)); }
function tileDist(a, b) { return Math.hypot(a.tx - b.tx, a.ty - b.ty); }
function msg(text, cls) { UI.log(josa(text), cls); }
// 한국어 조사 자동 처리: '이(가)', '을(를)', '은(는)', '와(과)', '(으)로'
function josa(t) {
  return t.replace(/([가-힣A-Za-z0-9)\]+])(이\(가\)|을\(를\)|은\(는\)|와\(과\))/g, (m, ch, j) => {
    let c = ch.charCodeAt(0), bat;
    if (c >= 0xAC00 && c <= 0xD7A3) bat = (c - 0xAC00) % 28 !== 0; else if (/[0-9]/.test(ch)) bat = '013678'.includes(ch); else bat = false;
    const pair = { '이(가)': ['이', '가'], '을(를)': ['을', '를'], '은(는)': ['은', '는'], '와(과)': ['과', '와'] }[j];
    return ch + (bat ? pair[0] : pair[1]);
  });
}
function itemName(it) {
  const d = ITEMS[it.key]; let n = d.name;
  if (d.type === 'weapon' || d.type === 'armor') { if (it.ench) n = (it.ench > 0 ? '+' : '') + it.ench + ' ' + n; }
  if (d.stack && it.qty > 1) n += ' (' + it.qty.toLocaleString() + ')';
  return n;
}
function enchantable(d) { return d.type === 'weapon' || (d.type === 'armor' && !ACC_SLOTS.includes(d.slot)); }
function isAcc(d) { return d.type === 'armor' && ACC_SLOTS.includes(d.slot); }

// ---------- 엔티티 이동 공통 ----------
function placeEnt(e, x, y) { e.tx = Math.floor(x); e.ty = Math.floor(y); e.x = e.tx + 0.5; e.y = e.ty + 0.5; e.moving = false; e.path = []; }
function occSet(m, except) {
  const s = new Set();
  for (const mo of m.mons) if (!mo.dead && mo !== except) s.add(mo.ty * m.w + mo.tx);
  if (except !== G.p && G.allies) for (const a of G.allies) if (!a.dead && a !== except) s.add(a.ty * m.w + a.tx);
  if (G.p && G.p !== except && !G.p.dead && G.map === m) s.add(G.p.ty * m.w + G.p.tx);
  return s;
}
function tileOccupied(m, x, y, except) {
  if (G.p && G.p !== except && !G.p.dead && G.p.tx === x && G.p.ty === y) return true;
  for (const mo of m.mons) if (!mo.dead && mo !== except && mo.tx === x && mo.ty === y) return true;
  if (except !== G.p && G.allies) for (const a of G.allies) if (!a.dead && a !== except && a.tx === x && a.ty === y) return true;
  return false;
}
function startStep(e, nx, ny, dur) {
  e.fromX = e.x; e.fromY = e.y; e.tx = nx; e.ty = ny; e.toX = nx + 0.5; e.toY = ny + 0.5;
  e.stepT = 0; e.stepDur = dur; e.moving = true;
  const d = dirFromVec(e.toX - e.fromX, e.toY - e.fromY); if (d >= 0) e.dir = d;
}
function advanceStep(e, dt) {
  if (!e.moving) return false;
  e.stepT += dt; const k = Math.min(1, e.stepT / e.stepDur);
  e.x = e.fromX + (e.toX - e.fromX) * k; e.y = e.fromY + (e.toY - e.fromY) * k;
  if (k >= 1) { e.moving = false; return true; }
  return false;
}
// 경로의 다음 칸으로 한 걸음 (점유 시 재탐색)
function stepAlongPath(e, m, dur) {
  if (!e.path || !e.path.length) return false;
  const n = e.path[0]; const nx = Math.floor(n.x), ny = Math.floor(n.y);
  if (blocked(m, nx, ny)) { e.path = []; return false; }
  if (tileOccupied(m, nx, ny, e)) { e.path = []; e.repath = true; return false; }
  // 대각선 코너 컷 금지
  const ddx = nx - e.tx, ddy = ny - e.ty;
  if (ddx && ddy && (blocked(m, e.tx + ddx, e.ty) || blocked(m, e.tx, e.ty + ddy))) { e.path = []; return false; }
  e.path.shift(); startStep(e, nx, ny, dur * (ddx && ddy ? 1.18 : 1));
  return true;
}
function faceTo(e, t) { const d = dirFromVec(t.x - e.x, t.y - e.y); if (d >= 0) e.dir = d; }

// ============================================================
//  플레이어
// ============================================================
function newPlayer(name, cls, stats, gender) {
  const c = CLASSES[cls];
  const p = { name, cls, lvl: 1, exp: 0, stats: { ...stats }, bonus: 0, baseHp: c.startHp + Math.max(0, Math.floor((stats.CON - 12) / 2)), baseMp: c.startMp + Math.max(0, Math.floor((stats.WIS - 10) / 3)),
    gold: 300, inv: [], equip: {}, spells: [...(c.spells || [])], hotbar: new Array(12).fill(null), buffs: {}, map: 'town', x: 0, y: 0, kills: 0, deaths: 0, quests: {}, gender: gender || (c.body === 'male' ? 'm' : 'f') };
  for (const s of c.start) { const [k, q] = s.split('*'); addItem(p, k, q ? +q : 1, 0, true); }
  // 시작 장비 착용
  for (const it of p.inv.slice()) { const d = ITEMS[it.key]; if ((d.type === 'weapon' || d.type === 'armor') && !p.equip[d.type === 'weapon' ? 'weapon' : d.slot]) equipItem(p, it, true); }
  const hb = ['red_potion', 'orange_potion', 'green_potion', 'return_scroll', 'teleport_scroll'];
  let k = 0; for (const key of hb) { p.hotbar[k++] = { t: 'item', key }; }
  for (const sp of p.spells) if (k < 8) p.hotbar[k++] = { t: 'spell', id: sp };
  return p;
}
function initRuntime(p) {
  Object.assign(p, { isPlayer: true, dir: 7, moving: false, path: [], action: 'idle', actT: 0, target: null, nextAtk: 0, nextCast: 0, dead: false, pending: null, regenT: 0 });
  compInit(p); recalc(p);
  p.hp = p.hp === undefined ? p.maxHp : Math.min(p.hp, p.maxHp); p.mp = p.mp === undefined ? p.maxMp : Math.min(p.mp, p.maxMp);
}

// ---- 스탯 보너스 (리니지 계열 테이블을 단순화한 오리지널 공식) ----
const STAT = {
  meleeHit: s => Math.floor((s - 8) / 3),
  meleeDmg: s => s < 10 ? -1 : Math.floor((s - 10) / 2) + (s >= 18 ? 1 : 0),
  bowHit: s => Math.floor((s - 8) / 2),
  bowDmg: s => s < 12 ? 0 : Math.floor((s - 11) / 2),
  acBonus: s => s < 10 ? 0 : Math.floor((s - 9) / 3),
  hpLv: s => Math.max(0, Math.floor((s - 12) / 2)),
  mpLv: s => Math.max(0, Math.floor((s - 10) / 3)),
  hpRegen: s => 0.4 + Math.max(0, (s - 10)) * 0.12,
  mpRegen: s => 0.15 + Math.max(0, (s - 10)) * 0.1,
  spBonus: s => Math.max(0, Math.floor((s - 10) / 2)),
  mr: s => Math.max(0, (s - 10) * 3),
  cha: s => clamp((s - 10) * 0.012, 0, 0.2),
};
function eqItem(p, slot) { const u = p.equip[slot]; return u ? p.inv.find(i => i.uid === u) : null; }
function recalc(p) {
  const st = { ...p.stats }; let acArmor = 0, hpB = 0, mpB = 0, mrB = 0, sp = 0, hit = 0, mpRegenB = 0, crit = 0, dmgB = 0, capB = 0, drainHp = 0, drainMp = 0, reflect = 0, hpRegenB = 0, haste = false, teleCtrl = false, invisItem = false;
  for (const slot in p.equip) {
    const it = eqItem(p, slot); if (!it) { delete p.equip[slot]; continue; }
    const d = ITEMS[it.key];
    if (d.type === 'armor') acArmor += (d.ac || 0) + (enchantable(d) ? (it.ench || 0) : 0);
    for (const s of ['str', 'dex', 'con', 'int', 'wis']) if (d[s]) st[s.toUpperCase()] += d[s];
    hpB += d.hp || 0; mpB += d.mp || 0; mrB += d.mr || 0; sp += d.sp || 0; hit += d.hit || 0; mpRegenB += d.mpRegen || 0; crit += d.crit || 0;
    dmgB += d.dmgB || 0; capB += d.cap || 0; drainHp = Math.max(drainHp, d.drainHp || 0); drainMp = Math.max(drainMp, d.drainMp || 0); reflect += d.reflect || 0; hpRegenB += d.hpRegenB || 0;
    if (d.haste) haste = true; if (d.teleCtrl) teleCtrl = true; if (d.invis) invisItem = true;
    if (isAcc(d) && it.ench > 0) { hpB += it.ench * 5; mpB += it.ench * 3; mrB += it.ench; if (it.ench >= 5) acArmor += it.ench - 4; }
  }
  // 신화 세트 효과
  const sets = mythicSets(p);
  for (const sk in sets) for (const [need, bo] of MYTHIC_SETS[sk].b) if (sets[sk] >= need) {
    acArmor += bo.ac || 0; hpB += bo.hp || 0; mpB += bo.mp || 0; mrB += bo.mr || 0; sp += bo.sp || 0; hit += bo.hit || 0; mpRegenB += bo.mpRegen || 0;
    crit += bo.crit || 0; dmgB += bo.dmgB || 0; reflect += bo.reflect || 0; drainHp = Math.max(drainHp, bo.drainHp || 0);
    if (bo.all) for (const s of ['STR', 'DEX', 'CON', 'INT', 'WIS']) st[s] += bo.all;
  }
  p.sets = sets;
  const b = p.buffs, t = G.now;
  const has = k => (k === 'haste' && haste) || (b[k] && b[k] > t);
  if (!invisItem) p.invis = false;
  let acBuff = (has('shield') ? 2 : 0) + (has('earth') ? 5 : 0) + (has('veil') ? 3 : 0);
  const w = eqItem(p, 'weapon'); const wd = w ? ITEMS[w.key] : null;
  p.d = {
    st, ac: 10 - acArmor - STAT.acBonus(st.DEX) - Math.floor(p.lvl / 8) - acBuff,
    maxHp: p.baseHp + hpB, maxMp: p.baseMp + mpB, mr: STAT.mr(st.WIS) + mrB, sp: sp + STAT.spBonus(st.INT),
    ranged: !!(wd && wd.ranged), weapon: wd, weaponIt: w,
    hit: p.lvl + hit + (wd && wd.ranged ? STAT.bowHit(st.DEX) : STAT.meleeHit(st.STR)) + (has('wind') && wd && wd.ranged ? 3 : 0),
    dmg: dmgB + (wd && wd.ranged ? STAT.bowDmg(st.DEX) : STAT.meleeDmg(st.STR)) + (has('wind') && wd && wd.ranged ? 2 : 0),
    drainHp, drainMp, reflect, hpRegenB, teleCtrl, invisItem, hasteItem: haste,
    crit: crit + (p.cls === 'darkelf' ? 5 : 0), mpRegen: mpRegenB,
    range: wd && wd.ranged ? 7 : 1,
    atkInt: Math.round(CLASSES[p.cls].atk * (wd ? wd.speed : 1) * (has('haste') ? 0.76 : 1) * (has('brave') ? 0.76 : 1)),
    stepDur: Math.round(BASE_STEP * (has('haste') ? 0.76 : 1) * (has('brave') && p.cls !== 'elf' ? 0.9 : 1) * (has('slow') ? 1.5 : 1)),
    weight: invWeight(p), cap: 300 + (st.STR + st.CON) * 25 + p.lvl * 8 + capB,
  };
  p.maxHp = p.d.maxHp; p.maxMp = p.d.maxMp;
  if (p.hp > p.maxHp) p.hp = p.maxHp; if (p.mp > p.maxMp) p.mp = p.maxMp;
}
function itemWeight(d) {
  if (d.type === 'weapon') return d.twoHand ? 14 : 8; if (d.type === 'armor') return d.slot === 'armor' ? (d.light ? 15 : d.ac >= 6 ? 40 : d.ac >= 3 ? 22 : 10) : 4;
  if (d.type === 'potion') return 1; if (d.type === 'scroll' || d.type === 'book') return 0.6; if (d.type === 'ammo') return 0.05; if (d.type === 'gold') return 0; return 0.5;
}
function invWeight(p) { let w = 0; for (const it of p.inv) w += itemWeight(ITEMS[it.key]) * (it.qty || 1); return Math.round(w); }

// 레이어(외형)
function avatarLayers(p) {
  const L = { chest: 'default_chest', legs: 'default_legs', hands: 'default_hands', feet: 'default_feet', head: headOf(p), main: null, off: null };
  const F = {};
  baseOutfit(p, L);
  for (const slot in p.equip) {
    const it = eqItem(p, slot); if (!it) continue; const d = ITEMS[it.key]; if (!d.vis) continue;
    for (const k in d.vis) { L[k] = d.vis[k]; if (ITEM_TINT[it.key]) F[k] = ITEM_TINT[it.key]; }
    // +7 이상 무기는 은은한 빛
    if (slot === 'weapon' && (it.ench || 0) >= 7) F.main = (F.main ? F.main + ' ' : '') + 'drop-shadow(0 0 3px #9cf) brightness(1.15)';
  }
  return { L, F };
}

// ---- 인벤토리 ----
function addItem(p, key, qty, ench, silent) {
  const d = ITEMS[key]; qty = qty || 1;
  if (key === 'gold') { p.gold += qty; if (!silent) msg(`골드 ${qty.toLocaleString()}을(를) 얻었습니다.`, 'gold'); return true; }
  if (d.stack) { const ex = p.inv.find(i => i.key === key); if (ex) { ex.qty += qty; if (!silent) msg(`${d.name} (${qty})을(를) 얻었습니다.`, 'drop'); return true; } }
  if (p.inv.length >= 180) { msg('인벤토리가 가득 찼습니다.', 'warn'); return false; }
  if (d.stack) p.inv.push({ uid: uid(), key, qty, ench: 0 });
  else for (let i = 0; i < (d.stack ? 1 : qty); i++) p.inv.push({ uid: uid(), key, qty: 1, ench: ench || 0 });
  if (!silent) msg(`${itemName({ key, qty, ench: ench || 0 })}을(를) 얻었습니다.`, d.tier >= 4 || d.unique ? 'rare' : 'drop');
  return true;
}
function removeItem(p, it, qty) {
  qty = qty || 1;
  if (it.qty > qty) { it.qty -= qty; return; }
  p.inv.splice(p.inv.indexOf(it), 1);
  for (const s in p.equip) if (p.equip[s] === it.uid) delete p.equip[s];
}
function countItem(p, key) { const it = p.inv.find(i => i.key === key); return it ? it.qty : 0; }
function equipItem(p, it, silent) {
  const d = ITEMS[it.key];
  if (d.cls && !d.cls.includes(p.cls)) { msg(`${CLASSES[p.cls].name}은(는) 착용할 수 없는 장비입니다.`, 'warn'); return; }
  let slot = d.type === 'weapon' ? 'weapon' : d.slot;
  if (slot === 'ring') { if (p.equip.ring2 === it.uid) slot = 'ring2'; else if (p.equip.ring && p.equip.ring !== it.uid && !p.equip.ring2) slot = 'ring2'; }
  if (p.equip[slot] === it.uid) { delete p.equip[slot]; if (!silent) msg(`${itemName(it)} 착용을 해제했습니다.`); recalc(p); return; }
  if (slot === 'shield') { const w = eqItem(p, 'weapon'); if (w && ITEMS[w.key].twoHand) { msg('양손 무기를 들고 있어 방패를 착용할 수 없습니다.', 'warn'); return; } }
  if (slot === 'weapon' && d.twoHand && p.equip.shield) { delete p.equip.shield; if (!silent) msg('방패를 벗었습니다.'); }
  p.equip[slot] = it.uid;
  if (!silent) { msg(`${itemName(it)}을(를) 착용했습니다.`); sfx('inventory_inventory_page'); }
  recalc(p);
}
function useItem(p, it) {
  if (p.dead) return;
  const d = ITEMS[it.key];
  if (d.type === 'cgear' || d.type === 'cmat' || d.type === 'tame') return compUseItem(p, it);
  if (d.invis && Object.values(p.equip).includes(it.uid)) { setInvis(p, !p.invis); return; }
  if (d.type === 'weapon' || d.type === 'armor') return equipItem(p, it);
  if (d.cls && !d.cls.includes(p.cls)) { msg('사용할 수 없는 아이템입니다.', 'warn'); return; }
  if (d.type === 'potion') {
    if (d.heal) {
      const h = rnd(d.heal[0], d.heal[1]); p.hp = Math.min(p.maxHp, p.hp + h);
      spawnFx('heal', p.x, p.y, { follow: p, scale: 0.8 }); sfx('powers_potion', 0.7);
    } else if (d.buff) {
      p.buffs[d.buff] = G.now + d.dur * 1000; recalc(p);
      let gain = 0; if (d.mpInstant) { gain = Math.min(p.maxMp - p.mp, Math.max(40, Math.round(p.maxMp * d.mpInstant))); p.mp += gain; }
      msg(d.buff === 'haste' ? '몸이 가벼워졌습니다.' : d.buff === 'brave' ? '용기가 솟아오릅니다.' : d.mpInstant ? `MP가 ${gain} 회복되었습니다. (10분간 MP 회복 속도 증가)` : '마나가 맑게 차오릅니다.', 'info');
      spawnFx(d.buff === 'haste' ? 'spark_green' : d.buff === 'brave' ? 'spark_red' : 'spark_blue', p.x, p.y, { follow: p }); sfx('powers_potion', 0.7);
    }
    removeItem(p, it); UI.dirty(); return;
  }
  if (d.type === 'scroll') {
    if (d.effect === 'return') { removeItem(p, it); castTeleportFx(p); setTimeout(() => changeMap('town', null), 350); return; }
    if (d.effect === 'teleport') { removeItem(p, it); randomTeleport(p); return; }
    if (d.effect === 'enchant_weapon' || d.effect === 'enchant_armor' || d.effect === 'enchant_acc') {
      G.targetMode = { kind: 'enchant', scroll: it }; UI.openInv(true);
      msg('강화할 ' + (d.effect === 'enchant_weapon' ? '무기' : d.effect === 'enchant_acc' ? '장신구' : '방어구') + '를 선택하세요. (ESC 취소)', 'info'); return;
    }
  }
  if (d.type === 'book') {
    const sp = SPELLS[d.spell];
    if (!sp.cls.includes(p.cls)) { msg('당신의 클래스로는 이 마법을 배울 수 없습니다.', 'warn'); return; }
    if (p.lvl < sp.lvl) { msg(`레벨 ${sp.lvl} 이상이 되어야 배울 수 있습니다.`, 'warn'); return; }
    if (p.spells.includes(d.spell)) { msg('이미 알고 있는 마법입니다.', 'warn'); return; }
    p.spells.push(d.spell); removeItem(p, it); msg(`'${sp.name}' 마법을 배웠습니다!`, 'rare'); sfx('level_up', 0.5); UI.dirty(); return;
  }
  if (d.type === 'elixir') {
    if (p.stats[d.stat] >= 35) { msg('더 이상 올릴 수 없습니다.', 'warn'); return; }
    p.stats[d.stat]++; removeItem(p, it); recalc(p); msg(`${STAT_NAMES[d.stat]}이(가) 영구히 1 상승했습니다!`, 'rare'); spawnFx('runes_blue', p.x, p.y, { follow: p, dur: 1200 }); UI.dirty(); return;
  }
  if (d.type === 'ammo') { msg('활을 장비하면 자동으로 사용됩니다.'); }
}

// ---- 인챈트 (리니지1 구조: 안전 강화 / 확률 / 증발 / 축복 / 저주) ----
function blessedAmount(ench) {
  if (ench <= 2) { const j = rnd(1, 100); return j <= 31 ? 1 : j <= 76 ? 2 : 3; }
  if (ench <= 5) return R() < 0.5 ? 2 : 1;
  return 1;
}
function doEnchant(p, scroll, target) {
  const sd = ITEMS[scroll.key], d = ITEMS[target.key];
  if (sd.effect === 'enchant_acc') { enchantAcc(p, scroll, target); return; }
  const isW = sd.effect === 'enchant_weapon';
  if ((isW && d.type !== 'weapon') || (!isW && !(d.type === 'armor' && enchantable(d)))) { msg('이 주문서로 강화할 수 없는 아이템입니다.', 'warn'); return; }
  removeItem(p, scroll); G.targetMode = null;
  const e = target.ench || 0, safe = isW ? SAFE_W : SAFE_A;
  const name0 = itemName(target), glow = isW ? '푸른' : '은은한 은빛';
  if (sd.cursed) {
    if (e <= -7) { breakItem(p, target, name0); return; }
    target.ench = e - 1; msg(`${name0}이(가) 검게 빛납니다. (${target.ench})`, 'warn'); recalc(p); UI.dirty(); return;
  }
  let ok, nochange = false;
  if (e < safe) ok = true;
  else {
    const chance = e < 9 ? 1 / 3 : 1 / 6; const r = R();
    ok = r < chance; nochange = !ok && e >= 9 && r < chance * 2;
  }
  if (ok) {
    const amt = sd.blessed ? blessedAmount(e) : 1; target.ench = e + amt;
    msg(`${name0}이(가) 한동안 ${glow} 빛을 냅니다. → ${itemName(target)}`, 'rare');
    spawnFx('sparkle', p.x, p.y, { follow: p, dur: 900 }); sfx('powers_shield', 0.6);
  } else if (nochange) {
    msg(`${name0}이(가) 강렬하게 빛났지만 아무 일도 일어나지 않았습니다.`, 'info');
  } else breakItem(p, target, name0);
  recalc(p); UI.dirty();
}
function enchantAcc(p, scroll, target) {
  const sd = ITEMS[scroll.key], d = ITEMS[target.key];
  if (!isAcc(d)) { msg('장신구(반지·목걸이·벨트·귀걸이)만 강화할 수 있습니다.', 'warn'); return; }
  removeItem(p, scroll); G.targetMode = null;
  const e = target.ench || 0, name0 = itemName(target);
  const chance = (e < 3 ? 0.6 : e < 5 ? 0.4 : e < 7 ? 0.25 : 0.12) + (sd.blessed ? 0.2 : 0);
  if (R() < chance) { target.ench = e + 1; msg(`${name0}이(가) 보랏빛으로 빛납니다. → ${itemName(target)}`, 'rare'); spawnFx('sparkle', p.x, p.y, { follow: p, dur: 900 }); sfx('powers_shield', 0.6); }
  else if (sd.blessed && R() < 0.5) msg(`${name0}이(가) 잠시 빛났지만 아무 일도 일어나지 않았습니다.`, 'info');
  else breakItem(p, target, name0);
  recalc(p); UI.dirty();
}
function setInvis(p, v) {
  if (v && !p.d.invisItem) return;
  p.invis = v; msg(v ? '몸이 투명해졌습니다. (공격·마법 사용 시 풀림)' : '투명 상태가 풀렸습니다.', v ? 'rare' : 'info');
  if (v) { for (const mo of G.map.mons) if (mo.target === p) { mo.target = null; mo.path = []; } spawnFx('runes_blue', p.x, p.y, { dur: 500 }); }
  UI.dirtyBars();
}
function breakItem(p, it, name) {
  removeItem(p, it); recalc(p);
  msg(`${name}이(가) 강렬하게 빛나더니 증발되어 사라집니다.`, 'warn');
  spawnFx('blast', p.x, p.y, { scale: 0.6 }); sfx('powers_shock', 0.7); UI.dirty();
}

// ---- 레벨 / 경험치 ----
function gainExp(p, amount) {
  p.exp += amount;
  while (p.exp >= expNeed(p.lvl) && p.lvl < 99) {
    p.exp -= expNeed(p.lvl); p.lvl++;
    const c = CLASSES[p.cls];
    const hg = rnd(c.hp[0], c.hp[1]) + STAT.hpLv(p.stats.CON), mg = rnd(c.mp[0], c.mp[1]) + STAT.mpLv(p.stats.WIS);
    p.baseHp += hg; p.baseMp += mg;
    if (p.lvl % 5 === 0 && p.lvl >= 10) { p.bonus++; msg('보너스 스탯 포인트 1을 얻었습니다! (캐릭터 창 C)', 'rare'); }
    recalc(p); p.hp = p.maxHp; p.mp = p.maxMp;
    msg(`레벨 업! 레벨 ${p.lvl} (HP +${hg}, MP +${mg})`, 'level');
    spawnFx('hd_level_up', p.x, p.y, { follow: p }); spawnFx('sparkle', p.x, p.y, { follow: p, dur: 1400 }); sfx('level_up');
  }
  UI.dirty();
}

// ============================================================
//  몬스터
// ============================================================
function spawnMonster(m, key, x, y) {
  const d = MONS[key];
  const mo = { uid: uid(), key, def: d, hp: d.hp, maxHp: d.hp, dir: rnd(0, 7), action: 'idle', actT: 0, nextAtk: 0, target: null, path: [], moving: false,
    home: { x, y }, wanderAt: G.now + rnd(500, 4000), dead: false, boss: !!d.boss, sprKey: 'en_' + d.spr, stunUntil: 0, slowUntil: 0, poison: null, repathAt: 0 };
  placeEnt(mo, x, y); m.mons.push(mo); return mo;
}
function randomFloor(m, awayFrom, minD) {
  for (let k = 0; k < 200; k++) {
    const x = rnd(1, m.w - 2), y = rnd(1, m.h - 2); const i = y * m.w + x;
    if (!m.reach[i] || blocked(m, x, y) || m.d[i] === DC.GATE || m.d[i] === DC.STAIRS_DOWN || m.d[i] === DC.STAIRS_UP) continue;
    if (awayFrom && Math.hypot(awayFrom.x - x, awayFrom.y - y) < (minD || 0)) continue;
    if (m.portals.some(p => Math.abs(p.x - x) + Math.abs(p.y - y) < 5)) continue;
    if (tileOccupied(m, x, y)) continue;
    return { x, y };
  }
  return null;
}
function pickSpawn(m) {
  const tbl = []; for (const z of m.def.spawn || []) for (const e of ZONES[z]) tbl.push(e);
  const tot = tbl.reduce((a, b) => a + b[1], 0); let r = R() * tot;
  for (const [k, w] of tbl) { r -= w; if (r <= 0) return k; } return tbl[0][0];
}
function populate(m, initial) {
  if (!m.def.spawn) return;
  const alive = m.mons.filter(x => !x.dead && !x.boss).length;
  const need = Math.min(m.def.cap - alive, initial ? m.def.cap : 2);
  for (let i = 0; i < need; i++) {
    const pos = randomFloor(m, G.p && G.map === m ? G.p : null, initial ? 9 : 14); if (!pos) continue;
    spawnMonster(m, pickSpawn(m), pos.x, pos.y);
  }
  if (m.def.boss && m.bossPos && !m.mons.some(x => x.boss && !x.dead) && G.now >= m.bossNext) {
    const b = spawnMonster(m, m.def.boss, m.bossPos.x, m.bossPos.y);
    if (!initial) msg(`어딘가에서 ${b.def.name}의 기척이 느껴집니다...`, 'warn');
  }
}

function monStepDur(mo) { return (mo.def.step || 360) * (mo.slowUntil > G.now ? 1.6 : 1); }
function updateMonster(m, mo, dt) {
  const t = G.now, d = mo.def, p = G.p;
  if (mo.dead) return;
  if (mo.poison && t < mo.poison.until && t >= mo.poison.next) { mo.poison.next = t + 1000; damageMonster(mo, mo.poison.dmg, p, true, '#7f7'); if (mo.dead) return; }
  if (advanceStep(mo, dt)) { /* 한 칸 도착 */ }
  if (mo.moving) return;
  if (mo.action !== 'idle' && mo.action !== 'walk') {
    if (t >= mo.actT + mo.actDur) { mo.action = 'idle'; } else { if (mo.hitAt && t >= mo.hitAt && !mo.hitDone) { mo.hitDone = true; monsterStrike(mo); } return; }
  }
  if (t < mo.stunUntil) return;
  // 타겟 결정
  const pValid = p && !p.dead && !p.invis && G.map === m && !m.safe && !(m.safeRect && inSafe(m, p));
  if (mo.target === p && (!pValid || tileDist(mo, p) > 16)) { mo.target = null; mo.path = []; }
  if (mo.target && mo.target.isAlly && (mo.target.dead || !G.allies.includes(mo.target) || tileDist(mo, mo.target) > 16)) { mo.target = null; mo.path = []; }
  if (!mo.target && d.aggro && pValid && tileDist(mo, p) <= d.aggro && los(m, mo.tx, mo.ty, p.tx, p.ty)) { mo.target = p; }
  if (!mo.target && d.aggro && !m.safe) for (const a of G.allies) if (!a.dead && tileDist(mo, a) <= d.aggro && los(m, mo.tx, mo.ty, a.tx, a.ty)) { mo.target = a; break; }
  if (mo.target) {
    const tg = mo.target; const dist = cheb(mo, tg);
    const inRange = d.ranged ? (tileDist(mo, tg) <= d.ranged && los(m, mo.tx, mo.ty, tg.tx, tg.ty)) : dist <= 1;
    if (inRange) {
      if (t >= mo.nextAtk) monsterAttack(mo, tg);
      else faceTo(mo, tg);
      mo.action = mo.action === 'walk' ? 'idle' : mo.action; return;
    }
    if (d.still) return;
    if (!mo.path.length || t >= mo.repathAt) {
      mo.path = findPath(m, mo.tx, mo.ty, tg.tx, tg.ty, 700, true, occSet(m, mo)) || []; mo.repathAt = t + 700;
    }
    if (mo.path.length && stepAlongPath(mo, m, monStepDur(mo))) mo.action = 'walk'; else mo.action = 'idle';
    return;
  }
  // 배회
  if (d.still) return;
  if (mo.path.length) { if (stepAlongPath(mo, m, monStepDur(mo) * 1.4)) mo.action = 'walk'; else mo.action = 'idle'; return; }
  mo.action = 'idle';
  if (t >= mo.wanderAt) {
    mo.wanderAt = t + rnd(2500, 7000);
    const tx = clamp(mo.home.x + rnd(-5, 5), 1, m.w - 2), ty = clamp(mo.home.y + rnd(-5, 5), 1, m.h - 2);
    if (!blocked(m, tx, ty)) mo.path = (findPath(m, mo.tx, mo.ty, tx, ty, 300, false, occSet(m, mo)) || []).slice(0, 6);
  }
}
function monsterAttack(mo, tg) {
  const d = mo.def; faceTo(mo, tg);
  const anim = d.magic ? (hasAnim(mo.sprKey, 'cast') ? 'cast' : 'swing') : d.ranged ? (hasAnim(mo.sprKey, 'shoot') ? 'shoot' : 'swing') : 'swing';
  mo.action = anim; mo.actT = G.now; mo.actDur = Math.min(animDuration(mo.sprKey, anim), d.atk * 0.8); mo.hitAt = G.now + mo.actDur * 0.55; mo.hitDone = false;
  mo.nextAtk = G.now + d.atk * (mo.slowUntil > G.now ? 1.4 : 1);
}
function monsterStrike(mo) {
  const p = mo.target; if (!p || p.dead) return;
  const d = mo.def;
  if (p.isAlly) {
    if (d.ranged) { launchProj(mo, p, d.magic ? 'spark_red' : 'arrows', d.magic ? 9 : 14, () => allyStruck(mo, p, !!d.magic)); return; }
    return allyStruck(mo, p, false);
  }
  if (p !== G.p) return;
  if (d.ranged && d.magic) {
    launchProj(mo, p, d.boss ? 'fireball' : (mo.key === 'wyvern_f' ? 'fireball' : 'spark_red'), 9, () => resolveMonHit(mo, p, true));
    sfx('powers_fireball', 0.35); return;
  }
  if (d.ranged) { launchProj(mo, p, 'arrows', 14, () => resolveMonHit(mo, p, false)); sfx('powers_shoot', 0.4); return; }
  resolveMonHit(mo, p, false);
}
function resolveMonHit(mo, p, magic) {
  if (p.dead || mo.dead && !magic) return;
  const d = mo.def;
  let hit;
  if (magic) hit = R() * 100 >= Math.min(70, p.d.mr * 0.6);
  else {
    const hr = d.lvl + 3 + (d.boss ? 6 : 0); const roll = d20();
    hit = roll === 20 ? true : roll === 1 ? false : (roll + hr - 10 > 10 - p.d.ac);
    if (hit && p.buffs.veil > G.now && R() < 0.15) hit = false;
  }
  if (!hit) { floater(p, 'MISS', '#bbb'); return; }
  let dmg = rnd(d.dmg[0], d.dmg[1]);
  if (!magic && p.d.ac < 0) dmg -= rnd(0, Math.floor(-p.d.ac / 3));
  if (p.buffs.ironwall > G.now) dmg = Math.round(dmg * 0.7);
  dmg = Math.max(1, dmg);
  damagePlayer(p, dmg, mo);
}
function damagePlayer(p, dmg, src) {
  if (p.d && p.d.reflect && src && src.def && !src.def.ranged && !src.dead && dmg > 0) { const r = Math.max(1, Math.round(dmg * p.d.reflect)); setTimeout(() => damageMonster(src, r, p, false, '#cfe'), 0); }
  p.hp -= dmg; floater(p, dmg, '#ff6b5b');
  if (p.action === 'idle' && !p.moving) { p.action = 'hit'; p.actT = G.now; p.actDur = 130; }
  sfx(bodyOf(p) === 'male' ? 'male_hit' : 'female_hit', 0.5);
  p.lastHurt = G.now;
  if (p.hp <= 0) killPlayer(p, src);
  UI.dirty();
}
function killPlayer(p, src) {
  p.hp = 0; p.dead = true; p.action = 'die'; p.actT = G.now; p.target = null; p.path = []; p.moving = false;
  sfx(bodyOf(p) === 'male' ? 'male_die' : 'female_die');
  let lost = 0;
  if (p.lvl >= 5) { lost = Math.floor(expNeed(p.lvl) * 0.05); p.exp = Math.max(0, p.exp - lost); }
  p.deaths++;
  msg(`${src && src.def ? src.def.name + '에게 ' : ''}쓰러졌습니다.${lost ? ' (경험치 ' + lost.toLocaleString() + ' 손실)' : ''}`, 'warn');
  setTimeout(() => UI.showDeath(), 1200);
}
function revive() {
  const p = G.p; p.dead = false; p.hp = Math.ceil(p.maxHp * 0.5); p.mp = Math.ceil(p.maxMp * 0.5); p.action = 'idle'; p.buffs = {};
  changeMap('town', null); recalc(p); UI.dirty();
}

function damageMonster(mo, dmg, src, isDot, color) {
  if (mo.dead) return;
  mo.hp -= dmg; floater(mo, dmg, color || (isDot ? '#9f9' : '#fff'));
  if (src && src.isPlayer) { mo.target = src; mo.lastHitBy = src; }
  else if (src && src.isAlly && (!mo.target || mo.target.dead || R() < (src.taunt ? 0.6 : 0.2))) mo.target = src;
  if (!mo.moving && (mo.action === 'idle' || mo.action === 'walk') && G.now >= mo.stunUntil) { mo.action = 'hit'; mo.actT = G.now; mo.actDur = 140; }
  if (mo.hp <= 0) killMonster(mo, src);
}
function killMonster(mo, killer) {
  if (killer && killer.isAlly) killer = G.p;
  const m = G.map; mo.dead = true; mo.hp = 0; mo.action = 'die'; mo.actT = G.now; mo.moving = false; mo.path = [];
  mo.removeAt = G.now + (mo.boss ? 12000 : 5000);
  const p = G.p; if (p.target === mo) p.target = null;
  if (killer && killer.isPlayer) {
    const d = mo.def; const diff = d.lvl - p.lvl;
    const amt = Math.max(1, Math.round(d.exp * clamp(1 + diff * 0.06, 0.25, 1.8) * expMult()));
    p.kills++;
    gainExp(p, amt); compKillExp(amt);
    dropLoot(m, mo);
    if (mo.golden) goldenReward(m, mo);
    if (mo.boss) { msg(`★ ${d.name}을(를) 쓰러뜨렸습니다! ★`, 'level'); m.bossNext = G.now + 10 * 60 * 1000; playMusic(musicFor(m)); }
    questKill(p, mo.key);
  }
  sfx(mo.def.undead ? 'enemies_skeleton_die' : 'enemies_zombie_die', 0.4);
}
function dropLoot(m, mo) {
  const d = mo.def, spots = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!blocked(m, mo.tx + dx, mo.ty + dy)) spots.push({ x: mo.tx + dx, y: mo.ty + dy });
  let si = 0; const spot = () => spots.length ? spots[(si++) % spots.length] : { x: mo.tx, y: mo.ty };
  if (d.gold && R() < (d.boss ? 1 : Math.min(1, 0.7 * dropMult()))) { const g = rnd(d.gold[0], d.gold[1]) * dropMult(); if (g > 0) { const s = spot(); m.items.push({ uid: uid(), key: 'gold', qty: g, ench: 0, x: s.x + 0.5, y: s.y + 0.5, t: G.now }); } }
  for (const [key, ch, mn, mx] of d.drops) {
    if (R() < ch * dropMult()) {
      const s = spot(); const q = mn ? rnd(mn, mx) : 1; const idf = ITEMS[key];
      let ench = 0; if ((idf.type === 'weapon' || idf.type === 'armor') && enchantable(idf)) { const r = R(); ench = r < 0.04 ? rnd(1, 3) : r < 0.07 ? -1 : 0; }
      m.items.push({ uid: uid(), key, qty: q, ench, x: s.x + 0.5, y: s.y + 0.5, t: G.now });
    }
  }
  // 저주받은 주문서는 아주 드물게
  if (R() < 0.004) { const s = spot(); m.items.push({ uid: uid(), key: 'cew_scroll', qty: 1, ench: 0, x: s.x + 0.5, y: s.y + 0.5, t: G.now }); }
}

// ============================================================
//  플레이어 행동
// ============================================================
function inSafe(m, e) { return m.safe; }
function playerUpdate(dt) {
  const p = G.p, m = G.map, t = G.now;
  if (p.dead) return;
  // 버프 만료
  for (const k in p.buffs) if (p.buffs[k] <= t) { delete p.buffs[k]; msg(`${BUFF_NAMES[k] || k} 효과가 사라졌습니다.`, 'info'); recalc(p); UI.dirty(); }
  // 재생 (무게 50% 초과 시 재생 중지 — 리니지식)
  p.regenT += dt;
  if (p.regenT >= 1000) {
    p.regenT -= 1000;
    const heavy = p.d.weight > p.d.cap * 0.5;
    if (!heavy) {
      const town = m.safe ? 3 : 1, still = !p.moving && t - (p.lastHurt || 0) > 4000 ? 1.5 : 1;
      p.hpAcc = (p.hpAcc || 0) + (STAT.hpRegen(p.d.st.CON) + p.lvl * 0.05 + (p.d.hpRegenB || 0)) * town * still;
      p.mpAcc = (p.mpAcc || 0) + (STAT.mpRegen(p.d.st.WIS) + p.lvl * 0.025 + p.d.mpRegen * 0.3) * town * still * (p.buffs.mana > t ? 2.2 : 1);
      const h = Math.floor(p.hpAcc), mm = Math.floor(p.mpAcc); p.hpAcc -= h; p.mpAcc -= mm;
      if (h || mm) { p.hp = Math.min(p.maxHp, p.hp + h); p.mp = Math.min(p.maxMp, p.mp + mm); UI.dirtyBars(); }
    }
  }
  const arrived = advanceStep(p, dt);
  if (arrived) { checkPortal(p); if (G.map !== m) return; autoPickupUnder(p); }
  if (p.moving) return;
  if (p.action !== 'idle' && p.action !== 'walk') {
    if (p.hitAt && t >= p.hitAt && !p.hitDone) { p.hitDone = true; p.onHit && p.onHit(); }
    if (t < p.actT + p.actDur) return;
    p.action = 'idle'; p.onHit = null; p.hitAt = 0;
  }
  // 마우스 홀드 이동
  if (G.mouse.down && G.mouse.holdMove && G.mouse.tile && t >= (G.mouse.nextRepath || 0)) {
    G.mouse.nextRepath = t + 120; const mt = G.mouse.tile;
    if (!(mt.x === p.tx && mt.y === p.ty)) p.path = findPath(m, p.tx, p.ty, mt.x, mt.y, 1500, false, occSet(m, p)) || [];
  }
  if (p.qSpell) { // 예약된 마법
    const q = p.qSpell, qs = SPELLS[q.id];
    if (t > q.until || (q.tg && q.tg.dead) || !qs) p.qSpell = null;
    else if (qs.kind !== 'stun' || (q.tg && cheb(p, q.tg) <= 1)) {
      p.qSpell = null; castSpell(q.id, q.tg, q); if (p.action !== 'idle' && p.action !== 'walk') return;
    }
  }
  const tg = p.target;
  if (tg) {
    if (tg.dead || !m.mons.includes(tg)) { p.target = null; }
    else {
      const range = p.d.range; const inRange = range > 1 ? (tileDist(p, tg) <= range && los(m, p.tx, p.ty, tg.tx, tg.ty)) : cheb(p, tg) <= 1;
      if (inRange) { if (t >= p.nextAtk) playerAttack(p, tg); else faceTo(p, tg); p.action = p.action === 'walk' ? 'idle' : p.action; return; }
      if (!p.path.length || p.repath || p.chaseT !== tg.tx + ',' + tg.ty) {
        p.path = findPath(m, p.tx, p.ty, tg.tx, tg.ty, 1200, true, occSet(m, p)) || []; p.chaseT = tg.tx + ',' + tg.ty; p.repath = false;
      }
    }
  } else if (p.pending) {
    const pe = p.pending;
    if (pe.kind === 'item') {
      if (!m.items.includes(pe.item)) p.pending = null;
      else if (Math.floor(pe.item.x) === p.tx && Math.floor(pe.item.y) === p.ty || (cheb(p, { tx: Math.floor(pe.item.x), ty: Math.floor(pe.item.y) }) <= 1 && !p.path.length)) { pickup(p, pe.item); p.pending = null; }
    } else if (pe.kind === 'npc') {
      if (cheb(p, { tx: Math.floor(pe.npc.x), ty: Math.floor(pe.npc.y) }) <= 1) { faceTo(p, pe.npc); UI.openNpc(pe.npc); p.pending = null; p.path = []; }
    }
  }
  if (p.path.length) { if (stepAlongPath(p, m, p.d.stepDur)) { p.action = 'walk'; } else { p.action = 'idle'; if (p.repath && !p.target && p.goal) { p.path = findPath(m, p.tx, p.ty, p.goal.x, p.goal.y, 1500, false, occSet(m, p)) || []; p.repath = false; } } }
  else p.action = 'idle';
}

function playerAttack(p, tg) {
  const m = G.map; faceTo(p, tg); if (p.invis) setInvis(p, false);
  if (m.safe) { msg('마을 안에서는 공격할 수 없습니다.', 'warn'); p.target = null; return; }
  if (p.d.weight > p.d.cap * 0.82) { msg('짐이 너무 무거워 공격할 수 없습니다.', 'warn'); p.target = null; return; }
  const ranged = p.d.ranged;
  let arrowIt = null;
  if (ranged) {
    arrowIt = p.inv.find(i => i.key === 'silver_arrow') || p.inv.find(i => i.key === 'arrow');
    if (!arrowIt) { msg('화살이 없습니다.', 'warn'); p.target = null; return; }
  }
  const anim = ranged ? 'shoot' : 'swing';
  p.action = anim; p.actT = G.now; p.actDur = Math.min(400, p.d.atkInt * 0.85); p.hitAt = G.now + p.actDur * 0.5; p.hitDone = false;
  p.nextAtk = G.now + p.d.atkInt;
  p.onHit = () => {
    if (tg.dead) return;
    if (ranged) {
      const ad = ITEMS[arrowIt.key]; removeItem(p, arrowIt); UI.dirtyLight();
      sfx('powers_shoot', 0.5);
      launchProj(p, tg, 'arrows', 16, () => resolvePlayerHit(p, tg, ad));
    } else { sfx(['melee_attack', 'melee_attack_2', 'melee_attack_3'][rnd(0, 2)], 0.55); resolvePlayerHit(p, tg, null); }
  };
}
function resolvePlayerHit(p, mo, arrow, mult, forceHit) {
  if (mo.dead) return false;
  const d = mo.def, w = p.d.weapon, wi = p.d.weaponIt;
  const hr = p.d.hit + (wi ? 0 : 0);
  const roll = d20();
  const hit = forceHit || roll === 20 || (roll !== 1 && roll + hr - 10 > 10 - d.ac);
  if (!hit) { floater(mo, 'MISS', '#bbb'); return false; }
  let base = w ? rnd(w.min, w.max) : rnd(1, 2);
  const critC = p.d.crit + (roll === 20 ? 100 : 0);
  if (w && R() * 100 < critC) base = w.max;
  let dmg = base + (wi ? Math.max(0, wi.ench || 0) : 0) + p.d.dmg + Math.floor(p.lvl / 10);
  if (arrow) dmg += arrow.dmg + (d.undead && arrow.undead ? arrow.undead : 0);
  if (w && w.undeadBonus && d.undead) dmg += w.undeadBonus;
  if (wi && (wi.ench || 0) < 0) dmg += wi.ench;
  if (mult) dmg = Math.round(dmg * mult);
  dmg = Math.max(1, dmg);
  damageMonster(mo, dmg, p, false, base === (w && w.max) && critC > 0 && R() < 0.5 ? '#ffd34d' : '#fff');
  {
    if (p.d.drainHp && R() < 0.5) { const h = rnd(1, p.d.drainHp); p.hp = Math.min(p.maxHp, p.hp + h); UI.dirtyBars(); }
    if (p.d.drainMp && R() < 0.6) { const h = rnd(1, p.d.drainMp); p.mp = Math.min(p.maxMp, p.mp + h); UI.dirtyBars(); }
    const pr = w && w.proc; if (pr && !mo.dead && R() < pr.ch) { { const hx = { fireball: 'hd_fire_burst', icicle: 'hd_frost_burst', freeze: 'hd_frost_burst', dark_mist: 'hd_shadow', spark_blue: 'hd_energy' }[pr.fx]; spawnFx(hx || pr.fx, mo.x, mo.y, { scale: hx ? 0.8 : 0.7 }); } damageMonster(mo, rnd(pr.dmg[0], pr.dmg[1]) + Math.floor(p.d.sp), p, false, pr.col); }
  }
  if (p.buffs.venom > G.now && !mo.dead && R() < 0.35) mo.poison = { dmg: rnd(3, 6) + Math.floor(p.lvl / 6), until: G.now + 5000, next: G.now + 1000 };
  spawnFx('spark_orange', mo.x, mo.y, { scale: 0.35, dz: 30 });
  return true;
}

function pickup(p, it) {
  const m = G.map; const d = ITEMS[it.key];
  if (it.key !== 'gold' && p.d.weight + itemWeight(d) * it.qty > p.d.cap) { msg('너무 무거워 들 수 없습니다.', 'warn'); return; }
  if (addItem(p, it.key, it.qty, it.ench)) { m.items.splice(m.items.indexOf(it), 1); sfx('flying_loot', 0.4); recalc(p); UI.dirty(); }
}
function autoPickupUnder(p) { /* 리니지식: 직접 클릭해서 줍기 */ }
function pickupNearby() {
  const p = G.p, m = G.map; let best = null, bd = 9;
  for (const it of m.items) { const dd = Math.hypot(it.x - p.x, it.y - p.y); if (dd < 2.2 && dd < bd) { bd = dd; best = it; } }
  if (best) pickup(p, best);
}

// ---- 마법 ----
function castSpell(id, targetEnt, fromQueue) {
  const p = G.p, m = G.map, sp = SPELLS[id];
  if (p.dead || !sp) return;
  if (!p.spells.includes(id)) return;
  if (p.mp < sp.mp) { msg('MP가 부족합니다.', 'warn'); sfx('no_mana', 0.6); return; }
  // 공격 동작 중·이동 중·쿨타임 중이면 버리지 않고 예약 (근접 기술은 대상에게 다가간 뒤 시전)
  const qTarget = () => targetEnt || (G.hover && G.hover.mon) || p.target;
  if (G.now < p.nextCast || (p.action !== 'idle' && p.action !== 'walk') || p.moving) {
    p.qSpell = { id, tg: qTarget(), until: fromQueue ? fromQueue.until : G.now + 2500 };
    return;
  }
  const offensive = ['bolt', 'aoe', 'chain', 'stun', 'multi'].includes(sp.kind);
  let tg = null;
  if (offensive) {
    tg = targetEnt || (G.hover && G.hover.mon) || p.target;
    if (!tg || tg.dead) { msg('대상이 없습니다.', 'warn'); return; }
    if (m.safe) { msg('마을 안에서는 공격 마법을 쓸 수 없습니다.', 'warn'); return; }
    const range = sp.kind === 'stun' ? 1 : sp.kind === 'multi' ? 7 : 8;
    if ((range === 1 ? cheb(p, tg) > 1 : tileDist(p, tg) > range) || !los(m, p.tx, p.ty, tg.tx, tg.ty)) {
      p.target = tg;
      if (range === 1) { p.qSpell = { id, tg, until: fromQueue ? fromQueue.until : G.now + 5000 }; return; } // 다가가서 시전
      msg('대상이 너무 멉니다.', 'warn'); return;
    }
    if (sp.kind === 'multi' && !p.d.ranged) { msg('활을 장비해야 합니다.', 'warn'); return; }
    faceTo(p, tg); p.target = tg; if (p.invis) setInvis(p, false);
  }
  p.qSpell = null; p.path = [];
  p.mp -= sp.mp; UI.dirtyBars();
  const melee = sp.kind === 'stun' || sp.kind === 'selfaoe';
  p.action = melee ? 'swing' : (sp.kind === 'multi' ? 'shoot' : 'cast'); p.actT = G.now; p.actDur = 420; p.hitAt = G.now + 260; p.hitDone = false;
  p.nextCast = G.now + CAST_DELAY; p.nextAtk = Math.max(p.nextAtk, G.now + 500);
  const spellDmg = (r) => Math.round((rnd(r[0], r[1])) * (1 + Math.max(0, p.d.st.INT - 12) * 0.045) + p.d.sp * 2 + p.lvl * 0.3);
  p.onHit = () => {
    switch (sp.kind) {
      case 'bolt': {
        const fxk = id === 'ice_dagger' ? 'icicle' : id === 'spirit_arrow' ? 'spark_green' : 'spark_blue';
        sfx(id === 'ice_dagger' ? 'powers_freeze' : 'powers_spell', 0.6);
        launchProj(p, tg, id === 'ice_dagger' ? 'icicle' : 'plasmaball', 12, () => {
          if (tg.dead) return; if (id === 'ice_dagger') spawnFx('hd_frost_burst', tg.x, tg.y); else if (id === 'spirit_arrow') spawnFx(fxk, tg.x, tg.y, { scale: 0.7 }); else spawnFx('hd_energy', tg.x, tg.y);
          damageMonster(tg, Math.max(1, spellDmg(sp.dmg) - (tg.def.boss ? 4 : 0)), p, false, '#9fd8ff');
          if (sp.slow) tg.slowUntil = G.now + sp.slow * 1000;
        }, id === 'ice_dagger' ? null : 'hue-rotate(0deg)'); break; }
      case 'aoe': {
        sfx('powers_fireball', 0.7);
        launchProj(p, tg, 'fireball', 11, () => {
          const cx = tg.x, cy = tg.y; spawnFx(id === 'meteor' ? 'quake' : 'hd_fire_burst', cx, cy, { scale: id === 'meteor' ? 1.1 : 1 });
          if (id === 'meteor') spawnFx('hd_fire_burst', cx, cy, { scale: 1.45 });
          sfx('powers_quake', 0.7); shake(id === 'meteor' ? 8 : 4);
          for (const mo of m.mons) if (!mo.dead && Math.hypot(mo.x - cx, mo.y - cy) <= sp.radius) damageMonster(mo, spellDmg(sp.dmg), p, false, '#ffb070');
        }); break; }
      case 'chain': {
        sfx('powers_thunder', 0.7);
        let cur = tg; const hit = new Set();
        for (let j = 0; j < sp.jumps && cur; j++) {
          hit.add(cur); const prev = j === 0 ? p : [...hit][j - 1];
          spawnFx('lightning', cur.x, cur.y, { scale: 1, dur: 400 }); G.fx.push({ beam: true, ax: prev.x, ay: prev.y, bx: cur.x, by: cur.y, t0: G.now, dur: 260 });
          damageMonster(cur, Math.round(spellDmg(sp.dmg) * (1 - j * 0.15)), p, false, '#e0e8ff');
          let nx = null, nd = 4;
          for (const mo of m.mons) if (!mo.dead && !hit.has(mo)) { const dd = Math.hypot(mo.x - cur.x, mo.y - cur.y); if (dd < nd) { nd = dd; nx = mo; } }
          cur = nx;
        } break; }
      case 'heal': {
        const h = Math.round(rnd(sp.heal[0], sp.heal[1]) * (1 + Math.max(0, p.d.st.WIS - 12) * 0.04)); p.hp = Math.min(p.maxHp, p.hp + h);
        spawnFx('heal', p.x, p.y, { follow: p }); floater(p, '+' + h, '#7f7'); sfx('powers_heal', 0.6); break; }
      case 'buff': {
        p.buffs[sp.buff] = G.now + sp.dur * 1000; recalc(p);
        const fxk = { shield: 'shield', haste: 'spark_green', wind: 'sparkle', earth: 'runes', ironwall: 'immunity', venom: 'spark_green', veil: 'hd_shadow' }[sp.buff] || 'sparkle';
        spawnFx(fxk, p.x, p.y, { follow: p, dur: 900 }); msg(`${sp.name}: ${sp.desc || ''}`, 'info'); sfx('powers_shield', 0.6); break; }
      case 'teleport': randomTeleport(p); break;
      case 'stun': {
        sfx('melee_attack_3', 0.7); spawnFx('cleave', tg.x, tg.y, { dir: p.dir, scale: 0.8 });
        if (resolvePlayerHit(p, tg, null, sp.mult) && !tg.def.boss) { tg.stunUntil = G.now + sp.stun * 1000; floater(tg, '기절', '#ffd080'); }
        break; }
      case 'selfaoe': {
        sfx('melee_attack_2', 0.7); spawnFx('cleave', p.x, p.y, { dir: p.dir, scale: 1.2 }); spawnFx('quake', p.x, p.y, { scale: 0.6 });
        for (const mo of m.mons) if (!mo.dead && Math.hypot(mo.x - p.x, mo.y - p.y) <= sp.radius) resolvePlayerHit(p, mo, null, sp.mult);
        break; }
      case 'multi': {
        let shots = sp.shots;
        const fire = () => {
          if (tg.dead || shots-- <= 0) return;
          const arrowIt = p.inv.find(i => i.key === 'silver_arrow') || p.inv.find(i => i.key === 'arrow'); if (!arrowIt) return;
          const ad = ITEMS[arrowIt.key]; removeItem(p, arrowIt); sfx('powers_shoot', 0.5);
          launchProj(p, tg, 'arrows', 18, () => resolvePlayerHit(p, tg, ad));
          if (shots > 0) setTimeout(fire, 110);
        };
        fire(); UI.dirtyLight(); break; }
    }
  };
}

function randomTeleport(p) {
  const m = G.map;
  if (m.noTele) { msg('이곳에서는 순간 이동을 할 수 없습니다.', 'warn'); return; }
  let pos = null;
  const mt = G.mouse.tile;
  if (p.d.teleCtrl && mt && inMap(m, mt.x, mt.y) && !blocked(m, mt.x, mt.y) && m.reach[mt.y * m.w + mt.x] && !tileOccupied(m, mt.x, mt.y, p)) pos = { x: mt.x, y: mt.y };
  if (!pos) pos = randomFloor(m, null, 0); if (!pos) return;
  castTeleportFx(p);
  setTimeout(() => { placeEnt(p, pos.x + 0.5, pos.y + 0.5); p.target = null; p.pending = null; spawnFx('channel', p.x, p.y, { follow: p }); }, 250);
}
function castTeleportFx(p) { spawnFx('hd_portal', p.x, p.y); spawnFx('channel', p.x, p.y, { follow: p }); sfx('powers_teleport', 0.7); }

// ---- 포털 / 맵 이동 ----
function checkPortal(p) {
  const m = G.map; const pt = m.portals.find(o => o.x === p.tx && o.y === p.ty);
  if (pt) changeMap(pt.to, { x: pt.tx, y: pt.ty });
}
function musicFor(m) {
  if (m.mons && m.mons.some(x => x.boss && !x.dead && x.target === G.p)) return 'boss_theme';
  if (['canyon', 'valley', 'snow', 'orcwood', 'lair'].includes(G.p && G.p.map)) return 'battle_theme';   // 격전지는 전투 곡
  return m.type === 'town' ? 'town_theme' : m.gen === 'forest' ? 'forest_theme' : m.gen === 'ash' ? 'unrest_theme' : m.gen === 'cave' ? 'cave_theme' : m.type === 'dungeon' ? 'dungeon_theme' : 'overworld_theme';
}
function changeMap(id, pos) {
  const p = G.p; const m = G.maps[id];
  G.map = m; p.map = id; p.target = null; p.pending = null; p.path = []; p.moving = false;
  const s = pos || m.spawnPoint || { x: m.w / 2, y: m.h / 2 };
  let x = Math.floor(s.x), y = Math.floor(s.y);
  if (blocked(m, x, y) || tileOccupied(m, x, y, p)) { const f = randomFloor(m, null, 0); if (!pos && f) { x = f.x; y = f.y; } }
  placeEnt(p, x + 0.5, y + 0.5);
  compPlace();
  G.fx = []; G.proj = []; G.floaters = [];
  if (!m.populated) { populate(m, true); m.populated = true; }
  m.mons = m.mons.filter(mo => !mo.dead);
  msg(`[${m.name}]${m.def.lv ? ' 적정 레벨 ' + m.def.lv : ''}`, 'map');
  playMusic(musicFor(m));
  R_invalidateMinimap();
  saveGame();
  UI.dirty();
}

// ---- 이펙트 / 투사체 / 숫자 ----
function spawnFx(key, x, y, o) { o = o || {}; G.fx.push({ key, x, y, t0: G.now, dur: o.dur || animDuration(key, 'power') || 500, follow: o.follow, scale: o.scale || 1, dir: o.dir === undefined ? 0 : o.dir, dz: o.dz || 0 }); }
function launchProj(src, tg, fxKey, speed, onHit) {
  G.proj.push({ fx: fxKey, x: src.x, y: src.y, tg, speed, onHit, dir: dirFromVec(tg.x - src.x, tg.y - src.y), t0: G.now });
}
function floater(e, v, col) { if (!G.opts.dmgNum && typeof v === 'number') return; G.floaters.push({ e, x: e.x, y: e.y, v, col, t0: G.now, ox: (R() - 0.5) * 30 }); }
let SHAKE = 0; function shake(v) { SHAKE = Math.max(SHAKE, v); }

function updateFxProj(dt) {
  const t = G.now;
  for (const pr of G.proj) {
    const tg = pr.tg; const dx = tg.x - pr.x, dy = tg.y - pr.y; const dd = Math.hypot(dx, dy);
    const step = pr.speed * dt / 1000;
    if (dd <= step || dd < 0.2) { pr.done = true; pr.onHit && pr.onHit(); }
    else { pr.x += dx / dd * step; pr.y += dy / dd * step; pr.dir = dirFromVec(dx, dy); }
  }
  G.proj = G.proj.filter(p => !p.done);
  G.fx = G.fx.filter(f => t - f.t0 < f.dur);
  G.floaters = G.floaters.filter(f => t - f.t0 < 900);
}

// ---- 퀘스트 (간단한 사냥 의뢰) ----
const QUESTS = [
  { id: 'q1', name: '평원의 해충', desc: '들개미 10마리 처치', mon: 'ant_small', n: 10, reward: { gold: 500, items: [['red_potion', 20], ['green_potion', 2]] }, lvl: 1 },
  { id: 'q2', name: '고블린 소탕', desc: '고블린 15마리 처치', mon: 'goblin', n: 15, reward: { gold: 1500, items: [['ea_scroll', 1]] }, lvl: 3 },
  { id: 'q3', name: '숲의 정예병', desc: '고블린 정예병 10마리 처치', mon: 'goblin_elite', n: 10, reward: { gold: 4000, items: [['ew_scroll', 1], ['orange_potion', 20]] }, lvl: 8 },
  { id: 'q4', name: '황무지의 망자', desc: '썩은 망자 15마리 처치', mon: 'zombie', n: 15, reward: { gold: 8000, items: [['ea_scroll', 2], ['brave_potion', 3]] }, lvl: 11 },
  { id: 'q5', name: '여왕개미 토벌', desc: '철갑 여왕개미 카르냐 처치', mon: 'karnya', n: 1, reward: { gold: 20000, items: [['bew_scroll', 1]] }, lvl: 16 },
  { id: 'q6', name: '지하묘지 정화', desc: '해골 마법사 15마리 처치', mon: 'skel_mage', n: 15, reward: { gold: 25000, items: [['ew_scroll', 2], ['clear_potion', 20]] }, lvl: 16 },
  { id: 'q7', name: '폭풍날개 토벌', desc: '폭풍날개 비르가 처치', mon: 'virga', n: 1, reward: { gold: 60000, items: [['bea_scroll', 1], ['elixir_con', 1]] }, lvl: 24 },
  { id: 'q8', name: '심연의 감시자', desc: '노크타르 처치', mon: 'noktar', n: 1, reward: { gold: 300000, items: [['bew_scroll', 2], ['bea_scroll', 2]] }, lvl: 35 },
];
function questKill(p, key) {
  for (const q of QUESTS) { const st = p.quests[q.id]; if (st && !st.done && q.mon === key) { st.n++; if (st.n >= q.n) { st.n = q.n; msg(`의뢰 [${q.name}] 완료! 경비대장에게 보고하세요.`, 'rare'); } UI.dirty(); } }
}

// ---- 저장 ----
// ---- 저장: 캐릭터 슬롯 8개 ----
// 창(탭·iframe)마다 고유 번호(SID)를 저장에 남기고, 같은 슬롯을 다른 창이 더 나중에 저장했으면
// 이 창은 덮어쓰지 않고 저장을 멈춘다 (예전 창이 새 저장을 덮어써 '리셋'처럼 보이던 문제).
const SID = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const BAK_KEY = SAVE_KEY + '_bak';
const SLOT_MAX = 8, SLOT_PRE = 'edelan_slot_', IMPORT_KEY = 'edelan_slots_imported';
let CUR_SLOT = -1;
function slotKey(i) { return SLOT_PRE + i; }
// 예전 단일 저장(SAVE_KEY)과 그 백업 칸(BAK_KEY)을 슬롯으로 복사한다. 원본은 지우지 않는다.
// 가져온 저장의 시각을 기록해 두어, 지운 캐릭터가 되살아나지 않으면서도
// 업데이트 전부터 열려 있던 예전 창이 나중에 저장한 내용은 다음에 열 때 다시 가져온다.
function migrateSave() {
  let seen = {}; try { seen = JSON.parse(localStorage.getItem(IMPORT_KEY) || '{}') || {}; } catch (e) { }
  for (const key of [SAVE_KEY, BAK_KEY]) {
    try {
      const raw = localStorage.getItem(key), s = raw && JSON.parse(raw);
      if (!s || !s.cls || !s.stats) continue;
      const at = s.savedAt || 1; if (at <= (seen[key] || 0)) continue;
      const slots = []; for (let i = 0; i < SLOT_MAX; i++) slots.push(readSlot(i));
      let i = slots.findIndex(x => x && x.name === s.name && x.cls === s.cls);
      if (i >= 0) {
        if ((slots[i].savedAt || 0) < at) { localStorage.setItem(slotKey(i) + '_bak', JSON.stringify(slots[i])); localStorage.setItem(slotKey(i), raw); }
      } else {
        i = slots.findIndex(x => !x); if (i < 0) continue;   // 빈 슬롯이 생기면 그때 가져온다
        localStorage.setItem(slotKey(i), raw);
      }
      seen[key] = at; localStorage.setItem(IMPORT_KEY, JSON.stringify(seen));
    } catch (e) { }
  }
}
function readSlot(i) { try { const s = localStorage.getItem(slotKey(i)); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function listSlots() { migrateSave(); const r = []; for (let i = 0; i < SLOT_MAX; i++) r.push(readSlot(i)); return r; }
function freeSlot() { const l = listSlots(); return l.findIndex(x => !x); }
function lastSlot() { const l = listSlots(), v = +(localStorage.getItem('edelan_slot_last') || 0); return l[v] ? v : l.findIndex(x => x); }
function saveGame(force) {
  const p = G.p; if (!p || G.noSave || window.ADMIN_PAGE || CUR_SLOT < 0) return;
  const cur = readSlot(CUR_SLOT);
  if (!force && cur && cur.sid && cur.sid !== SID && (cur.savedAt || 0) > (G.ownSince || 0)) {
    G.noSave = true;
    msg(`다른 창에서 더 최근에 저장된 모험(${cur.name} Lv${cur.lvl})이 있어 이 창은 저장을 멈췄습니다. 이 창을 닫고 다시 접속하세요.`, 'warn');
    return;
  }
  const keep = ['name', 'cls', 'lvl', 'exp', 'stats', 'bonus', 'baseHp', 'baseMp', 'gold', 'inv', 'equip', 'spells', 'hotbar', 'map', 'kills', 'deaths', 'quests', 'hp', 'mp', 'warehouse', 'gender', 'comp'];
  const o = {}; for (const k of keep) o[k] = p[k];
  o.x = p.tx; o.y = p.ty; o.opts = G.opts; o.uid = UID; o.savedAt = Date.now(); o.sid = SID;
  try { localStorage.setItem(slotKey(CUR_SLOT), JSON.stringify(o)); G.lastSave = G.now; G.ownSince = o.savedAt; G.saveWarned = false; localStorage.setItem('edelan_slot_last', String(CUR_SLOT)); }
  catch (e) { if (!G.saveWarned) { G.saveWarned = true; msg('저장 공간이 부족해 저장하지 못했습니다. 동료 보관함을 정리하거나 다른 캐릭터를 지워 주세요.', 'warn'); } }
}
function deleteSlot(i) { try { const s = localStorage.getItem(slotKey(i)); localStorage.removeItem(slotKey(i) + '_bak'); if (s) localStorage.setItem(slotKey(i) + '_deleted', s); } catch (e) { } try { localStorage.removeItem(slotKey(i)); } catch (e) { } }
function loadSave(i) { return readSlot(i === undefined ? lastSlot() : i); }
addEventListener('pagehide', () => { if (G.started) saveGame(); });
function startGame(p, fresh) {
  G.maps = G.maps || buildWorld();
  G.p = p; UID = Math.max(UID, p.uid || 1000, ...p.inv.map(i => i.uid + 1));
  G.ownSince = Date.now(); G.noSave = false;
  initRuntime(p);
  const m = G.maps[p.map] || G.maps.town;
  changeMap(m.id, fresh || p.map === 'town' && !p.x ? null : { x: p.x, y: p.y });
  if (fresh) {
    msg('에델란 대륙에 오신 것을 환영합니다.', 'level');
    msg('마우스 왼쪽 클릭: 이동/공격/줍기 · F5~F12 또는 1~8: 단축키 · I 인벤토리 · C 캐릭터 · S 마법 · H 도움말', 'info');
    msg('경비대장 카이른에게 말을 걸어 사냥 의뢰를 받아보세요.', 'info');
  }
  G.started = true;
}
'use strict';
// ============================================================
//  RENDER — 쿼터뷰 타일·오브젝트 깊이 정렬, 조명, 이펙트, 미니맵
// ============================================================
let cv, ctx, W = 0, H = 0, camX = 0, camY = 0, HUD_H = 168, ZOOM = 1.25;
const light = { c: null, x: null };
const mini = { c: null, x: null, img: null, mapId: null, s: 2 };
const TALL_WALL = new Set();

function R_init() {
  cv = document.getElementById('game'); ctx = cv.getContext('2d');
  light.c = document.createElement('canvas'); light.x = light.c.getContext('2d');
  mini.c = document.getElementById('minimap'); mini.x = mini.c.getContext('2d');
  window.addEventListener('resize', R_resize); R_resize();
}
function R_resize() {
  // 공개판: 핸드폰(작은 화면)은 HUD 를 104px 로 줄이고(edelan/mobile.js), 화면을 조금 축소해 더 넓게 보이게 한다
  const small = window.innerWidth <= 950 || window.innerHeight <= 540;
  ZOOM = small ? Math.max(0.62, Math.min(1, window.innerHeight / 560)) : window.innerWidth >= 1500 ? 1.3 : window.innerWidth >= 1100 ? 1.15 : 1;
  W = cv.width = Math.round(window.innerWidth / ZOOM); H = cv.height = Math.round(window.innerHeight / ZOOM);
  cv.style.width = window.innerWidth + 'px'; cv.style.height = window.innerHeight + 'px'; HUD_H = (small ? 104 : 168) / ZOOM;
  light.c.width = Math.ceil(W / 3); light.c.height = Math.ceil(H / 3);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
}
function R_invalidateMinimap() { mini.mapId = null; }
function toScreen(x, y) { return { x: (x - y) * TW / 2 - camX + W / 2, y: (x + y) * TH / 2 - camY + (H - HUD_H) / 2 }; }
function toTile(sx, sy) {
  const X = sx - W / 2 + camX, Y = sy - (H - HUD_H) / 2 + camY;
  return { x: (X / (TW / 2) + Y / (TH / 2)) / 2, y: (Y / (TH / 2) - X / (TW / 2)) / 2 };
}

function actAnim(e) {
  const a = e.action;
  if (a === 'walk' || e.moving) return { name: 'run', t: G.now };
  if (a === 'swing' || a === 'shoot' || a === 'cast' || a === 'hit') {
    const key = e.isPlayer ? null : e.sprKey;
    const real = key ? animDuration(key, a) : (a === 'hit' ? 133 : 400);
    return { name: a, t: (G.now - e.actT) * (real / Math.max(60, e.actDur || real)), once: true };
  }
  if (a === 'die') return { name: 'die', t: G.now - e.actT, hold: true };
  return { name: 'stance', t: G.now + (e.uid || 0) * 97 };
}

function R_frame() {
  const m = G.map, p = G.p; if (!m || !p) return;
  const ps = iso(p.x, p.y);
  camX = ps.x; camY = ps.y;
  if (SHAKE > 0.2) { camX += (R() - 0.5) * SHAKE; camY += (R() - 0.5) * SHAKE; SHAKE *= 0.88; } else SHAKE = 0;
  ctx.fillStyle = '#050403'; ctx.fillRect(0, 0, W, H);
  const tint = THEME_TINT[m.theme] || null;
  const TS = m.tileset, timg = tileImg(TS, tint);
  const ctr = { x: Math.floor(p.x), y: Math.floor(p.y) };
  const RX = Math.ceil(W / TW) + 4, RY = Math.ceil(H / TH) + 6;
  const R0 = Math.max(RX, RY);
  const x0 = Math.max(0, ctr.x - R0), x1 = Math.min(m.w - 1, ctr.x + R0), y0 = Math.max(0, ctr.y - R0), y1 = Math.min(m.h - 1, ctr.y + R0);
  const vis = (sx, sy, pad) => sx > -pad && sx < W + pad && sy > -pad && sy < H + pad * 2;
  // 1) 바닥 (고해상도 바닥 텍스처가 있으면 그것으로)
  const hdg = window.HDG && window.HDG.begin(m);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * m.w + x, id = m.gt[i]; if (!id) continue;
    if (hdg && hdg(i, x, y)) continue;
    const s = toScreen(x + 0.5, y + 0.5); if (!vis(s.x, s.y, 120)) continue;
    let fr = tileFrame(TS, id); if (!fr) continue;
    if (TS === 'grass' && id >= 176 && id <= 191) fr = [fr[0], fr[1], fr[2], fr[3], fr[4], 24];
    drawFrame(ctx, timg, fr, s.x, s.y);
  }
  if (hdg) window.HDG.end();
  // 바닥 장식(포털 원 등)
  for (const f of m.flats || []) { const s = toScreen(f.x + 1, f.y + 1); drawFrame(ctx, timg, tileFrame(TS, f.tile), s.x, s.y); }
  // 포털 표시
  for (const pt of m.portals) {
    const s = toScreen(pt.x + 0.5, pt.y + 0.5); if (!vis(s.x, s.y, 100)) continue;
    if (pt.kind === 'inner' || pt.kind === 'up' && m.gen === 'cave' || pt.kind === 'down' && m.gen === 'cave') {
      const fr = tileFrame('grass', 265); drawFrame(ctx, tileImg('grass'), fr, s.x, s.y, 0.6);
    }
    const a = 0.35 + 0.25 * Math.sin(G.now / 300 + pt.x);
    ctx.fillStyle = `rgba(120,180,255,${a * 0.5})`; ctx.beginPath(); ctx.ellipse(s.x, s.y, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  // 2) 깊이 정렬 대상 수집
  const L = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * m.w + x;
    const dt = m.dt[i], ot = m.ot[i];
    if (!dt && !ot) continue;
    const s = toScreen(x + 0.5, y + 0.5); if (!vis(s.x, s.y, 260)) continue;
    if (dt) L.push({ d: x + y + 0.9, k: 0, tile: dt, sx: s.x, sy: s.y });
    if (ot) L.push({ d: x + y + 1, k: 1, tile: ot, sx: s.x, sy: s.y, tx: x, ty: y });
  }
  for (const b of m.bigs || []) { const s = toScreen(b.x + 0.5, b.y + 0.5); L.push({ d: b.depth + 1, k: 1, tile: b.tile, sx: s.x, sy: s.y, big: true }); }
  for (const it of m.items) { const s = toScreen(it.x, it.y); if (vis(s.x, s.y, 60)) L.push({ d: it.x + it.y - 0.05, k: 2, it, sx: s.x, sy: s.y }); }
  for (const n of m.npcs) { const s = toScreen(n.x, n.y); if (vis(s.x, s.y, 150)) L.push({ d: n.x + n.y, k: 3, npc: n, sx: s.x, sy: s.y }); }
  for (const mo of m.mons) { const s = toScreen(mo.x, mo.y); if (vis(s.x, s.y, 220)) L.push({ d: mo.x + mo.y + (mo.dead ? -0.4 : 0), k: 4, mo, sx: s.x, sy: s.y }); }
  for (const a of G.allies) { if (a.dead) continue; const s = toScreen(a.x, a.y); if (vis(s.x, s.y, 200)) L.push({ d: a.x + a.y, k: 6, al: a, sx: s.x, sy: s.y }); }
  const pss = toScreen(p.x, p.y); L.push({ d: p.x + p.y, k: 5, sx: pss.x, sy: pss.y });
  L.sort((a, b) => a.d - b.d || a.k - b.k);
  const pd = p.x + p.y;
  for (const o of L) {
    if (o.k <= 1) {
      const fr = tileFrame(TS, o.tile); if (!fr) continue;
      let alpha;
      if (o.k === 1 && o.d > pd && fr[3] > 60) {
        // 플레이어 몸통이 이 오브젝트 그림 안에 가려지면 반투명
        const lx = o.sx - fr[4], ly = o.sy - fr[5];
        const px = pss.x, py = pss.y - 40;
        if (px > lx - 10 && px < lx + fr[2] + 10 && py > ly && py < ly + fr[3] - 10) alpha = 0.4;
      }
      drawFrame(ctx, timg, fr, o.sx, o.sy, 1, alpha);
    } else if (o.k === 2) drawGroundItem(o.it, o.sx, o.sy);
    else if (o.k === 3) drawNpc(o.npc, o.sx, o.sy);
    else if (o.k === 4) drawMonster(o.mo, o.sx, o.sy);
    else if (o.k === 6) drawAlly(o.al, o.sx, o.sy);
    else drawPlayer(p, o.sx, o.sy);
  }
  // 3) 투사체 / 이펙트
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const pr of G.proj) {
    const s = toScreen(pr.x, pr.y);
    const dir = pr.dir < 0 ? 0 : pr.dir;
    if (window.HDFX_proj && window.HDFX_proj(pr, s)) continue;
    drawSprite(ctx, pr.fx, 'power', G.now - pr.t0, dir, s.x, s.y - 34, pr.fx === 'arrows' ? 0.9 : 0.7);
  }
  for (const f of G.fx) {
    if (f.beam) { drawBeam(f); continue; }
    const pos = f.follow ? f.follow : f; const s = toScreen(pos.x, pos.y);
    if (window.HDFX_fx && window.HDFX_fx(f, s)) continue;
    const nrm = f.key === 'hd_level_up' || f.key === 'hd_shadow' || f.key === 'hd_frost_burst'; if (nrm) ctx.globalCompositeOperation = 'source-over';
    drawSprite(ctx, f.key, 'power', G.now - f.t0, f.dir, s.x, s.y - (f.dz || 0), f.scale);
    if (nrm) ctx.globalCompositeOperation = 'lighter';
  }
  if (typeof drawV3 === 'function') drawV3();
  ctx.restore();
  // 4) 조명
  if (m.dark) drawLighting(m, pss);
  else if (m.type === 'field' && m.theme !== 'plains' && m.theme !== 'isle') vignette(m.gen === 'ash' ? 0.55 : 0.45);
  else vignette(0.3);
  // 5) 이름 / HP바 / 숫자
  drawOverlays(m, p, pss);
  if (G.started) R_minimap(m, p);
}

function drawBeam(f) {
  const a = toScreen(f.ax, f.ay), b = toScreen(f.bx, f.by); const k = 1 - (G.now - f.t0) / f.dur;
  ctx.strokeStyle = `rgba(200,220,255,${k})`; ctx.lineWidth = 3; ctx.beginPath();
  let x = a.x, y = a.y - 40; ctx.moveTo(x, y);
  for (let i = 1; i <= 6; i++) { const t = i / 6; ctx.lineTo(a.x + (b.x - a.x) * t + (i < 6 ? (R() - 0.5) * 24 : 0), a.y - 40 + (b.y - a.y) * t + (i < 6 ? (R() - 0.5) * 24 : 0)); }
  ctx.stroke();
}

function drawGroundItem(it, sx, sy) {
  const d = ITEMS[it.key]; let lk = d.loot || 'gem';
  if (it.key === 'gold') lk = it.qty >= 500 ? 'coins100' : it.qty >= 60 ? 'coins25' : 'coins5';
  const fr = ASSET_DATA.loot[lk]; if (fr) drawFrame(ctx, IMG[ASSET_DATA.lootImg], fr, sx, sy, 0.8);
  if (d.unique || d.tier >= 4 || (it.ench || 0) > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,210,90,${0.25 + 0.15 * Math.sin(G.now / 200)})`; ctx.beginPath(); ctx.ellipse(sx, sy, 18, 9, 0, 0, 7); ctx.fill(); ctx.restore(); }
}
function drawNpc(n, sx, sy) {
  const def = NPCS[n.key]; const key = n.key === 'guard' && ASSET_DATA.spr.en_hd_knight ? 'en_hd_knight' : 'npc_' + (n.spr || { smith: 'guild_man', grocer: 'peasant_woman1', sage: 'wandering_trader', guard: 'knight', teleporter: 'peasant_woman2', broker: 'peasant_man2' }[n.key]);
  drawSprite(ctx, key, 'stance', G.now + sx, n.dir === undefined ? 7 : n.dir, sx, sy, CHAR_SCALE);
}
function drawMonster(mo, sx, sy) {
  const an = actAnim(mo); let alpha;
  if (mo.dead && G.now > mo.removeAt - 1500) alpha = Math.max(0, (mo.removeAt - G.now) / 1500);
  if (mo.stunUntil > G.now) alpha = 0.85;
  drawSprite(ctx, mo.sprKey, an.name, an.t, mo.dir, sx, sy, monScale(mo), mo.golden ? 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.35)' : mo.def.tint, alpha, an.hold || an.once);
  if (mo.boss && !mo.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,40,20,0.12)'; ctx.beginPath(); ctx.ellipse(sx, sy, 60 * monScale(mo) / 1.3, 28 * monScale(mo) / 1.3, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (mo.golden && !mo.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,200,40,${0.18 + 0.1 * Math.sin(G.now / 150)})`; ctx.beginPath(); ctx.ellipse(sx, sy, 50, 24, 0, 0, 7); ctx.fill(); ctx.restore(); }
}
function drawPlayer(p, sx, sy) {
  const an = actAnim(p); const { L, F } = avatarLayers(p);
  if (!p.dead && p.buffs.veil > G.now) ctx.globalAlpha = 0.6;
  if (!p.dead && p.invis) ctx.globalAlpha = 0.35 + 0.08 * Math.sin(G.now / 200);
  if (!p.dead) { const a = CLASS_AURA[p.cls] || '255,255,255'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(sx, sy, 2, sx, sy, 34 * CHAR_SCALE); gr.addColorStop(0, `rgba(${a},0.32)`); gr.addColorStop(1, `rgba(${a},0)`); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(sx, sy, 34 * CHAR_SCALE, 17 * CHAR_SCALE, 0, 0, 7); ctx.fill(); ctx.restore(); }
  const hk = hdLook(p);
  if (hk) drawSprite(ctx, hk, an.name, an.t, p.dir, sx, sy, 1.2 * CHAR_SCALE, undefined, ctx.globalAlpha, an.hold || an.once);
  else drawAvatar(ctx, bodyOf(p), L, F, an.name, an.t, p.dir, sx, sy, undefined, an.hold || an.once, 1.12 * CHAR_SCALE);
  ctx.globalAlpha = 1;
}

function vignette(a) {
  const g = ctx.createRadialGradient(W / 2, (H - HUD_H) / 2, Math.min(W, H) * 0.35, W / 2, (H - HUD_H) / 2, Math.max(W, H) * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function drawLighting(m, pss) {
  const lc = light.c, lx = light.x, s = 1 / 3;
  lx.globalCompositeOperation = 'source-over'; lx.fillStyle = (m.theme === 'abyss' || m.theme === 'lava') ? 'rgba(8,0,0,0.9)' : 'rgba(2,2,6,0.88)'; lx.fillRect(0, 0, lc.width, lc.height);
  lx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, k) => { const g = lx.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.6, `rgba(0,0,0,${k * 0.6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.beginPath(); lx.arc(x * s, y * s, r * s, 0, 7); lx.fill(); };
  hole(pss.x, pss.y - 30, 7.5 * TW / 2 + 60, 1);
  for (const L of m.lights) { const s2 = toScreen(L.x, L.y); if (s2.x < -400 || s2.x > W + 400 || s2.y < -400 || s2.y > H + 400) continue; hole(s2.x, s2.y - 20, L.r * TW / 2 * (0.95 + 0.05 * Math.sin(G.now / 170 + L.x)), 0.9); }
  for (const f of G.fx) { const pos = f.follow || f; if (pos.x === undefined) continue; const s2 = toScreen(pos.x, pos.y); hole(s2.x, s2.y - 30, 160, 0.7); }
  for (const pr of G.proj) { const s2 = toScreen(pr.x, pr.y); hole(s2.x, s2.y - 30, 110, 0.6); }
  ctx.drawImage(lc, 0, 0, lc.width, lc.height, 0, 0, W, H);
  // 따뜻한 빛 색감
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  for (const L of m.lights) { const s2 = toScreen(L.x, L.y); if (s2.x < -300 || s2.x > W + 300 || s2.y < -300 || s2.y > H + 300) continue;
    const col = L.col === 'cyan' ? '80,200,255' : L.col === 'blood' ? '255,40,30' : '255,150,60';
    const g = ctx.createRadialGradient(s2.x, s2.y - 20, 0, s2.x, s2.y - 20, L.r * 40); g.addColorStop(0, `rgba(${col},0.55)`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(s2.x - L.r * 40, s2.y - 20 - L.r * 40, L.r * 80, L.r * 80); }
  ctx.restore();
}

function hpBar(x, y, w, frac, col) {
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
  ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, Math.max(0, w * frac), 4);
}
function label(text, x, y, col, size) {
  ctx.font = `${size || 12}px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif`; ctx.textAlign = 'center';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y);
}
function drawOverlays(m, p, pss) {
  const hv = G.hover;
  for (const mo of m.mons) {
    if (mo.dead) continue;
    const show = mo === p.target || (hv && hv.mon === mo) || mo.boss || (mo.hp < mo.maxHp && G.now - (mo.lastHitT || 0) < 4000) || mo.hp < mo.maxHp;
    if (!show) continue;
    const s = toScreen(mo.x, mo.y); const h = 95 * monScale(mo) * (mo.boss ? 1.1 : 1);
    if (s.x < -50 || s.x > W + 50 || s.y < -50 || s.y > H) continue;
    if (mo === p.target || (hv && hv.mon === mo) || mo.boss) label(`${mo.def.name}`, s.x, s.y - h - 8, mo.boss ? '#ff8a6a' : (mo.def.aggro ? '#ffb0a0' : '#e8e8e8'), mo.boss ? 14 : 12);
    hpBar(s.x, s.y - h, mo.boss ? 90 : 46, mo.hp / mo.maxHp, mo === p.target ? '#e33' : '#b22');
  }
  for (const n of m.npcs) { const s = toScreen(n.x, n.y); label(NPCS[n.key].name, s.x, s.y - 100 * CHAR_SCALE, '#9fd2ff'); }
  for (const it of m.items) {
    if (!(hv && hv.item === it) && !G.keys.Alt) continue; const s = toScreen(it.x, it.y); const d = ITEMS[it.key];
    label(itemName(it), s.x, s.y - 18, d.mythic ? '#ff6a50' : d.unique ? '#ffb347' : d.tier >= 3 ? '#ffe680' : '#fff', 12);
  }
  R_allyOverlays();
  label(p.name, pss.x, pss.y - 104 * CHAR_SCALE, '#fff', 13);
  hpBar(pss.x, pss.y - 98 * CHAR_SCALE, 50, p.hp / p.maxHp, '#3c3');
  // 숫자
  ctx.font = 'bold 16px "Malgun Gothic",sans-serif';
  for (const f of G.floaters) {
    const e = f.e; const s = toScreen(e.x, e.y); const k = (G.now - f.t0) / 900;
    ctx.globalAlpha = 1 - k * k; label(String(f.v), s.x + (f.ox || 0), s.y - 75 * CHAR_SCALE - k * 45, f.col, f.v === 'MISS' ? 13 : 17); ctx.globalAlpha = 1;
  }
  // 목표 표시
  if (p.target && !p.target.dead) { const s = toScreen(p.target.x, p.target.y); ctx.strokeStyle = 'rgba(255,60,40,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(s.x, s.y, 26 * monScale(p.target), 13 * monScale(p.target), 0, 0, 7); ctx.stroke(); }
  // 마우스 커서 칸
  if (G.mouse.tile && !hv) { const t = G.mouse.tile; const s = toScreen(t.x + 0.5, t.y + 0.5); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s.x, s.y - TH / 2); ctx.lineTo(s.x + TW / 2, s.y); ctx.lineTo(s.x, s.y + TH / 2); ctx.lineTo(s.x - TW / 2, s.y); ctx.closePath(); ctx.stroke(); }
}

// 마우스 아래 대상
function R_pick(mx, my) {
  const m = G.map, p = G.p; let best = null, bd = 1e9;
  for (const mo of m.mons) {
    if (mo.dead) continue; const s = toScreen(mo.x, mo.y); const sc = monScale(mo);
    const cx = s.x, cy = s.y - 45 * sc; const dx = (mx - cx) / (34 * sc), dy = (my - cy) / (52 * sc); const d = dx * dx + dy * dy;
    if (d < 1 && d < bd) { bd = d; best = { mon: mo }; }
  }
  if (best) return best;
  for (const n of m.npcs) { const s = toScreen(n.x, n.y); if (Math.abs(mx - s.x) < 26 * CHAR_SCALE && my < s.y + 8 && my > s.y - 95 * CHAR_SCALE) return { npc: n }; }
  for (const it of m.items) { const s = toScreen(it.x, it.y); if (Math.abs(mx - s.x) < 22 && Math.abs(my - s.y + 4) < 16) return { item: it }; }
  return null;
}

// ---- 미니맵 (쿼터뷰 방향 마름모) ----
function R_minimap(m, p) {
  const c = mini.c, x = mini.x, Wc = c.width, Hc = c.height;
  if (mini.mapId !== m.id) {
    mini.mapId = m.id; const s = mini.s = Math.min(2.2, 300 / (m.w + m.h));
    const img = document.createElement('canvas'); img.width = Math.ceil((m.w + m.h) * s) + 4; img.height = Math.ceil((m.w + m.h) * s / 2) + 4;
    const ix = img.getContext('2d'); const ox = m.h * s;
    for (let y = 0; y < m.h; y++) for (let xx = 0; xx < m.w; xx++) {
      const i = y * m.w + xx; const g = m.g[i]; const o = m.o[i];
      let col = null;
      if (g === GT.VOID) continue;
      if (g === GT.WATER) col = '#1d3346'; else if (o) col = m.type === 'dungeon' ? '#5a5248' : '#22341c';
      else col = m.type === 'dungeon' ? (m.gen === 'cave' ? '#3d4a55' : '#2c2a27') : g === GT.DIRT || g === GT.COBBLE ? '#6b6044' : (m.gen === 'ash' || m.def.sand ? '#4a4434' : m.theme === 'snow' ? '#8a96a0' : '#3b4a2a');
      ix.fillStyle = col; ix.fillRect(ox + (xx - y) * s, (xx + y) * s / 2, s * 1.6, s * 1.2);
    }
    for (const pt of m.portals) { ix.fillStyle = '#6cf'; ix.fillRect(ox + (pt.x - pt.y) * s - 2, (pt.x + pt.y) * s / 2 - 2, 5, 5); }
    mini.img = img; mini.ox = ox;
  }
  if ((G.now | 0) % 3 !== 0 && mini.drawnAt && G.now - mini.drawnAt < 120) return;
  mini.drawnAt = G.now;
  const s = mini.s; x.fillStyle = '#0b0a08'; x.fillRect(0, 0, Wc, Hc);
  const px = mini.ox + (p.x - p.y) * s, py = (p.x + p.y) * s / 2;
  const offX = Wc / 2 - px, offY = Hc / 2 - py;
  x.drawImage(mini.img, Math.round(offX), Math.round(offY));
  for (const mo of m.mons) { if (mo.dead || mo.boss || mo.golden) continue; x.fillStyle = mo.def.aggro ? '#f44' : '#fa3'; x.fillRect(offX + mini.ox + (mo.x - mo.y) * s - 1, offY + (mo.x + mo.y) * s / 2 - 1, 3, 3); }
  const mark = (mx, my, col, ghost) => { const X = offX + mini.ox + (mx - my) * s, Y = offY + (mx + my) * s / 2; x.save(); x.globalAlpha = ghost ? 0.45 : 1; x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, 5 + 2 * Math.sin(G.now / 160), 0, 7); x.stroke(); x.fillStyle = col; x.font = 'bold 10px sans-serif'; x.textAlign = 'center'; x.fillText(ghost ? '☠' : '☠', X, Y + 4); x.restore(); };
  for (const mo of m.mons) { if (mo.dead) continue; if (mo.boss) mark(mo.x, mo.y, '#e050ff'); else if (mo.golden) mark(mo.x, mo.y, '#ffd040'); }
  if (m.def.boss && m.bossPos && !bossAlive(m)) mark(m.bossPos.x + 0.5, m.bossPos.y + 0.5, '#e050ff', true);
  for (const n of m.npcs) { x.fillStyle = '#6cf'; x.fillRect(offX + mini.ox + (n.x - n.y) * s - 1, offY + (n.x + n.y) * s / 2 - 1, 3, 3); }
  x.fillStyle = '#fff'; x.beginPath(); x.arc(Wc / 2, Hc / 2, 3, 0, 7); x.fill();
}
'use strict';
// ============================================================
//  EXTRA — 텔레포트 · 지하 장터 · 이벤트 · 자동 사냥 · 보스 추적 · 외형
// ============================================================
const CHAR_SCALE = 1.4;            // 캐릭터·NPC·동료 표시 배율 (요청: 더 크게)
const MON_SCALE = 1.35 * CHAR_SCALE; // 몬스터 표시 배율
function monScale(mo) { return (mo.def.sc || 1) * MON_SCALE * (mo.golden ? 1.15 : 1); }

// ---- 성별 / 외형 ----
function bodyOf(p) {
  const g = p.gender || (CLASSES[p.cls].body === 'male' ? 'm' : 'f');
  return g === 'm' ? 'male' : (p.cls === 'darkelf' ? 'female_dark' : 'female');
}
function headOf(p) {
  const g = p.gender || (CLASSES[p.cls].body === 'male' ? 'm' : 'f');
  return g === 'm' ? (p.cls === 'wizard' ? 'head_bald' : 'head_short') : 'head_long';
}
// 성별·클래스별 기본 복장(갑옷을 입지 않았을 때 보이는 옷)
function baseOutfit(p, L) {
  const f = bodyOf(p) !== 'male';
  if (p.cls === 'wizard') { L.chest = f ? 'mage_vest_alt1' : 'mage_vest'; L.legs = f ? 'mage_skirt_alt1' : 'mage_skirt'; L.feet = 'mage_boots'; }
  else if (p.cls === 'elf') { L.chest = f ? 'leather_chest' : 'cloth_shirt'; L.legs = f ? 'mage_skirt' : 'leather_pants'; L.feet = 'leather_boots'; }
  else if (p.cls === 'darkelf') { L.chest = 'leather_chest'; L.legs = f ? 'mage_skirt_alt1' : 'leather_pants'; L.feet = 'leather_boots'; L.hands = 'leather_gloves'; }
  else { L.chest = 'cloth_shirt'; L.legs = 'cloth_pants'; L.feet = 'leather_boots'; }
}
function portraitOf(cls, g) { g = g || (CLASSES[cls].body === 'male' ? 'm' : 'f'); return `assets/ui/portraits/${cls}_${g}.webp`; }
const NPC_POR = { teleporter: 'assets/ui/portraits/npc_teleporter.webp', grocer: 'assets/ui/portraits/npc_grocer.webp', broker: 'assets/ui/portraits/npc_extra.webp' };
const CLASS_AURA = { knight: '120,170,255', elf: '120,255,150', wizard: '190,140,255', darkelf: '220,90,255' };

// ============================================================
//  텔레포트 (각 사냥터로 바로 이동)
// ============================================================
function mapMinLv(id) { const lv = WORLD[id].lv; return lv ? parseInt(lv, 10) || 1 : 0; }
function teleFee(id) { if (id === 'town') return 0; if (id === 'market') return 50; const l = mapMinLv(id); return Math.round((60 + l * l * 12) / 10) * 10; }
function arrivalFor(id) {
  const m = G.maps[id];
  if (m.spawnPoint) return m.spawnPoint;
  for (const k in G.maps) for (const pt of G.maps[k].portals) if (pt.to === id) return { x: pt.tx, y: pt.ty };
  return null;
}
function teleportTo(id) {
  const p = G.p, fee = teleFee(id);
  if (p.dead) return;
  if (p.gold < fee) { msg('골드가 부족합니다.', 'warn'); return; }
  p.gold -= fee; UI.toggle('tele', false);
  castTeleportFx(p); msg(`텔레포트: ${WORLD[id].name}${fee ? ' (' + fee.toLocaleString() + ' 골드)' : ''}`, 'info');
  setTimeout(() => { changeMap(id, arrivalFor(id)); spawnFx('runes_blue', G.p.x, G.p.y, { dur: 700 }); }, 380);
}
const TELE_GROUPS = [['마을', ['town', 'market']],
  ['필드', ['isle', 'plains', 'forest', 'orcwood', 'fort', 'wasteland', 'swamp', 'desert', 'canyon', 'snow', 'valley']],
  ['던전', ['antnest1', 'antnest2', 'crypt1', 'spiderden', 'crypt2', 'cave1', 'cave2', 'tower1', 'tower2', 'tower3', 'tower4', 'crypt3', 'crypt4', 'crypt5', 'lair', 'temple']]];
function renderTele() {
  const w = $('#win-tele .body'); w.innerHTML = ''; const p = G.p;
  w.appendChild(el('div', '', `<img class="npc-por" src="${NPC_POR.teleporter}"><i class="dim small">"${NPCS.teleporter.greet}"</i><div style="clear:both"></div>`));
  w.appendChild(el('div', 'dim small', `보유 골드 ${p.gold.toLocaleString()} · 어디서든 T 키로 열 수 있습니다`));
  for (const [g, ids] of TELE_GROUPS) {
    w.appendChild(el('h4', '', g));
    const list = el('div', 'telelist');
    for (const id of ids) {
      if (!WORLD[id]) continue; const d = WORLD[id], fee = teleFee(id), m = G.maps[id];
      const lvOk = !d.lv || p.lvl + 3 >= mapMinLv(id);
      const r = el('div', 'trow' + (G.map.id === id ? ' here' : '') + (lvOk ? '' : ' hard'));
      const bossTag = d.boss ? ` <span class="btag">보스 ${MONS[d.boss].name.split(' ').pop()}${bossAlive(m) ? ' ●' : ''}</span>` : '';
      r.innerHTML = `<span class="nm">${d.name}${bossTag}</span><span class="lv">${d.lv ? 'Lv ' + d.lv : '안전'}</span><span class="pr">${fee ? fee.toLocaleString() : '무료'}</span>`;
      const b = el('button', '', '이동'); b.onclick = () => teleportTo(id); if (G.map.id === id) b.disabled = true;
      r.appendChild(b); list.appendChild(r);
    }
    w.appendChild(list);
  }
}

// ============================================================
//  지하 장터 (모든 물품 판매, 암시장 가격)
// ============================================================
const BM_CATS = [['weapon', '무기'], ['armor', '방어구'], ['use', '물약·주문서'], ['book', '마법서'], ['rare', '희귀·유니크'], ['mythic', '신화']];
function bmCat(key) {
  const d = ITEMS[key];
  if (d.mythic) return 'mythic';
  if (d.unique || d.type === 'elixir' || ['bew_scroll', 'bea_scroll', 'cew_scroll', 'beacc_scroll'].includes(key)) return 'rare';
  if (d.type === 'weapon') return 'weapon'; if (d.type === 'armor') return 'armor'; if (d.type === 'book') return 'book'; return 'use';
}
function bmMult(key) { const d = ITEMS[key]; return d.mythic ? 6 : d.unique ? 4 : d.type === 'elixir' ? 3 : bmCat(key) === 'rare' ? 3 : 1.5; }
function bmKeys(cat) {
  return Object.keys(ITEMS).filter(k => k !== 'gold' && ITEMS[k].price && bmCat(k) === cat)
    .sort((a, b) => (ITEMS[a].tier || 0) - (ITEMS[b].tier || 0) || ITEMS[a].price - ITEMS[b].price);
}

// ============================================================
//  이벤트 (경험치·드롭 2배, 황금 몬스터, 보스 각성)
// ============================================================
const EVENTS = {
  exp2:   { name: '경험치 2배', dur: 300000 },
  drop2:  { name: '아이템 드롭 2배', dur: 300000 },
  golden: { name: '황금 몬스터 출현', dur: 300000 },
  boss:   { name: '보스 각성', dur: 60000 },
};
G.event = null; G.nextEvent = 120000; G.goldens = [];
function eventOn(t) { return G.event && G.event.type === t && G.now < G.event.until; }
function expMult() { return eventOn('exp2') ? 2 : 1; }
function dropMult() { return eventOn('drop2') ? 2 : 1; }
function huntMapsFor(lv) { return Object.keys(WORLD).filter(id => WORLD[id].spawn && Math.abs(mapMinLv(id) - lv) <= 8); }
function startEvent(type) {
  type = type || ['exp2', 'drop2', 'golden', 'golden', 'boss'][rnd(0, 4)];
  const ev = EVENTS[type]; G.event = { type, until: G.now + ev.dur, name: ev.name };
  if (type === 'golden') {
    const cands = huntMapsFor(G.p.lvl); const id = G.map.def.spawn && R() < 0.5 ? G.map.id : cands[rnd(0, cands.length - 1)] || 'plains';
    const m = G.maps[id]; const pos = randomFloor(m, G.map === m ? G.p : null, 8);
    if (pos) {
      const key = pickSpawn(m); const mo = spawnMonster(m, key, pos.x, pos.y);
      mo.golden = true; mo.maxHp = mo.hp = mo.def.hp * 5; mo.goldUntil = G.event.until; G.goldens.push({ mo, map: id });
      G.event.name = `황금 ${mo.def.name} 출현`; G.event.map = id;
      msg(`[이벤트] 황금빛 ${mo.def.name}이(가) [${m.name}]에 나타났습니다! (5분)`, 'rare');
    }
  } else if (type === 'boss') {
    for (const id in G.maps) G.maps[id].bossNext = 0;
    msg('[이벤트] 대지가 울립니다... 모든 보스가 깨어났습니다! (보스 창: B)', 'rare');
  } else msg(`[이벤트] ${ev.name} 이벤트가 시작되었습니다! (${Math.round(ev.dur / 60000)}분)`, 'rare');
  sfx('level_up', 0.6); UI.dirtyBars();
}
function updateEvents() {
  if (G.event && G.now >= G.event.until) {
    msg(`[이벤트] ${G.event.name} 이벤트가 끝났습니다.`, 'info');
    for (const g of G.goldens) { if (!g.mo.dead) { const m = G.maps[g.map]; m.mons = m.mons.filter(x => x !== g.mo); } }
    G.goldens = []; G.event = null; G.nextEvent = G.now + rnd(6, 10) * 60000;
  }
  if (!G.event && G.now >= G.nextEvent && G.p && !G.p.dead) startEvent();
}
// 황금 몬스터 처치 보상
function goldenReward(m, mo) {
  const p = G.p; const lv = mo.def.lvl;
  gainExp(p, Math.round(mo.def.exp * 12));
  const sp = { x: mo.tx + 0.5, y: mo.ty + 0.5 };
  m.items.push({ uid: uid(), key: 'gold', qty: lv * lv * 40 + 500, ench: 0, x: sp.x, y: sp.y, t: G.now });
  const pool = ['bew_scroll', 'bea_scroll', 'ew_scroll', 'ea_scroll', 'elixir_str', 'elixir_dex', 'elixir_con', 'elixir_int', 'elixir_wis'];
  for (let k = 0; k < 2; k++) m.items.push({ uid: uid(), key: pool[R() < 0.5 ? rnd(0, 3) : rnd(0, pool.length - 1)], qty: 1, ench: 0, x: sp.x + (k ? 1 : 0), y: sp.y, t: G.now });
  msg(`★ 황금 ${mo.def.name}을(를) 쓰러뜨렸습니다! 막대한 보상이 떨어졌습니다. ★`, 'level');
  if (G.event && G.event.type === 'golden') G.event.until = G.now + 1;
}

// ============================================================
//  보스 추적
// ============================================================
function bossAlive(m) { return m && m.mons && m.mons.some(x => x.boss && !x.dead); }
function renderBoss() {
  const w = $('#win-boss .body'); w.innerHTML = '';
  w.appendChild(el('div', 'dim small', '보스는 처치 후 10분 뒤 다시 나타납니다. 맵에 들어가면 미니맵에 보라색 해골로 표시됩니다.'));
  const list = el('div', 'telelist');
  const ids = Object.keys(WORLD).filter(id => WORLD[id].boss).sort((a, b) => MONS[WORLD[a].boss].lvl - MONS[WORLD[b].boss].lvl);
  for (const id of ids) {
    const m = G.maps[id], b = MONS[WORLD[id].boss]; let st, cls = '';
    const alive = m.mons.find(x => x.boss && !x.dead);
    if (alive) { st = `출현 중 · HP ${Math.ceil(100 * alive.hp / alive.maxHp)}%`; cls = 'on'; }
    else if (G.now < m.bossNext) { const s = Math.ceil((m.bossNext - G.now) / 1000); st = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} 후 출현`; }
    else { st = '출현 대기 (입장 시 등장)'; cls = 'ready'; }
    const r = el('div', 'trow ' + cls);
    r.innerHTML = `<span class="nm"><b>${b.name}</b> <small>Lv${b.lvl}</small><br><small class="dim">${m.name}</small></span><span class="st">${st}</span>`;
    const btn = el('button', '', '이동'); btn.title = '텔레포트 ' + teleFee(id).toLocaleString() + ' 골드'; btn.onclick = () => teleportTo(id); if (G.map.id === id) btn.disabled = true;
    r.appendChild(btn); list.appendChild(r);
  }
  for (const g of G.goldens) if (!g.mo.dead) {
    const r = el('div', 'trow gold'); r.innerHTML = `<span class="nm"><b>황금 ${g.mo.def.name}</b><br><small class="dim">${G.maps[g.map].name}</small></span><span class="st">이벤트 몬스터</span>`;
    const btn = el('button', '', '이동'); btn.onclick = () => teleportTo(g.map); if (G.map.id === g.map) btn.disabled = true; r.appendChild(btn); list.appendChild(r);
  }
  w.appendChild(list);
}
// 화면 가장자리 보스 방향 표시
function R_bossArrows() {
  const m = G.map, p = G.p; if (!m || !p) return;
  const tgts = m.mons.filter(x => (x.boss || x.golden) && !x.dead);
  if (!tgts.length && m.bossPos && !m.safe && G.now >= m.bossNext && m.def.boss) tgts.push({ x: m.bossPos.x + 0.5, y: m.bossPos.y + 0.5, ghost: true, def: MONS[m.def.boss] });
  for (const b of tgts) {
    const s = toScreen(b.x, b.y), cx = W / 2, cy = (H - HUD_H) / 2;
    if (s.x > 40 && s.x < W - 40 && s.y > 40 && s.y < H - HUD_H - 30) continue;
    const ang = Math.atan2(s.y - cy, s.x - cx); const rx = W / 2 - 46, ry = (H - HUD_H) / 2 - 40;
    const k = Math.min(rx / Math.abs(Math.cos(ang) || 1e-6), ry / Math.abs(Math.sin(ang) || 1e-6));
    const ax = cx + Math.cos(ang) * k, ay = cy + Math.sin(ang) * k;
    const col = b.golden ? '255,210,60' : '230,80,255';
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang);
    ctx.fillStyle = `rgba(${col},${0.6 + 0.3 * Math.sin(G.now / 180)})`; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -10); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.restore();
    const dist = Math.round(Math.hypot(b.x - p.x, b.y - p.y));
    ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = `rgb(${col})`; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    const t = `${b.golden ? '황금 ' : ''}${b.def.name.split(' ').pop()} ${dist}칸`; ctx.strokeText(t, ax, ay + 24); ctx.fillText(t, ax, ay + 24);
  }
}

// ============================================================
//  자동 사냥
// ============================================================
const AUTO = { on: false, next: 0, potT: 0, black: new Map(), lastD: 99, stuckT: 0, wanderT: 0 };
function toggleAuto(v) {
  AUTO.on = v !== undefined ? v : !AUTO.on;
  msg(AUTO.on ? '자동 사냥을 시작합니다. (A 키로 해제)' : '자동 사냥을 멈췄습니다.', AUTO.on ? 'rare' : 'info');
  if (!AUTO.on) { G.p.target = null; G.p.path = []; }
  UI.dirtyBars(); const b = $('#btn-auto'); if (b) b.classList.toggle('on', AUTO.on);
}
function bestHeal(p) { for (const k of ['clear_potion', 'orange_potion', 'red_potion']) { const it = p.inv.find(i => i.key === k); if (it) return it; } return null; }
function autoBuffs(p) {
  const t = G.now;
  const tryPot = (key, buff) => { if (p.buffs[buff] > t + 2000) return false; const it = p.inv.find(i => i.key === key); if (it && (!ITEMS[key].cls || ITEMS[key].cls.includes(p.cls))) { useItem(p, it); return true; } return false; };
  if (tryPot('green_potion', 'haste')) return true;
  if (p.cls === 'elf' ? tryPot('forest_draught', ITEMS.forest_draught.buff) : tryPot('brave_potion', 'brave')) return true;
  if (G.now >= p.nextCast && p.action === 'idle') for (const id of p.spells) {
    const sp = SPELLS[id]; if (sp.kind !== 'buff' || p.mp < sp.mp || p.buffs[sp.buff] > t + 3000) continue;
    if (sp.buff === 'haste' && p.buffs.haste > t) continue;
    castSpell(id); return true;
  }
  return false;
}
function autoSpell(p, tg) {
  let best = null;
  const m = G.map;
  for (const id of p.spells) {
    const sp = SPELLS[id]; if (sp.mp > p.mp) continue;
    if (['bolt', 'aoe', 'chain', 'multi'].includes(sp.kind)) { if (sp.kind === 'multi' && !p.d.ranged) continue; }
    else if (sp.kind === 'stun') { if (!tg || cheb(p, tg) > 1 || tg.stunUntil > G.now) continue; }
    else if (sp.kind === 'selfaoe') { const n = m.mons.filter(mo => !mo.dead && Math.hypot(mo.x - p.x, mo.y - p.y) <= sp.radius).length; if (n < 2 && !(tg && tg.boss && cheb(p, tg) <= 1)) continue; }
    else continue;
    if (!best || sp.lvl > SPELLS[best].lvl) best = id;
  }
  return best;
}
function autoUpdate() {
  const p = G.p, m = G.map, t = G.now;
  if (!AUTO.on || p.dead || t < AUTO.next) return; AUTO.next = t + 200;
  if (m.safe) return;
  if (p.d.weight > p.d.cap * 0.82) { msg('짐이 너무 무거워 자동 사냥을 멈춥니다.', 'warn'); toggleAuto(false); return; }
  // 1) 생존
  if (p.hp < p.maxHp * 0.6 && t >= AUTO.potT) {
    const healSp = ['greater_heal', 'heal'].find(id => p.spells.includes(id) && p.mp >= SPELLS[id].mp);
    if (p.hp < p.maxHp * 0.5 && healSp && t >= p.nextCast && p.action === 'idle') { castSpell(healSp); AUTO.potT = t + 300; return; }
    const pot = bestHeal(p);
    if (pot) { useItem(p, pot); AUTO.potT = t + 450; }
    else if (p.hp < p.maxHp * 0.25) {
      const rs = p.inv.find(i => i.key === 'return_scroll');
      msg('물약이 떨어졌습니다! 자동 사냥을 멈춥니다.', 'warn'); toggleAuto(false);
      if (rs) useItem(p, rs); return;
    }
  }
  if (autoBuffs(p)) return;
  // 2) 전투
  let tg = p.target && !p.target.dead && m.mons.includes(p.target) ? p.target : null;
  if (tg) {
    const d = tileDist(p, tg);
    if (d < AUTO.lastD - 0.3) { AUTO.lastD = d; AUTO.stuckT = t; }
    else if (t - AUTO.stuckT > 5000 && d > 1.5) { AUTO.black.set(tg, t + 8000); p.target = null; tg = null; }
  }
  if (!tg) {
    let best = null, bd = 1e9;
    for (const mo of m.mons) {
      if (mo.dead || (AUTO.black.get(mo) || 0) > t) continue;
      if (mo.boss && mo.target !== p && mo.def.lvl > p.lvl + 3) continue;
      const d = tileDist(p, mo) - (mo.target === p ? 6 : 0) - (mo.golden ? 8 : 0); if (d > 22) continue;
      if (d < bd) { bd = d; best = mo; }
    }
    // 주변 아이템 먼저 줍기
    if (!p.pending) {
      const it = m.items.find(i => Math.hypot(i.x - p.x, i.y - p.y) < 5 && (i.key === 'gold' || p.d.weight + itemWeight(ITEMS[i.key]) * i.qty <= p.d.cap * 0.8));
      if (it && !(best && best.target === p && tileDist(p, best) < 3)) { p.target = null; p.pending = { kind: 'item', item: it }; p.path = findPath(m, p.tx, p.ty, Math.floor(it.x), Math.floor(it.y), 800, true, occSet(m, p)) || []; return; }
    } else return;
    if (best) { tg = best; p.target = best; p.pending = null; AUTO.lastD = 99; AUTO.stuckT = t; }
  }
  if (tg) {
    const sid = autoSpell(p, tg);
    const keepMp = p.cls === 'wizard' ? 0.15 : (p.cls === 'knight' || p.cls === 'darkelf') ? 0.1 : 0.35;
    const mk = sid && (SPELLS[sid].kind === 'stun' || SPELLS[sid].kind === 'selfaoe');
    if (sid && p.mp - SPELLS[sid].mp >= p.maxMp * keepMp && t >= p.nextCast && (p.action === 'idle' || (mk && !p.qSpell)) && !p.moving) {
      const k = SPELLS[sid].kind;
      if (k === 'stun' || k === 'selfaoe') { castSpell(sid, tg); return; }
      const rng = k === 'multi' ? 7 : 8;
      if (tileDist(p, tg) <= rng && los(m, p.tx, p.ty, tg.tx, tg.ty)) { castSpell(sid, tg); return; }
    }
    return;
  }
  // 3) 배회
  if (!p.path.length && !p.moving && t >= AUTO.wanderT) {
    AUTO.wanderT = t + 2500;
    const pos = randomFloor(m, null, 0); if (pos && Math.hypot(pos.x - p.tx, pos.y - p.ty) < 40) p.path = findPath(m, p.tx, p.ty, pos.x, pos.y, 4000, false, occSet(m, p)) || [];
  }
}

// ===== HD 기사 외형 (남성 기사, 레벨에 따라 갑옷 색 변화) =====
function hdLook(p) {
  if (!p || p.cls !== 'knight' || bodyOf(p) !== 'male' || (G.opts && G.opts.hdKnight === false)) return null;
  const lv = p.lvl || 1, col = lv >= 60 ? '_gold' : lv >= 45 ? '_black' : lv >= 30 ? '_red' : lv >= 15 ? '_green' : '';
  const k = 'en_hd_knight' + col; return ASSET_DATA.spr[k] ? k : null;
}
'use strict';
// ============================================================
//  UI — HUD, 창(인벤/캐릭터/마법/상점/의뢰), 입력, 메인 루프
// ============================================================
G.keys = {};
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const HOT_KEYS = ['F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];

const UI = {
  _dirty: true, _bars: true, open: {},
  dirty() { this._dirty = true; this._bars = true; }, dirtyBars() { this._bars = true; }, dirtyLight() { this._bars = true; this._hot = true; },
  log(text, cls) {
    const c = $('#chatlog'); if (!c) return;
    const d = el('div', 'ln ' + (cls || ''), josa(text).replace(/</g, '&lt;')); c.appendChild(d);
    while (c.children.length > 120) c.removeChild(c.firstChild);
    c.scrollTop = c.scrollHeight;
  },
  toggle(id, force) {
    const w = $('#win-' + id); const show = force !== undefined ? force : w.classList.contains('hidden');
    w.classList.toggle('hidden', !show); this.open[id] = show; if (show) { this.render(id); }
    if (!show && id === 'inv' && G.targetMode) { G.targetMode = null; }
  },
  openInv(v) { this.toggle('inv', v); },
  closeAll() { for (const w of document.querySelectorAll('.win')) w.classList.add('hidden'); this.open = {}; G.targetMode = null; hideTip(); hideCtx(); },
  render(id) {
    if (id === 'comp') return renderComp();
    if (id === 'inv') renderInv(); else if (id === 'char') renderChar(); else if (id === 'spell') renderSpells(); else if (id === 'shop') renderShop(); else if (id === 'quest') renderQuest(); else if (id === 'tele') renderTele(); else if (id === 'boss') renderBoss();
  },
  frame() {
    const p = G.p; if (!p) return;
    if (this._bars) { this._bars = false; renderBars(); renderHotbar(); renderBuffs(); }
    if (this._dirty) { this._dirty = false; for (const id in this.open) if (this.open[id]) this.render(id); }
  },
  openNpc(n) { openNpcDialog(n); },
  showDeath() { $('#death').classList.remove('hidden'); },
};

// ---------- HUD ----------
function renderBars() {
  const p = G.p; if (!p.d) return;
  $('#hpbar .fill').style.width = (100 * p.hp / p.maxHp) + '%'; $('#hpbar .txt').textContent = `${Math.max(0, p.hp)} / ${p.maxHp}`;
  $('#mpbar .fill').style.width = (100 * p.mp / Math.max(1, p.maxMp)) + '%'; $('#mpbar .txt').textContent = `${p.mp} / ${p.maxMp}`;
  const need = expNeed(p.lvl); $('#expbar .fill').style.width = (100 * p.exp / need) + '%';
  $('#expbar .txt').textContent = `Lv ${p.lvl}  ${(100 * p.exp / need).toFixed(2)}%`;
  $('#lvnum').textContent = p.lvl; const por = portraitOf(p.cls, p.gender); if ($('#lvorb').dataset.p !== por) { $('#lvorb').dataset.p = por; $('#lvorb').style.background = `url(${por})`; }
  $('#stat-ac').textContent = p.d.ac; $('#stat-gold').textContent = p.gold.toLocaleString();
  const wp = Math.round(100 * p.d.weight / p.d.cap); $('#stat-wt').textContent = wp + '%'; $('#stat-wt').style.color = wp > 82 ? '#f55' : wp > 50 ? '#fc6' : '#ddd';
  $('#stat-mr').textContent = p.d.mr + '%';
  $('#mapname').textContent = G.map.name; $('#coords').textContent = `${p.tx}, ${p.ty}`;
}
function slotDesc(s) {
  if (!s) return null;
  if (s.t === 'item') { const d = ITEMS[s.key]; const cnt = countItem(G.p, s.key); return { icon: d.icon, n: d.stack ? cnt : (G.p.inv.some(i => i.key === s.key) ? '' : '0'), name: d.name, dim: !G.p.inv.some(i => i.key === s.key) }; }
  if (s.t === 'spell') { const sp = SPELLS[s.id]; return { icon: spellIcon(s.id), n: '', name: sp.name, dim: G.p.mp < sp.mp }; }
}
function spellIcon(id) { return { energy_bolt: 7, heal: 11, shield: 4, ice_dagger: 24, teleport: 26, fireball: 18, greater_heal: 25, haste: 9, chain_light: 23, meteor: 34, multi_shot: 8, wind_grace: 21, earth_ward: 15, spirit_arrow: 35, bash: 5, iron_wall: 20, whirlwind: 46, shadow_strike: 36, venom_blade: 37, shadow_veil: 22, blade_storm: 39 }[id] || 0; }
function renderHotbar() {
  const hb = $('#hotbar'); hb.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const s = G.p.hotbar[i], dsc = slotDesc(s);
    const b = el('div', 'slot' + (dsc && dsc.dim ? ' dim' : ''));
    b.innerHTML = `<span class="key">${HOT_KEYS[i]}</span>` + (dsc ? `<i class="ico" style="${iconStyle(dsc.icon)}"></i><span class="cnt">${dsc.n}</span>` : '');
    if (dsc) b.title = dsc.name;
    b.onclick = () => useHot(i);
    b.oncontextmenu = (e) => { e.preventDefault(); G.p.hotbar[i] = null; UI.dirtyLight(); };
    hb.appendChild(b);
  }
}
function renderBuffs() {
  const b = $('#buffs'); b.innerHTML = '';
  if (G.event && G.now < G.event.until) { const l = Math.ceil((G.event.until - G.now) / 1000); b.appendChild(el('div', 'buff ev', `★ ${G.event.name}<small>${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}</small>`)); }
  if (AUTO.on) b.appendChild(el('div', 'buff auto', '자동 사냥 중<small>A 해제</small>'));
  if (G.p.invis) b.appendChild(el('div', 'buff', '투명'));
  if (G.p.d && G.p.d.hasteItem) b.appendChild(el('div', 'buff', '가속<small>장비</small>'));
  for (const k in G.p.buffs) {
    const left = Math.max(0, Math.round((G.p.buffs[k] - G.now) / 1000));
    b.appendChild(el('div', 'buff', `${BUFF_NAMES[k] || k}<small>${left >= 60 ? Math.floor(left / 60) + '분' : left + '초'}</small>`));
  }
}
function useHot(i) {
  const s = G.p.hotbar[i]; if (!s) return;
  if (s.t === 'item') { const it = G.p.inv.find(x => x.key === s.key); if (!it) { UI.log(`${ITEMS[s.key].name}이(가) 없습니다.`, 'warn'); return; } useItem(G.p, it); UI.dirty(); }
  else castSpell(s.id);
}
function bindHot(i) {
  const h = G.hoverUI; if (!h) return false;
  if (h.item) { const d = ITEMS[h.item.key]; G.p.hotbar[i] = { t: 'item', key: h.item.key }; UI.log(`${HOT_KEYS[i]}에 ${d.name} 등록`, 'info'); }
  else if (h.spell) { G.p.hotbar[i] = { t: 'spell', id: h.spell }; UI.log(`${HOT_KEYS[i]}에 ${SPELLS[h.spell].name} 등록`, 'info'); }
  else return false;
  UI.dirtyLight(); return true;
}

// ---------- 인벤토리 ----------
const EQ_SLOTS = [['helm', '투구'], ['amulet', '목걸이'], ['earring', '귀걸이'], ['weapon', '무기'], ['armor', '갑옷'], ['shield', '방패'], ['cloak', '망토'], ['shirt', '티셔츠'], ['gloves', '장갑'], ['ring', '반지'], ['ring2', '반지'], ['belt', '벨트'], ['boots', '부츠']];
function renderInv() {
  const p = G.p, w = $('#win-inv .body'); w.innerHTML = '';
  const eq = el('div', 'equip');
  for (const [slot, label] of EQ_SLOTS) {
    const it = eqItem(p, slot); const c = el('div', 'eslot' + (it ? ' has' : ''));
    c.innerHTML = it ? `<i class="ico" style="${iconStyle(ITEMS[it.key].icon)}"></i>${it.ench ? `<span class="en">+${it.ench}</span>` : ''}` : `<span class="lbl">${label}</span>`;
    if (it) bindItemEvents(c, it);
    eq.appendChild(c);
  }
  w.appendChild(eq);
  const info = el('div', 'invinfo', `골드 <b>${p.gold.toLocaleString()}</b> · 무게 <b>${p.d.weight}/${p.d.cap}</b> (${Math.round(100 * p.d.weight / p.d.cap)}%) · ${p.inv.length}/180`);
  w.appendChild(info);
  const grid = el('div', 'grid');
  for (const it of p.inv) {
    const d = ITEMS[it.key]; const equipped = Object.values(p.equip).includes(it.uid);
    const c = el('div', 'cell' + (equipped ? ' eq' : '') + (G.targetMode && G.targetMode.kind === 'enchant' && (ITEMS[G.targetMode.scroll.key].effect === 'enchant_acc' ? isAcc(d) : (d.type === 'weapon' || d.type === 'armor') && !isAcc(d)) ? ' sel' : '') + (d.unique ? ' uniq' : ''));
    c.innerHTML = `<i class="ico" style="${iconStyle(d.icon)}"></i>` + (d.stack && it.qty > 1 ? `<span class="cnt">${it.qty > 9999 ? Math.floor(it.qty / 1000) + 'k' : it.qty}</span>` : '') + (it.ench ? `<span class="en">${it.ench > 0 ? '+' : ''}${it.ench}</span>` : '') + (equipped ? '<span class="E">E</span>' : '');
    bindItemEvents(c, it); grid.appendChild(c);
  }
  w.appendChild(grid);
  w.appendChild(el('div', 'hint', '더블클릭: 사용/착용 · 우클릭: 메뉴 · 마우스를 올리고 1~8/F5~F12: 단축키 등록'));
}
function bindItemEvents(c, it) {
  c.onmouseenter = (e) => { G.hoverUI = { item: it }; showTip(e, itemTip(it)); };
  c.onmousemove = (e) => moveTip(e);
  c.onmouseleave = () => { G.hoverUI = null; hideTip(); };
  c.onclick = () => {
    if (G.targetMode && G.targetMode.kind === 'enchant') { doEnchant(G.p, G.targetMode.scroll, it); UI.dirty(); return; }
    if (UI.open.shop && SHOP_STATE.tab === 'sell') { sellItem(it); }
  };
  c.ondblclick = () => { if (!G.targetMode) { useItem(G.p, it); UI.dirty(); } };
  c.oncontextmenu = (e) => { e.preventDefault(); showCtx(e, it); };
}
function itemTip(it) {
  const d = ITEMS[it.key]; const p = G.p; const L = [];
  L.push(`<b class="${d.mythic ? 'my' : d.unique ? 'u' : d.tier >= 3 ? 't3' : ''}">${itemName(it)}</b>`); if (d.mythic) L.push(`<span style="color:#ff6a50">★ 신화 · ${MYTHIC_SETS[d.set].name} 세트</span>`);
  if (d.type === 'weapon') { L.push(`타격치 ${d.min}~${d.max}${it.ench ? ` (+${it.ench})` : ''}${d.twoHand ? ' · 양손' : ''}${d.ranged ? ' · 원거리' : ''}`); if (d.hit) L.push(`명중 +${d.hit}`); if (d.sp) L.push(`마법력 +${d.sp}`); if (d.crit) L.push(`치명타 +${d.crit}%`); if (d.undeadBonus) L.push(`언데드 추가 피해 +${d.undeadBonus}`); L.push(`공격 속도 ${d.speed < 1 ? '빠름' : d.speed > 1 ? '느림' : '보통'}`); }
  if (d.type === 'armor') { L.push(`AC ${d.ac}${it.ench ? ` (+${it.ench})` : ''}`); for (const s of ['str', 'dex', 'con', 'int', 'wis']) if (d[s]) L.push(`${STAT_NAMES[s.toUpperCase()]} +${d[s]}`); if (d.hp) L.push(`HP +${d.hp}`); if (d.mp) L.push(`MP +${d.mp}`); if (d.mr) L.push(`마법 방어 +${d.mr}`); if (d.hit) L.push(`명중 +${d.hit}`); if (d.dmgB) L.push(`추가 피해 +${d.dmgB}`); if (d.crit) L.push(`치명타 +${d.crit}%`); if (d.cap) L.push(`소지 무게 +${d.cap}`); if (d.mpRegen) L.push(`MP 회복 +${d.mpRegen}`);
    if (isAcc(d) && it.ench > 0) L.push(`<span style="color:#c9f">강화 보너스: HP +${it.ench * 5} · MP +${it.ench * 3} · 마법 방어 +${it.ench}${it.ench >= 5 ? ' · AC -' + (it.ench - 4) : ''}</span>`); }
  if (d.haste) L.push('<span style="color:#8f8">영구 가속</span>'); if (d.invis) L.push('<span style="color:#cff">투명화 (착용 후 사용)</span>'); if (d.teleCtrl) L.push('<span style="color:#cff">순간이동 조종</span>');
  if (d.drainHp) L.push(`<span style="color:#f88">HP 흡수 1~${d.drainHp}</span>`); if (d.drainMp) L.push(`<span style="color:#88f">MP 흡수 1~${d.drainMp}</span>`); if (d.reflect) L.push(`<span style="color:#cfe">근접 피해 반사 ${Math.round(d.reflect * 100)}%</span>`);
  if (d.proc) L.push(`<span style="color:${d.proc.col}">${Math.round(d.proc.ch * 100)}% 확률 ${d.proc.name} 피해 ${d.proc.dmg[0]}~${d.proc.dmg[1]}</span>`);
  if (d.type === 'weapon' || d.type === 'armor') { L.push(`<span class="dim">안전 강화 +${d.type === 'weapon' ? SAFE_W : enchantable(d) ? SAFE_A : '-'}</span>`); if (d.cls) L.push(`<span class="dim">착용: ${d.cls.map(c => CLASSES[c].name).join(', ')}</span>`); }
  if (d.set) { const S = MYTHIC_SETS[d.set], n = (p.sets && p.sets[d.set]) || 0; L.push(`<span style="color:${S.col}">${S.name} 세트 (${n}/${MYTHIC_KEYS.filter(k => MYTHIC[k].set === d.set).length} 착용)</span>`); for (const [need, , txt] of S.b) L.push(`<span style="color:${n >= need ? S.col : '#777'}">${need}부위: ${txt}</span>`); }
  if (d.heal) L.push(`HP ${d.heal[0]}~${d.heal[1]} 회복`);
  if (d.desc) L.push(d.desc);
  if (d.type === 'book') { const sp = SPELLS[d.spell]; L.push(`요구 레벨 ${sp.lvl} · MP ${sp.mp}`); L.push(`<span class="dim">${sp.cls.map(c => CLASSES[c].name).join(', ')}</span>`); }
  L.push(`<span class="dim">무게 ${itemWeight(d)}${d.price ? ' · 상점가 ' + sellPrice(it).toLocaleString() : ''}</span>`);
  return L.join('<br>');
}
let ctxItem = null;
function showCtx(e, it) {
  ctxItem = it; const m = $('#ctxmenu'); m.innerHTML = ''; const d = ITEMS[it.key];
  const equipped = Object.values(G.p.equip).includes(it.uid);
  const add = (t, f) => { const b = el('div', 'ci', t); b.onclick = () => { hideCtx(); f(); UI.dirty(); }; m.appendChild(b); };
  if (d.invis && equipped) add(G.p.invis ? '투명 해제' : '투명화', () => setInvis(G.p, !G.p.invis));
  if (d.type === 'weapon' || d.type === 'armor') add(equipped ? '착용 해제' : '착용', () => equipItem(G.p, it)); else if (d.type !== 'ammo') add('사용', () => useItem(G.p, it));
  if (UI.open.shop && !equipped) add('판매', () => sellItem(it));
  if (!equipped) add('버리기', () => dropItem(it));
  m.style.left = e.clientX + 'px'; m.style.top = e.clientY + 'px'; m.classList.remove('hidden');
}
function hideCtx() { $('#ctxmenu').classList.add('hidden'); }
function dropItem(it) {
  const p = G.p; const qty = it.qty; removeItem(p, it, qty);
  G.map.items.push({ uid: uid(), key: it.key, qty, ench: it.ench, x: p.tx + 0.5, y: p.ty + 0.5, t: G.now, own: 1 }); recalc(p);
  UI.log(`${itemName({ ...it, qty })}을(를) 버렸습니다.`);
}

// ---------- 툴팁 ----------
function showTip(e, html) { const t = $('#tip'); t.innerHTML = html; t.classList.remove('hidden'); moveTip(e); }
function moveTip(e) { const t = $('#tip'); const x = Math.min(window.innerWidth - t.offsetWidth - 8, e.clientX + 16), y = Math.min(window.innerHeight - t.offsetHeight - 8, e.clientY + 12); t.style.left = x + 'px'; t.style.top = y + 'px'; }
function hideTip() { $('#tip').classList.add('hidden'); }

// ---------- 캐릭터 ----------
function renderChar() {
  const p = G.p, d = p.d, w = $('#win-char .body'); const c = CLASSES[p.cls];
  let h = `<img class="ch-por" src="${portraitOf(p.cls, p.gender)}"><div class="ch-head"><b>${p.name}</b> <span>${c.name} · Lv ${p.lvl}</span></div>`;
  h += `<table class="st">`;
  for (const k of STAT_KEYS) {
    const bonus = d.st[k] - p.stats[k];
    h += `<tr><td>${STAT_NAMES[k]} (${k})</td><td><b>${d.st[k]}</b>${bonus ? ` <small>(+${bonus})</small>` : ''}</td><td>${p.bonus > 0 && p.stats[k] < 35 ? `<button data-st="${k}">+</button>` : ''}</td></tr>`;
  }
  h += `</table>`;
  if (p.bonus > 0) h += `<div class="bonus">보너스 포인트: ${p.bonus}</div>`;
  h += `<table class="st2">
    <tr><td>HP</td><td>${p.hp}/${p.maxHp}</td><td>MP</td><td>${p.mp}/${p.maxMp}</td></tr>
    <tr><td>AC</td><td>${d.ac}</td><td>MR</td><td>${d.mr}%</td></tr>
    <tr><td>명중</td><td>+${d.hit}</td><td>추가 타격</td><td>${d.dmg >= 0 ? '+' : ''}${d.dmg}</td></tr>
    <tr><td>마법력(SP)</td><td>${d.sp}</td><td>공격 간격</td><td>${(d.atkInt / 1000).toFixed(2)}초</td></tr>
    <tr><td>이동</td><td>${(1000 / d.stepDur).toFixed(1)}칸/초</td><td>무게</td><td>${d.weight}/${d.cap}</td></tr>
    <tr><td>경험치</td><td colspan="3">${p.exp.toLocaleString()} / ${expNeed(p.lvl).toLocaleString()}</td></tr>
    <tr><td>처치</td><td>${p.kills}</td><td>사망</td><td>${p.deaths}</td></tr></table>`;
  h += `<div class="dim small">힘: 근접 명중·타격 / 민첩: 원거리·AC / 체력: HP·회복 / 지능: 마법 피해 / 지혜: MP·MR / 카리스마: 상점 할인</div>`;
  w.innerHTML = h;
  for (const b of w.querySelectorAll('button[data-st]')) b.onclick = () => { p.stats[b.dataset.st]++; p.bonus--; recalc(p); UI.dirty(); };
}

// ---------- 마법 ----------
function renderSpells() {
  const p = G.p, w = $('#win-spell .body'); w.innerHTML = '';
  const list = Object.keys(SPELLS).filter(id => SPELLS[id].cls.includes(p.cls));
  for (const id of list) {
    const sp = SPELLS[id], known = p.spells.includes(id);
    const r = el('div', 'spell' + (known ? '' : ' unknown'));
    r.innerHTML = `<span class="ib"><i class="ico" style="${iconStyle(spellIcon(id))}"></i></span><div><b>${sp.name}</b> <small>Lv${sp.lvl} · MP ${sp.mp}</small><br><span class="dim">${known ? (sp.desc || describeSpell(sp)) : '마법서 필요 (현자 오르웬)'}</span></div>`;
    if (known) { r.onmouseenter = () => G.hoverUI = { spell: id }; r.onmouseleave = () => G.hoverUI = null; r.ondblclick = () => castSpell(id); }
    w.appendChild(r);
  }
  w.appendChild(el('div', 'hint', '배운 마법 위에 마우스를 올리고 1~8/F5~F12를 누르면 단축키에 등록됩니다.'));
}
function describeSpell(sp) {
  if (sp.kind === 'bolt') return `단일 대상 마법 피해 ${sp.dmg[0]}~${sp.dmg[1]}`; if (sp.kind === 'aoe') return `범위 마법 피해 ${sp.dmg[0]}~${sp.dmg[1]}`;
  if (sp.kind === 'heal') return `HP ${sp.heal[0]}~${sp.heal[1]} 회복`; if (sp.kind === 'chain') return `연쇄 번개 (최대 ${sp.jumps}명)`; if (sp.kind === 'teleport') return '현재 맵 임의 위치로 이동';
  if (sp.kind === 'selfaoe') return '주변 적 모두 공격'; return '';
}

// ---------- NPC / 상점 ----------
const SHOP_STATE = { npc: null, tab: 'buy' };
function openNpcDialog(n) {
  const def = NPCS[n.key];
  if (def.shop) { SHOP_STATE.npc = n; SHOP_STATE.tab = 'buy'; UI.toggle('shop', true); UI.toggle('inv', true); UI.log(`${def.name}: "${def.greet}"`, 'npc'); return; }
  if (n.key === 'teleporter') { UI.toggle('tele', true); UI.log(`${def.name}: "${def.greet}"`, 'npc'); return; }
  if (n.key === 'guard') { UI.toggle('quest', true); UI.log(`${def.name}: "${def.greet}"`, 'npc'); }
}
function chaDiscount() { return STAT.cha(G.p.d.st.CHA); }
function isBM() { return SHOP_STATE.npc && NPCS[SHOP_STATE.npc.key].shop === 'all'; }
function buyPrice(key) { return Math.max(1, Math.round(ITEMS[key].price * (isBM() ? bmMult(key) : 1) * (1 - chaDiscount()))); }
function sellPrice(it) { const d = ITEMS[it.key]; if (!d.price) return 0; return Math.max(1, Math.floor(d.price * 0.25)) * (d.stack ? 1 : 1); }
function renderShop() {
  const n = SHOP_STATE.npc; if (!n) return; const def = NPCS[n.key]; const p = G.p;
  $('#win-shop .title span').textContent = def.name;
  const w = $('#win-shop .body'); w.innerHTML = '';
  if (NPC_POR[n.key]) w.appendChild(el('div', '', `<img class="npc-por" src="${NPC_POR[n.key]}"><i class="dim small">"${def.greet}"</i><div style="clear:both"></div>`));
  const tabs = el('div', 'tabs'); for (const [t, l] of [['buy', '구입'], ['sell', '판매']]) { const b = el('button', SHOP_STATE.tab === t ? 'on' : '', l); b.onclick = () => { SHOP_STATE.tab = t; renderShop(); }; tabs.appendChild(b); }
  w.appendChild(tabs);
  w.appendChild(el('div', 'dim small', `보유 골드 ${p.gold.toLocaleString()} · 카리스마 할인 ${Math.round(chaDiscount() * 100)}%`));
  const list = el('div', 'shoplist');
  if (SHOP_STATE.tab === 'buy') {
    let keys = SHOPS[def.shop];
    if (keys === 'all') {
      SHOP_STATE.cat = SHOP_STATE.cat || 'weapon';
      const ct = el('div', 'tabs'); for (const [c, l] of BM_CATS) { const b = el('button', SHOP_STATE.cat === c ? 'on' : '', l); b.onclick = () => { SHOP_STATE.cat = c; renderShop(); }; ct.appendChild(b); }
      w.insertBefore(ct, w.lastChild); keys = bmKeys(SHOP_STATE.cat);
    }
    if (keys === 'books') keys = Object.keys(SPELLS).filter(id => SPELLS[id].cls.includes(p.cls)).map(id => 'book_' + id);
    for (const key of keys) {
      const d = ITEMS[key]; const price = buyPrice(key); const usable = !d.cls || d.cls.includes(p.cls);
      const r = el('div', 'srow' + (usable ? '' : ' nouse'));
      r.innerHTML = `<span class="ib"><i class="ico" style="${iconStyle(d.icon)}"></i></span><span class="nm">${d.name}${d.type === 'book' ? ` <small>Lv${d.lvl}</small>` : ''}</span><span class="pr">${price.toLocaleString()}</span>`;
      const q = el('input'); q.type = 'number'; q.min = 1; q.value = d.stack ? (key.includes('arrow') ? 500 : 10) : 1; q.className = 'qty'; if (!d.stack) q.style.visibility = 'hidden';
      const b = el('button', '', '구입'); b.onclick = () => { buy(key, d.stack ? Math.max(1, +q.value || 1) : 1); };
      r.appendChild(q); r.appendChild(b);
      r.onmouseenter = (e) => showTip(e, itemTip({ key, qty: 1, ench: 0 })); r.onmousemove = moveTip; r.onmouseleave = hideTip;
      list.appendChild(r);
    }
  } else {
    for (const it of p.inv) {
      if (Object.values(p.equip).includes(it.uid) || it.key === 'gold') continue; const d = ITEMS[it.key]; if (!d.price) continue;
      const r = el('div', 'srow'); const unit = sellPrice(it);
      r.innerHTML = `<span class="ib"><i class="ico" style="${iconStyle(d.icon)}"></i></span><span class="nm">${itemName(it)}</span><span class="pr">${(unit * it.qty).toLocaleString()}</span>`;
      const b = el('button', '', '판매'); b.onclick = () => sellItem(it); r.appendChild(b); list.appendChild(r);
    }
  }
  w.appendChild(list);
}
function buy(key, qty) {
  const p = G.p, d = ITEMS[key], cost = buyPrice(key) * qty;
  if (p.gold < cost) { UI.log('골드가 부족합니다.', 'warn'); return; }
  if (p.d.weight + itemWeight(d) * qty > p.d.cap) { UI.log('너무 무거워 더 들 수 없습니다.', 'warn'); return; }
  p.gold -= cost; addItem(p, key, qty, 0, true); recalc(p); UI.log(`${d.name}${qty > 1 ? ' ' + qty + '개' : ''}를 ${cost.toLocaleString()} 골드에 구입했습니다.`); sfx('inventory_inventory_coins', 0.6); UI.dirty();
}
function sellItem(it) {
  const p = G.p; if (Object.values(p.equip).includes(it.uid)) return;
  const g = sellPrice(it) * it.qty; const nm = itemName(it); removeItem(p, it, it.qty); p.gold += g; recalc(p);
  UI.log(`${nm}을(를) ${g.toLocaleString()} 골드에 팔았습니다.`); sfx('inventory_inventory_coins', 0.6); UI.dirty();
}

// ---------- 의뢰 ----------
function renderQuest() {
  const p = G.p, w = $('#win-quest .body'); w.innerHTML = '';
  w.appendChild(el('div', 'dim small', '경비대장 카이른의 사냥 의뢰. 완료 후 다시 말을 걸면 보상을 받습니다.'));
  for (const q of QUESTS) {
    const st = p.quests[q.id]; const r = el('div', 'quest');
    const rw = `보상: ${q.reward.gold.toLocaleString()} 골드, ` + q.reward.items.map(([k, n]) => `${ITEMS[k].name}${n > 1 ? '×' + n : ''}`).join(', ');
    let btn = '';
    if (!st) btn = p.lvl >= q.lvl ? `<button data-a="take" data-q="${q.id}">수락</button>` : `<span class="dim">Lv ${q.lvl} 필요</span>`;
    else if (st.claimed) btn = '<span class="dim">완료</span>';
    else if (st.n >= q.n) btn = `<button data-a="claim" data-q="${q.id}">보상 받기</button>`;
    else btn = `<span>${st.n}/${q.n}</span>`;
    r.innerHTML = `<div><b>${q.name}</b><br><span>${q.desc}</span><br><small class="dim">${rw}</small></div><div class="qbtn">${btn}</div>`;
    w.appendChild(r);
  }
  for (const b of w.querySelectorAll('button')) b.onclick = () => {
    const q = QUESTS.find(x => x.id === b.dataset.q);
    if (b.dataset.a === 'take') { p.quests[q.id] = { n: 0 }; UI.log(`의뢰 [${q.name}]를 수락했습니다.`, 'info'); }
    else { if (!G.map.safe) { UI.log('마을의 경비대장에게 직접 보고하세요.', 'warn'); return; } p.quests[q.id].claimed = true; p.quests[q.id].done = true; p.gold += q.reward.gold; for (const [k, n] of q.reward.items) addItem(p, k, n, 0); UI.log(`의뢰 [${q.name}] 보상을 받았습니다!`, 'rare'); sfx('level_up', 0.4); }
    recalc(p); UI.dirty();
  };
}

// ---------- 캐릭터 생성 ----------
const CREATE = { cls: 'knight', stats: null, bonus: 0, gender: {} };
function createGender(k) { return CREATE.gender[k] || (CLASSES[k].body === 'male' ? 'm' : 'f'); }
function setupCreate() {
  const box = $('#create-classes'); box.innerHTML = '';
  for (const k in CLASSES) {
    const c = CLASSES[k]; const g = createGender(k);
    const b = el('div', 'ccard' + (k === CREATE.cls ? ' on' : ''), `<img class="por" src="${portraitOf(k, g)}"><canvas width="160" height="200" data-cls="${k}"></canvas><b>${c.name}</b><div class="gsel"><span data-g="m" class="${g === 'm' ? 'on' : ''}">남성</span><span data-g="f" class="${g === 'f' ? 'on' : ''}">여성</span></div><small>${c.desc}</small>`);
    b.onclick = () => { if (CREATE.cls !== k) { CREATE.cls = k; CREATE.stats = { ...c.base }; CREATE.bonus = 6; } setupCreate(); };
    for (const s of b.querySelectorAll('.gsel span')) s.onclick = (e) => { e.stopPropagation(); CREATE.gender[k] = s.dataset.g; if (CREATE.cls !== k) { CREATE.cls = k; CREATE.stats = { ...c.base }; CREATE.bonus = 6; } setupCreate(); };
    box.appendChild(b);
  }
  if (!CREATE.stats) { CREATE.stats = { ...CLASSES[CREATE.cls].base }; CREATE.bonus = 6; }
  const st = $('#create-stats'); st.innerHTML = '';
  for (const k of STAT_KEYS) {
    const base = CLASSES[CREATE.cls].base[k];
    const r = el('div', 'crow', `<span>${STAT_NAMES[k]}</span><button data-d="-1">-</button><b>${CREATE.stats[k]}</b><button data-d="1">+</button>`);
    for (const b of r.querySelectorAll('button')) b.onclick = () => {
      const d = +b.dataset.d;
      if (d > 0 && CREATE.bonus > 0 && CREATE.stats[k] < 20) { CREATE.stats[k]++; CREATE.bonus--; }
      if (d < 0 && CREATE.stats[k] > base) { CREATE.stats[k]--; CREATE.bonus++; }
      setupCreate();
    };
    st.appendChild(r);
  }
  st.appendChild(el('div', 'bonusleft', `남은 보너스: ${CREATE.bonus}`));
  drawCreatePreviews();
}
function drawCreatePreviews() {
  for (const c of document.querySelectorAll('#create-classes canvas')) {
    const k = c.dataset.cls, x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    const fake = newPlayer('x', k, CLASSES[k].base, createGender(k));
    const { L, F } = avatarLayers(fake);
    x.save(); x.translate(80, 188); x.scale(2.0, 2.0);
    const hk = hdLook(fake);
    if (hk) drawSprite(x, hk, 'stance', performance.now(), 7, 0, 0, 1); else drawAvatar(x, bodyOf(fake), L, F, 'stance', performance.now(), 7, 0, 0); x.restore();
  }
}

// ---------- 입력 ----------
function setupInput() {
  const c = document.getElementById('game');
  c.addEventListener('mousemove', e => { G.mouse.x = e.clientX / ZOOM; G.mouse.y = e.clientY / ZOOM; updateHover(); });
  c.addEventListener('mousedown', e => {
    if (!G.started || G.p.dead) return; hideCtx(); hideTip();
    if (SND.pendingMusic) { SND.pendingMusic = false; const n = SND.musicName; SND.musicName = null; playMusic(n); }
    G.mouse.down = true; updateHover();
    const p = G.p, h = G.hover;
    if (e.button === 0 || e.button === 2) {
      G.mouse.holdMove = false; p.goal = null;
      if (h && h.mon) { p.target = h.mon; p.pending = null; p.path = []; }
      else if (h && h.item) { p.target = null; p.pending = { kind: 'item', item: h.item }; const t = { x: Math.floor(h.item.x), y: Math.floor(h.item.y) }; p.path = findPath(G.map, p.tx, p.ty, t.x, t.y, 1500, false, occSet(G.map, p)) || []; }
      else if (h && h.npc) { p.target = null; p.pending = { kind: 'npc', npc: h.npc }; p.path = findPath(G.map, p.tx, p.ty, Math.floor(h.npc.x), Math.floor(h.npc.y), 1500, true, occSet(G.map, p)) || []; }
      else if (G.mouse.tile) { p.target = null; p.pending = null; const t = G.mouse.tile; p.goal = t; p.path = findPath(G.map, p.tx, p.ty, t.x, t.y, 2000, false, occSet(G.map, p)) || []; G.mouse.holdMove = true; G.mouse.nextRepath = G.now + 250; }
    }
  });
  window.addEventListener('mouseup', () => { G.mouse.down = false; G.mouse.holdMove = false; });
  c.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    G.keys[e.key] = true;
    if (e.key === 'Alt') e.preventDefault();
    if (!G.started) return;
    const fi = HOT_KEYS.indexOf(e.key);
    const ni = '12345678'.indexOf(e.key);
    const idx = fi >= 0 ? fi : ni;
    if (idx >= 0) { e.preventDefault(); if (!bindHot(idx)) useHot(idx); return; }
    if (/^F[1-4]$/.test(e.key)) { e.preventDefault(); if (e.key === 'F1') UI.toggle('help'); return; }
    const k = e.key.toLowerCase();
    if (e.key === 'Escape') { UI.closeAll(); return; }
    if (G.p.dead) return;
    if (k === 'i') UI.toggle('inv'); else if (k === 'c') UI.toggle('char'); else if (k === 's') UI.toggle('spell'); else if (k === 'q') UI.toggle('quest');
    else if (k === 'h') UI.toggle('help'); else if (k === 'o') UI.toggle('opt'); else if (k === 'z') pickupNearby(); else if (k === 'a') toggleAuto(); else if (k === 'b') UI.toggle('boss'); else if (k === 't') UI.toggle('tele'); else if (k === 'p') UI.toggle('comp'); else if (k === 'l') togglePetLoot();
    else if (k === 'm') $('#minimap').classList.toggle('big');
    else if (e.key === 'Tab') { e.preventDefault(); targetNearest(); }
  });
  window.addEventListener('keyup', e => { G.keys[e.key] = false; });
  window.addEventListener('blur', () => { G.keys = {}; G.mouse.down = false; });
  for (const w of document.querySelectorAll('.win')) makeDraggable(w);
  for (const b of document.querySelectorAll('[data-open]')) b.onclick = () => UI.toggle(b.dataset.open);
  for (const b of document.querySelectorAll('.win .x')) b.onclick = () => UI.toggle(b.closest('.win').id.replace('win-', ''), false);
  document.addEventListener('mousedown', e => { if (!e.target.closest('#ctxmenu')) hideCtx(); });
}
function targetNearest() {
  const p = G.p; let best = null, bd = 12;
  for (const mo of G.map.mons) if (!mo.dead) { const d = tileDist(p, mo); if (d < bd) { bd = d; best = mo; } }
  if (best) p.target = best;
}
function updateHover() {
  if (!G.started) return;
  G.hover = R_pick(G.mouse.x, G.mouse.y);
  const t = toTile(G.mouse.x, G.mouse.y); G.mouse.tile = { x: Math.floor(t.x), y: Math.floor(t.y) };
  const c = document.getElementById('game');
  c.style.cursor = G.hover && G.hover.mon ? 'url(assets/ui/cursor_attack.png) 4 4, crosshair' : G.hover ? 'url(assets/ui/cursor_interact.png) 4 4, pointer' : 'url(assets/ui/cursor_normal.png) 2 2, default';
}
function makeDraggable(w) {
  const t = w.querySelector('.title'); if (!t) return; let sx, sy, ox, oy, on = false;
  t.addEventListener('mousedown', e => { if (e.target.classList.contains('x')) return; on = true; sx = e.clientX; sy = e.clientY; const r = w.getBoundingClientRect(); ox = r.left; oy = r.top; e.preventDefault(); });
  window.addEventListener('mousemove', e => { if (!on) return; w.style.left = (ox + e.clientX - sx) + 'px'; w.style.top = (oy + e.clientY - sy) + 'px'; w.style.right = 'auto'; w.style.bottom = 'auto'; });
  window.addEventListener('mouseup', () => on = false);
}

// ---------- 옵션 ----------
function setupOptions() {
  const w = $('#win-opt .body');
  w.innerHTML = `<label><input type="checkbox" id="o-dmg"> 피해 숫자 표시</label><label><input type="checkbox" id="o-snd"> 효과음</label><label><input type="checkbox" id="o-mus"> 배경 음악</label><label><input type="checkbox" id="o-hdk"> 남성 기사 HD 갑옷 외형 (레벨별 색상)</label>
  <div class="row"><button id="o-admin" onclick="openAdmin()">캐릭터 관리 페이지</button></div><div class="row"><button id="o-save">지금 저장</button><button id="o-out">캐릭터 선택</button><button id="o-del" class="danger">캐릭터 삭제</button></div>`;
  $('#o-dmg').checked = G.opts.dmgNum; $('#o-snd').checked = G.opts.sound; $('#o-mus').checked = G.opts.music;
  $('#o-dmg').onchange = e => G.opts.dmgNum = e.target.checked;
  $('#o-hdk').checked = G.opts.hdKnight !== false; $('#o-hdk').onchange = e => { G.opts.hdKnight = e.target.checked; };
  $('#o-snd').onchange = e => { G.opts.sound = SND.on = e.target.checked; };
  $('#o-mus').onchange = e => { G.opts.music = e.target.checked; if (!e.target.checked) { if (SND.music) SND.music.pause(); } else { const n = SND.musicName; SND.musicName = null; playMusic(n || musicFor(G.map)); } };
  $('#o-save').onclick = () => { saveGame(); UI.log('저장했습니다.', 'info'); };
  $('#o-out').onclick = () => { saveGame(); G.noSave = true; location.reload(); };
  $('#o-del').onclick = () => { if ($('#o-del').dataset.armed) { G.noSave = true; deleteSlot(CUR_SLOT); location.reload(); } else { $('#o-del').dataset.armed = 1; $('#o-del').textContent = '한 번 더 누르면 삭제'; } };
}

// ---------- 메인 루프 ----------
let lastT = 0, popT = 0, musicT = 0;
function loop(ts) {
  const dt = Math.min(50, ts - (lastT || ts)); lastT = ts;
  if (G.started) {
    G.now += dt;
    updateEvents(); autoUpdate(); updateAllies(dt);
    playerUpdate(dt);
    const m = G.map, p = G.p;
    for (const mo of m.mons) { if (mo.dead) continue; if (Math.abs(mo.tx - p.tx) + Math.abs(mo.ty - p.ty) < 40) updateMonster(m, mo, dt); }
    if (m.mons.some(mo => mo.dead && G.now > mo.removeAt)) m.mons = m.mons.filter(mo => !(mo.dead && G.now > mo.removeAt));
    updateFxProj(dt);
    popT += dt; if (popT > 3000) { popT = 0; populate(m, false); }
    musicT += dt; if (musicT > 1000) { musicT = 0; if (G.opts.music) playMusic(musicFor(m)); renderBuffs(); }
    if (G.now - G.lastSave > 30000) saveGame();
    if (m.items.length > 300) m.items.splice(0, m.items.length - 300);
    R_frame(); R_bossArrows(); UI.frame();
    if (UI.open.boss && (G.now | 0) % 1000 < dt) renderBoss();
  }
  requestAnimationFrame(loop);
}

// ---------- 부팅 ----------
const GAME_VER = '8.0';
function bootFail(msg) {
  const t = document.getElementById('loadtxt'); if (!t) return;
  t.innerHTML = '<span style="color:#ff8060">⚠ ' + msg + '</span>';
}
async function boot() {
  try { await bootInner(); }
  catch (e) { console.error(e); if (window.__EC_SHOW) return window.__EC_SHOW(String(e && e.message || e)); bootFail('실행 오류: ' + (e && e.message || e) + '<br>game.js / assets_data.js / index.html 이 같은 폴더(EdelanChronicle)에 있는지 확인하고 Ctrl+F5 로 새로고침하세요.'); }
}
async function bootInner() {
  window.__EC_BOOT = true;
  if (typeof ASSET_DATA === 'undefined') throw new Error('assets_data.js 를 찾을 수 없습니다');
  R_init();
  const paths = [];
  for (const k in ASSET_DATA.spr) paths.push(ASSET_DATA.spr[k].img);
  for (const k in ASSET_DATA.fx) paths.push(ASSET_DATA.fx[k].img);
  for (const k in ASSET_DATA.tiles) paths.push(ASSET_DATA.tiles[k].img);
  paths.push(ASSET_DATA.lootImg, 'assets/ui/icons.webp');
  $('#loadtxt').textContent = `리소스 불러오는 중... 0/${paths.length}`; const t0 = Date.now();
  const lr = await loadAll(paths, (d, n) => { $('#loadbar').style.width = (100 * d / n) + '%'; const sec = Math.round((Date.now() - t0) / 1000); $('#loadtxt').textContent = `리소스 불러오는 중... ${d}/${n}` + (sec > 20 ? ` · 처음 한 번만 오래 걸려요(${sec}초)` : ''); });
  if (lr.fail >= lr.total * 0.5) throw new Error(`그림 파일 ${lr.fail}/${lr.total}개를 받지 못했습니다. 인터넷 연결을 확인하고 새로고침(F5) 해 주세요`);
  if (lr.fail) console.warn('일부 그림 로드 실패', LOAD_FAIL);
  G.maps = buildWorld();
  $('#loading').classList.add('hidden');
  setupInput(); setupOptions();
  $('#title').classList.remove('hidden'); renderSlots();
  $('#btn-new').onclick = () => {
    if (freeSlot() < 0) { $('#slot-msg').textContent = `캐릭터는 최대 ${SLOT_MAX}개까지 만들 수 있습니다. 하나를 지운 뒤 만들어 주세요.`; return; }
    $('#title').classList.add('hidden'); $('#create').classList.remove('hidden'); setupCreate();
  };
  $('#btn-start').onclick = () => {
    const name = ($('#cname').value || '').trim() || '모험가';
    const slot = freeSlot(); if (slot < 0) return;
    const p = newPlayer(name.slice(0, 12), CREATE.cls, CREATE.stats, createGender(CREATE.cls));
    // 공개판 새 캐릭터 시작 선물: 골드 1,000,000 · 영웅/펫 소환권 각 100장 (compInit 이 나머지 칸을 채운다)
    p.gold = 1000000; p.comp = Object.assign(p.comp || {}, { tix: { hero: 100, pet: 100 } });
    CUR_SLOT = slot;
    $('#create').classList.add('hidden'); $('#hud').classList.remove('hidden');
    startGame(p, true); saveGame(true); UI.dirty(); // 만들자마자 바로 저장
  };
  $('#btn-revive').onclick = () => { $('#death').classList.add('hidden'); revive(); };
  setInterval(() => { if (!$('#create').classList.contains('hidden')) drawCreatePreviews(); }, 120);
  requestAnimationFrame(loop);
  window.__EC_READY = true;
}
// 페이지 load 이벤트를 기다리지 않고 바로 시작 (배경 그림 등이 늦어도 멈추지 않게)
if (!window.ADMIN_PAGE) setTimeout(boot, 0);
// 관리 페이지에서 저장하면 게임을 다시 불러옴
window.addEventListener('storage', e => { if (e.key === 'edelan_admin_stamp' && !window.ADMIN_PAGE && G.started) { G.noSave = true; location.reload(); } });
function playSlot(i) {
  const s = loadSave(i); if (!s) return;
  CUR_SLOT = i; try { localStorage.setItem(slotKey(i) + '_bak', JSON.stringify(s)); } catch (e) { }
  Object.assign(G.opts, s.opts || {}); SND.on = G.opts.sound;
  const p = Object.assign({}, s); p.buffs = {};
  $('#title').classList.add('hidden'); $('#hud').classList.remove('hidden');
  startGame(p, false); saveGame(true); setupOptions(); UI.dirty();
}
function renderSlots() {
  const box = $('#slots'); if (!box) return; box.innerHTML = '';
  const list = listSlots(), last = lastSlot();
  list.forEach((s, i) => {
    if (!s) return;
    const row = document.createElement('div'); row.className = 'cslot' + (i === last ? ' last' : '');
    const when = s.savedAt ? new Date(s.savedAt).toLocaleString() : '';
    row.innerHTML = `<img src="${portraitOf(s.cls, s.gender)}"><div class="si"><b>${String(s.name).replace(/[<>&]/g, '')}</b> <span>${CLASSES[s.cls] ? CLASSES[s.cls].name : s.cls} Lv${s.lvl}</span><br><small>${when}</small></div>`;
    const go = document.createElement('button'); go.textContent = '접속'; go.onclick = () => playSlot(i);
    const del = document.createElement('button'); del.className = 'del'; del.textContent = '삭제';
    del.onclick = () => { if (del.dataset.armed) { deleteSlot(i); renderSlots(); } else { del.dataset.armed = 1; del.textContent = '한 번 더'; } };
    row.ondblclick = () => playSlot(i);
    row.appendChild(go); row.appendChild(del); box.appendChild(row);
  });
  if (!list.some(Boolean)) box.innerHTML = '<div class="slot-empty">저장된 캐릭터가 없습니다. 새 캐릭터를 만들어 주세요.</div>';
  $('#slot-msg').textContent = '';
}
// 창을 닫거나 다른 창으로 바꿀 때도 저장
window.addEventListener('beforeunload', () => { if (G.started) saveGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.started) saveGame(); });
function openAdmin() { saveGame(); window.open('admin.html', 'edelan_admin'); }

// ============================================================
//  동료 시스템: 동료 영웅(최대 3명 동행) + 펫(1마리 동행)
//  - 소환(뽑기): 11등급 F~UX, 천장(100회 내 S 이상 보장)
//  - 펫 길들이기: 길들임의 목줄로 약해진 몬스터를 펫으로
//  - 동료 전용 장비, 스탯 강화 비약/사료, 정수 상점
// ============================================================
const GRADES = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'EX', 'UX'];
const GRADE_P = [25, 21, 18, 15, 10, 6, 3, 1.3, 0.5, 0.15, 0.05];          // 소환 확률(%)
const TAME_P = [40, 25, 15, 10, 6, 3, 1, 0, 0, 0, 0];                       // 길들이기 등급 확률
const GRADE_M = [1, 1.15, 1.3, 1.5, 1.75, 2.05, 2.45, 2.95, 3.6, 4.5, 6];  // 능력 배율
const GRADE_COL = ['#8a8a8a', '#b0b0b0', '#9fd08f', '#7fc0ff', '#6f8fff', '#c08fff', '#ffd060', '#ffa040', '#ff6060', '#ff60d0', '#ffffff'];
const ESSENCE = [1, 2, 3, 5, 8, 12, 20, 35, 60, 100, 200];
const S_IDX = 6, ROSTER_CAP = 300, PITY = 100, TICKET_GOLD = 30000;
const HERO_MAX = 3, PET_MAX = 1;

const HERO_CLS = {
  knight:  { noun: '기사', hp: 62, atk: [4, 9], def: 5, int: 1100, range: 1, taunt: true },
  elf:     { noun: '궁수', hp: 42, atk: [3, 8], def: 2, int: 1150, range: 6, proj: 'arrows' },
  wizard:  { noun: '마법사', hp: 36, atk: [5, 11], def: 1, int: 1500, range: 6, proj: 'plasmaball', healer: true },
  darkelf: { noun: '암살자', hp: 46, atk: [4, 10], def: 2, int: 900, range: 1, crit: 0.2 },
};
const HERO_TITLE = ['견습', '견습', '견습', '숙련', '숙련', '정예', '정예', '영웅', '영웅', '전설의', '신화의'];
const HERO_NAMES = { m: ['카일런', '로웬', '테오드', '바르칸', '시온', '레이크', '다리온', '에반', '호크', '루가', '베인', '아슬란', '케인', '올리번', '제노', '하르트', '이안', '레오릭'],
  f: ['세릴', '아이린', '리아나', '엘라', '나디아', '미렐', '시엔나', '로제', '카트린', '베로니', '유나', '하린', '이졸데', '셀레네', '아델', '리엔', '소피아', '라일라'] };
// 펫 종족: 등급 구간별 (spr, 이름, 배율, 원거리)
const PET_SPECIES = [
  [['hd_wolf', '회색 늑대', 0.7], ['hd_wolf_brown', '갈색 늑대', 0.72], ['slime', '말랑 슬라임', 0.9], ['spider', '동굴 거미', 0.85], ['antlion_small', '들개미', 1]],
  [['hd_wolf_black', '흑랑', 0.76], ['werebear', '웨어베어', 0.9], ['spider_large', '독거미', 0.85], ['wyvern_water', '물빛 와이번', 0.8, 1], ['orc', '오크 전사', 0.95]],
  [['hd_wolf_red', '붉은 늑대', 0.8], ['hd_wolf_arctic', '설원 늑대', 0.8], ['werebear_w', '설원 곰', 0.95], ['spider_giant', '거대 거미', 0.85], ['troll', '트롤', 0.85]],
  [['wyvern', '와이번', 0.85, 1], ['wyvern_air', '바람 와이번', 0.85, 1], ['wyvern_fire', '어린 화룡', 0.85, 1], ['minotaur', '미노타우로스', 0.9]],
  [['demon', '심연의 마수', 0.9, 1], ['wyvern_fire', '황금 화룡', 1.05, 1, 'sepia(1) saturate(3) hue-rotate(5deg) brightness(1.3)'], ['wyvern_air', '서리비룡', 1.05, 1, 'hue-rotate(170deg) saturate(1.4) brightness(1.2)']],
];
const petTier = gi => gi <= 2 ? 0 : gi <= 4 ? 1 : gi <= 6 ? 2 : gi <= 8 ? 3 : 4;

// ---------- 아이템 ----------
const CG_T = [['견습', 2000], ['숙련', 8000], ['정예', 30000], ['전설', 120000], ['신화', 500000]];
const CG_V = { hw: [3, 7, 13, 22, 35], ha: [3, 6, 10, 16, 25], hah: [20, 50, 100, 180, 300], hc: [3, 6, 10, 15, 22], pc: [3, 7, 13, 22, 35], pa: [3, 6, 10, 16, 25] };
CG_T.forEach(([t, pr], i) => {
  const n = i + 1, tier = Math.min(5, i + 1);
  ITEMS['hw' + n] = { name: `${t} 영웅의 검`, type: 'cgear', slot: 'hw', who: 'hero', atk: CG_V.hw[i], price: pr, tier, icon: 'sword', color: '#e0c070', desc: `동료 영웅 전용 무기. 공격력 +${CG_V.hw[i]}` };
  ITEMS['ha' + n] = { name: `${t} 영웅의 갑옷`, type: 'cgear', slot: 'ha', who: 'hero', def: CG_V.ha[i], hp: CG_V.hah[i], price: pr, tier, icon: 'plate', color: '#c0c8d0', desc: `동료 영웅 전용 갑옷. 방어 +${CG_V.ha[i]}, HP +${CG_V.hah[i]}` };
  ITEMS['hc' + n] = { name: `${t} 영웅의 부적`, type: 'cgear', slot: 'hc', who: 'hero', pct: CG_V.hc[i], price: pr, tier, icon: 'amulet', color: '#a0e0ff', desc: `동료 영웅 전용 장신구. 공격력·HP +${CG_V.hc[i]}%` };
  ITEMS['pc' + n] = { name: `${t} 펫 목걸이`, type: 'cgear', slot: 'pc', who: 'pet', atk: CG_V.pc[i], price: pr, tier, icon: 'amulet', color: '#ffd080', desc: `펫 전용. 공격력 +${CG_V.pc[i]}` };
  ITEMS['pa' + n] = { name: `${t} 펫 갑옷`, type: 'cgear', slot: 'pa', who: 'pet', def: CG_V.pa[i], hp: CG_V.hah[i], price: pr, tier, icon: 'armor', color: '#b0b0b0', desc: `펫 전용. 방어 +${CG_V.pa[i]}, HP +${CG_V.hah[i]}` };
});
Object.assign(ITEMS, {
  h_atk: { name: '영웅 근력의 비약', type: 'cmat', who: 'hero', stat: 'atk', price: 5000, stack: true, icon: 'potion', color: '#ff7050', desc: '동료 영웅 공격력 +4% (최대 50회)' },
  h_hp:  { name: '영웅 생명의 비약', type: 'cmat', who: 'hero', stat: 'hp', price: 5000, stack: true, icon: 'potion', color: '#ff4060', desc: '동료 영웅 최대 HP +5% (최대 50회)' },
  h_def: { name: '영웅 수호의 비약', type: 'cmat', who: 'hero', stat: 'def', price: 5000, stack: true, icon: 'potion', color: '#60a0ff', desc: '동료 영웅 방어 +3 (최대 50회)' },
  h_exp: { name: '영웅 경험의 서', type: 'cmat', who: 'hero', stat: 'exp', price: 8000, stack: true, icon: 'scroll', color: '#ffe080', desc: '동료 영웅 레벨 +1 (플레이어 레벨+5까지)' },
  p_atk: { name: '펫 근력 사료', type: 'cmat', who: 'pet', stat: 'atk', price: 4000, stack: true, icon: 'potion', color: '#ffa040', desc: '펫 공격력 +4% (최대 50회)' },
  p_hp:  { name: '펫 생명 사료', type: 'cmat', who: 'pet', stat: 'hp', price: 4000, stack: true, icon: 'potion', color: '#ff6080', desc: '펫 최대 HP +5% (최대 50회)' },
  p_def: { name: '펫 강철 사료', type: 'cmat', who: 'pet', stat: 'def', price: 4000, stack: true, icon: 'potion', color: '#80b0ff', desc: '펫 방어 +3 (최대 50회)' },
  p_exp: { name: '펫 성장 간식', type: 'cmat', who: 'pet', stat: 'exp', price: 6000, stack: true, icon: 'scroll', color: '#ffe0a0', desc: '펫 레벨 +1 (플레이어 레벨+5까지)' },
  tame_collar: { name: '길들임의 목줄', type: 'tame', price: 3000, stack: true, icon: 'amulet', color: '#d0a060', desc: 'HP가 40% 이하로 약해진 몬스터(보스 제외)에게 사용해 펫으로 길들입니다. 대상: 현재 목표 또는 3칸 안의 몬스터' },
});
SHOPS.grocer.push('tame_collar', 'h_atk', 'h_hp', 'h_def', 'p_atk', 'p_hp', 'p_def', 'hw1', 'ha1', 'hc1', 'pc1', 'pa1');
SHOPS.smith.push('hw2', 'ha2', 'hc2', 'pc2', 'pa2');
BM_CATS.push(['comp', '동료']);
{ const _bc = bmCat; bmCat = function (key) { const d = ITEMS[key]; return (d.type === 'cgear' || d.type === 'cmat' || d.type === 'tame') ? 'comp' : _bc(key); }; }
// 드랍 추가
for (const [k, d] of Object.entries(MONS)) {
  if (!d.drops) continue;
  if (d.boss) d.drops.push(['h_exp', 0.5], ['p_exp', 0.5], [['hw4', 'ha4', 'hc4', 'pc4', 'pa4'][d.lvl % 5], 0.15], [['hw5', 'ha5', 'hc5', 'pc5', 'pa5'][d.lvl % 5], 0.03]);
  else if (d.lvl >= 12) { d.drops.push([['h_atk', 'h_hp', 'h_def', 'p_atk', 'p_hp', 'p_def'][d.lvl % 6], 0.008]); d.drops.push([['hw2', 'ha2', 'hc2', 'pc2', 'pa2', 'hw3', 'ha3', 'hc3', 'pc3', 'pa3'][d.lvl % 10], d.lvl >= 25 ? 0.004 : 0.002]); }
}

// ---------- 데이터 ----------
function compInit(p) {
  const c = p.comp = p.comp || {};
  c.heroes = c.heroes || []; c.pets = c.pets || []; c.act = c.act || { h: [], p: [] };
  c.tix = c.tix || { hero: 0, pet: 0 }; c.pity = c.pity || { hero: 0, pet: 0 }; c.ess = c.ess || 0;
  c.nid = c.nid || 1; c.autoRel = c.autoRel === undefined ? 1 : c.autoRel; c.mode = c.mode || 'aggr'; c.petLoot = c.petLoot === undefined ? true : c.petLoot;
  c.ev1 = !!c.ev1; c.tix.uxh = c.tix.uxh || 0; c.tix.uxp = c.tix.uxp || 0; c.autoMerge = c.autoMerge === undefined ? true : c.autoMerge;
  for (const a of [...c.heroes, ...c.pets]) { a.star = a.star || 1; if (!a.key) a.key = compKey(a); }
}
function compKey(a) { return a.kind === 'hero' ? `h${a.gi}${a.cls}${a.g}${a.name.split(' ').pop()}` : `p${a.gi}${a.sp.spr}${a.sp.name}`; }
const stars = a => '★'.repeat(a.star || 1);
function compNew(p, kind, gi, opt) {
  const c = p.comp, id = c.nid++;
  const lvl = Math.max(1, Math.floor(p.lvl * 0.7));
  if (kind === 'hero') {
    const cls = opt && opt.cls || pick(Object.keys(HERO_CLS)), g = opt && opt.g || (R() < 0.5 ? 'm' : 'f');
    const ci = Object.keys(HERO_CLS).indexOf(cls), nm = HERO_NAMES[g][(gi * 4 + ci + (g === 'f' ? 7 : 0)) % HERO_NAMES[g].length];
    const h = { id, kind, cls, g, gi, star: 1, name: `${HERO_TITLE[gi]} ${HERO_CLS[cls].noun} ${nm}`, lvl, exp: 0, up: { atk: 0, hp: 0, def: 0 }, eq: {} }; h.key = compKey(h); return h;
  }
  let sp = opt && opt.sp; if (!sp) { const s = pick(PET_SPECIES[petTier(gi)]); sp = { spr: s[0], name: s[1], sc: s[2], ranged: !!s[3], tint: s[4] }; }
  const pre = gi >= 10 ? '신화의 ' : gi >= 9 ? '전설의 ' : '';
  const o = { id, kind, gi, sp, star: 1, name: pre + sp.name, lvl, exp: 0, up: { atk: 0, hp: 0, def: 0 }, eq: {} }; o.key = compKey(o); return o;
}
function pick(a) { return a[Math.floor(R() * a.length)]; }
function rollGrade(table) { let r = R() * table.reduce((a, b) => a + b, 0); for (let i = 0; i < table.length; i++) { r -= table[i]; if (r < 0) return i; } return 0; }

function compStats(a) {
  const b = a.kind === 'hero' ? HERO_CLS[a.cls] : { hp: 50, atk: [4, 9], def: 2, int: 1100, range: a.sp.ranged ? 5 : 1, proj: a.sp.ranged ? 'spark_orange' : null };
  const sm = 1 + ((a.star || 1) - 1) * 0.12;
  const gm = GRADE_M[a.gi] * sm, gmA = 1 + (gm - 1) * 0.75, f = 1 + (a.lvl - 1) * 0.11;
  let atkB = 0, defB = 0, hpB = 0, pct = 0;
  for (const s in a.eq) { const d = ITEMS[a.eq[s].key]; if (!d) continue; atkB += d.atk || 0; defB += d.def || 0; hpB += d.hp || 0; pct += d.pct || 0; }
  const am = (1 + a.up.atk * 0.04) * (1 + pct / 100), hm = (1 + a.up.hp * 0.05) * (1 + pct / 100);
  const maxHp = Math.round((b.hp * f * gm + hpB) * hm);
  const atk = [Math.round((b.atk[0] * f * gmA + atkB) * am), Math.round((b.atk[1] * f * gmA + atkB) * am)];
  const def = Math.round((b.def + a.lvl * 0.2) * gm + defB + a.up.def * 3);
  return { maxHp, atk, def, int: b.int, range: b.range, proj: b.proj, taunt: b.taunt, crit: b.crit || 0, healer: b.healer, cp: Math.round(maxHp / 4 + (atk[0] + atk[1]) * 2 + def * 3) };
}
const compNeed = l => Math.round(40 * Math.pow(l, 1.7));
function compGainExp(a, amt) {
  const cap = Math.min(99, G.p.lvl + 5); if (a.lvl >= cap) return;
  a.exp += amt;
  while (a.lvl < cap && a.exp >= compNeed(a.lvl)) { a.exp -= compNeed(a.lvl); a.lvl++; const e = G.allies.find(x => x.ref === a); if (e) { compSync(e, true); spawnFx('sparkle', e.x, e.y, { follow: e, dur: 900 }); } msg(`[동료] ${a.name} 레벨 ${a.lvl} 달성!`, 'rare'); }
}

// ---------- 소환 ----------
function compDraw(kind, n, ux) {
  const p = G.p, c = p.comp; n = Math.min(n, c.tix[ux || kind]); if (n <= 0) { msg('소환권이 부족합니다.', 'warn'); return null; }
  const res = { kind, n, cnt: new Array(11).fill(0), best: [], ess: 0, merged: 0 };
  for (let i = 0; i < n; i++) {
    let gi;
    if (ux) { c.tix[ux]--; gi = 10; } else { c.tix[kind]--; c.pity[kind]++; gi = rollGrade(GRADE_P); }
    if (c.pity[kind] >= PITY && gi < S_IDX) gi = S_IDX + rollGrade(GRADE_P.slice(S_IDX));
    if (gi >= S_IDX) c.pity[kind] = 0;
    res.cnt[gi]++;
    const list = kind === 'hero' ? c.heroes : c.pets;
    if (gi < c.autoRel && !ux) { c.ess += ESSENCE[gi]; res.ess += ESSENCE[gi]; continue; }
    const obj = compNew(p, kind, gi);
    if (c.autoMerge) { const same = list.filter(x => x.key === obj.key && x.star < 10).sort((x, y) => y.star - x.star)[0]; if (same) { same.star++; res.merged++; if (n <= 10 || gi >= 5) res.best.push(same); const e = G.allies.find(x => x.ref === same); if (e) compSync(e, false); continue; } }
    if (list.length >= ROSTER_CAP) {
      const act = kind === 'hero' ? c.act.h : c.act.p; let lo = -1;
      for (let j = 0; j < list.length; j++) if (!act.includes(list[j].id) && (lo < 0 || list[j].gi < list[lo].gi)) lo = j;
      if (lo < 0 || list[lo].gi >= gi) { c.ess += ESSENCE[gi]; res.ess += ESSENCE[gi]; continue; }
      c.ess += ESSENCE[list[lo].gi]; res.ess += ESSENCE[list[lo].gi]; list.splice(lo, 1);
    }
    list.push(obj); if (gi >= 5 || n <= 10) res.best.push(obj);
  }
  res.best = [...new Set(res.best)].sort((a, b) => b.gi - a.gi || b.star - a.star);
  const top = res.best[0]; if (top && top.gi >= S_IDX) { msg(`[소환] ★${GRADES[top.gi]}★ ${top.name} 획득!`, 'level'); sfx('level_up', 0.6); }
  saveGame(); return res;
}
function compRelease(kind, ids) {
  const c = G.p.comp, list = kind === 'hero' ? c.heroes : c.pets, act = kind === 'hero' ? c.act.h : c.act.p; let e = 0, n = 0;
  for (let j = list.length - 1; j >= 0; j--) {
    const a = list[j]; if (!ids.includes(a.id) || act.includes(a.id)) continue;
    for (const s in a.eq) addItem(G.p, a.eq[s].key, 1, a.eq[s].ench || 0, true);
    e += String(a.key).startsWith('x_') ? 0 : ESSENCE[a.gi]; n++; list.splice(j, 1); // 계약서 동료(key x_*)는 다시 부를 수 있으므로 정수를 주지 않는다
  }
  c.ess += e; if (n) msg(`동료 ${n}명을 떠나보내고 정수 ${e}개를 얻었습니다.`, 'info'); UI.dirty(); saveGame();
}

function compMerge(a) {
  const c = G.p.comp, list = a.kind === 'hero' ? c.heroes : c.pets, act = a.kind === 'hero' ? c.act.h : c.act.p;
  if (a.star >= 10) { msg('이미 최대 10성입니다.', 'warn'); return; }
  const dup = list.filter(x => x !== a && x.key === a.key && !act.includes(x.id)).sort((x, y) => x.star - y.star || x.lvl - y.lvl)[0];
  if (!dup) { msg('합성할 같은 동료가 없습니다.', 'warn'); return; }
  for (const s in dup.eq) addItem(G.p, dup.eq[s].key, 1, dup.eq[s].ench || 0, true);
  list.splice(list.indexOf(dup), 1); a.star = Math.min(10, a.star + 1); if (dup.lvl > a.lvl) { a.lvl = dup.lvl; a.exp = 0; }
  const e = G.allies.find(x => x.ref === a); if (e) { compSync(e, false); spawnFx('hd_level_up', e.x, e.y, { follow: e }); }
  msg(`[합성] ${a.name} ${a.star}성 달성!`, 'rare'); sfx('level_up', 0.5); UI.dirty(); saveGame();
}
function compMergeAll(kind) {
  const c = G.p.comp, list = kind === 'hero' ? c.heroes : c.pets; let n = 0;
  const keys = [...new Set(list.map(x => x.key))];
  for (const k of keys) { for (;;) { const g = list.filter(x => x.key === k).sort((x, y) => y.star - x.star || y.lvl - x.lvl); const act = kind === 'hero' ? c.act.h : c.act.p; if (g.length < 2 || g[0].star >= 10 || !g.slice(1).some(x => !act.includes(x.id))) break; const before = list.length; compMerge(g[0]); if (list.length === before) break; n++; } }
  msg(n ? `일괄 합성 ${n}회 완료` : '합성할 중복 동료가 없습니다.', 'info');
}

// ---------- 길들이기 ----------
function compTame(p, it) {
  const m = G.map; if (m.safe) { msg('마을에서는 길들일 수 없습니다.', 'warn'); return; }
  let tg = p.target && !p.target.dead && tileDist(p, p.target) <= 3 ? p.target : null;
  if (!tg) { let bd = 4; for (const mo of m.mons) if (!mo.dead && !mo.boss) { const d = tileDist(p, mo); if (d < bd) { bd = d; tg = mo; } } }
  if (!tg) { msg('주변에 길들일 몬스터가 없습니다.', 'warn'); return; }
  const d = tg.def;
  if (tg.boss || d.still) { msg('그 대상은 길들일 수 없습니다.', 'warn'); return; }
  if (tg.hp > tg.maxHp * 0.4) { msg(`${d.name}의 기세가 아직 너무 강합니다. (HP 40% 이하로)`, 'warn'); return; }
  removeItem(p, it, 1);
  const ch = clamp(0.45 + (p.lvl - d.lvl) * 0.02 + (p.d.st.CHA - 10) * 0.02, 0.1, 0.9);
  if (R() >= ch) { msg(`${d.name}이(가) 목줄을 뿌리쳤습니다!`, 'warn'); tg.target = p; return; }
  const c = p.comp;
  if (c.pets.length >= ROSTER_CAP) { msg('펫 보관함이 가득 찼습니다.', 'warn'); return; }
  const gi = rollGrade(TAME_P);
  const pet = compNew(p, 'pet', gi, { sp: { spr: d.spr, name: d.name, sc: Math.min(1.1, d.sc || 1), ranged: !!d.ranged, tint: d.tint } });
  pet.lvl = Math.max(1, Math.min(d.lvl, p.lvl)); pet.tamed = true;
  c.pets.push(pet);
  tg.dead = true; tg.hp = 0; tg.removeAt = G.now; if (p.target === tg) p.target = null;
  spawnFx('sparkle', tg.x, tg.y, { dur: 1200 }); spawnFx('heal', tg.x, tg.y);
  msg(`${d.name}을(를) 길들였습니다! 등급 [${GRADES[gi]}] (동료 창 P)`, 'rare'); sfx('level_up', 0.5);
  if (!c.act.p.length) { c.act.p.push(pet.id); compPlace(); }
  UI.dirty(); saveGame();
}
function compUseItem(p, it) {
  const d = ITEMS[it.key];
  if (d.type === 'tame') return compTame(p, it);
  COMP_UI.tab = d.who === 'pet' ? 'pet' : 'hero'; COMP_UI.hint = `${d.name}: 대상 동료를 선택한 뒤 [${d.type === 'cgear' ? '장착' : '사용'}]을 누르세요.`;
  UI.toggle('comp', true);
}
function compApply(a, it) {
  const p = G.p, d = ITEMS[it.key]; if (d.who !== a.kind) { msg('대상에게 쓸 수 없는 아이템입니다.', 'warn'); return; }
  if (d.type === 'cgear') {
    const old = a.eq[d.slot]; removeItem(p, it, 1); a.eq[d.slot] = { key: it.key, ench: it.ench || 0 };
    if (old) addItem(p, old.key, 1, old.ench || 0, true);
    msg(`${a.name}에게 ${d.name}을(를) 장착했습니다.`, 'info');
  } else if (d.type === 'cmat') {
    if (d.stat === 'exp') { const cap = Math.min(99, p.lvl + 5); if (a.lvl >= cap) { msg('플레이어 레벨+5까지만 올릴 수 있습니다.', 'warn'); return; } removeItem(p, it, 1); a.exp = 0; a.lvl++; msg(`${a.name} 레벨 ${a.lvl}!`, 'rare'); }
    else { if (a.up[d.stat] >= 50) { msg('더 이상 강화할 수 없습니다.', 'warn'); return; } removeItem(p, it, 1); a.up[d.stat]++; msg(`${a.name}: ${d.desc.split(' (')[0]} (${a.up[d.stat]}/50)`, 'info'); }
  }
  const e = G.allies.find(x => x.ref === a); if (e) compSync(e, false);
  UI.dirty(); saveGame();
}
function compUnequip(a, slot) { const o = a.eq[slot]; if (!o) return; addItem(G.p, o.key, 1, o.ench || 0, true); delete a.eq[slot]; const e = G.allies.find(x => x.ref === a); if (e) compSync(e, false); UI.dirty(); saveGame(); }
function compToggle(a) {
  const c = G.p.comp, act = a.kind === 'hero' ? c.act.h : c.act.p, max = a.kind === 'hero' ? HERO_MAX : PET_MAX;
  const i = act.indexOf(a.id);
  if (i >= 0) act.splice(i, 1);
  else { if (act.length >= max) { if (max === 1) act.length = 0; else { msg(`동행은 최대 ${max}명입니다.`, 'warn'); return; } } act.push(a.id); }
  compPlace(); UI.dirty(); saveGame();
}

// ---------- 런타임 개체 ----------
G.allies = [];
let ALLY_UID = 900000;
function compFind(id, kind) { const c = G.p.comp; return (kind === 'hero' ? c.heroes : c.pets).find(a => a.id === id); }
function compSync(e, heal) {
  const s = compStats(e.ref); const f = e.maxHp ? e.hp / e.maxHp : 1;
  e.st = s; e.maxHp = s.maxHp; e.hp = heal ? s.maxHp : Math.max(1, Math.round(s.maxHp * f)); e.taunt = s.taunt;
}
function compPlace() {
  const p = G.p, m = G.map; if (!p || !m || !p.comp) return;
  const old = new Map(G.allies.map(e => [e.ref, e])); G.allies = [];
  const refs = [...p.comp.act.h.map(id => compFind(id, 'hero')), ...p.comp.act.p.map(id => compFind(id, 'pet'))].filter(Boolean);
  refs.forEach((a, i) => {
    let e = old.get(a);
    if (!e) {
      e = { isAlly: true, ref: a, uid: ALLY_UID++, dir: 7, path: [], moving: false, action: 'idle', actT: 0, target: null, nextAtk: 0, dead: false, hp: 0, maxHp: 0, healT: 0 };
      if (a.kind === 'pet') e.sprKey = 'en_' + a.sp.spr;
      else {
        const fake = newPlayer(a.name, a.cls, CLASSES[a.cls].base, a.g); fake.lvl = a.lvl; e.fake = fake; e.layers = avatarLayers(fake);
        if (a.cls === 'knight' && a.g === 'm') { const col = a.gi >= 9 ? '_gold' : a.gi >= 7 ? '_black' : a.gi >= 6 ? '_red' : a.gi >= 4 ? '_green' : ''; if (ASSET_DATA.spr['en_hd_knight' + col]) e.sprKey = 'en_hd_knight' + col; }
      }
      compSync(e, true);
    }
    e.dead = false; e.target = null; e.path = []; e.moving = false; e.action = 'idle';
    const spot = compSpot(m, p, i); placeEnt(e, spot.x + 0.5, spot.y + 0.5);
    if (m.safe) e.hp = e.maxHp;
    G.allies.push(e);
  });
}
function compSpot(m, p, i) {
  const offs = [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [0, 2], [-2, 0], [0, -2], [2, 2], [-2, 2]];
  for (let k = 0; k < offs.length; k++) { const o = offs[(k + i) % offs.length]; const x = p.tx + o[0], y = p.ty + o[1]; if (inMap(m, x, y) && !blocked(m, x, y) && !tileOccupied(m, x, y, null)) return { x, y }; }
  return { x: p.tx, y: p.ty };
}
function allyValidTarget(m, mo) { return mo && !mo.dead && m.mons.includes(mo); }
function updateAllies(dt) {
  const p = G.p, m = G.map, t = G.now; if (!p || !G.allies.length) return;
  G.allies.forEach((a, idx) => {
    if (a.dead) { if (t >= a.reviveAt && !p.dead) { a.dead = false; a.hp = Math.round(a.maxHp * 0.5); const s = compSpot(m, p, idx); placeEnt(a, s.x + 0.5, s.y + 0.5); a.action = 'idle'; spawnFx('heal', a.x, a.y, { follow: a }); } return; }
    // 회복
    a.regenT = (a.regenT || 0) + dt;
    if (a.regenT >= 1000) { a.regenT -= 1000; const calm = !a.target && t - (a.hurtT || 0) > 3000; a.hp = Math.min(a.maxHp, a.hp + Math.ceil(a.maxHp * (m.safe ? 0.2 : calm ? 0.03 : 0.006))); }
    advanceStep(a, dt); if (a.moving) return;
    if (a.action !== 'idle' && a.action !== 'walk') {
      if (a.hitAt && t >= a.hitAt && !a.hitDone) { a.hitDone = true; a.onHit && a.onHit(); }
      if (t < a.actT + a.actDur) return; a.action = 'idle'; a.onHit = null;
    }
    const dp = tileDist(a, p);
    if (dp > 18 || p.dead && dp > 3) { if (!p.dead) { const s = compSpot(m, p, idx); placeEnt(a, s.x + 0.5, s.y + 0.5); a.target = null; } return; }
    // 치유(마법사 영웅)
    if (a.st.healer && t >= a.healT && !m.safe) {
      const party = [p, ...G.allies.filter(x => !x.dead)]; const low = party.filter(x => x.hp < x.maxHp * 0.55 && tileDist(a, x) <= 7).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
      if (low) { const h = Math.round((a.st.atk[0] + a.st.atk[1]) * 1.6); low.hp = Math.min(low.maxHp, low.hp + h); floater(low, '+' + h, '#7f7'); spawnFx('heal', low.x, low.y, { follow: low }); a.healT = t + 6000; faceTo(a, low); a.action = 'cast'; a.actT = t; a.actDur = 400; a.hitAt = 0; if (low === p) UI.dirtyBars(); return; }
    }
    // 목표
    if (a.target && (!allyValidTarget(m, a.target) || tileDist(a.target, p) > 12)) a.target = null;
    if (!a.target && !m.safe && !p.dead && t >= (a.scanT || 0)) {
      a.scanT = t + 300; let best = null, bd = 99;
      const pt = p.target && allyValidTarget(m, p.target) ? p.target : null;
      for (const mo of m.mons) {
        if (mo.dead || mo.def.still && !mo.target) continue;
        const threat = mo.target === p || (mo.target && mo.target.isAlly);
        const dpl = tileDist(mo, p); if (dpl > 9) continue;
        if (!(threat || mo === pt || (p.comp.mode === 'aggr' && dpl <= 6))) continue;
        const d = tileDist(a, mo) - (threat ? 2 : 0) - (mo === pt ? 3 : 0); if (d < bd) { bd = d; best = mo; }
      }
      a.target = best;
    }
    // 펫 자동 줍기: 싸울 대상이 없거나 아이템이 바로 옆이면 주워서 주인 가방에 넣음
    if (a.ref.kind === 'pet' && p.comp.petLoot && !p.dead && petLoot(a, m, p, idx)) return;
    const tg = a.target;
    if (tg) {
      const rng = a.st.range; const inR = rng > 1 ? tileDist(a, tg) <= rng && los(m, a.tx, a.ty, tg.tx, tg.ty) : cheb(a, tg) <= 1;
      if (inR) { if (t >= a.nextAtk) allyAttack(a, tg); else faceTo(a, tg); return; }
      if (!a.path.length || t >= (a.repathT || 0)) { a.path = findPath(m, a.tx, a.ty, tg.tx, tg.ty, 600, true, occSet(m, a)) || []; a.repathT = t + 500; }
    } else if (cheb(a, p) > 2) {
      if (!a.path.length || t >= (a.repathT || 0)) { const s = compSpot(m, p, idx); a.path = findPath(m, a.tx, a.ty, s.x, s.y, 600, true, occSet(m, a)) || []; a.repathT = t + 400; }
    } else a.path = [];
    if (a.path.length && stepAlongPath(a, m, a.ref.kind === 'pet' ? 300 : 340)) a.action = 'walk'; else a.action = 'idle';
  });
}
function petLoot(a, m, p, idx) {
  const t = G.now;
  if (a.lootIt && (!m.items.includes(a.lootIt) || a.lootIt.petSkip || t > a.lootUntil)) { if (a.lootIt && t > a.lootUntil) a.lootIt.petSkip = true; a.lootIt = null; }
  if (!a.lootIt && t >= (a.lootScanT || 0)) {
    a.lootScanT = t + 400; let best = null, bd = 99;
    for (const it of m.items) {
      if (it.petSkip || it.own) continue;
      const dpl = Math.hypot(it.x - p.x, it.y - p.y); if (dpl > 9) continue;
      const da = Math.hypot(it.x - a.x, it.y - a.y);
      if (a.target && da > 2.5) continue; // 전투 중이면 바로 옆 아이템만
      if (it.key !== 'gold' && p.d.weight + itemWeight(ITEMS[it.key]) * it.qty > p.d.cap) continue;
      if (da < bd) { bd = da; best = it; }
    }
    if (best) { a.lootIt = best; a.lootUntil = t + 8000; a.path = []; }
  }
  const it = a.lootIt; if (!it) return false;
  if (Math.hypot(it.x - a.x, it.y - a.y) < 1.6) {
    pickup(p, it);
    if (m.items.includes(it)) it.petSkip = true; // 못 주운 것(무게 등)은 다시 시도하지 않음
    else { spawnFx('sparkle', a.x, a.y, { follow: a, dur: 400 }); UI.log(`[펫] ${a.ref.name.split(' ').pop()}이(가) ${itemName(it)}을(를) 주워 왔습니다.`); }
    a.lootIt = null; a.action = 'idle'; a.path = []; return true;
  }
  if (!a.path.length || t >= (a.repathT || 0)) { a.path = findPath(m, a.tx, a.ty, Math.floor(it.x), Math.floor(it.y), 600, true, occSet(m, a)) || []; a.repathT = t + 500; if (!a.path.length) { it.petSkip = true; a.lootIt = null; return false; } }
  if (stepAlongPath(a, m, 300)) a.action = 'walk'; else a.action = 'idle';
  return true;
}
function togglePetLoot() {
  const c = G.p && G.p.comp; if (!c) return; c.petLoot = !c.petLoot;
  msg(`펫 자동 줍기: ${c.petLoot ? '켜짐' : '꺼짐'}`, c.petLoot ? 'rare' : 'warn'); UI.dirty(); if (!$('#win-comp').classList.contains('hidden')) renderComp();
}
function allyAttack(a, tg) {
  const t = G.now, s = a.st; faceTo(a, tg);
  a.action = s.range > 1 ? (a.ref.kind === 'hero' ? (a.ref.cls === 'wizard' ? 'cast' : 'shoot') : 'swing') : 'swing';
  if (a.ref.kind === 'pet' && !hasAnim(a.sprKey, a.action)) a.action = 'swing';
  a.actT = t; a.actDur = Math.min(420, s.int * 0.8); a.hitAt = t + a.actDur * 0.5; a.hitDone = false; a.nextAtk = t + s.int;
  a.onHit = () => {
    if (tg.dead) return;
    if (s.range > 1) launchProj(a, tg, s.proj || 'arrows', s.proj === 'arrows' ? 16 : 11, () => allyHit(a, tg));
    else allyHit(a, tg);
  };
}
function allyHit(a, mo) {
  if (mo.dead) return; const d = mo.def, gi = a.ref.gi;
  const ch = clamp(0.7 + (a.ref.lvl - d.lvl) * 0.02 + gi * 0.015 - Math.min(0, d.ac) * 0.01, 0.35, 0.97);
  if (R() >= ch) { floater(mo, 'MISS', '#bbb'); return; }
  let dmg = rnd(a.st.atk[0], a.st.atk[1]); let col = gi >= S_IDX ? '#ffd86b' : '#a8e8ff';
  if (a.st.crit && R() < a.st.crit) { dmg = Math.round(dmg * 1.8); col = '#ff9de0'; }
  sfx(a.st.range > 1 ? 'powers_shoot' : 'melee_attack', 0.25);
  damageMonster(mo, Math.max(1, dmg), a, false, col);
}
function allyStruck(mo, a, magic) {
  if (a.dead || !G.allies.includes(a)) return;
  const d = mo.def; if (R() < (magic ? 0.15 : 0.2) + Math.min(0.3, a.st.def * 0.002)) { floater(a, 'MISS', '#bbb'); return; }
  let dmg = rnd(d.dmg[0], d.dmg[1]); dmg = Math.max(1, Math.round(dmg * (1 - a.st.def / (a.st.def + 60))));
  a.hp -= dmg; a.hurtT = G.now; floater(a, dmg, '#ff9070');
  if (!a.target || a.target.dead) a.target = mo;
  if (a.hp <= 0) { a.hp = 0; a.dead = true; a.reviveAt = G.now + 30000; a.target = null; a.path = []; msg(`[동료] ${a.ref.name}이(가) 쓰러졌습니다. (30초 후 복귀)`, 'warn'); for (const x of G.map.mons) if (x.target === a) x.target = null; }
}
function compKillExp(amt) { for (const a of G.allies) if (!a.dead) compGainExp(a.ref, Math.max(1, Math.round(amt * 0.6))); }

// ---------- 그리기 ----------
function drawAlly(a, sx, sy) {
  if (a.dead) return;
  const gi = a.ref.gi, col = GRADE_COL[gi], an = actAnim(a);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const pulse = 0.18 + (gi >= S_IDX ? 0.08 * Math.sin(G.now / 220) : 0);
  ctx.strokeStyle = gi >= 10 ? `hsla(${(G.now / 8) % 360},100%,70%,0.7)` : col; ctx.globalAlpha = gi >= 3 ? 0.55 : 0.3; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(sx, sy, 22 * CHAR_SCALE, 11 * CHAR_SCALE, 0, 0, 7); ctx.stroke();
  if (gi >= S_IDX) { const g = ctx.createRadialGradient(sx, sy - 30, 4, sx, sy - 30, 46); g.addColorStop(0, `rgba(255,220,120,${pulse})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(sx - 50, sy - 80, 100, 100); }
  ctx.restore();
  if (a.ref.kind === 'pet') drawSprite(ctx, a.sprKey, an.name, an.t, a.dir, sx, sy, (a.ref.sp.sc || 0.9) * CHAR_SCALE, a.ref.sp.tint, undefined, an.hold || an.once);
  else if (a.sprKey) drawSprite(ctx, a.sprKey, an.name, an.t, a.dir, sx, sy, 1.12 * CHAR_SCALE, undefined, undefined, an.hold || an.once);
  else drawAvatar(ctx, bodyOf(a.fake), a.layers.L, a.layers.F, an.name, an.t, a.dir, sx, sy, undefined, an.hold || an.once, 1.06 * CHAR_SCALE);
}
function R_allyOverlays() {
  for (const a of G.allies) {
    if (a.dead) continue; const s = toScreen(a.x, a.y); if (s.x < -60 || s.x > W + 60 || s.y < -60 || s.y > H) continue;
    const h = (a.ref.kind === 'pet' ? 70 : 100) * CHAR_SCALE;
    label(`[${GRADES[a.ref.gi]}${a.ref.star > 1 ? ' ' + a.ref.star + '성' : ''}] ${a.ref.name.split(' ').pop()}`, s.x, s.y - h - 6, GRADE_COL[a.ref.gi], 11);
    hpBar(s.x, s.y - h, 40, a.hp / a.maxHp, '#3bc6c6');
  }
  // 파티 창 (좌상단)
  if (!G.allies.length) return;
  let y = 44; ctx.save(); ctx.font = '11px "Malgun Gothic",sans-serif';
  for (const a of G.allies) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(8, y, 150, 22);
    ctx.fillStyle = GRADE_COL[a.ref.gi]; ctx.textAlign = 'left'; ctx.fillText(`${GRADES[a.ref.gi]}${a.ref.star > 1 ? '★' + a.ref.star : ''} ${a.ref.name.split(' ').pop()} Lv${a.ref.lvl}`, 12, y + 10);
    ctx.fillStyle = '#300'; ctx.fillRect(12, y + 14, 140, 5); ctx.fillStyle = a.dead ? '#555' : '#3bc6c6'; ctx.fillRect(12, y + 14, 140 * (a.hp / a.maxHp), 5);
    if (a.ref.kind === 'pet' && !a.dead) { ctx.fillStyle = G.p.comp.petLoot ? '#9f9' : '#777'; ctx.textAlign = 'right'; ctx.fillText(G.p.comp.petLoot ? '줍기' : '줍기X', 152, y + 10); }
    if (a.dead) { ctx.fillStyle = '#f88'; ctx.textAlign = 'right'; ctx.fillText(Math.ceil((a.reviveAt - G.now) / 1000) + '초', 152, y + 10); }
    y += 25;
  }
  ctx.restore();
}

// ---------- 동료 창 (P) ----------
const COMP_UI = { tab: 'party', sel: null, res: null, hint: '', filt: -1 };
function gBadge(gi) { return `<span class="gbadge g${GRADES[gi]}">${GRADES[gi]}</span>`; }
function renderComp() {
  const p = G.p, c = p.comp, w = $('#win-comp .body'); w.innerHTML = '';
  const tabs = el('div', 'tabs');
  for (const [k, l] of [['party', '파티'], ['hero', `영웅 ${c.heroes.length}`], ['pet', `펫 ${c.pets.length}`], ['gacha', '소환'], ['shop', `정수 상점 (${c.ess})`]]) { const b = el('button', COMP_UI.tab === k ? 'on' : '', l); b.onclick = () => { COMP_UI.tab = k; COMP_UI.sel = null; renderComp(); }; tabs.appendChild(b); }
  w.appendChild(tabs);
  if (COMP_UI.hint) w.appendChild(el('div', 'chint', COMP_UI.hint));
  const T = COMP_UI.tab;
  if (T === 'party') return compParty(w);
  if (T === 'gacha') return compGacha(w);
  if (T === 'shop') return compShop(w);
  compList(w, T);
}
function allyRow(a, onSel) {
  const s = compStats(a), c = G.p.comp, act = (a.kind === 'hero' ? c.act.h : c.act.p).includes(a.id);
  const r = el('div', 'crow' + (COMP_UI.sel === a.id ? ' sel' : '') + (act ? ' act' : ''));
  const img = a.kind === 'hero' ? `<img class="cpor" src="${portraitOf(a.cls, a.g)}">` : `<span class="cpor pet">🐾</span>`;
  r.innerHTML = `${img}${gBadge(a.gi)}<span class="cnm"><span class="cstar">${stars(a)}</span> ${a.name}${a.tamed ? ' <small>(길들임)</small>' : ''}</span><span class="clv">Lv ${a.lvl}</span><span class="ccp">전투력 ${s.cp.toLocaleString()}</span>`;
  const b = el('button', '', act ? '해제' : '동행'); b.onclick = (e) => { e.stopPropagation(); compToggle(a); }; r.appendChild(b);
  r.onclick = onSel; return r;
}
function compParty(w) {
  const c = G.p.comp;
  w.appendChild(el('div', 'dim small', `동행 영웅 ${c.act.h.length}/${HERO_MAX} · 동행 펫 ${c.act.p.length}/${PET_MAX} · 동료는 함께 싸우며 경험치를 얻고, 쓰러지면 30초 뒤 돌아옵니다.`));
  const list = el('div', 'clist');
  for (const id of c.act.h) { const a = compFind(id, 'hero'); if (a) list.appendChild(allyRow(a, () => { COMP_UI.tab = 'hero'; COMP_UI.sel = a.id; renderComp(); })); }
  for (const id of c.act.p) { const a = compFind(id, 'pet'); if (a) list.appendChild(allyRow(a, () => { COMP_UI.tab = 'pet'; COMP_UI.sel = a.id; renderComp(); })); }
  if (!c.act.h.length && !c.act.p.length) list.appendChild(el('div', 'dim', '동행 중인 동료가 없습니다. [영웅]/[펫] 탭에서 [동행]을 누르세요.'));
  w.appendChild(list);
  const md = el('div', 'crowopt', `전투 방식: `);
  for (const [k, l] of [['aggr', '적극적 (주변 적 선공)'], ['def', '방어적 (내 목표·나를 공격하는 적만)']]) { const b = el('button', c.mode === k ? 'on' : '', l); b.onclick = () => { c.mode = k; renderComp(); }; md.appendChild(b); }
  w.appendChild(md);
  const pl = el('label', 'crowopt', `<input type="checkbox" ${c.petLoot ? 'checked' : ''}> 펫 자동 줍기 (단축키 L) — 펫이 주변 아이템·아데나를 주워 내 가방에 넣습니다`);
  pl.querySelector('input').onchange = e => { c.petLoot = e.target.checked; saveGame(); }; w.appendChild(pl);
  w.appendChild(el('div', 'dim small', '펫 길들이기: 잡화상에서 [길들임의 목줄]을 사서, 체력이 40% 이하로 떨어진 몬스터(보스 제외) 가까이에서 사용하세요. 카리스마가 높을수록 잘 길들여집니다.'));
}
function compList(w, kind) {
  const c = G.p.comp, all = kind === 'hero' ? c.heroes : c.pets;
  const fl = el('div', 'crowopt', '등급: ');
  const fs = el('select'); fs.innerHTML = `<option value="-1">전체</option>` + GRADES.map((g, i) => `<option value="${i}" ${COMP_UI.filt === i ? 'selected' : ''}>${g}</option>`).join(''); fs.onchange = () => { COMP_UI.filt = +fs.value; renderComp(); }; fl.appendChild(fs);
  const rs = el('select'); rs.innerHTML = GRADES.slice(0, 6).map((g, i) => `<option value="${i}">${g} 이하</option>`).join('');
  const rb = el('button', 'danger', '일괄 방출'); rb.onclick = () => { const lim = +rs.value; compRelease(kind, all.filter(a => a.gi <= lim).map(a => a.id)); renderComp(); };
  fl.appendChild(el('span', '', ' · ')); fl.appendChild(rs); fl.appendChild(rb);
  const mab = el('button', 'hot', '중복 일괄 합성'); mab.onclick = () => { compMergeAll(kind); renderComp(); }; fl.appendChild(mab); w.appendChild(fl);
  const wrap = el('div', 'cwrap'); const list = el('div', 'clist');
  const arr = all.filter(a => COMP_UI.filt < 0 || a.gi === COMP_UI.filt).sort((a, b) => b.gi - a.gi || b.lvl - a.lvl).slice(0, 150);
  for (const a of arr) list.appendChild(allyRow(a, () => { COMP_UI.sel = a.id; renderComp(); }));
  if (!arr.length) list.appendChild(el('div', 'dim', kind === 'hero' ? '영웅이 없습니다. [소환] 탭에서 소환하세요.' : '펫이 없습니다. [소환]하거나 길들여 보세요.'));
  wrap.appendChild(list);
  const a = COMP_UI.sel && all.find(x => x.id === COMP_UI.sel);
  if (a) wrap.appendChild(compDetail(a));
  w.appendChild(wrap);
}
function compDetail(a) {
  const p = G.p, s = compStats(a), d = el('div', 'cdet');
  const slots = a.kind === 'hero' ? [['hw', '무기'], ['ha', '갑옷'], ['hc', '장신구']] : [['pc', '목걸이'], ['pa', '갑옷']];
  d.innerHTML = `<div class="cdh">${a.kind === 'hero' ? `<img class="cpor big" src="${portraitOf(a.cls, a.g)}">` : ''}${gBadge(a.gi)} <b>${a.name}</b> <span class="cstar">${stars(a)}</span> <small>(별 1개당 능력 +12%, 최대 10성)</small><br>Lv ${a.lvl} · 경험치 ${a.exp}/${compNeed(a.lvl)}${a.kind === 'hero' ? ' · ' + HERO_CLS[a.cls].noun : (a.sp.ranged ? ' · 원거리' : ' · 근접')}</div>
  <table class="cst"><tr><td>HP</td><td>${s.maxHp}</td><td>공격</td><td>${s.atk[0]}~${s.atk[1]}</td></tr><tr><td>방어</td><td>${s.def}</td><td>사거리</td><td>${s.range}</td></tr>
  <tr><td>강화</td><td colspan="3">공격 ${a.up.atk}/50 · HP ${a.up.hp}/50 · 방어 ${a.up.def}/50</td></tr></table>`;
  for (const [sl, nm] of slots) {
    const o = a.eq[sl]; const r = el('div', 'ceq', `<span>${nm}</span> ${o ? ITEMS[o.key].name : '<i class="dim">없음</i>'}`);
    if (o) { const b = el('button', '', '해제'); b.onclick = () => { compUnequip(a, sl); renderComp(); }; r.appendChild(b); }
    d.appendChild(r);
  }
  const usable = p.inv.filter(it => { const x = ITEMS[it.key]; return (x.type === 'cgear' || x.type === 'cmat') && x.who === a.kind; });
  d.appendChild(el('div', 'dim small', usable.length ? '가방의 사용 가능 아이템' : '가방에 이 동료에게 쓸 장비·강화 아이템이 없습니다. (잡화상·대장장이·지하 장터·정수 상점)'));
  for (const it of usable) { const x = ITEMS[it.key]; const r = el('div', 'ceq', `${x.name}${it.qty > 1 ? ' ×' + it.qty : ''}`); const b = el('button', '', x.type === 'cgear' ? '장착' : '사용'); b.onclick = () => { COMP_UI.hint = ''; compApply(a, it); renderComp(); }; r.appendChild(b); d.appendChild(r); }
  const dupN = (a.kind === 'hero' ? G.p.comp.heroes : G.p.comp.pets).filter(x => x !== a && x.key === a.key).length;
  const mb = el('button', 'hot', `합성 ★+1 (같은 동료 ${dupN}명 보유)`); mb.disabled = !dupN || a.star >= 10; mb.onclick = () => { compMerge(a); renderComp(); }; d.appendChild(mb);
  const rb = el('button', 'danger', String(a.key).startsWith('x_') ? '방출 (계약서로 다시 부를 수 있음)' : `방출 (정수 +${ESSENCE[a.gi]})`); rb.onclick = () => { compRelease(a.kind, [a.id]); COMP_UI.sel = null; renderComp(); }; d.appendChild(rb);
  return d;
}
function compGacha(w) {
  const p = G.p, c = p.comp;
  if (!c.ev1) { const ev = el('div', 'cev', `<b>★ 이벤트: 동료 소환 대축제 ★</b><br>영웅 소환권 1,000장 + 펫 소환권 1,000장 + UX 확정 영웅 소환권 100장 + UX 확정 펫 소환권 100장!`); const b = el('button', '', '받기'); b.onclick = () => { c.ev1 = true; c.tix.hero += 1000; c.tix.pet += 1000; c.tix.uxh += 100; c.tix.uxp += 100; msg('[이벤트] 소환권 1,000장씩 + UX 확정 소환권 100장씩을 받았습니다!', 'level'); saveGame(); renderComp(); }; ev.appendChild(b); w.appendChild(ev); }
  for (const [k, nm] of [['hero', '영웅'], ['pet', '펫']]) {
    const box = el('div', 'cgbox', `<b>${nm} 소환</b> · 소환권 <b class="tix">${c.tix[k].toLocaleString()}</b>장 · 천장 ${c.pity[k]}/${PITY} <small class="dim">(${PITY}회 안에 S 이상 보장)</small><br>`);
    for (const n of [1, 10, 100]) { const b = el('button', '', `${n}회`); b.disabled = c.tix[k] < 1; b.onclick = () => { COMP_UI.res = compDraw(k, n); renderComp(); }; box.appendChild(b); }
    const ba = el('button', 'hot', '전부 소환'); ba.disabled = c.tix[k] < 1; ba.onclick = () => { COMP_UI.res = compDraw(k, c.tix[k]); renderComp(); }; box.appendChild(ba);
    const ux = k === 'hero' ? 'uxh' : 'uxp';
    if (c.tix[ux] > 0) { box.appendChild(el('br')); box.appendChild(el('span', 'uxt', `UX 확정권 ${c.tix[ux]}장 `)); for (const n of [1, 10]) { const b = el('button', 'ux', `UX ${n}회`); b.onclick = () => { COMP_UI.res = compDraw(k, n, ux); renderComp(); }; box.appendChild(b); } const b2 = el('button', 'ux', 'UX 전부'); b2.onclick = () => { COMP_UI.res = compDraw(k, c.tix[ux], ux); renderComp(); }; box.appendChild(b2); box.appendChild(el('br')); }
    const bb = el('button', '', `10장 구매 (${(TICKET_GOLD * 10).toLocaleString()} 골드)`); bb.onclick = () => { if (p.gold < TICKET_GOLD * 10) { msg('골드가 부족합니다.', 'warn'); return; } p.gold -= TICKET_GOLD * 10; c.tix[k] += 10; UI.dirty(); renderComp(); }; box.appendChild(bb);
    w.appendChild(box);
  }
  const ar = el('div', 'crowopt', '자동 정수 변환: '); const sel = el('select');
  sel.innerHTML = [['0', '사용 안 함'], ['1', 'F'], ['2', 'E 이하'], ['3', 'D 이하'], ['4', 'C 이하'], ['5', 'B 이하']].map(([v, l]) => `<option value="${v}" ${+v === c.autoRel ? 'selected' : ''}>${l}</option>`).join('');
  sel.onchange = () => { c.autoRel = +sel.value; saveGame(); }; ar.appendChild(sel);
  const mc = el('label', '', `<input type="checkbox" ${c.autoMerge ? 'checked' : ''}> 같은 동료는 자동 합성(★+1)`); mc.querySelector('input').onchange = e => { c.autoMerge = e.target.checked; saveGame(); }; ar.appendChild(mc); ar.appendChild(el('span', 'dim small', ` · 보관함 최대 ${ROSTER_CAP}`)); w.appendChild(ar);
  const r = COMP_UI.res;
  if (r) {
    const box = el('div', 'cres');
    box.innerHTML = `<b>${r.kind === 'hero' ? '영웅' : '펫'} ${r.n}회 소환 결과</b>${r.ess ? ` · 정수 +${r.ess}` : ''}${r.merged ? ` · 자동 합성 ★+${r.merged}` : ''}<div class="cgcnt">${GRADES.map((g, i) => r.cnt[i] ? `${gBadge(i)}×${r.cnt[i]}` : '').filter(Boolean).reverse().join(' ')}</div>`;
    const cards = el('div', 'ccards');
    for (const a of r.best.slice(0, 30)) cards.appendChild(el('div', 'ccard2 g' + GRADES[a.gi], `${a.kind === 'hero' ? `<img src="${portraitOf(a.cls, a.g)}">` : '<span class="pet">🐾</span>'}<div>${gBadge(a.gi)} <span class="cstar">${a.star}성</span></div><small>${a.name}</small>`));
    box.appendChild(cards); w.appendChild(box);
  }
  w.appendChild(el('div', 'dim small cprob', '확률: ' + GRADES.map((g, i) => `${g} ${GRADE_P[i]}%`).reverse().join(' · ') + ` · EX·UX 영웅의 ${P1_DRAW_P * 100}%는 엘리안·세라크`));
}
const ESS_SHOP = [['h_atk', 20], ['h_hp', 20], ['h_def', 20], ['h_exp', 30], ['p_atk', 20], ['p_hp', 20], ['p_def', 20], ['p_exp', 30], ['tame_collar', 5],
  ['hw3', 150], ['ha3', 150], ['hc3', 150], ['pc3', 150], ['pa3', 150], ['hw4', 500], ['ha4', 500], ['hc4', 500], ['pc4', 500], ['pa4', 500], ['hw5', 1500], ['ha5', 1500], ['hc5', 1500], ['pc5', 1500], ['pa5', 1500]];
function compShop(w) {
  const p = G.p, c = p.comp;
  w.appendChild(el('div', 'dim small', `보유 정수 ${c.ess.toLocaleString()} · 동료를 방출하거나 자동 정수 변환으로 모읍니다. 정수 10개 = 소환권 1장.`));
  const list = el('div', 'clist');
  for (const [k, n] of [['tix_hero', 10], ['tix_pet', 10], ...ESS_SHOP]) {
    const nm = k === 'tix_hero' ? '영웅 소환권' : k === 'tix_pet' ? '펫 소환권' : ITEMS[k].name;
    const r = el('div', 'crow', `<span class="cnm">${nm}</span><span class="ccp">정수 ${n}</span>`);
    const b = el('button', '', '교환'); b.disabled = c.ess < n;
    b.onclick = () => { if (c.ess < n) return; c.ess -= n; if (k === 'tix_hero') c.tix.hero++; else if (k === 'tix_pet') c.tix.pet++; else addItem(p, k, 1, 0, true); msg(`${nm}을(를) 교환했습니다.`, 'info'); UI.dirty(); saveGame(); renderComp(); };
    r.appendChild(b); if (ITEMS[k]) r.title = ITEMS[k].desc || ''; list.appendChild(r);
  }
  w.appendChild(list);
}

// ============================================================
//  공개판(TAD 공부방) 그림 교체 — itch.io HD 무료 팩(SovDigital·robe-of-fire)은 "개인 플레이 전용·공개 배포 금지"라
//  공개 사이트에는 넣지 않는다. 같은 몬스터·효과를 공개 허용 그림(Flare·OpenGameArt, CC-BY-SA/CC-BY/CC0)으로 바꿔 그린다.
//  게임 규칙·몬스터 능력치·드롭·지도는 그대로이고, 모양만 다르다. (개인용 원본 폴더에는 이 블록이 없다)
// ============================================================
(function publicBuild() {
  for (const k in MONS) MONS[k].spr0 = MONS[k].spr;
  for (const tier of PET_SPECIES) for (const s of tier) s.spr0 = s[0];
  for (const k of Object.keys(ASSET_DATA.spr)) if (k.startsWith('en_hd_')) delete ASSET_DATA.spr[k];
  const FX = { hd_fire_burst: 'blast', hd_meteor: 'fireball', hd_frost_burst: 'freeze', hd_frost_hit: 'icicle', hd_energy: 'spark_blue', hd_shadow: 'dark_mist', hd_level_up: 'runes', hd_portal: 'runes_blue' };
  for (const [hd, alt] of Object.entries(FX)) if (ASSET_DATA.fx[alt]) ASSET_DATA.fx[hd] = ASSET_DATA.fx[alt]; else delete ASSET_DATA.fx[hd];
  const W = {
    hd_wolf: ['werebear', 'grayscale(0.7) brightness(1.05)', 0.62], hd_wolf_brown: ['werebear', 'sepia(0.8) saturate(1.4) brightness(0.9)', 0.66],
    hd_wolf_black: ['werebear', 'brightness(0.45) saturate(0.5)', 0.7], hd_wolf_red: ['werebear', T.red, 0.74], hd_wolf_arctic: ['werebear_w', null, 0.74],
    hd_knight_green: ['orc_elite', T.green, 1], hd_knight_red: ['orc_heavy', T.red, 1.05], hd_knight_black: ['skeleton_knight_boss', T.dark, 0.8], hd_knight_gold: ['skeleton_knight_boss', T.gold, 0.95],
    hd_skeleton: ['skeleton', null, 1], hd_skeleton_ivory: ['skeleton_weak', T.ivory, 1], hd_skeleton_ash: ['skeleton', T.stone, 1], hd_skeleton_charred: ['skeleton', T.dark, 1], hd_skeleton_jade: ['skeleton', T.green, 1],
    hd_zombie: ['zombie', null, 1],
  };
  for (const k in MONS) { const m = MONS[k], w = W[m.spr]; if (!w || !ASSET_DATA.spr['en_' + w[0]]) continue; m.spr = w[0]; if (!m.tint && w[1]) m.tint = w[1]; m.sc = w[2]; }
  for (const tier of PET_SPECIES) for (const s of tier) { const w = W[s[0]]; if (w) { s[0] = w[0]; if (w[1] && !s[4]) s[4] = w[1]; } }
  // 예전 저장(펫 등)에 남은 HD 키도 공개 그림으로 그린다
  const _ds = drawSprite; drawSprite = function (ctx, key, ...rest) { if (key && key.startsWith('en_hd_')) { const w = W[key.slice(3)]; if (w) key = 'en_' + w[0]; } return _ds(ctx, key, ...rest); };
})();

// ============================================================
//  보호자 지급(TAD 공부방 부모 대시보드 ⚙️ → localStorage 'imm:gameGrants', 공부방 동기화 키)
//  같은 사이트라 2초마다 확인해, 아직 받지 않은 지급(id 기준, 'edelan_grant_done')을 게임 중인 캐릭터에 더한다.
//  캐릭터가 아직 없으면(제목 화면) 다음에 게임을 시작할 때 들어간다.
// ============================================================
setInterval(function applyParentGrant() {
  try {
    if (typeof G === 'undefined' || !G.started || !G.p) return;
    const L = JSON.parse(localStorage.getItem('imm:gameGrants') || '[]') || []; if (!L.length) return;
    const done = JSON.parse(localStorage.getItem('edelan_grant_done') || '[]');
    const todo = L.filter(g => g && g.game === 'ed' && g.id && !done.includes(g.id)).reverse(); if (!todo.length) return;
    const p = G.p; p.comp = p.comp || {}; p.comp.tix = p.comp.tix || { hero: 0, pet: 0 };
    for (const g of todo) {
      const gold = Math.max(0, +g.gold || 0), hero = Math.max(0, +g.hero || 0), pet = Math.max(0, +g.pet || 0);
      p.gold = (p.gold || 0) + gold; p.comp.tix.hero = (p.comp.tix.hero || 0) + hero; p.comp.tix.pet = (p.comp.tix.pet || 0) + pet;
      done.push(g.id); UI.log(`🎁 보호자 지급: 골드 +${gold.toLocaleString()} · 영웅 소환권 +${hero} · 펫 소환권 +${pet}`, 'rare');
    }
    localStorage.setItem('edelan_grant_done', JSON.stringify(done.slice(-300)));
    UI.dirty(); if (typeof saveGame === 'function') saveGame();
  } catch (e) { }
}, 2000);

// ============================================================
//  1단계 확장: 에델란 연대기 1·4·5장 (새 맵 9곳, 3D 몬스터, 왕관 조각 관문)
//  v7.3 공개 API만 사용: WORLD, LINKS, ZONES, MONS, ITEMS, ITEM_VIS, QUESTS,
//  TELE_GROUPS, THEME_TINT, changeMap, teleportTo, useItem, msg
//  3D 몬스터 그림: 로컬판은 spr 아틀라스(en_g3_*), 웹판은 phase1_hd3d.js(m3_* 시트)
// ============================================================
const P1 = { ver: '1.0' };

// ---------- 맵 ----------
Object.assign(THEME_TINT, {
  redband: 'sepia(0.6) hue-rotate(-30deg) saturate(1.8) brightness(0.78)',
  ruin: 'grayscale(0.7) sepia(0.25) brightness(0.72) contrast(1.1)',
  throne: 'sepia(0.5) hue-rotate(220deg) saturate(1.3) brightness(0.62)',
  nest: 'sepia(0.8) hue-rotate(-40deg) saturate(2.2) brightness(0.62) contrast(1.1)',
});
Object.assign(WORLD, {
  redband_plain: { name: '붉은띠 평원', type: 'field', w: 100, h: 100, seed: 301, theme: 'redband', gen: 'ash', noVoid: true, spawn: ['p1_red1'], cap: 100, lv: '42~50', ch: 1 },
  redband_out:   { name: '붉은띠 요새 외곽', type: 'field', w: 96, h: 96, seed: 302, theme: 'redband', gen: 'forest', treeDen: 0.22, inner: true, spawn: ['p1_red2'], cap: 100, lv: '46~54', ch: 1 },
  redband_fort:  { name: '붉은띠 요새 내부', type: 'dungeon', w: 64, h: 64, seed: 303, theme: 'fort', gen: 'crypt', spawn: ['p1_redfort'], cap: 62, boss: 'p1_redband_chief', lv: '50~58', ch: 1 },
  silver:        { name: '은빛 설원', type: 'field', w: 104, h: 104, seed: 304, theme: 'snow', gen: 'plains', water: 0.1, inner: true, spawn: ['p1_silver'], cap: 100, lv: '52~60' },
  castle_out:    { name: '망국의 성채 외성', type: 'field', w: 100, h: 100, seed: 305, theme: 'ruin', gen: 'ash', noVoid: true, inner: true, spawn: ['p1_ruin1'], cap: 100, lv: '56~64', ch: 4 },
  castle_crypt:  { name: '성채 지하 묘지', type: 'dungeon', w: 66, h: 66, seed: 306, theme: 'ruin', gen: 'crypt', spawn: ['p1_ruin2'], cap: 64, lv: '60~68', ch: 4 },
  throne:        { name: '옥좌의 방', type: 'dungeon', w: 56, h: 56, seed: 307, theme: 'throne', gen: 'crypt', spawn: ['p1_throne'], cap: 46, boss: 'p1_king_erban', lv: '64~72', ch: 4 },
  nest1:         { name: '용의 둥지 1층 (잿날개 분화구)', type: 'field', w: 96, h: 96, seed: 308, theme: 'nest', gen: 'ash', inner: true, spawn: ['p1_nest1'], cap: 95, boss: 'p1_ashwing', lv: '68~76', ch: 5 },
  nest2:         { name: '용의 둥지 최하층', type: 'dungeon', w: 64, h: 64, seed: 309, theme: 'lava', gen: 'cave', spawn: ['p1_nest2'], cap: 54, boss: 'p1_barseion', lv: '72~80', ch: 5 },
});
LINKS.push(
  ['valley', 'N', 'redband_plain', 'S'],
  ['redband_plain', 'E', 'redband_out', 'W'],
  ['redband_out', 'inner', 'redband_fort', 'up'],
  ['snow', 'E', 'silver', 'W'],
  ['valley', 'E', 'castle_out', 'W'],
  ['castle_out', 'inner', 'castle_crypt', 'up'],
  ['castle_crypt', 'down', 'throne', 'up'],
  ['silver', 'inner', 'nest1', 'S'],
  ['nest1', 'inner', 'nest2', 'up'],
);
TELE_GROUPS.push(['연대기', ['redband_plain', 'redband_out', 'redband_fort', 'silver', 'castle_out', 'castle_crypt', 'throne', 'nest1', 'nest2']]);

// ---------- 퀘스트 아이템 ----------
const P1_ITEMS = {
  crown_ruby:   { name: '부서진 왕관 조각 (붉은 보석)', like: 'elixir_str', tint: 'sepia(1) hue-rotate(-30deg) saturate(4)', desc: '붉은띠 투사 대장이 전리품으로 지니고 있던 왕관 조각. 세 조각을 모으면 옥좌의 방 문이 열립니다.' },
  crown_band:   { name: '부서진 왕관 조각 (황금 테)', like: 'elixir_str', tint: 'sepia(1) saturate(4) brightness(1.2)', desc: '몰락한 황금기사가 끝까지 지키던 왕관의 테. 세 조각을 모으면 옥좌의 방 문이 열립니다.' },
  crown_frost:  { name: '부서진 왕관 조각 (서리 보석)', like: 'elixir_str', tint: 'sepia(1) hue-rotate(170deg) saturate(3) brightness(1.3)', desc: '서리비룡의 둥지에 박혀 있던 푸른 보석. 세 조각을 모으면 옥좌의 방 문이 열립니다.' },
  ruin_seal:    { name: '망국의 인장', like: 'elixir_int', tint: 'grayscale(0.5) sepia(0.6) hue-rotate(220deg) saturate(2)', desc: '망국의 왕이 용과 맺은 맹약의 증표. 지니고 있으면 용의 둥지로 들어갈 수 있습니다.' },
  dragon_heart: { name: '고룡의 심장석', like: 'elixir_con', tint: 'sepia(1) hue-rotate(-40deg) saturate(5) brightness(1.1)', price: 300000, desc: '고룡 바르세이온의 심장에서 굳은 보석. 상인에게 비싸게 팔 수 있습니다.' },
};
for (const k in P1_ITEMS) {
  const d = P1_ITEMS[k], base = ITEM_VIS[d.like] || [70, 'gem'];
  ITEMS[k] = { name: d.name, type: 'quest', stack: true, price: d.price || 0, desc: d.desc, icon: base[0], loot: base[1], vis: null };
  if (d.tint) ITEM_TINT[k] = d.tint;
}
const CROWNS = ['crown_ruby', 'crown_band', 'crown_frost'];
function p1Crowns(p) { return CROWNS.filter(k => countItem(p, k) > 0).length; }

// ---------- 몬스터 ----------
const SCR_HI = [['bew_scroll', 0.012], ['bea_scroll', 0.012], ['ew_scroll', 0.05], ['ea_scroll', 0.05], ['eacc_scroll', 0.01]];
const mob = (o, extra) => Object.assign({ step: 330, atk: 1100, aggro: 8, drops: [['clear_potion', 0.2]].concat(SCR_HI, extra || []) }, o);
Object.assign(MONS, {
  // 1장 붉은띠
  p1_red_axe:    mob({ name: '붉은띠 도끼병', lvl: 45, hp: 1050, ac: -6, dmg: [24, 48], exp: 1600, spr: 'g3_orc_axe', sc: 1.2, gold: [160, 400] }, [['elixir_str', 0.002]]),
  p1_red_brute:  mob({ name: '붉은띠 투사', lvl: 48, hp: 1300, ac: -7, dmg: [27, 54], exp: 1900, atk: 1200, spr: 'g3_orc_brawler', sc: 1.1, gold: [180, 440] }, [['elixir_con', 0.002]]),
  p1_red_hunter: mob({ name: '붉은띠 사냥꾼', lvl: 46, hp: 900, ac: -5, dmg: [22, 44], exp: 1650, ranged: 6, spr: 'orc_archer', sc: 1.25, tint: T.red, gold: [160, 400] }),
  p1_red_shaman: mob({ name: '붉은띠 북주술사', lvl: 49, hp: 980, ac: -6, dmg: [26, 50], exp: 1950, ranged: 6, magic: true, spr: 'orc_elite', sc: 1.25, tint: T.violet, gold: [180, 460] }, [['elixir_int', 0.002]]),
  p1_war_troll:  mob({ name: '전쟁 트롤', lvl: 51, hp: 1600, ac: -8, dmg: [30, 58], exp: 2300, step: 360, atk: 1300, spr: 'troll', sc: 1.35, tint: T.red, gold: [200, 500] }),
  p1_redband_chief: { name: '붉은띠 투사 대장 그롬마크', lvl: 56, hp: 28000, ac: -14, dmg: [38, 76], exp: 90000, step: 330, atk: 1100, aggro: 11, boss: true, spr: 'g3_orc_brawler', sc: 1.5, gold: [20000, 40000],
    drops: [['crown_ruby', 1], ['bew_scroll', 1, 1, 2], ['bea_scroll', 1, 1, 2], ['eacc_scroll', 0.6], ['elixir_str', 0.3], ['elixir_con', 0.3]] },
  // 은빛 설원
  p1_frost_troll: mob({ name: '서리 트롤', lvl: 53, hp: 1650, ac: -8, dmg: [30, 60], exp: 2400, step: 360, atk: 1250, spr: 'troll', sc: 1.35, tint: T.ice, gold: [200, 520] }),
  p1_snow_bear:  mob({ name: '은빛 설원곰', lvl: 54, hp: 1750, ac: -8, dmg: [32, 62], exp: 2550, spr: 'werebear_w', sc: 1.3, gold: [210, 540] }),
  p1_ice_wyvern: mob({ name: '얼음 비룡', lvl: 56, hp: 1500, ac: -8, dmg: [30, 60], exp: 2700, ranged: 6, magic: true, spr: 'wyvern_air', sc: 0.95, tint: T.ice, gold: [220, 560] }),
  p1_ice_ant:    mob({ name: '서리 송곳개미', lvl: 52, hp: 1250, ac: -9, dmg: [26, 52], exp: 2200, spr: 'ice_ant', sc: 1.4, gold: [190, 480] }),
  // 4장 망국의 성채
  p1_ruin_soldier: mob({ name: '망국의 병사', lvl: 57, hp: 1700, ac: -9, dmg: [32, 64], exp: 2900, undead: true, spr: 'g3_undead', sc: 1.0, gold: [240, 600] }),
  p1_ruin_knight:  mob({ name: '망국의 기사', lvl: 60, hp: 2000, ac: -10, dmg: [36, 70], exp: 3300, undead: true, spr: 'skeleton_knight_boss', sc: 1.0, tint: T.stone, gold: [260, 640] }),
  p1_ruin_archer:  mob({ name: '성벽의 망령 궁수', lvl: 58, hp: 1500, ac: -8, dmg: [30, 62], exp: 3000, ranged: 7, undead: true, spr: 'skeleton_archer', sc: 1.15, tint: T.stone, gold: [240, 600] }),
  p1_gargoyle:     mob({ name: '성채 석상귀', lvl: 62, hp: 2300, ac: -12, dmg: [36, 72], exp: 3600, ranged: 5, magic: true, spr: 'demon', sc: 1.1, tint: T.stone, gold: [280, 700] }),
  p1_crypt_lich:   mob({ name: '왕실 묘지기', lvl: 64, hp: 2100, ac: -10, dmg: [38, 74], exp: 3900, ranged: 6, magic: true, undead: true, spr: 'skeleton_mage_high_boss', sc: 1.0, tint: T.stone, gold: [300, 760] }, [['elixir_wis', 0.002]]),
  p1_royal_guard:  mob({ name: '왕실 근위병', lvl: 67, hp: 2600, ac: -13, dmg: [42, 80], exp: 4500, undead: true, spr: 'g3_undead', sc: 1.15, tint: T.gold, gold: [340, 820] }),
  p1_king_erban: { name: '망국의 왕 에르반', lvl: 70, hp: 46000, ac: -18, dmg: [46, 92], exp: 160000, step: 340, atk: 1150, aggro: 12, boss: true, undead: true, spr: 'g3_king', sc: 1.45, gold: [40000, 70000],
    drops: [['ruin_seal', 1], ['bew_scroll', 1, 2, 3], ['bea_scroll', 1, 2, 3], ['eacc_scroll', 1, 1, 2], ['elixir_str', 0.4], ['elixir_con', 0.4], ['elixir_int', 0.3]] },
  // 5장 용의 둥지
  p1_drake_whelp: mob({ name: '잿비늘 새끼용', lvl: 69, hp: 2700, ac: -13, dmg: [42, 82], exp: 4800, spr: 'g3_prowler', sc: 0.75, gold: [360, 860] }),
  p1_lava_wyvern: mob({ name: '용암 비룡', lvl: 70, hp: 2600, ac: -12, dmg: [44, 84], exp: 4900, ranged: 6, magic: true, spr: 'wyvern_fire', sc: 1.05, tint: T.red, gold: [360, 880] }),
  p1_nest_knight: mob({ name: '용의 맹약 기사', lvl: 72, hp: 3000, ac: -14, dmg: [46, 88], exp: 5400, undead: true, spr: 'skeleton_knight_boss', sc: 1.05, tint: T.red, gold: [380, 900] }),
  p1_nest_demon:  mob({ name: '둥지의 화염 마족', lvl: 74, hp: 3100, ac: -14, dmg: [48, 92], exp: 5800, ranged: 6, magic: true, spr: 'demon', sc: 1.15, tint: T.red, gold: [400, 950] }),
  p1_elder_drake: mob({ name: '바르세이온의 권속', lvl: 76, hp: 3600, ac: -15, dmg: [50, 96], exp: 6400, spr: 'g3_prowler', sc: 1.0, tint: 'brightness(0.6) saturate(0.8)', gold: [420, 1000] }),
  p1_ashwing: { name: '잿날개 비룡', lvl: 74, hp: 52000, ac: -18, dmg: [48, 96], exp: 180000, step: 320, atk: 1150, aggro: 12, ranged: 6, magic: true, boss: true, spr: 'g3_prowler', sc: 1.5, gold: [40000, 80000],
    drops: [['bew_scroll', 1, 2, 3], ['bea_scroll', 1, 2, 3], ['eacc_scroll', 1, 1, 2], ['elixir_dex', 0.4], ['elixir_str', 0.4]] },
  p1_barseion: { name: '고룡 바르세이온', lvl: 80, hp: 95000, ac: -22, dmg: [56, 112], exp: 400000, step: 340, atk: 1200, aggro: 13, ranged: 7, magic: true, boss: true, spr: 'g3_elder', sc: 1.6, tint: 'brightness(1.45) sepia(0.35) hue-rotate(-20deg) saturate(1.6)', gold: [80000, 150000],
    drops: [['dragon_heart', 1], ['bew_scroll', 1, 3, 5], ['bea_scroll', 1, 3, 5], ['beacc_scroll', 0.5], ['elixir_str', 0.6], ['elixir_con', 0.6], ['elixir_int', 0.5], ['elixir_dex', 0.5]] },
});
// 두 조각은 기존 필드 보스에게서
if (MONS.gold_knight) MONS.gold_knight.drops.push(['crown_band', 1]);
if (MONS.frost_wyrm) MONS.frost_wyrm.drops.push(['crown_frost', 1]);
// 신화 장비: 새 보스는 기존 최상위 보스보다 조금 높은 확률
if (typeof MYTHIC_KEYS !== 'undefined') {
  const rate = { p1_redband_chief: 0.005, p1_king_erban: 0.007, p1_ashwing: 0.007, p1_barseion: 0.012 };
  for (const bk in rate) for (const k of MYTHIC_KEYS) MONS[bk].drops.push([k, rate[bk]]);
}
// 빠진 드롭 키 정리 (다른 판에 없는 아이템 대비)
for (const k in MONS) if (k.startsWith('p1_')) MONS[k].drops = MONS[k].drops.filter(d => ITEMS[d[0]]);

Object.assign(ZONES, {
  p1_red1: [['p1_red_axe', 5], ['p1_red_hunter', 3], ['p1_red_brute', 2]],
  p1_red2: [['p1_red_axe', 3], ['p1_red_brute', 4], ['p1_red_shaman', 2], ['p1_war_troll', 1]],
  p1_redfort: [['p1_red_brute', 4], ['p1_red_shaman', 3], ['p1_war_troll', 2], ['p1_red_axe', 2]],
  p1_silver: [['p1_ice_ant', 3], ['p1_frost_troll', 3], ['p1_snow_bear', 3], ['p1_ice_wyvern', 2]],
  p1_ruin1: [['p1_ruin_soldier', 5], ['p1_ruin_archer', 3], ['p1_ruin_knight', 2], ['p1_gargoyle', 1]],
  p1_ruin2: [['p1_ruin_soldier', 3], ['p1_ruin_knight', 3], ['p1_crypt_lich', 3], ['p1_gargoyle', 1]],
  p1_throne: [['p1_royal_guard', 4], ['p1_crypt_lich', 2], ['p1_ruin_knight', 2]],
  p1_nest1: [['p1_drake_whelp', 4], ['p1_lava_wyvern', 3], ['p1_nest_knight', 2]],
  p1_nest2: [['p1_elder_drake', 3], ['p1_nest_demon', 3], ['p1_nest_knight', 2], ['p1_drake_whelp', 2]],
});

// ---------- 스토리 의뢰 ----------
QUESTS.push(
  { id: 'c1a', name: '[1장] 붉은띠의 북소리', desc: '용의 계곡 북쪽, 붉은띠 평원의 도끼병 30마리 처치', mon: 'p1_red_axe', n: 30, reward: { gold: 120000, items: [['ew_scroll', 3], ['ea_scroll', 3]] }, lvl: 42 },
  { id: 'c1b', name: '[1장] 투사 대장 그롬마크', desc: '붉은띠 요새 내부의 투사 대장 처치 (왕관 조각 획득)', mon: 'p1_redband_chief', n: 1, reward: { gold: 300000, items: [['bew_scroll', 1], ['bea_scroll', 1]] }, lvl: 48 },
  { id: 'c4a', name: '[4장] 망국의 병사들', desc: '망국의 성채 외성의 병사 40마리 처치', mon: 'p1_ruin_soldier', n: 40, reward: { gold: 250000, items: [['ea_scroll', 5], ['eacc_scroll', 1]] }, lvl: 55 },
  { id: 'c4b', name: '[4장] 옥좌의 주인', desc: '왕관 조각 3개로 옥좌의 방을 열고 망국의 왕 에르반 처치', mon: 'p1_king_erban', n: 1, reward: { gold: 800000, items: [['bew_scroll', 2], ['bea_scroll', 2]] }, lvl: 62 },
  { id: 'c5a', name: '[5장] 잿날개 비룡', desc: '용의 둥지 1층의 잿날개 비룡 처치', mon: 'p1_ashwing', n: 1, reward: { gold: 1000000, items: [['beacc_scroll', 1], ['elixir_dex', 1]] }, lvl: 66 },
  { id: 'c5b', name: '[5장] 고룡 바르세이온', desc: '용의 둥지 최하층의 고룡 처치', mon: 'p1_barseion', n: 1, reward: { gold: 3000000, items: [['bew_scroll', 3], ['bea_scroll', 3], ['elixir_con', 1]] }, lvl: 72 },
);
for (const q of QUESTS) if (q.reward && q.reward.items) q.reward.items = q.reward.items.filter(([k]) => ITEMS[k]);

// ---------- 관문 / 장 시작 이야기 ----------
const P1_GATE = {
  throne: { ok: p => p1Crowns(p) >= 3, why: p => `옥좌의 방 문이 굳게 닫혀 있습니다. 부서진 왕관 조각이 필요합니다 (${p1Crowns(p)}/3). 붉은띠 투사 대장, 몰락한 황금기사, 서리비룡이 하나씩 지니고 있습니다.` },
  nest1: { ok: p => countItem(p, 'ruin_seal') > 0, why: () => '뜨거운 결계가 길을 막습니다. 망국의 왕이 지녔던 [망국의 인장]이 있어야 용의 둥지로 들어갈 수 있습니다.' },
  nest2: { ok: p => countItem(p, 'ruin_seal') > 0, why: () => '[망국의 인장]이 있어야 둥지 최하층으로 내려갈 수 있습니다.' },
};
const P1_STORY = {
  redband_plain: ['1장 · 붉은띠의 북소리', '계곡 너머에서 전쟁 북이 울린다. 붉은 띠를 두른 오크 부족이 옛 왕국의 유물을 약탈해 요새에 쌓고 있다는 소문이다.'],
  redband_fort: ['1장 · 요새 깊은 곳', '투사 대장 그롬마크는 붉은 보석이 박힌 금속 조각을 목에 걸고 있다고 한다. 어딘가 왕관의 일부처럼 보인다는데...'],
  castle_out: ['4장 · 망국의 성채', '백 년 전 하룻밤에 무너진 성. 성벽에는 아직도 갑옷을 입은 병사들이 순찰을 돈다. 그들은 자신이 죽은 줄 모른다.'],
  throne: ['4장 · 옥좌의 방', '세 조각을 맞추자 왕관이 빛을 되찾는다. 옥좌에 앉은 왕 에르반이 천천히 고개를 든다. "왕관을 돌려주러 왔는가, 빼앗으러 왔는가."'],
  nest1: ['5장 · 용의 둥지', '왕이 영생을 얻으려 용과 맺은 맹약, 그 대가로 바친 것이 왕국 전체였다. 인장이 뜨겁게 달아오르며 결계가 열린다.'],
  nest2: ['5장 · 최하층', '용암의 열기 속에서 거대한 그림자가 몸을 일으킨다. 고룡 바르세이온, 맹약의 마지막 주인.'],
};
function p1Story(id) {
  const s = P1_STORY[id], p = G.p; if (!s || !p) return;
  const q = p.quests || (p.quests = {}); const st = q._p1 || (q._p1 = { seen: {} });
  if (st.seen[id]) return; st.seen[id] = 1;
  msg(`【${s[0]}】`, 'rare'); msg(s[1], 'info');
}
function p1Blocked(id) {
  const g = P1_GATE[id], p = G.p;
  if (!g || !p || g.ok(p) || (G.map && G.map.id === id)) return false;
  if (!G._p1warn || G.now - G._p1warn > 1500) { G._p1warn = G.now; msg(g.why(p), 'warn'); }
  return true;
}
{
  const cm = changeMap;
  changeMap = function (id, pos) { if (G.map && p1Blocked(id)) return; const r = cm(id, pos); p1Story(id); return r; };
  const tp = teleportTo;
  teleportTo = function (id) { if (p1Blocked(id)) return; return tp(id); };
  const ui = useItem;
  useItem = function (p, it) { const d = ITEMS[it.key]; if (d && d.type === 'quest') { msg(`${d.name}: ${d.desc}`, 'info'); return; } return ui(p, it); };
}

// ---------- 3D 캐릭터: 플레이어 외형 + 동료 영웅 (웹판은 hd.js 끝의 HERO_SKIN 이 m3_* 시트로 그린다) ----------
const P1_SKINS = {
  lange: { spr: 'en_g3_lange', name: '하프엘프 기사', cls: ['knight', 'elf', 'wizard', 'darkelf'], item: 'oath_lange',
    hero: { cls: 'knight', g: 'm', gi: 9, name: '전설의 하프엘프 기사 엘리안' } },
  sorc: { spr: 'en_g3_sorc', name: '용혈 마법사', cls: ['knight', 'elf', 'wizard', 'darkelf'], item: 'pact_sorc',
    hero: { cls: 'wizard', g: 'f', gi: 9, name: '전설의 용혈 마법사 세라크' } },
};
ITEMS.oath_lange = { name: '하프엘프 기사의 서약서', type: 'skin', skin: 'lange', stack: true, price: 0, icon: (ITEM_VIS.bew_scroll || [76])[0], loot: (ITEM_VIS.bew_scroll || [76, 'scroll'])[1], vis: null,
  desc: '사용하면 하프엘프 기사 엘리안이 동료 영웅으로 합류합니다. 외형은 처음부터 옵션(O)의 [외형]에서 고를 수 있습니다.' };
ITEMS.pact_sorc = { name: '용혈 마법사의 계약서', type: 'skin', skin: 'sorc', stack: true, price: 0, icon: (ITEM_VIS.bea_scroll || [77])[0], loot: (ITEM_VIS.bea_scroll || [77, 'scroll'])[1], vis: null,
  desc: '사용하면 용혈 마법사 세라크가 동료 영웅으로 합류합니다. 외형은 처음부터 옵션(O)의 [외형]에서 고를 수 있습니다.' };
ITEM_TINT.oath_lange = 'sepia(1) hue-rotate(160deg) saturate(2)'; ITEM_TINT.pact_sorc = 'sepia(1) hue-rotate(-40deg) saturate(3)';
// 얻는 곳: 기사는 1장(2장이 생기기 전까지), 마법사는 5장 고룡
MONS.p1_redband_chief.drops.push(['oath_lange', 0.08]);
MONS.p1_barseion.drops.push(['pact_sorc', 0.25]);
for (const q of QUESTS) { if (q.id === 'c1b') q.reward.items.push(['oath_lange', 1]); if (q.id === 'c5b') q.reward.items.push(['pact_sorc', 1]); }

function p1State(p) { const q = p.quests || (p.quests = {}); return q._p1 || (q._p1 = { seen: {} }); }
function p1UseSkin(p, key) {
  const S = P1_SKINS[key], st = p1State(p); st.skins = st.skins || {};
  const has = p.comp && p.comp.heroes && p.comp.heroes.some(h => h.key === 'x_' + key);
  if (!st.skins[key] || !has) {
    st.skins[key] = st.skins[key] || 1;
    if (typeof compNew === 'function' && !has) {
      compInit(p); const h = compNew(p, 'hero', S.hero.gi, { cls: S.hero.cls, g: S.hero.g });
      h.name = S.hero.name; h.skin = S.spr; h.key = 'x_' + key; p.comp.heroes.push(h);
      msg(`${S.hero.name}이(가) 동료로 합류했습니다! (P 동료 창에서 출전시키세요)`, 'rare');
    }
  }
  if (!has && st.look === key) { saveGame(); UI.dirty(); return; }  // 다시 합류: 켜 둔 외형은 그대로
  if (S.cls.includes(p.cls)) {
    st.look = st.look === key ? null : key;
    msg(st.look ? `외형이 ${S.name}의 모습으로 바뀌었습니다.` : '원래 외형으로 돌아왔습니다.', 'info');
  } else if (st.skins[key] === 1) { st.skins[key] = 2; msg(`${S.name} 외형은 ${S.cls.map(c => CLASSES[c].name).join('·')}만 쓸 수 있습니다.`, 'info'); }
  saveGame(); UI.dirty();
}
{
  const hl = hdLook;
  hdLook = function (p) {
    const creating = typeof CREATE !== 'undefined' && p && p !== G.p && !p.quests?._p1 && $('#create') && !$('#create').classList.contains('hidden');
    const st = p && p.quests && p.quests._p1, k = creating ? CREATE.look : st && st.look, S = k && P1_SKINS[k];
    if (S && S.cls.includes(p.cls) && ASSET_DATA.spr[S.spr]) return S.spr;
    return hl(p);
  };
  const ui2 = useItem;
  useItem = function (p, it) { const d = ITEMS[it.key]; if (d && d.type === 'skin') return p1UseSkin(p, d.skin); return ui2(p, it); };
}

// 이미 1장·5장 의뢰를 끝낸 캐릭터에게 서약서·계약서를 한 번 지급
function p1Retro(p) {
  if (!p || !p.quests) return; const st = p1State(p); st.retro = st.retro || {};
  for (const [qid, item] of [['c1b', 'oath_lange'], ['c5b', 'pact_sorc']]) {
    const q = p.quests[qid];
    if (q && q.claimed && !st.retro[qid]) { if (countItem(p, item) > 0) st.retro[qid] = 1; else if (addItem(p, item, 1, 0, true)) { st.retro[qid] = 1; msg(`지난 의뢰 보상으로 [${ITEMS[item].name}]을(를) 받았습니다.`, 'rare'); } }
  }
}
{
  const cm2 = changeMap;
  changeMap = function (id, pos) { const r = cm2(id, pos); try { p1Retro(G.p); } catch (e) { } return r; };
}

// ---------- 외형 선택: 캐릭터 생성 화면 + 옵션(O) ----------
const P1_LOOKS = [['', '기본'], ['lange', '하프엘프 기사'], ['sorc', '용혈 마법사']];
function p1LookButtons(cur, onPick) {
  const d = el('div', 'p1look', '<span class="dim">외형</span> ');
  for (const [k, n] of P1_LOOKS) { const b = el('button', (cur || '') === k ? 'on' : '', n); b.style.cssText = 'margin:2px 4px;padding:4px 10px;' + ((cur || '') === k ? 'border-color:#e0a040;color:#fff' : ''); b.onclick = e => { e.stopPropagation(); onPick(k || null); }; d.appendChild(b); }
  return d;
}
{
  const sc = setupCreate;
  setupCreate = function () {
    sc();
    const box = $('#create-classes'); let row = $('#create-look');
    if (!row) { row = el('div', ''); row.id = 'create-look'; row.style.margin = '4px 0 8px'; box.parentNode.insertBefore(row, box.nextSibling); }
    row.innerHTML = ''; row.appendChild(p1LookButtons(CREATE.look, k => { CREATE.look = k; setupCreate(); }));
  };
  const sg = startGame;
  startGame = function (p, fresh) {
    const r = sg.apply(this, arguments);
    if (fresh && typeof CREATE !== 'undefined' && CREATE.look && p) { p1State(p).look = CREATE.look; }
    return r;
  };
  const so = setupOptions;
  window.p1DrawLook = function () {
    const box = $('#o-look'), p = G.p; if (!box || !p) return;
    box.innerHTML = ''; box.appendChild(p1LookButtons(p1State(p).look, k => { p1State(p).look = k; saveGame(); window.p1DrawLook(); UI.dirty(); }));
  };
  setupOptions = function () {
    so();
    const w = $('#win-opt .body'); if (!w) return;
    const box = el('div', 'row'); box.id = 'o-look'; w.insertBefore(box, w.firstChild); window.p1DrawLook();
  };
  const tg = UI.toggle;
  UI.toggle = function (n) { const r = tg.apply(this, arguments); if (n === 'opt') window.p1DrawLook(); return r; };
}

// ---------- 영웅 뽑기: EX·UX 등급에서 엘리안·세라크 (각 15%) ----------
const P1_DRAW_P = 0.3;
{
  const cn = compNew;
  compNew = function (p, kind, gi, opt) {
    if (kind === 'hero' && gi >= 9 && !opt && R() < P1_DRAW_P) {
      const key = R() < 0.5 ? 'lange' : 'sorc', S = P1_SKINS[key];
      const h = cn(p, 'hero', gi, { cls: S.hero.cls, g: S.hero.g });
      h.name = S.hero.name.replace('전설의', gi >= 10 ? '신화의' : '전설의'); h.skin = S.spr; h.key = 'g_' + key + '_' + gi;
      return h;
    }
    return cn(p, kind, gi, opt);
  };
}

// ===== v8.0 3D 마법 이펙트 (V3) =====
// 원작 코드. 기존 스프라이트 이펙트 위에 깊이(z)·원근·가산 합성으로 입체감을 더한다.
// 월드 좌표(x,y 타일) + 높이 z(px)를 가진 파티클/도형을 toScreen 으로 투영해서 그린다.
// 참고한 아이디어: 셰이더 VFX 프리셋의 "코어 + 섬광 + 충격파 + 파편 + 연기" 레이어 구성.
const V3 = { parts: [], shapes: [], last: 0, MAX: 720, glow: {} };
function v3on() { return !G.opts || G.opts.fx3d !== false; }
function v3glow(col) {
  if (V3.glow[col]) return V3.glow[col];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (V3.glow[col] = c);
}
function v3snd(n, v) { if (typeof sfx === 'function') sfx('x8_' + n, v || 0.5); }
function v3rand(a, b) { return a + Math.random() * (b - a); }
function v3part(o) { if (V3.parts.length >= V3.MAX) V3.parts.shift(); o.t0 = G.now; V3.parts.push(o); return o; }
function v3shape(o) { o.t0 = G.now; V3.shapes.push(o); return o; }
// 방사형 파편: n개, 속도(타일/s), 위로 튀는 힘(px/s), 중력
function v3burst(x, y, z, n, col, sp, up, opt) {
  opt = opt || {};
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = sp * v3rand(0.35, 1);
    v3part({ x, y, z: z + v3rand(-6, 6), vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: up * v3rand(0.3, 1.1), g: opt.g == null ? 420 : opt.g,
      life: v3rand(opt.l0 || 350, opt.l1 || 800), size: v3rand(opt.s0 || 6, opt.s1 || 14), col: opt.cols ? opt.cols[i % opt.cols.length] : col,
      kind: opt.kind || 'glow', rot: Math.random() * 6, vr: v3rand(-9, 9), drag: opt.drag == null ? 1.6 : opt.drag, follow: opt.follow });
  }
}
function v3smoke(x, y, z, n, col, opt) {
  opt = opt || {};
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = v3rand(0.2, opt.sp || 0.9);
    v3part({ x, y, z: z + v3rand(0, 18), vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: v3rand(20, 60), g: -10, life: v3rand(600, 1200), size: v3rand(14, 30), col, kind: 'smoke', drag: 1.2 }); }
}

// ---- 효과 레시피 ----
const V3FX = {
  fire(x, y, k) { k = k || 1; v3snd('fire', 0.55);
    v3shape({ type: 'flash', x, y, z: 26, r: 70 * k, col: 'rgba(255,190,90,1)', dur: 220 });
    v3shape({ type: 'ring', x, y, r0: 0.2, r1: 1.9 * k, col: '255,150,60', w: 7, dur: 420 });
    v3burst(x, y, 24, Math.round(34 * k), null, 3.2 * k, 260, { cols: ['rgba(255,120,30,1)', 'rgba(255,200,80,1)', 'rgba(255,80,20,1)'], g: 160, s0: 8, s1: 18 });
    v3burst(x, y, 20, Math.round(14 * k), 'rgba(255,230,150,1)', 4.2 * k, 380, { kind: 'spark', s0: 2, s1: 4, l0: 300, l1: 700 });
    v3smoke(x, y, 20, Math.round(8 * k), 'rgba(40,24,18,0.42)');
  },
  meteor(x, y) {
    v3shape({ type: 'fall', x, y, col: 'rgba(255,140,40,1)', dur: 260, done: () => { V3FX.fire(x, y, 1.6); v3shape({ type: 'scorch', x, y, r: 1.6, dur: 2200 }); } });
  },
  arcane(x, y) { v3snd('arcane', 0.45);
    v3shape({ type: 'flash', x, y, z: 30, r: 46, col: 'rgba(140,190,255,1)', dur: 180 });
    v3shape({ type: 'ring', x, y, r0: 0.1, r1: 1.1, col: '150,200,255', w: 4, dur: 320, z: 30, tilt: 0.85 });
    v3burst(x, y, 30, 18, 'rgba(120,170,255,1)', 2.6, 120, { g: 0, kind: 'spark', s0: 2, s1: 4, drag: 3 });
  },
  ice(x, y) { v3snd('ice', 0.55);
    v3shape({ type: 'flash', x, y, z: 28, r: 44, col: 'rgba(190,240,255,1)', dur: 200 });
    v3shape({ type: 'ring', x, y, r0: 0.2, r1: 1.2, col: '180,235,255', w: 5, dur: 380 });
    v3burst(x, y, 30, 14, 'rgba(200,245,255,1)', 2.4, 300, { kind: 'shard', s0: 6, s1: 13, g: 700, l0: 500, l1: 900 });
    v3burst(x, y, 30, 10, 'rgba(160,220,255,1)', 1.2, 60, { g: -20, s0: 4, s1: 8, l0: 600, l1: 1000 });
  },
  green(x, y) { v3burst(x, y, 28, 16, 'rgba(120,255,140,1)', 2.2, 160, { kind: 'spark', g: 80, s0: 2, s1: 4 }); v3shape({ type: 'flash', x, y, z: 28, r: 36, col: 'rgba(140,255,150,1)', dur: 160 }); },
  lightning(x, y) { v3snd('lightning', 0.5);
    v3shape({ type: 'bolt', x, y, col: '200,225,255', dur: 320 });
    v3shape({ type: 'ring', x, y, r0: 0.1, r1: 1.3, col: '190,215,255', w: 4, dur: 300 });
    v3burst(x, y, 4, 14, 'rgba(210,230,255,1)', 3, 300, { kind: 'spark', s0: 2, s1: 3, l0: 200, l1: 500 });
  },
  heal(e) { v3snd('heal', 0.45); v3shape({ type: 'helix', follow: e, col: 'rgba(110,255,150,1)', col2: 'rgba(220,255,160,1)', dur: 1100 });
    v3shape({ type: 'ring', follow: e, r0: 0.9, r1: 0.4, col: '120,255,150', w: 3, dur: 700 }); },
  dome(e, c1, c2) { v3snd('shield', 0.45); v3shape({ type: 'dome', follow: e, col: c1, dur: 1000 }); v3shape({ type: 'helix', follow: e, col: c2, col2: c2, dur: 800, n: 10 }); },
  wind(e) { v3snd('bless', 0.45); v3shape({ type: 'tornado', follow: e, col: '160,255,190', dur: 900 }); },
  earth(e) { v3shape({ type: 'runes', follow: e, col: '220,180,90', dur: 1000 }); v3burst(e.x, e.y, 4, 12, 'rgba(160,120,70,0.9)', 1.2, 200, { kind: 'shard', g: 600, s0: 4, s1: 8 }); },
  shadow(e) { v3snd('curse', 0.45); v3smoke(e.x, e.y, 10, 14, 'rgba(25,8,40,0.55)', { sp: 1.1 }); v3burst(e.x, e.y, 30, 14, 'rgba(170,80,255,1)', 1.4, 40, { g: -40, kind: 'spark', s0: 2, s1: 4, l0: 500, l1: 900 }); },
  slash(x, y, dir) { v3snd('crit', 0.4); v3shape({ type: 'arc', x, y, dir, col: '255,240,200', dur: 220, r: 0.9 }); v3burst(x, y, 30, 10, 'rgba(255,220,150,1)', 2.6, 150, { kind: 'spark', s0: 2, s1: 3 }); },
  whirl(e) { v3snd('cleave', 0.5); v3shape({ type: 'blades', follow: e, col: '200,230,255', dur: 560 }); v3shape({ type: 'ring', x: e.x, y: e.y, r0: 0.4, r1: 2.6, col: '200,230,255', w: 5, dur: 460 }); v3smoke(e.x, e.y, 0, 8, 'rgba(90,80,70,0.35)', { sp: 2 }); },
  portal(x, y, inward) { if (inward) v3snd('portal', 0.45); v3shape({ type: 'portal', x, y, col: '190,130,255', dur: 700, inward }); },
  levelup(e) { v3shape({ type: 'pillar', follow: e, col: '255,220,120', dur: 1500 }); v3shape({ type: 'helix', follow: e, col: 'rgba(255,220,120,1)', col2: 'rgba(255,255,220,1)', dur: 1400, n: 26, h: 150 });
    for (let i = 0; i < 3; i++) v3shape({ type: 'ring', follow: e, r0: 0.5, r1: 1.6, col: '255,220,120', w: 3, dur: 900, delay: i * 220, rise: 120 }); },
};

// spawnFx 키 → 3D 레시피
const _v3spawn = spawnFx;
spawnFx = function (key, x, y, o) {
  _v3spawn.apply(this, arguments);
  if (!v3on()) return; o = o || {}; const e = o.follow || { x, y };
  switch (key) {
    case 'hd_fire_burst': if ((o.scale || 1) > 1.3) break; V3FX.fire(x, y, o.scale || 1); break;
    case 'quake': if ((o.scale || 1) >= 1.05) V3FX.meteor(x, y); break;
    case 'hd_energy': V3FX.arcane(x, y); break;
    case 'hd_frost_burst': V3FX.ice(x, y); break;
    case 'spark_green': if (o.follow) V3FX.wind(e); else V3FX.green(x, y); break;
    case 'lightning': V3FX.lightning(x, y); break;
    case 'heal': V3FX.heal(e); break;
    case 'shield': V3FX.dome(e, '120,180,255', 'rgba(140,190,255,1)'); break;
    case 'immunity': V3FX.dome(e, '255,210,110', 'rgba(255,220,130,1)'); break;
    case 'sparkle': if (o.follow && o.dur !== 1400) V3FX.wind(e); break;
    case 'runes': V3FX.earth(e); break;
    case 'hd_shadow': V3FX.shadow(e); break;
    case 'cleave': if ((o.scale || 1) >= 1.1) V3FX.whirl(e); else V3FX.slash(x, y, o.dir || 0); break;
    case 'hd_level_up': V3FX.levelup(e); break;
  }
};
const _v3proj = launchProj;
launchProj = function (src, tg, fxKey) {
  _v3proj.apply(this, arguments);
  const pr = G.proj[G.proj.length - 1]; if (!pr) return;
  pr.v3 = { plasmaball: 'arcane', icicle: 'ice', fireball: 'fire' }[fxKey] || null; pr.v3t = 0;
};
if (typeof randomTeleport === 'function') {
  const _v3tp = randomTeleport;
  randomTeleport = function (p) { const ox = p.x, oy = p.y, om = G.map; const r = _v3tp.apply(this, arguments);
    // 실제 이동은 0.25초 뒤에 일어나므로 그다음에 확인한다
    setTimeout(() => { if (v3on() && G.map === om && (p.x !== ox || p.y !== oy)) { V3FX.portal(ox, oy, true); V3FX.portal(p.x, p.y, false); } }, 280); return r; };
}

// ---- 그리기 ----
const V3ORB = { arcane: ['rgba(120,170,255,1)', 'rgba(190,220,255,1)'], ice: ['rgba(150,225,255,1)', 'rgba(230,250,255,1)'], fire: ['rgba(255,110,30,1)', 'rgba(255,210,90,1)'] };
function v3scr(o) { const pos = o.follow || o; return toScreen(pos.x, pos.y); }
function drawV3() {
  if (!v3on()) { V3.parts.length = 0; V3.shapes.length = 0; return; }
  const now = G.now, dt = Math.min(0.05, Math.max(0, (now - (V3.last || now)) / 1000)); V3.last = now;
  const c = ctx;
  // 투사체 코어 + 꼬리
  for (const pr of G.proj) {
    if (!pr.v3) continue; const cols = V3ORB[pr.v3]; const s = toScreen(pr.x, pr.y); const t = (now - pr.t0) / 1000;
    pr.v3t += dt; while (pr.v3t > 0.016) { pr.v3t -= 0.016;
      v3part({ x: pr.x + v3rand(-0.08, 0.08), y: pr.y + v3rand(-0.08, 0.08), z: 34 + v3rand(-4, 4), vx: 0, vy: 0, vz: pr.v3 === 'fire' ? 30 : 0, g: 0, life: pr.v3 === 'fire' ? 420 : 300, size: pr.v3 === 'fire' ? 14 : 9, col: cols[Math.random() < 0.5 ? 0 : 1], kind: 'glow', drag: 0 }); }
    const r = (pr.v3 === 'fire' ? 26 : 20) * (1 + Math.sin(t * 30) * 0.08);
    c.drawImage(v3glow(cols[0]), s.x - r * 1.6, s.y - 34 - r * 1.6, r * 3.2, r * 3.2);
    c.drawImage(v3glow(cols[1]), s.x - r * 0.6, s.y - 34 - r * 0.6, r * 1.2, r * 1.2);
  }
  // 파티클 업데이트
  const P = V3.parts; let w = 0;
  for (let i = 0; i < P.length; i++) { const p = P[i]; if (now - p.t0 >= p.life) continue;
    const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy *= d; p.vz -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.z < 0 && p.kind !== 'smoke') { p.z = 0; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; }
    p.rot += (p.vr || 0) * dt; P[w++] = p; }
  P.length = w;
  // 연기(일반 합성) 먼저
  c.globalCompositeOperation = 'source-over';
  for (const p of P) { if (p.kind !== 'smoke') continue; const k = (now - p.t0) / p.life; const s = toScreen(p.x, p.y); const r = p.size * (0.6 + k * 1.4);
    c.globalAlpha = (1 - k) * 0.9; c.fillStyle = p.col; c.beginPath(); c.arc(s.x, s.y - p.z, r, 0, 6.283); c.fill(); }
  for (const sh of V3.shapes) if (sh.type === 'scorch') { const k = (now - sh.t0) / sh.dur; const s = v3scr(sh);
    c.globalAlpha = 0.5 * (1 - k); c.fillStyle = '#1a0d06'; c.beginPath(); c.ellipse(s.x, s.y, sh.r * TW / 2, sh.r * TH / 2, 0, 0, 6.283); c.fill(); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
  for (const p of P) { if (p.kind === 'smoke') continue; const k = (now - p.t0) / p.life; const s = toScreen(p.x, p.y); const a = 1 - k;
    if (p.kind === 'shard') { c.save(); c.translate(s.x, s.y - p.z); c.rotate(p.rot); c.globalAlpha = a; c.fillStyle = p.col; const r = p.size;
      c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.35, 0); c.lineTo(0, r * 0.6); c.lineTo(-r * 0.35, 0); c.closePath(); c.fill(); c.restore(); continue; }
    if (p.kind === 'spark') { c.globalAlpha = a; c.strokeStyle = p.col; c.lineWidth = p.size * 0.6; c.beginPath(); c.moveTo(s.x, s.y - p.z);
      const e = toScreen(p.x - p.vx * 0.04, p.y - p.vy * 0.04); c.lineTo(e.x, e.y - p.z + p.vz * 0.04); c.stroke(); continue; }
    const r = p.size * (1 - k * 0.5); c.globalAlpha = a; c.drawImage(v3glow(p.col), s.x - r, s.y - p.z - r, r * 2, r * 2); }
  // 도형
  const S = V3.shapes; w = 0;
  for (let i = 0; i < S.length; i++) { const sh = S[i]; const el = now - sh.t0 - (sh.delay || 0);
    if (el > sh.dur) { if (sh.done) sh.done(); continue; } S[w++] = sh; if (el < 0) continue;
    const k = el / sh.dur; const s = v3scr(sh);
    if (!sh.follow) { v3draw(c, sh, s, k, el); continue; }
    // 웹판: 3D 캐릭터 키(약 134px)에 맞춰 몸을 감싸는 효과를 발 기준으로 키운다
    const q = sh.type === 'dome' ? 1.75 : 1.35; c.save(); c.translate(s.x, s.y); c.scale(q, q); v3draw(c, sh, { x: 0, y: 0 }, k, el); c.restore(); }
  S.length = w;
  c.globalAlpha = 1;
}
function v3draw(c, sh, s, k, el) {
  const rgb = sh.col;
  switch (sh.type) {
    case 'flash': { const r = sh.r * (0.6 + k * 0.8); c.globalAlpha = 1 - k; c.drawImage(v3glow(sh.col), s.x - r, s.y - sh.z - r, r * 2, r * 2); break; }
    case 'ring': { const r = sh.r0 + (sh.r1 - sh.r0) * (1 - Math.pow(1 - k, 2)); const z = (sh.z || 2) + (sh.rise || 0) * k;
      c.globalAlpha = (1 - k); c.strokeStyle = `rgba(${rgb},1)`; c.lineWidth = sh.w * (1 - k * 0.6);
      c.beginPath(); c.ellipse(s.x, s.y - z, r * TW / 2, r * TH / 2 * (sh.tilt ? 2 * sh.tilt : 1), 0, 0, 6.283); c.stroke();
      c.globalAlpha = (1 - k) * 0.35; c.lineWidth = sh.w * 3; c.stroke(); break; }
    case 'fall': { const z = 420 * (1 - k), dx = 120 * (1 - k); c.globalAlpha = 1;
      for (let j = 0; j < 8; j++) { const t = j / 8, r = 30 * (1 - t); c.globalAlpha = 1 - t; c.drawImage(v3glow(sh.col), s.x - dx - t * 60 - r, s.y - z - t * 200 * 0.5 - r, r * 2, r * 2); }
      c.globalAlpha = 1; c.drawImage(v3glow('rgba(255,240,200,1)'), s.x - dx - 14, s.y - z - 14, 28, 28); break; }
    case 'bolt': { if (!sh.pts || el - (sh.rt || 0) > 50) { sh.rt = el; sh.pts = []; let x = 0; for (let j = 0; j <= 10; j++) { sh.pts.push([x, -520 + j * 52]); x += v3rand(-18, 18); } sh.pts[10][0] = 0; }
      for (const [lw, a] of [[12, 0.25], [5, 0.6], [2, 1]]) { c.globalAlpha = a * (1 - k); c.strokeStyle = lw === 2 ? '#fff' : `rgba(${rgb},1)`; c.lineWidth = lw;
        c.beginPath(); sh.pts.forEach(([px, py], j) => j ? c.lineTo(s.x + px, s.y + py) : c.moveTo(s.x + px, s.y + py)); c.stroke(); }
      c.globalAlpha = 1 - k; c.drawImage(v3glow(`rgba(${rgb},1)`), s.x - 50, s.y - 50, 100, 100); break; }
    case 'helix': { const n = sh.n || 16, H = sh.h || 90;
      for (let j = 0; j < n; j++) { const ph = j / n; const t = (k * 1.4 + ph) % 1; const ang = t * 12 + (j % 2) * Math.PI; const rr = 0.55 * (1 - t * 0.4);
        const px = s.x + Math.cos(ang) * rr * TW / 2, py = s.y + Math.sin(ang) * rr * TH / 2 - t * H; const front = Math.sin(ang) > 0;
        const r = (front ? 9 : 6) * (1 - k * 0.5); c.globalAlpha = (front ? 1 : 0.55) * Math.min(1, (1 - k) * 2); c.drawImage(v3glow(j % 2 ? sh.col2 : sh.col), px - r, py - r, r * 2, r * 2); } break; }
    case 'dome': { const a = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85; const R = 0.95 * TW / 2, cy = s.y - 26;
      const g = c.createRadialGradient(s.x - R * 0.3, cy - R * 0.4, 2, s.x, cy, R);
      g.addColorStop(0, `rgba(${rgb},0.05)`); g.addColorStop(0.75, `rgba(${rgb},0.12)`); g.addColorStop(1, `rgba(${rgb},0.55)`);
      c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(s.x, cy, R, 0, 6.283); c.fill();
      c.strokeStyle = `rgba(${rgb},0.8)`; c.lineWidth = 1.5; const rot = el / 400;
      for (let j = 0; j < 3; j++) { const w2 = Math.abs(Math.cos(rot + j * 1.05)) * R; c.beginPath(); c.ellipse(s.x, cy, w2, R, 0, 0, 6.283); c.stroke(); }
      c.beginPath(); c.ellipse(s.x, cy, R, R * 0.35, 0, 0, 6.283); c.stroke(); break; }
    case 'tornado': { for (let j = 0; j < 5; j++) { const t = j / 5; const rr = (0.35 + t * 0.6) * TW / 2, z = 6 + t * 70; const rot = el / 90 + j;
        c.globalAlpha = (1 - k) * (0.9 - t * 0.4); c.strokeStyle = `rgba(${rgb},1)`; c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(s.x, s.y - z, rr, rr * 0.32, 0, rot, rot + 4.2); c.stroke(); } break; }
    case 'runes': { const r = 1.1 * TW / 2; c.globalAlpha = Math.min(1, (1 - k) * 2); c.strokeStyle = `rgba(${rgb},1)`; c.lineWidth = 2;
      c.beginPath(); c.ellipse(s.x, s.y, r, r / 2, 0, 0, 6.283); c.stroke(); c.beginPath(); c.ellipse(s.x, s.y, r * 0.7, r * 0.35, 0, 0, 6.283); c.stroke();
      const rot = el / 600; c.beginPath(); for (let j = 0; j <= 6; j++) { const a = rot + j * (Math.PI * 2 / 6) * 2; const px = s.x + Math.cos(a) * r * 0.7, py = s.y + Math.sin(a) * r * 0.35; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); break; }
    case 'arc': { const a0 = (sh.dir || 0) * Math.PI / 4 + Math.PI * 0.25; const r = sh.r * TW / 2; c.globalAlpha = 1 - k;
      for (const [lw, al] of [[14, 0.25], [6, 0.7], [2, 1]]) { c.globalAlpha = al * (1 - k); c.strokeStyle = lw === 2 ? '#fff' : `rgba(${rgb},1)`; c.lineWidth = lw;
        c.beginPath(); c.ellipse(s.x, s.y - 30, r, r * 0.5, 0, a0 - 1.2 + k * 1.4, a0 + 0.2 + k * 1.4); c.stroke(); } break; }
    case 'blades': { const r = 1.4 * TW / 2;
      for (let j = 0; j < 3; j++) { const rot = el / 70 + j * 2.094;
        for (const [lw, al] of [[12, 0.22], [4, 0.8]]) { c.globalAlpha = al * (1 - k * 0.8); c.strokeStyle = `rgba(${rgb},1)`; c.lineWidth = lw;
          c.beginPath(); c.ellipse(s.x, s.y - 24, r, r * 0.45, 0, rot, rot + 1.3); c.stroke(); } } break; }
    case 'portal': { const a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8; const rot = el / 120; const H = 46, Wd = 26;
      c.globalAlpha = a; c.strokeStyle = `rgba(${rgb},1)`; c.lineWidth = 3;
      for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(s.x, s.y - 40, Wd * (1 - j * 0.25), H * (1 - j * 0.25), 0, rot + j, rot + j + 4.6); c.stroke(); }
      c.drawImage(v3glow(`rgba(${rgb},1)`), s.x - 40, s.y - 80, 80, 80);
      if (Math.random() < 0.7) { const ang = Math.random() * 6.28, d = sh.inward ? 1.2 : 0.1;
        v3part({ x: sh.x + Math.cos(ang) * d, y: sh.y + Math.sin(ang) * d, z: v3rand(10, 70), vx: -Math.cos(ang) * (sh.inward ? 2 : -2), vy: -Math.sin(ang) * (sh.inward ? 2 : -2), vz: 0, g: 0, life: 450, size: 6, col: `rgba(${rgb},1)`, kind: 'glow', drag: 0 }); }
      break; }
    case 'pillar': { const a = k < 0.1 ? k / 0.1 : 1 - (k - 0.1) / 0.9; const H = 280, wd = 34 * (1 - k * 0.4);
      const g = c.createLinearGradient(0, s.y - H, 0, s.y); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.6, `rgba(${rgb},0.45)`); g.addColorStop(1, `rgba(${rgb},0.9)`);
      c.globalAlpha = a; c.fillStyle = g; c.fillRect(s.x - wd / 2, s.y - H, wd, H); c.fillStyle = `rgba(255,255,240,0.5)`; c.fillRect(s.x - wd / 6, s.y - H * 0.8, wd / 3, H * 0.8);
      c.drawImage(v3glow(`rgba(${rgb},1)`), s.x - 60, s.y - 30, 120, 60); break; }
  }
}
// 렌더 루프 연결은 render.js(이펙트 그린 뒤)에서 drawV3() 호출
// 옵션 창에 토글 추가
if (typeof setupOptions === 'function') {
  const _v3so = setupOptions;
  setupOptions = function () { _v3so.apply(this, arguments);
    const w = $('#win-opt .body'); if (!w || $('#o-fx3d')) return;
    const lb = document.createElement('label'); lb.innerHTML = '<input type="checkbox" id="o-fx3d"> 3D 마법 이펙트'; w.insertBefore(lb, w.firstChild.nextSibling);
    const cb = $('#o-fx3d'); cb.checked = G.opts.fx3d !== false; cb.onchange = e => { G.opts.fx3d = e.target.checked; };
  };
}
