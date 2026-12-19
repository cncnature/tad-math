/* TAD 공부방 — 쿼터뷰 RPG 「은빛 대륙」 (#/rpg) · js/rpg.js (지연 로딩 묶음 'rpg')
   장르: 쿼터뷰(아이소메트릭) MMORPG풍 싱글 플레이 — 클릭 이동, 몬스터 클릭 시 자동 공격, 자동 사냥, 물약 단축키, 장비 강화, 필드 보스.
   세계관·이름·그림은 모두 자작(한국 설화 몬스터: 들쥐·멧돼지·늑대·도깨비·해골 병사·구미호·이무기). 특정 상용 게임의 이름·지명·그림은 쓰지 않는다.
   공부 연동
   - 플레이 시간: 🎟 게임 시간 지갑(imm:tok)에서 분 단위로 꺼내 쓴다(매일 무료 5분). 시간이 0 이 되면 멈추고 공부로 안내.
   - 강화 주문서: 오직 마을 현자의 퀴즈(학생 학년의 수학 소단원·과목 차시 문제) 정답으로만 얻는다(하루 20장). 퀴즈 기록은 logQ 로 남아 복습에 쓰인다.
   - 강화 확률은 화면에 그대로 공개하고(게임산업법 확률 공개 취지), 실패해도 장비가 사라지지 않으며 '축복 게이지'가 쌓여 다음 확률이 오른다. 실제 돈은 쓰지 않는다.
   연출: 베기 궤적·화염구 꼬리·연쇄 번개·얼음 파편·레벨 업 빛기둥·아이템 등급 광선·피해 숫자·히트 정지·화면 흔들림(Vlambeer, 사쿠라이 히트스톱 원칙). */
window.RPG_INIT=function(A){
  const {D,store,render,esc,profile,setup,logQ}=A;
  const TAU=Math.PI*2, rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, pick=a=>a[Math.floor(Math.random()*a.length)];
  const TW=64, TH=32, N=64;           // 타일 크기, 지도 N×N
  const VC={x:N/2,y:N/2};             // 마을 중심
  const today=()=>{ const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };

  // ---------------- 직업·몬스터·장비 ----------------
  const CLASSES={
    knight:{n:'기사',ic:'🛡️',desc:'튼튼한 근접 전사. 회전 베기로 둘러싼 적을 쓸어 낸다.',hp:140,mp:40,atk:14,def:6,range:1.3,aspd:1.0,col:'#5a7ab8',
      skills:[{id:'whirl',n:'회전 베기',mp:12,cd:4,ic:'🌀'},{id:'rush',n:'돌진 일격',mp:10,cd:6,ic:'⚡'}]},
    archer:{n:'궁수',ic:'🏹',desc:'멀리서 쏘는 사수. 세 발 쏘기와 화살비.',hp:100,mp:60,atk:12,def:3,range:6,aspd:1.25,col:'#3a8a4a',
      skills:[{id:'triple',n:'세 발 쏘기',mp:8,cd:2.5,ic:'🔱'},{id:'rain',n:'화살비',mp:20,cd:8,ic:'🌧️'}]},
    mage:{n:'마법사',ic:'🔮',desc:'원소 마법사. 화염구·연쇄 번개·얼음창.',hp:85,mp:110,atk:11,def:2,range:5.5,aspd:.85,col:'#7a4ab8',
      skills:[{id:'fire',n:'화염구',mp:10,cd:1.6,ic:'🔥'},{id:'chain',n:'연쇄 번개',mp:18,cd:5,ic:'🌩️'},{id:'ice',n:'얼음창',mp:14,cd:3.5,ic:'❄️'}]}
  };
  const MON={
    rat:{n:'들쥐',lv:1,hp:30,atk:5,def:0,spd:2.2,xp:6,col:'#8a7a6a',size:.55,kind:'beast',gold:[1,4]},
    boar:{n:'멧돼지',lv:3,hp:70,atk:9,def:2,spd:2,xp:14,col:'#6a4a32',size:.85,kind:'beast',gold:[3,8],tusk:1},
    wolf:{n:'잿빛 늑대',lv:6,hp:110,atk:14,def:3,spd:3,xp:26,col:'#6a6a72',size:.8,kind:'beast',gold:[5,12]},
    dokkaebi:{n:'도깨비',lv:9,hp:180,atk:19,def:5,spd:2.2,xp:44,col:'#3a6aa8',size:1,kind:'goblin',gold:[10,22]},
    skeleton:{n:'해골 병사',lv:12,hp:240,atk:24,def:8,spd:2,xp:62,col:'#d8d4c4',size:1,kind:'skel',gold:[14,30]},
    gumiho:{n:'구미호',lv:15,hp:2200,atk:34,def:10,spd:2.6,xp:900,col:'#f0e0c8',size:1.6,kind:'fox',boss:1,gold:[200,320]},
    imugi:{n:'이무기',lv:18,hp:4200,atk:42,def:12,spd:1.6,xp:1800,col:'#3a6a5a',size:2.4,kind:'serpent',boss:1,field:1,gold:[400,600]}
  };
  const ZONES=[{n:'새벽 마을',r:[0,6],mons:[]},{n:'은빛 들판',r:[6,15],mons:['rat','boar']},{n:'그림자 숲',r:[15,22],mons:['wolf','dokkaebi']},{n:'잊힌 유적',r:[22,40],mons:['skeleton','dokkaebi']}];
  const GRADE={c:{n:'일반',col:'#e8e8e8'},r:{n:'희귀',col:'#5aa8ff'},e:{n:'영웅',col:'#c070ff'},l:{n:'전설',col:'#ffb030'}};
  const WEAP={knight:['나무 검','청동 검','은빛 장검','용비늘 대검'],archer:['짧은 활','사냥꾼의 활','은빛 장궁','봉황 깃 활'],mage:['참나무 지팡이','수정 지팡이','은빛 마도봉','천둥새 지팡이']};
  const ARM=['헝겊 옷','가죽 갑옷','사슬 갑옷','은빛 판금'];
  // 강화 성공 확률(공개). 실패해도 장비 유지, 축복 게이지 +(실패 시 10%p, 다음 시도에 더해짐, 성공하면 초기화)
  const ENCH=[1,1,1,1,.8,.65,.5,.4,.3,.2];   // +0→+1 … +9→+10
  const SCROLL_DAY=20, FREE_MIN=5;

  // ---------------- 저장 ----------------
  const blank=()=>({v:1,cls:null,name:'',lv:1,xp:0,hp:0,mp:0,gold:30,pot:{hp:5,mp:3},scroll:0,bless:0,
    eq:{w:{t:0,g:'c',e:0},a:{t:0,g:'c',e:0}},bag:[],x:VC.x,y:VC.y+2,quizDay:'',quizN:0,quizOk:0,kills:0,bossKills:0,auto:false,autoPot:true,sess:0,freeDay:''});
  let S=Object.assign(blank(),store.get('rpg',{}));
  const persist=()=>store.set('rpg',S);

  // ---------------- 지도(시드 고정 생성) ----------------
  let seed=20261219; const srnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const MAP=[]; // {h:지형, o:장애물}
  const zoneOf=(x,y)=>{ const d=Math.hypot(x-VC.x,y-VC.y); return ZONES.findIndex(z=>d>=z.r[0]&&d<z.r[1]); };
  const LAKE={x:N/2+20,y:N/2-16,r:5.5}, DEN={x:N/2-19,y:N/2+19};
  for(let y=0;y<N;y++){ MAP[y]=[]; for(let x=0;x<N;x++){ const z=zoneOf(x,y); const dl=Math.hypot(x-LAKE.x,y-LAKE.y);
    let h=z<=0?'town':z===1?'grass':z===2?'forest':'ruin'; if(dl<LAKE.r) h='water'; else if(dl<LAKE.r+1.2) h='sand';
    let o=null; const r=srnd(); if(h==='grass'&&r<.06) o='tree'; else if(h==='forest'&&r<.22) o='pine'; else if(h==='ruin'&&r<.08) o=srnd()<.5?'pillar':'rock'; else if(h==='grass'&&r<.09) o='rock'; else if(h==='town'&&r<.03&&Math.hypot(x-VC.x,y-VC.y)>3) o='lamp';
    if(x<1||y<1||x>N-2||y>N-2) o='wall'; if(Math.hypot(x-DEN.x,y-DEN.y)<3) o=null;
    MAP[y][x]={h,o,shade:srnd()}; } }
  const walk=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&MAP[y][x].h!=='water'&&!(MAP[y][x].o&&MAP[y][x].o!=='lamp');
  const NPC=[{id:'sage',n:'현자 다온',x:VC.x-2,y:VC.y-1,col:'#e8e0c0',role:'퀴즈로 강화 주문서'},{id:'smith',n:'대장장이 무쇠',x:VC.x+2,y:VC.y-1,col:'#8a4a2a',role:'장비 강화'},{id:'shop',n:'상인 버들',x:VC.x,y:VC.y+3,col:'#4a8a6a',role:'물약 상점'}];
  NPC.forEach(n=>{ MAP[Math.round(n.y)][Math.round(n.x)].o=null; });

  // ---------------- 화면 좌표 ----------------
  const iso=(x,y)=>({x:(x-y)*TW/2,y:(x+y)*TH/2});
  const unIso=(sx,sy)=>({x:(sx/(TW/2)+sy/(TH/2))/2,y:(sy/(TH/2)-sx/(TW/2))/2});

  // ---------------- 실행 상태 ----------------
  let cv,ctx,W,H,DPR,raf=0,running=false,last=0,mapCv=null;
  const cam={x:0,y:0,shake:0};
  let P=null, mons=[], fx=[], parts=[], texts=[], drops=[], projs=[], hitstop=0, logs=[], target=null, uiPanel=null, bossT=0, foxT=0, timeLeft=0, clickMark=null;

  function stats(){ const c=CLASSES[S.cls]; const lv=S.lv; const w=S.eq.w, a=S.eq.a; const gm={c:1,r:1.25,e:1.6,l:2.1};
    return {maxHp:Math.round(c.hp+lv*14+(a.t*12+a.e*6)*gm[a.g]), maxMp:Math.round(c.mp+lv*6+(S.cls==='mage'?lv*3:0)),
      atk:Math.round((c.atk+lv*2.6+(w.t*7+w.e*3+(w.e>=7?(w.e-6)*3:0))*gm[w.g])), def:Math.round(c.def+lv*1.1+(a.t*4+a.e*2)*gm[a.g]), range:c.range, aspd:c.aspd}; }
  function spawnPlayer(){ const st=stats(); P={x:S.x,y:S.y,path:[],ang:1,walk:0,atkT:0,swing:0,cast:0,flash:0,dead:0,cds:{},regenT:0};
    if(!S.hp||S.hp>st.maxHp) S.hp=st.maxHp; if(!S.mp||S.mp>st.maxMp) S.mp=st.maxMp; }
  function spawnMon(type,x,y){ const m=MON[type]; const lvBoost=m.boss?0:Math.max(0,Math.floor((Math.hypot(x-VC.x,y-VC.y)-6)/6));
    const o={type,def:m,x,y,hx:x,hy:y,hp:m.hp*(1+lvBoost*.25),max:m.hp*(1+lvBoost*.25),lv:m.lv+lvBoost,atk:m.atk*(1+lvBoost*.15),dfn:m.def,ang:0,walk:rnd(0,9),atkT:rnd(.5,1.5),flash:0,path:[],aggro:false,wanderT:rnd(1,4),dead:0,slow:0,patT:3,spawn:.6};
    mons.push(o); return o; }
  function populate(){ mons=[]; for(let i=0;i<90;i++){ const x=ri(2,N-3), y=ri(2,N-3); if(!walk(x,y)) continue; const z=zoneOf(x,y); if(z<=0) continue; const zz=ZONES[z]; if(!zz||!zz.mons.length) continue; spawnMon(pick(zz.mons),x+.5,y+.5); }
    spawnMon('gumiho',DEN.x,DEN.y); }
  function respawn(dt){ const alive=mons.filter(m=>!m.def.boss).length; if(alive<80&&Math.random()<dt*1.5){ for(let k=0;k<5;k++){ const x=ri(2,N-3), y=ri(2,N-3); if(!walk(x,y)) continue; const z=zoneOf(x,y); if(z<=0||!ZONES[z]) continue; if(Math.hypot(x-P.x,y-P.y)<8) continue; spawnMon(pick(ZONES[z].mons),x+.5,y+.5); break; } }
    if(!mons.some(m=>m.type==='gumiho')){ foxT+=dt; if(foxT>180){ foxT=0; spawnMon('gumiho',DEN.x,DEN.y); log('🦊 구미호가 여우굴에 다시 나타났습니다.','#ffcf80'); } }
    if(!mons.some(m=>m.type==='imugi')){ bossT+=dt; if(bossT>300){ bossT=0; spawnMon('imugi',LAKE.x-LAKE.r-1.5,LAKE.y); log('🐉 [필드 보스] 이무기가 은빛 호수에서 깨어났습니다!','#ff8a6a'); shake(10); } } }

  // ---------------- 길찾기(A*) ----------------
  function findPath(sx,sy,tx,ty,maxN=2600){ sx=Math.floor(sx); sy=Math.floor(sy); tx=Math.floor(tx); ty=Math.floor(ty); if(!walk(tx,ty)){ // 가까운 걸을 수 있는 칸
      let best=null,bd=1e9; for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++){ if(walk(tx+dx,ty+dy)){ const d=dx*dx+dy*dy; if(d<bd){bd=d;best=[tx+dx,ty+dy];} } } if(!best) return []; [tx,ty]=best; }
    const key=(x,y)=>y*N+x; const open=[[sx,sy]]; const g={[key(sx,sy)]:0}, f={[key(sx,sy)]:0}, came={}; const closed=new Set(); let n=0;
    while(open.length&&n++<maxN){ let bi=0; for(let i=1;i<open.length;i++) if(f[key(...open[i])]<f[key(...open[bi])]) bi=i; const [cx,cy]=open.splice(bi,1)[0]; const ck=key(cx,cy);
      if(cx===tx&&cy===ty){ const path=[]; let k=ck; while(k in came){ path.unshift([k%N+.5,Math.floor(k/N)+.5]); k=came[k]; } return path; }
      closed.add(ck); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ const nx=cx+dx, ny=cy+dy, nk=key(nx,ny); if(!walk(nx,ny)||closed.has(nk)) continue; if(dx&&dy&&(!walk(cx+dx,cy)||!walk(cx,cy+dy))) continue;
        const ng=g[ck]+(dx&&dy?1.414:1); if(!(nk in g)||ng<g[nk]){ g[nk]=ng; f[nk]=ng+Math.hypot(tx-nx,ty-ny); came[nk]=ck; if(!open.some(o=>o[0]===nx&&o[1]===ny)) open.push([nx,ny]); } } }
    return []; }

  // ---------------- 효과 ----------------
  const shake=v=>{ cam.shake=Math.min(18,cam.shake+v); };
  function part(x,y,o){ if(parts.length>700) return; parts.push(Object.assign({x,y,z:0,vx:0,vy:0,vz:0,life:.6,max:.6,size:3,col:'#fff',g:0,add:false,drag:2},o)); }
  function burst(x,y,n,o){ for(let i=0;i<n;i++){ const a=rnd(0,TAU), s=rnd(o.smin||.5,o.smax||3); part(x,y,Object.assign({},o,{vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:rnd(o.zmin||0,o.zmax||60),life:rnd(o.lmin||.3,o.lmax||.7)})); } parts.forEach(p=>p.max=p.max<p.life?p.life:p.max); }
  function txt(x,y,s,col,big){ texts.push({x,y,z:40,s,col,big,life:1,max:1}); }
  function log(s,col){ logs.push({s,col:col||'#dfe6f2',t:Date.now()}); if(logs.length>7) logs.shift(); }

  // ---------------- 전투 ----------------
  function dmgCalc(atk,dfn){ const crit=Math.random()<.07; let d=Math.max(1,Math.round(atk*rnd(.85,1.15)-dfn*.5)); if(crit) d=Math.round(d*1.8); return {d,crit}; }
  function hitMon(m,atk,opt={}){ if(m.dead) return; const {d,crit}=dmgCalc(atk*(opt.mul||1),m.dfn); m.hp-=d; m.flash=.12; m.aggro=true;
    txt(m.x,m.y,crit?d+'!':d,crit?'#ffd84a':opt.col||'#fff',crit); if(crit){ hitstop=Math.max(hitstop,.06); shake(3); }
    burst(m.x,m.y,crit?10:5,{col:opt.col||'#ffe9b0',add:true,smin:1,smax:4,zmin:10,zmax:50,lmin:.15,lmax:.35});
    if(!m.def.boss&&opt.kb){ const a=Math.atan2(m.y-P.y,m.x-P.x); const nx=m.x+Math.cos(a)*opt.kb, ny=m.y+Math.sin(a)*opt.kb; if(walk(Math.floor(nx),Math.floor(ny))){ m.x=nx; m.y=ny; } }
    if(m.hp<=0) killMon(m); }
  function killMon(m){ m.dead=1; S.kills++; const xp=Math.round(m.def.xp*(1+(m.lv-m.def.lv)*.2)); gainXp(xp); txt(m.x,m.y-.3,`+${xp} EXP`,'#9fe0ff');
    burst(m.x,m.y,m.def.boss?60:18,{col:m.def.col,smin:1,smax:m.def.boss?8:4,zmin:20,zmax:120,lmin:.4,lmax:1,size:4,g:220});
    hitstop=Math.max(hitstop,m.def.boss?.3:.04); shake(m.def.boss?16:2);
    const [g0,g1]=m.def.gold; drops.push({x:m.x+rnd(-.3,.3),y:m.y+rnd(-.3,.3),k:'gold',v:ri(g0,g1),t:0});
    // 장비 떨굼: 등급 확률 공개(보스는 희귀 이상)
    const r=Math.random(); const chance=m.def.boss?1:.06; if(r<chance){ const g=m.def.boss?(Math.random()<.25?'l':Math.random()<.6?'e':'r'):(Math.random()<.08?'e':Math.random()<.35?'r':'c'); const slot=Math.random()<.5?'w':'a'; const tier=clamp(Math.floor((m.lv-1)/5),0,3); drops.push({x:m.x+rnd(-.4,.4),y:m.y+rnd(-.4,.4),k:'eq',slot,tier,g}); }
    if(Math.random()<.18) drops.push({x:m.x+rnd(-.4,.4),y:m.y+rnd(-.4,.4),k:'hp'});
    if(m.def.boss){ S.bossKills++; log(`🏆 ${m.def.n} 처치! 보상이 쏟아집니다.`,'#ffd23f'); for(let i=0;i<4;i++) drops.push({x:m.x+rnd(-1,1),y:m.y+rnd(-1,1),k:'gold',v:ri(g0,g1)/4|0}); fx.push({k:'pillar',x:m.x,y:m.y,life:1.6,max:1.6,col:'#ffd23f'}); }
    if(target===m) target=null; }
  function gainXp(n){ S.xp+=n; let need=xpNeed(); while(S.xp>=need){ S.xp-=need; S.lv++; need=xpNeed(); const st=stats(); S.hp=st.maxHp; S.mp=st.maxMp; fx.push({k:'pillar',x:P.x,y:P.y,life:1.4,max:1.4,col:'#9fe0ff'}); fx.push({k:'ring',x:P.x,y:P.y,r0:.2,r1:3,life:.6,max:.6,col:'159,224,255'});
    burst(P.x,P.y,50,{col:'#bfeaff',add:true,smin:1,smax:5,zmin:40,zmax:200,lmin:.6,lmax:1.4}); txt(P.x,P.y-.5,`LEVEL UP! Lv.${S.lv}`,'#9fe0ff',true); log(`✨ 레벨이 올랐습니다! (Lv.${S.lv})`,'#9fe0ff'); sfx('lvl'); } }
  const xpNeed=()=>Math.round(40*Math.pow(S.lv,1.55));
  function hurtP(d,from){ if(P.dead) return; const st=stats(); const dd=Math.max(1,Math.round(d*rnd(.85,1.15)-st.def*.5)); S.hp-=dd; P.flash=.15; txt(P.x,P.y,'-'+dd,'#ff6a5a'); shake(2); sfx('hurt');
    if(S.autoPot&&S.hp<st.maxHp*.4) usePot('hp',true);
    if(S.hp<=0){ S.hp=0; P.dead=1; P.path=[]; target=null; log('💀 쓰러졌습니다. 마을에서 다시 일어납니다(은화 10% 잃음).','#ff8a7a'); S.gold=Math.floor(S.gold*.9); setTimeout(()=>{ const st2=stats(); S.hp=st2.maxHp*.5|0; S.mp=st2.maxMp*.5|0; P.x=VC.x; P.y=VC.y+2; P.dead=0; persist(); },1800); } }
  function usePot(k,auto){ if(S.pot[k]<=0){ if(!auto) log(`${k==='hp'?'체력':'마나'} 물약이 없습니다. 상인 버들에게 사세요.`,'#ffb0a0'); return; } const st=stats(); if(k==='hp'&&S.hp>=st.maxHp) return; if(k==='mp'&&S.mp>=st.maxMp) return;
    S.pot[k]--; if(k==='hp'){ const v=Math.round(st.maxHp*.35); S.hp=Math.min(st.maxHp,S.hp+v); txt(P.x,P.y,'+'+v,'#7dff8a'); burst(P.x,P.y,16,{col:'#7dff8a',add:true,smin:.5,smax:2,zmin:20,zmax:90}); }
    else { const v=Math.round(st.maxMp*.4); S.mp=Math.min(st.maxMp,S.mp+v); txt(P.x,P.y,'+'+v,'#7ab8ff'); burst(P.x,P.y,16,{col:'#7ab8ff',add:true,smin:.5,smax:2,zmin:20,zmax:90}); } sfx('pot'); }
  function basicAttack(m){ const st=stats(); P.atkT=1/st.aspd; P.ang=Math.atan2(m.y-P.y,m.x-P.x); P.swing=.3;
    if(S.cls==='knight'){ fx.push({k:'slash',x:P.x,y:P.y,a:P.ang,life:.22,max:.22,col:'#fff4d0',r:1.2}); sfx('slash'); setTimeout(()=>{ if(!m.dead) hitMon(m,st.atk,{kb:.15}); },90); }
    else if(S.cls==='archer'){ projs.push({x:P.x,y:P.y,tx:m,spd:14,dmg:st.atk,k:'arrow',col:'#fff0c0',trail:[]}); sfx('bow'); }
    else { projs.push({x:P.x,y:P.y,tx:m,spd:9,dmg:st.atk,k:'orb',col:'#c8a0ff',trail:[]}); P.cast=.25; sfx('magic'); } }
  function useSkill(i){ const c=CLASSES[S.cls], sk=c.skills[i]; if(!sk||P.dead) return; if((P.cds[sk.id]||0)>0) return; if(S.mp<sk.mp){ log('마나가 부족합니다.','#7ab8ff'); return; }
    const st=stats(); const tg=target&&!target.dead?target:nearestMon(st.range+3); const needT=['rush','triple','fire','chain','ice'].includes(sk.id); if(needT&&!tg){ log('대상이 없습니다.','#ccc'); return; }
    S.mp-=sk.mp; P.cds[sk.id]=sk.cd; P.cast=.4; fx.push({k:'circle',x:P.x,y:P.y,life:.5,max:.5,col:sk.id==='fire'?'255,140,60':sk.id==='chain'?'160,210,255':sk.id==='ice'?'170,230,255':sk.id==='rain'?'255,230,150':'230,230,255'});
    if(tg) P.ang=Math.atan2(tg.y-P.y,tg.x-P.x);
    switch(sk.id){
     case 'whirl': sfx('whirl'); for(let k=0;k<3;k++) setTimeout(()=>{ fx.push({k:'whirl',x:P.x,y:P.y,a:k*2.1,life:.3,max:.3,r:2.2}); mons.forEach(m=>{ if(!m.dead&&Math.hypot(m.x-P.x,m.y-P.y)<2.4) hitMon(m,st.atk*1.1,{kb:.25,col:'#fff0b0'}); }); shake(4); },k*130); break;
     case 'rush': { const a=Math.atan2(tg.y-P.y,tg.x-P.x); for(let k=0;k<10;k++) part(P.x,P.y,{vx:-Math.cos(a)*rnd(1,3),vy:-Math.sin(a)*rnd(1,3),life:.4,max:.4,size:6,col:'rgba(220,220,255,.6)'}); P.x=tg.x-Math.cos(a)*.8; P.y=tg.y-Math.sin(a)*.8; P.path=[]; hitstop=.08; shake(8); fx.push({k:'ring',x:tg.x,y:tg.y,r0:.2,r1:1.8,life:.35,max:.35,col:'255,240,200'}); hitMon(tg,st.atk*2.4,{kb:.6}); sfx('slash'); break; }
     case 'triple': for(let k=-1;k<=1;k++){ const others=mons.filter(m=>!m.dead&&m!==tg&&Math.hypot(m.x-P.x,m.y-P.y)<st.range+2); const t2=k===0?tg:(others[k<0?0:1]||tg); setTimeout(()=>projs.push({x:P.x,y:P.y,tx:t2,spd:16,dmg:st.atk*1.3,k:'arrow',col:'#ffe08a',trail:[],glow:1}),(k+1)*70); } sfx('bow'); break;
     case 'rain': { const cx=tg?tg.x:P.x+Math.cos(P.ang)*3, cy=tg?tg.y:P.y+Math.sin(P.ang)*3; fx.push({k:'zone',x:cx,y:cy,r:2.6,life:1.6,max:1.6,col:'255,220,140'}); for(let k=0;k<24;k++) setTimeout(()=>{ const x=cx+rnd(-2.4,2.4), y=cy+rnd(-2.4,2.4); fx.push({k:'fall',x,y,life:.25,max:.25}); mons.forEach(m=>{ if(!m.dead&&Math.hypot(m.x-x,m.y-y)<.9) hitMon(m,st.atk*.7,{col:'#ffe08a'}); }); },k*60); sfx('rain'); break; }
     case 'fire': projs.push({x:P.x,y:P.y,tx:tg,spd:8,dmg:st.atk*2.1,k:'fireball',col:'#ff8a30',trail:[],aoe:1.6}); sfx('fire'); break;
     case 'chain': { let cur=tg; const used=new Set(); let from={x:P.x,y:P.y}; for(let k=0;k<5&&cur;k++){ used.add(cur); fx.push({k:'bolt',x1:from.x,y1:from.y,x2:cur.x,y2:cur.y,life:.25,max:.25}); const c2=cur; setTimeout(()=>hitMon(c2,st.atk*1.6,{col:'#cfe8ff'}),k*60); from=cur; cur=mons.filter(m=>!m.dead&&!used.has(m)&&Math.hypot(m.x-from.x,m.y-from.y)<3.5).sort((a,b)=>Math.hypot(a.x-from.x,a.y-from.y)-Math.hypot(b.x-from.x,b.y-from.y))[0]; } hitstop=.07; shake(5); sfx('zap'); break; }
     case 'ice': projs.push({x:P.x,y:P.y,tx:tg,spd:12,dmg:st.atk*1.8,k:'ice',col:'#bfefff',trail:[],slow:2.5}); sfx('ice'); break;
    } }
  function nearestMon(r){ let best=null,bd=r; for(const m of mons){ if(m.dead||m.spawn>0) continue; const d=Math.hypot(m.x-P.x,m.y-P.y); if(d<bd&&zoneOf(Math.floor(m.x),Math.floor(m.y))>0){ bd=d; best=m; } } return best; }

  // ---------------- 갱신 ----------------
  function update(dt){ const st=stats();
    // 플레이어
    if(!P.dead){ P.flash-=dt; P.swing-=dt; P.cast-=dt; P.atkT-=dt; for(const k in P.cds) P.cds[k]-=dt;
      P.regenT+=dt; if(P.regenT>1){ P.regenT=0; const inTown=zoneOf(Math.floor(P.x),Math.floor(P.y))<=0; S.hp=Math.min(st.maxHp,S.hp+(inTown?st.maxHp*.08:st.maxHp*.012)); S.mp=Math.min(st.maxMp,S.mp+(inTown?st.maxMp*.1:st.maxMp*.025)); if(S.autoPot&&S.mp<st.maxMp*.2&&S.auto) usePot('mp',true); }
      if(target&&target.dead) target=null;
      if(S.auto&&!target&&!P.path.length){ const m=nearestMon(12); if(m) target=m; else if(Math.random()<dt){ const a=rnd(0,TAU); const tx=clamp(P.x+Math.cos(a)*6,2,N-3), ty=clamp(P.y+Math.sin(a)*6,2,N-3); if(zoneOf(Math.floor(tx),Math.floor(ty))>0) P.path=findPath(P.x,P.y,tx,ty); } }
      if(target){ const d=Math.hypot(target.x-P.x,target.y-P.y); if(d<=st.range+.2){ P.path=[]; if(P.atkT<=0) basicAttack(target); if(S.auto){ const c=CLASSES[S.cls]; c.skills.forEach((sk,i)=>{ if((P.cds[sk.id]||0)<=0&&S.mp>=sk.mp+15&&Math.random()<dt*1.5) useSkill(i); }); } }
        else if(!P.path.length||P.repath<=0){ P.path=findPath(P.x,P.y,target.x,target.y,1500); P.repath=.5; } P.repath=(P.repath||0)-dt; }
      if(P.path.length){ const [nx,ny]=P.path[0]; const dx=nx-P.x, dy=ny-P.y, dd=Math.hypot(dx,dy); const sp=4.2*dt; P.ang=Math.atan2(dy,dx); if(dd<sp){ P.x=nx; P.y=ny; P.path.shift(); } else { P.x+=dx/dd*sp; P.y+=dy/dd*sp; } P.walk+=dt*10;
        if(Math.random()<dt*6) part(P.x,P.y,{life:.4,max:.4,size:4,col:'rgba(180,160,120,.35)',vz:10}); }
      S.x=P.x; S.y=P.y; }
    // 몬스터
    for(const m of mons){ if(m.dead){ m.dead+=dt; continue; } if(m.spawn>0){ m.spawn-=dt; continue; } m.flash-=dt; m.atkT-=dt; if(m.slow>0) m.slow-=dt; const sl=m.slow>0?.45:1;
      const dP=Math.hypot(P.x-m.x,P.y-m.y); const inTown=zoneOf(Math.floor(P.x),Math.floor(P.y))<=0;
      if(!P.dead&&!inTown&&(m.aggro||(dP<(m.def.boss?7:3.2)&&m.def.lv>=3))) m.aggro=true; if(inTown||P.dead) m.aggro=false;
      const ar=m.def.boss?1.2+m.def.size*.5:1.05;
      if(m.aggro){ if(Math.hypot(m.x-m.hx,m.y-m.hy)>14&&!m.def.boss){ m.aggro=false; m.path=findPath(m.x,m.y,m.hx,m.hy,600); }
        else if(dP>ar){ if(!m.path.length||m.rp<=0){ m.path=findPath(m.x,m.y,P.x,P.y,500); m.rp=.6; } m.rp-=dt; }
        else { m.path=[]; m.ang=Math.atan2(P.y-m.y,P.x-m.x); if(m.atkT<=0){ m.atkT=m.def.boss?1.4:1.3; m.swing=.25; setTimeout(()=>{ if(!m.dead&&!P.dead&&Math.hypot(P.x-m.x,P.y-m.y)<ar+.6) hurtP(m.atk,m); },220); } }
        if(m.def.boss){ m.patT-=dt; if(m.patT<=0){ m.patT=m.type==='imugi'?4.5:5; bossPattern(m); } } }
      else { m.wanderT-=dt; if(m.wanderT<=0&&!m.path.length){ m.wanderT=rnd(3,7); const tx=m.hx+rnd(-3,3), ty=m.hy+rnd(-3,3); if(walk(Math.floor(tx),Math.floor(ty))&&zoneOf(Math.floor(tx),Math.floor(ty))>0) m.path=[[tx,ty]]; } }
      if(m.path.length){ const [nx,ny]=m.path[0]; const dx=nx-m.x, dy=ny-m.y, dd=Math.hypot(dx,dy); const sp=m.def.spd*sl*dt*(m.aggro?1:.5); m.ang=Math.atan2(dy,dx); if(dd<sp){ m.x=nx; m.y=ny; m.path.shift(); } else { m.x+=dx/dd*sp; m.y+=dy/dd*sp; } m.walk+=dt*8; }
      m.swing=(m.swing||0)-dt; }
    mons=mons.filter(m=>!m.dead||m.dead<1.2);
    // 투사체
    for(const p of projs){ const t=p.tx; if(!t||t.dead){ p.done=1; continue; } p.trail.push([p.x,p.y]); if(p.trail.length>8) p.trail.shift(); const dx=t.x-p.x, dy=t.y-p.y, d=Math.hypot(dx,dy); const sp=p.spd*dt;
      if(p.k==='fireball'&&Math.random()<.9) part(p.x,p.y,{vx:rnd(-.5,.5),vy:rnd(-.5,.5),vz:rnd(5,30),z:30,life:.5,max:.5,size:rnd(4,8),col:pick(['#ffb040','#ff6020','#ffe080']),add:true});
      if(p.k==='ice'&&Math.random()<.6) part(p.x,p.y,{z:30,life:.4,max:.4,size:3,col:'#dff8ff',add:true});
      if(d<sp+.2){ p.done=1; if(p.k==='fireball'){ fx.push({k:'boom',x:t.x,y:t.y,life:.5,max:.5,r:p.aoe}); burst(t.x,t.y,40,{col:'#ff8a30',add:true,smin:1,smax:6,zmin:30,zmax:160,lmin:.3,lmax:.8}); shake(6); hitstop=.05; sfx('boom'); mons.forEach(m=>{ if(!m.dead&&Math.hypot(m.x-t.x,m.y-t.y)<p.aoe) hitMon(m,p.dmg*(m===t?1:.6),{col:'#ffb060',kb:.3}); }); }
        else { hitMon(t,p.dmg,{col:p.k==='ice'?'#cfefff':p.k==='orb'?'#e0c8ff':'#fff0c0',kb:p.k==='arrow'?.08:0}); if(p.k==='ice'){ t.slow=p.slow; burst(t.x,t.y,14,{col:'#dff8ff',add:true,smin:1,smax:4,zmin:10,zmax:80}); fx.push({k:'frost',x:t.x,y:t.y,life:2.5,max:2.5,m:t}); } } }
      else { p.x+=dx/d*sp; p.y+=dy/d*sp; } }
    projs=projs.filter(p=>!p.done);
    // 떨굼 줍기
    for(const d of drops){ d.age=(d.age||0)+dt; const dd=Math.hypot(d.x-P.x,d.y-P.y); if(dd<1.2&&!P.dead){ d.got=1;
      if(d.k==='gold'){ S.gold+=d.v; txt(P.x,P.y,`+${d.v} 은화`,'#ffd23f'); sfx('coin'); }
      else if(d.k==='hp'){ S.pot.hp++; txt(P.x,P.y,'체력 물약','#7dff8a'); sfx('coin'); }
      else { S.bag.push({slot:d.slot,t:d.tier||0,g:d.g,e:0}); if(S.bag.length>30) S.bag.shift(); log(`🎁 [${GRADE[d.g].n}] ${itemName(d.slot,d.tier||0,d.g)} 획득!`,GRADE[d.g].col); sfx('loot'); } } }
    drops=drops.filter(d=>!d.got);
    for(const q of parts){ q.life-=dt; q.vx*=1-dt*q.drag; q.vy*=1-dt*q.drag; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; q.vz-=q.g*dt; if(q.z<0){ q.z=0; q.vz*=-.3; } }
    parts=parts.filter(q=>q.life>0); for(const t of texts){ t.life-=dt; t.z+=dt*50; } texts=texts.filter(t=>t.life>0); for(const f of fx) f.life-=dt; fx=fx.filter(f=>f.life>0);
    if(clickMark){ clickMark.life-=dt; if(clickMark.life<=0) clickMark=null; }
    respawn(dt);
    const c=iso(P.x,P.y); cam.x=lerp(cam.x,c.x,clamp(dt*8,0,1)); cam.y=lerp(cam.y,c.y,clamp(dt*8,0,1)); cam.shake*=Math.pow(.001,dt); }
  function bossPattern(m){ const st=stats();
    if(m.type==='gumiho'){ // 여우불 9개가 퍼졌다가 플레이어에게
      log('🦊 구미호가 여우불을 부릅니다!','#ffb080'); for(let i=0;i<9;i++){ const a=i/9*TAU; const fxo={k:'foxfire',x:m.x+Math.cos(a)*1.5,y:m.y+Math.sin(a)*1.5,life:2.2,max:2.2,a}; fx.push(fxo); setTimeout(()=>{ if(m.dead) return; fx.push({k:'warn',x:P.x,y:P.y,r:1.1,life:.6,max:.6}); const tx=P.x, ty=P.y; setTimeout(()=>{ burst(tx,ty,20,{col:'#ff9a50',add:true,smin:1,smax:4,zmin:20,zmax:80}); if(Math.hypot(P.x-tx,P.y-ty)<1.1) hurtP(m.atk*.7,m); },600); },700+i*120); } }
    else { // 이무기: 바닥 물기둥 예고 → 폭발, 꼬리 휩쓸기
      if(Math.random()<.5){ log('🐉 이무기의 물기둥!','#8ad0ff'); for(let i=0;i<6;i++){ const x=P.x+rnd(-2.5,2.5), y=P.y+rnd(-2.5,2.5); fx.push({k:'warn',x,y,r:1.2,life:.9,max:.9}); setTimeout(()=>{ fx.push({k:'geyser',x,y,life:.6,max:.6}); burst(x,y,26,{col:'#9fe0ff',add:true,smin:.5,smax:3,zmin:80,zmax:260,lmin:.4,lmax:.9,g:300}); shake(4); if(Math.hypot(P.x-x,P.y-y)<1.2) hurtP(m.atk*.8,m); },900); } }
      else { log('🐉 이무기가 꼬리를 휘두릅니다!','#8ad0ff'); fx.push({k:'warn',x:m.x,y:m.y,r:3.5,life:1,max:1}); setTimeout(()=>{ if(m.dead) return; fx.push({k:'ring',x:m.x,y:m.y,r0:.5,r1:3.6,life:.4,max:.4,col:'150,220,255'}); shake(10); if(Math.hypot(P.x-m.x,P.y-m.y)<3.6) hurtP(m.atk*1.2,m); },1000); } } }
  function itemName(slot,t,g){ return slot==='w'?WEAP[S.cls][clamp(t,0,3)]:ARM[clamp(t,0,3)]; }

  // ---------------- 소리 ----------------
  let AC=null; function ac(){ if(!AC) try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} return AC; }
  function sfx(n){ const a=AC; if(!a||S.mute) return; const t=a.currentTime; const o=a.createOscillator(), g=a.createGain(); o.connect(g); g.connect(a.destination);
    const T={slash:[600,200,.1,'sawtooth',.08],bow:[500,200,.12,'triangle',.08],magic:[900,500,.15,'sine',.07],whirl:[300,800,.3,'sawtooth',.09],fire:[200,80,.3,'sawtooth',.1],boom:[120,40,.4,'sine',.18],zap:[1500,200,.15,'sawtooth',.08],ice:[1800,900,.2,'triangle',.07],rain:[700,300,.5,'triangle',.06],hurt:[260,120,.12,'square',.06],coin:[1300,1900,.08,'triangle',.05],pot:[500,1000,.15,'sine',.07],lvl:[523,1046,.5,'triangle',.12],loot:[800,1600,.3,'triangle',.1],ench:[400,1200,.6,'triangle',.12],fail:[300,100,.4,'square',.07]}[n]; if(!T) return;
    o.type=T[3]; o.frequency.setValueAtTime(T[0],t); o.frequency.exponentialRampToValueAtTime(T[1],t+T[2]); g.gain.setValueAtTime(T[4],t); g.gain.exponentialRampToValueAtTime(.0001,t+T[2]); o.start(t); o.stop(t+T[2]+.02); }

  // ---------------- 그리기 ----------------
  const TILECOL={town:['#8a7a62','#968670'],grass:['#4f7a3a','#5a8a42'],forest:['#2f5a30','#386838'],ruin:['#6a6a5e','#76766a'],water:['#2a5a8a','#2f6a9a'],sand:['#b8a878','#c4b484']};
  function buildMapCanvas(){ const w=N*TW, h=N*TH+TH; mapCv=document.createElement('canvas'); mapCv.width=w; mapCv.height=h; const g=mapCv.getContext('2d'); const ox=w/2;
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const c=MAP[y][x]; const p=iso(x,y); const cols=TILECOL[c.h]; g.fillStyle=c.shade<.5?cols[0]:cols[1];
      g.beginPath(); g.moveTo(ox+p.x,p.y); g.lineTo(ox+p.x+TW/2,p.y+TH/2); g.lineTo(ox+p.x,p.y+TH); g.lineTo(ox+p.x-TW/2,p.y+TH/2); g.closePath(); g.fill();
      g.strokeStyle='rgba(0,0,0,.06)'; g.stroke();
      if(c.h==='grass'||c.h==='forest'){ g.strokeStyle='rgba(20,40,10,.35)'; for(let k=0;k<4;k++){ const gx=ox+p.x+(c.shade*37+k*11)%30-15, gy=p.y+TH/2+((c.shade*53+k*7)%14)-7; g.beginPath(); g.moveTo(gx,gy); g.lineTo(gx+1,gy-4); g.stroke(); } }
      if(c.h==='town'){ g.strokeStyle='rgba(60,50,40,.25)'; g.beginPath(); g.moveTo(ox+p.x-TW/4,p.y+TH/4); g.lineTo(ox+p.x+TW/4,p.y+TH*3/4); g.stroke(); }
      if(c.h==='water'){ g.fillStyle='rgba(255,255,255,.08)'; g.fillRect(ox+p.x-8,p.y+TH/2-1,16,2); } }
    mapCv.ox=ox; }
  function draw(){ ctx.setTransform(DPR,0,0,DPR,0,0); ctx.fillStyle='#0a0e14'; ctx.fillRect(0,0,W,H);
    const sx=W/2-cam.x+rnd(-1,1)*cam.shake, sy=H/2-cam.y-40+rnd(-1,1)*cam.shake; const S2=(x,y,z=0)=>{ const p=iso(x,y); return {x:sx+p.x,y:sy+p.y+TH/2-z}; };
    ctx.drawImage(mapCv,sx-mapCv.ox,sy);
    // 물결 반짝임
    const t=performance.now()/1000;
    // 바닥 효과
    for(const f of fx){ const k=f.life/f.max; if(f.k==='warn'){ const c=S2(f.x,f.y); ctx.save(); ctx.translate(c.x,c.y); ctx.scale(1,.5); ctx.fillStyle=`rgba(255,40,30,${.15+.25*(1-k)})`; ctx.strokeStyle=`rgba(255,60,40,${.6+.4*Math.sin(t*30)})`; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,f.r*TW*.7,0,TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,f.r*TW*.7*(1-k),0,TAU); ctx.fill(); ctx.restore(); }
      if(f.k==='zone'||f.k==='circle'){ const c=S2(f.x,f.y); ctx.save(); ctx.translate(c.x,c.y); ctx.scale(1,.5); ctx.rotate(t*2); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(${f.col},${k})`; ctx.lineWidth=3; const R=(f.r||1.3)*TW*.6;
        ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,R*.75,0,TAU); ctx.stroke(); ctx.beginPath(); for(let i=0;i<5;i++){ const a=i/5*TAU, b=(i+2)/5*TAU; ctx.moveTo(Math.cos(a)*R*.75,Math.sin(a)*R*.75); ctx.lineTo(Math.cos(b)*R*.75,Math.sin(b)*R*.75); } ctx.stroke(); ctx.restore(); }
      if(f.k==='frost'&&f.m&&!f.m.dead){ const c=S2(f.m.x,f.m.y); ctx.fillStyle=`rgba(190,235,255,${.35*k})`; ctx.beginPath(); ctx.ellipse(c.x,c.y,26,12,0,0,TAU); ctx.fill(); } }
    if(clickMark){ const c=S2(clickMark.x,clickMark.y); const k=clickMark.life/.5; ctx.strokeStyle=`rgba(120,255,140,${k})`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(c.x,c.y,14*(1.4-k*.4),7*(1.4-k*.4),0,0,TAU); ctx.stroke(); }
    // 떨굼
    for(const d of drops){ const c=S2(d.x,d.y,6+Math.sin(t*4+d.x)*2); if(d.k==='gold'){ ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.ellipse(c.x,c.y,6*Math.abs(Math.cos(t*5+d.y)),6,0,0,TAU); ctx.fill(); }
      else if(d.k==='hp'){ ctx.fillStyle='#e04040'; ctx.beginPath(); ctx.arc(c.x,c.y,5,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillRect(c.x-1,c.y-9,2,4); }
      else { const col=GRADE[d.g].col; ctx.globalCompositeOperation='lighter'; const gr=ctx.createLinearGradient(c.x,c.y-90,c.x,c.y); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,col); ctx.globalAlpha=.55+.25*Math.sin(t*6); ctx.fillStyle=gr; ctx.fillRect(c.x-5,c.y-90,10,90); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; ctx.fillStyle=col; ctx.font='16px sans-serif'; ctx.fillText(d.slot==='w'?'⚔':'🛡',c.x-8,c.y+5); } }
    // 깊이 정렬: 장애물(화면 근처) + NPC + 몬스터 + 플레이어
    const list=[]; const pc={x:Math.floor(P.x),y:Math.floor(P.y)}; const RANGE=Math.ceil(Math.max(W,H)/TH)+4;
    for(let y=Math.max(0,pc.y-RANGE);y<Math.min(N,pc.y+RANGE);y++) for(let x=Math.max(0,pc.x-RANGE);x<Math.min(N,pc.x+RANGE);x++){ const o=MAP[y][x].o; if(o) list.push({d:x+y+1,f:()=>drawObj(o,S2(x+.5,y+.5),MAP[y][x].shade)}); }
    NPC.forEach(n=>list.push({d:n.x+n.y,f:()=>drawNPC(n,S2(n.x,n.y))}));
    mons.forEach(m=>list.push({d:m.x+m.y,f:()=>drawMon(m,S2(m.x,m.y))})); list.push({d:P.x+P.y,f:()=>drawPlayer(S2(P.x,P.y))});
    list.sort((a,b)=>a.d-b.d); list.forEach(o=>o.f());
    // 투사체
    ctx.globalCompositeOperation='lighter';
    for(const p of projs){ const c=S2(p.x,p.y,30); p.trail.forEach((tr,i)=>{ const tc=S2(tr[0],tr[1],30); glow(tc.x,tc.y,(p.k==='fireball'?14:6)*(i/p.trail.length),p.col,.5*i/p.trail.length); });
      glow(c.x,c.y,p.k==='fireball'?26:p.k==='arrow'?10:16,p.col,.9); if(p.k==='fireball') glow(c.x,c.y,10,'#fff3c0',1);
      if(p.k==='arrow'){ const a=Math.atan2(S2(p.tx.x,p.tx.y,30).y-c.y,S2(p.tx.x,p.tx.y,30).x-c.x); ctx.strokeStyle=p.col; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(c.x-Math.cos(a)*14,c.y-Math.sin(a)*14); ctx.lineTo(c.x,c.y); ctx.stroke(); }
      if(p.k==='ice'){ ctx.fillStyle='#e8fbff'; ctx.save(); ctx.translate(c.x,c.y); const a=Math.atan2(S2(p.tx.x,p.tx.y,30).y-c.y,S2(p.tx.x,p.tx.y,30).x-c.x); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-8,-5); ctx.lineTo(-8,5); ctx.closePath(); ctx.fill(); ctx.restore(); } }
    // 공중 효과
    for(const f of fx){ const k=f.life/f.max;
      if(f.k==='slash'){ const c=S2(f.x,f.y,24); ctx.save(); ctx.translate(c.x,c.y); ctx.scale(1,.6); ctx.rotate(isoAng(f.a)); ctx.strokeStyle=`rgba(255,245,210,${k})`; ctx.lineWidth=10*k+2; ctx.beginPath(); ctx.arc(0,0,f.r*TW*.55,-1.2+(1-k)*.8,1.0+(1-k)*.8); ctx.stroke(); ctx.strokeStyle=`rgba(255,200,120,${k*.6})`; ctx.lineWidth=20*k; ctx.stroke(); ctx.restore(); }
      else if(f.k==='whirl'){ const c=S2(f.x,f.y,20); ctx.save(); ctx.translate(c.x,c.y); ctx.scale(1,.5); ctx.rotate(f.a+(1-k)*6); for(let i=0;i<3;i++){ ctx.strokeStyle=`rgba(${i?'255,220,150':'255,255,255'},${k*(1-i*.25)})`; ctx.lineWidth=(14-i*4)*k+2; ctx.beginPath(); ctx.arc(0,0,f.r*TW*.55-i*8,0,Math.PI*1.4); ctx.stroke(); } ctx.restore(); }
      else if(f.k==='bolt'){ const a=S2(f.x1,f.y1,30), b=S2(f.x2,f.y2,30); for(const [w,al] of [[8,.3],[3,1]]){ ctx.strokeStyle=`rgba(200,230,255,${al*k})`; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(a.x,a.y); for(let i=1;i<6;i++){ const tt=i/6; ctx.lineTo(lerp(a.x,b.x,tt)+rnd(-10,10),lerp(a.y,b.y,tt)+rnd(-10,10)); } ctx.lineTo(b.x,b.y); ctx.stroke(); } glow(b.x,b.y,40,'#bfe6ff',k); }
      else if(f.k==='boom'){ const c=S2(f.x,f.y,10); glow(c.x,c.y,f.r*TW*(1.2-k*.4),'#ff8a30',k); glow(c.x,c.y,f.r*TW*.4*k,'#fff3c0',k); ctx.strokeStyle=`rgba(255,180,90,${k})`; ctx.lineWidth=4; ctx.beginPath(); ctx.ellipse(c.x,c.y+10,f.r*TW*.7*(1-k)+5,f.r*TW*.35*(1-k)+3,0,0,TAU); ctx.stroke(); }
      else if(f.k==='ring'){ const c=S2(f.x,f.y); const r=lerp(f.r0,f.r1,1-k)*TW*.6; ctx.strokeStyle=`rgba(${f.col},${k})`; ctx.lineWidth=6*k+1; ctx.beginPath(); ctx.ellipse(c.x,c.y,r,r*.5,0,0,TAU); ctx.stroke(); }
      else if(f.k==='pillar'){ const c=S2(f.x,f.y); const gr=ctx.createLinearGradient(c.x,c.y-260,c.x,c.y); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,f.col); ctx.globalAlpha=Math.min(1,k*2)*.8; ctx.fillStyle=gr; const w=40*Math.min(1,(1-k)*6); ctx.fillRect(c.x-w/2,c.y-260,w,260); ctx.globalAlpha=1; }
      else if(f.k==='fall'){ const c=S2(f.x,f.y,(k)*160); ctx.strokeStyle=`rgba(255,230,150,${1-k*.3})`; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(c.x-6,c.y-22); ctx.lineTo(c.x,c.y); ctx.stroke(); if(k<.2) glow(c.x,c.y,18,'#ffe08a',1); }
      else if(f.k==='geyser'){ const c=S2(f.x,f.y); const h=200*Math.sin((1-k)*Math.PI); const gr=ctx.createLinearGradient(c.x,c.y-h,c.x,c.y); gr.addColorStop(0,'rgba(200,240,255,0)'); gr.addColorStop(1,'rgba(150,220,255,.9)'); ctx.fillStyle=gr; ctx.fillRect(c.x-18,c.y-h,36,h); }
      else if(f.k==='foxfire'){ const tt=1-k; const a=f.a+tt*4; const c=S2(f.x+Math.cos(a)*tt,f.y+Math.sin(a)*tt,40+Math.sin(tt*10)*10); glow(c.x,c.y,18,'#ffa040',k); glow(c.x,c.y,6,'#fff0c0',k); } }
    for(const q of parts){ const c=S2(q.x,q.y,q.z); const k=q.life/q.max; if(!q.add) ctx.globalCompositeOperation='source-over'; else ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=Math.min(1,k*1.6); ctx.fillStyle=q.col; ctx.beginPath(); ctx.arc(c.x,c.y,Math.max(.5,q.size*(q.add?k:1)),0,TAU); ctx.fill(); }
    ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
    // 피해 숫자
    for(const tx of texts){ const c=S2(tx.x,tx.y,tx.z); const k=tx.life/tx.max; ctx.globalAlpha=Math.min(1,k*2); ctx.font=`${tx.big?'900 22px':'700 15px'} "Gowun Batang",sans-serif`; ctx.lineWidth=4; ctx.strokeStyle='rgba(0,0,0,.75)'; ctx.textAlign='center'; ctx.strokeText(tx.s,c.x,c.y); ctx.fillStyle=tx.col; ctx.fillText(tx.s,c.x,c.y); ctx.textAlign='left'; } ctx.globalAlpha=1;
    // 저녁빛 비네트
    const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(5,10,25,.55)'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
    drawHUD(); }
  const isoAng=a=>Math.atan2(Math.sin(a)+Math.cos(a),Math.cos(a)-Math.sin(a))*1;   // 지도 각 → 화면 각(대략)
  function glow(x,y,r,col,a){ const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,col); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.globalAlpha=a; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
  function shadowE(x,y,rx){ ctx.fillStyle='rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x,y,rx,rx*.45,0,0,TAU); ctx.fill(); }
  function drawObj(o,c,sh){ if(o==='tree'){ shadowE(c.x+6,c.y,20); ctx.fillStyle='#5a3a22'; ctx.fillRect(c.x-3,c.y-26,6,26); for(const [dx,dy,r,col] of [[-8,-34,15,'#2e5a26'],[8,-36,14,'#3a6c2e'],[0,-48,15,'#4a823a']]){ ctx.fillStyle=col; ctx.beginPath(); ctx.arc(c.x+dx,c.y+dy,r,0,TAU); ctx.fill(); } }
    else if(o==='pine'){ shadowE(c.x+6,c.y,18); ctx.fillStyle='#4a3020'; ctx.fillRect(c.x-3,c.y-14,6,14); for(let i=0;i<3;i++){ ctx.fillStyle=['#1e4a24','#24562a','#2c6232'][i]; ctx.beginPath(); ctx.moveTo(c.x,c.y-70+i*16); ctx.lineTo(c.x+20-i*3,c.y-30+i*10); ctx.lineTo(c.x-20+i*3,c.y-30+i*10); ctx.closePath(); ctx.fill(); } }
    else if(o==='rock'){ shadowE(c.x+3,c.y,16); ctx.fillStyle='#7d7a72'; ctx.beginPath(); ctx.moveTo(c.x-16,c.y); ctx.lineTo(c.x-10,c.y-16); ctx.lineTo(c.x+6,c.y-20); ctx.lineTo(c.x+16,c.y-4); ctx.closePath(); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(c.x-10,c.y-16); ctx.lineTo(c.x+6,c.y-20); ctx.lineTo(c.x,c.y-10); ctx.fill(); }
    else if(o==='pillar'){ shadowE(c.x+4,c.y,12); ctx.fillStyle='#b8b0a0'; ctx.fillRect(c.x-8,c.y-54+sh*20,16,54-sh*20); ctx.fillStyle='#a49a88'; ctx.fillRect(c.x-11,c.y-58+sh*20,22,6); }
    else if(o==='lamp'){ ctx.fillStyle='#3a2a1a'; ctx.fillRect(c.x-2,c.y-40,4,40); ctx.globalCompositeOperation='lighter'; glow(c.x,c.y-44,40,'#ffb060',.6+.1*Math.sin(performance.now()/200+sh*9)); ctx.globalCompositeOperation='source-over'; ctx.fillStyle='#ffd080'; ctx.fillRect(c.x-4,c.y-48,8,8); }
    else if(o==='wall'){ ctx.fillStyle='#2a2a32'; ctx.fillRect(c.x-TW/2,c.y-22,TW,22); } }
  function figure(c,o){ // 쿼터뷰 사람: 그림자·다리·망토·몸·머리·무기
    const s=o.s||1, bob=Math.sin(o.walk||0)*2, step=Math.sin(o.walk||0)*4; const face=Math.cos(o.ang)>=0?1:-1, back=Math.sin(o.ang)<-.3;
    shadowE(c.x,c.y,14*s); ctx.save(); ctx.translate(c.x,c.y); if(o.flash>0) ctx.filter='brightness(2.5)';
    ctx.fillStyle='#2a2a32'; ctx.fillRect(-6*s,-12*s+step*.5,4*s,12*s); ctx.fillRect(2*s,-12*s-step*.5,4*s,12*s);
    if(o.cape){ ctx.fillStyle=o.cape; ctx.beginPath(); ctx.moveTo(-9*s,-32*s+bob); ctx.lineTo(9*s,-32*s+bob); ctx.lineTo(12*s+face*-3,-8*s); ctx.lineTo(-12*s+face*-3,-8*s); ctx.fill(); }
    ctx.fillStyle=o.body; ctx.beginPath(); ctx.moveTo(-9*s,-34*s+bob); ctx.lineTo(9*s,-34*s+bob); ctx.lineTo(8*s,-12*s); ctx.lineTo(-8*s,-12*s); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.3)'; ctx.lineWidth=1; ctx.stroke();
    if(o.trim){ ctx.fillStyle=o.trim; ctx.fillRect(-8*s,-20*s,16*s,3*s); }
    ctx.fillStyle=o.skin||'#f0c8a0'; ctx.beginPath(); ctx.arc(0,-41*s+bob,7.5*s,0,TAU); ctx.fill();
    ctx.fillStyle=o.hair||'#3a2a1a'; if(o.hat==='wizard'){ ctx.fillStyle=o.hatCol||'#4a2a7a'; ctx.beginPath(); ctx.moveTo(-11*s,-44*s+bob); ctx.lineTo(11*s,-44*s+bob); ctx.lineTo(face*6*s,-66*s+bob); ctx.closePath(); ctx.fill(); }
    else if(o.hat==='helm'){ ctx.fillStyle='#b8c0d0'; ctx.beginPath(); ctx.arc(0,-43*s+bob,8.5*s,Math.PI,0); ctx.fill(); ctx.fillRect(-8.5*s,-43*s+bob,17*s,4*s); ctx.fillStyle='#d03030'; ctx.fillRect(-1.5*s,-55*s+bob,3*s,8*s); }
    else if(o.hat==='hood'){ ctx.fillStyle=o.hatCol||'#2a5a2a'; ctx.beginPath(); ctx.arc(0,-42*s+bob,9*s,Math.PI*1.05,Math.PI*-.05); ctx.fill(); }
    else if(o.hat==='horn'){ ctx.fillStyle='#f0e0b0'; ctx.beginPath(); ctx.moveTo(-3*s,-48*s+bob); ctx.lineTo(0,-58*s+bob); ctx.lineTo(3*s,-48*s+bob); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0,-43*s+bob,7.5*s,Math.PI,0); ctx.fill(); }
    if(!back){ ctx.fillStyle='#222'; ctx.fillRect(face*2*s-1,-42*s+bob,2,2); ctx.fillRect(face*5*s-1,-42*s+bob,2,2); }
    // 무기(휘두르기·시전)
    const sw=o.swing>0?(1-o.swing/.3):0; ctx.save(); ctx.translate(face*10*s,-26*s+bob); ctx.scale(face,1);
    if(o.w==='sword'){ ctx.rotate(-1.2+sw*2.6); ctx.fillStyle='#e8ecf4'; ctx.fillRect(0,-3,26*s,4); ctx.fillStyle='#c8a040'; ctx.fillRect(-2,-6,4,10); if(o.ench>=7){ ctx.globalCompositeOperation='lighter'; glow(14*s,-1,16,o.ench>=9?'#ff60ff':'#60a0ff',.7); ctx.globalCompositeOperation='source-over'; } }
    else if(o.w==='bow'){ ctx.strokeStyle='#8a5a2a'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(4,0,14*s,-1.3,1.3); ctx.stroke(); ctx.strokeStyle='#eee'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(4+Math.cos(-1.3)*14*s,Math.sin(-1.3)*14*s); ctx.lineTo(4-sw*6,0); ctx.lineTo(4+Math.cos(1.3)*14*s,Math.sin(1.3)*14*s); ctx.stroke(); }
    else if(o.w==='staff'){ ctx.rotate(-.3-(o.cast>0?.6:0)); ctx.fillStyle='#6a4a2a'; ctx.fillRect(-2,-30*s,4,44*s); ctx.globalCompositeOperation='lighter'; glow(0,-32*s,o.cast>0?24:12,'#c8a0ff',.9); ctx.globalCompositeOperation='source-over'; ctx.fillStyle='#e0d0ff'; ctx.beginPath(); ctx.arc(0,-32*s,4,0,TAU); ctx.fill(); }
    else if(o.w==='club'){ ctx.rotate(-1+sw*2.2); ctx.fillStyle='#7a5030'; ctx.beginPath(); ctx.moveTo(0,-3); ctx.lineTo(24*s,-7); ctx.lineTo(24*s,5); ctx.lineTo(0,3); ctx.fill(); }
    ctx.restore(); ctx.filter='none'; ctx.restore(); }
  function drawPlayer(c){ const st=stats(); const C=CLASSES[S.cls]; if(P.dead){ ctx.globalAlpha=.4; }
    ctx.globalCompositeOperation='lighter'; glow(c.x,c.y-20,60,'#ffe0a0',.12); ctx.globalCompositeOperation='source-over';
    if(target&&!target.dead){ const tc=iso(target.x,target.y); }
    figure(c,{body:C.col,trim:'#e8c860',cape:S.cls==='knight'?'#8a2020':null,hat:S.cls==='mage'?'wizard':S.cls==='archer'?'hood':'helm',hatCol:S.cls==='mage'?'#3a2a6a':'#2a5a2a',w:S.cls==='knight'?'sword':S.cls==='archer'?'bow':'staff',walk:P.path.length?P.walk:0,ang:P.ang,swing:P.swing,cast:P.cast,flash:P.flash,ench:S.eq.w.e,s:1.1});
    ctx.globalAlpha=1; ctx.font='700 12px "Gowun Batang",sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,.7)'; const nm=S.name||'용사'; ctx.strokeText(nm,c.x,c.y-74); ctx.fillStyle='#bfffbf'; ctx.fillText(nm,c.x,c.y-74); ctx.textAlign='left'; }
  function drawNPC(n,c){ figure(c,{body:n.col,trim:'#e8d8a0',hat:n.id==='sage'?'wizard':n.id==='smith'?null:'hood',hatCol:n.id==='sage'?'#e8e0c0':'#4a6a4a',hair:'#d8d8d8',w:n.id==='sage'?'staff':n.id==='smith'?'club':null,walk:0,ang:1,s:1.05});
    ctx.font='700 12px "Gowun Batang",sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,.7)'; ctx.strokeText(n.n,c.x,c.y-74); ctx.fillStyle='#ffe9a0'; ctx.fillText(n.n,c.x,c.y-74); ctx.font='11px sans-serif'; ctx.fillStyle='#cfd8e8'; ctx.strokeText(n.role,c.x,c.y-60); ctx.fillText(n.role,c.x,c.y-60);
    const b=Math.sin(performance.now()/300)*3; ctx.fillStyle='#ffd23f'; ctx.font='bold 16px sans-serif'; ctx.fillText('!',c.x,c.y-88+b); ctx.textAlign='left'; }
  function drawMon(m,c){ const d=m.def; const k=m.dead?Math.max(0,1-m.dead):1; ctx.globalAlpha=k*(m.spawn>0?1-m.spawn/.6:1); const s=d.size; const fl=m.flash>0;
    if(target===m){ ctx.strokeStyle='rgba(255,80,60,.9)'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(c.x,c.y,22*s+6,10*s+3,0,0,TAU); ctx.stroke(); }
    if(d.boss){ ctx.globalCompositeOperation='lighter'; glow(c.x,c.y-20*s,80*s,m.type==='gumiho'?'#ff9a40':'#40c0ff',.25+.08*Math.sin(performance.now()/200)); ctx.globalCompositeOperation='source-over'; }
    if(d.kind==='beast'||d.kind==='fox'){ shadowE(c.x,c.y,22*s); const face=Math.cos(m.ang)>=0?1:-1; const bob=Math.sin(m.walk)*2; ctx.save(); ctx.translate(c.x,c.y-14*s+bob); ctx.scale(face,1); if(fl) ctx.filter='brightness(2.5)';
      ctx.fillStyle=d.col; ctx.beginPath(); ctx.ellipse(0,0,20*s,11*s,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(18*s,-6*s,9*s,7*s,0,0,TAU); ctx.fill();
      ctx.fillStyle='rgba(0,0,0,.25)'; for(const lx of [-12,-4,6,13]){ ctx.fillRect(lx*s,6*s+Math.sin(m.walk+lx)*2,4*s,8*s); }
      ctx.fillStyle=d.col; ctx.beginPath(); ctx.moveTo(14*s,-11*s); ctx.lineTo(17*s,-19*s); ctx.lineTo(20*s,-11*s); ctx.fill();
      if(d.tusk){ ctx.strokeStyle='#f0e8d0'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(26*s,-3*s,4*s,-.5,1.5); ctx.stroke(); }
      if(m.type==='gumiho'){ for(let i=0;i<9;i++){ const a=-2.4+i*.18+Math.sin(performance.now()/300+i)*.08; ctx.strokeStyle=i%2?'#fff4e0':'#f0d8b0'; ctx.lineWidth=7*s; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-16*s,-2*s); ctx.quadraticCurveTo(-30*s,-20*s,-16*s+Math.cos(a)*30*s,-4*s+Math.sin(a)*34*s); ctx.stroke(); } ctx.globalCompositeOperation='lighter'; glow(-20*s,-30*s,30*s,'#ff9a40',.4); ctx.globalCompositeOperation='source-over'; }
      ctx.fillStyle='#ff3a2a'; ctx.beginPath(); ctx.arc(22*s,-8*s,1.8*s,0,TAU); ctx.fill(); ctx.filter='none'; ctx.restore(); }
    else if(d.kind==='serpent'){ shadowE(c.x,c.y,60*s*.6); const t=performance.now()/400; ctx.save(); ctx.translate(c.x,c.y); if(fl) ctx.filter='brightness(2.5)'; for(let i=9;i>=0;i--){ const x=-i*10*s*.6+Math.sin(t+i*.7)*8, y=-10*s-i*3+Math.cos(t+i*.6)*4; ctx.fillStyle=i%2?'#3a6a5a':'#2f5a4c'; ctx.beginPath(); ctx.ellipse(x,y,(14-i*.6)*s*.6,(10-i*.4)*s*.6,0,0,TAU); ctx.fill(); }
      ctx.fillStyle='#4a8a72'; ctx.beginPath(); ctx.ellipse(10*s*.6,-26*s*.6,16*s*.6,11*s*.6,-.3,0,TAU); ctx.fill(); ctx.strokeStyle='#e8e0b0'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(6*s*.6,-34*s*.6); ctx.lineTo(0,-50*s*.6); ctx.moveTo(14*s*.6,-34*s*.6); ctx.lineTo(18*s*.6,-50*s*.6); ctx.stroke(); ctx.fillStyle='#ffdd30'; ctx.beginPath(); ctx.arc(18*s*.6,-28*s*.6,3,0,TAU); ctx.fill(); ctx.filter='none'; ctx.restore(); }
    else if(d.kind==='goblin') figure(c,{body:fl?'#fff':'#3a5a8a',skin:'#5a8ac8',hair:'#1a1a2a',hat:'horn',w:'club',walk:m.path.length?m.walk:0,ang:m.ang,swing:m.swing,s:1.05});
    else if(d.kind==='skel') figure(c,{body:fl?'#fff':'#5a5048',skin:'#e8e4d4',hair:'#e8e4d4',hat:'helm',w:'sword',walk:m.path.length?m.walk:0,ang:m.ang,swing:m.swing,s:1});
    ctx.globalAlpha=1;
    if(!m.dead&&(m.hp<m.max||target===m)){ const w=d.boss?90:40, y=c.y-(d.boss?110:58)*Math.max(.8,s*.7); ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(c.x-w/2,y,w,5); ctx.fillStyle=d.boss?'#ff6030':'#e04030'; ctx.fillRect(c.x-w/2,y,w*m.hp/m.max,5);
      ctx.font='11px "Gowun Batang",sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,.7)'; const label=`${d.n} Lv.${m.lv}`; ctx.strokeText(label,c.x,y-4); ctx.fillStyle=d.boss?'#ffb080':m.lv>S.lv+3?'#ff8a7a':'#e8e8e8'; ctx.fillText(label,c.x,y-4); ctx.textAlign='left'; } }
  function drawHUD(){ const st=stats(); const F='"Gowun Batang",sans-serif'; ctx.setTransform(DPR,0,0,DPR,0,0);
    // 좌상단: 캐릭터 정보
    ctx.fillStyle='rgba(8,12,20,.78)'; rr(10,10,250,92,10); ctx.fill(); ctx.strokeStyle='rgba(200,170,90,.6)'; ctx.stroke();
    ctx.fillStyle='#ffe9a0'; ctx.font=`700 14px ${F}`; ctx.fillText(`${CLASSES[S.cls].ic} ${S.name||'용사'}  Lv.${S.lv}`,20,30);
    bar(20,38,228,12,S.hp/st.maxHp,'#c8302a','#ff6a50',`${Math.ceil(S.hp)} / ${st.maxHp}`); bar(20,55,228,10,S.mp/st.maxMp,'#2a4ac8','#5aa0ff',`${Math.ceil(S.mp)} / ${st.maxMp}`);
    ctx.fillStyle='#cfd8e8'; ctx.font=`12px ${F}`; ctx.fillText(`공격 ${st.atk} · 방어 ${st.def} · 은화 ${S.gold} · 📜 ${S.scroll}`,20,84);
    const zn=ZONES[zoneOf(Math.floor(P.x),Math.floor(P.y))]||ZONES[3]; ctx.textAlign='center'; ctx.fillStyle='rgba(8,12,20,.7)'; rr(W/2-90,10,180,26,8); ctx.fill(); ctx.fillStyle=zoneOf(Math.floor(P.x),Math.floor(P.y))<=0?'#9fffb0':'#ffd0a0'; ctx.font=`700 14px ${F}`; ctx.fillText(`📍 ${zn.n}${zoneOf(Math.floor(P.x),Math.floor(P.y))<=0?' (안전 지역)':''}`,W/2,28); ctx.textAlign='left';
    // 우상단: 남은 시간
    const mm=Math.floor(timeLeft/60), ss=Math.floor(timeLeft%60); ctx.textAlign='right'; ctx.fillStyle='rgba(8,12,20,.78)'; rr(W-150,10,140,30,10); ctx.fill(); ctx.fillStyle=timeLeft<60?'#ff8a7a':'#ffe9a0'; ctx.font=`700 15px ${F}`; ctx.fillText(`⏱ ${mm}:${String(ss).padStart(2,'0')}`,W-20,31); ctx.textAlign='left';
    // 하단: 경험치
    const xr=S.xp/xpNeed(); ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(0,H-8,W,8); ctx.fillStyle='#e8c040'; ctx.fillRect(0,H-8,W*xr,8); ctx.fillStyle='#fff'; ctx.font=`10px ${F}`; ctx.fillText(`EXP ${(xr*100).toFixed(1)}%`,8,H-11);
    // 대화창(로그)
    ctx.fillStyle='rgba(8,12,20,.6)'; rr(10,H-24-logs.length*17-10,Math.min(430,W*.5),logs.length*17+10,8); ctx.fill(); logs.forEach((l,i)=>{ ctx.fillStyle=l.col; ctx.font=`12px ${F}`; ctx.fillText(l.s,18,H-26-(logs.length-1-i)*17); });
    // 미니맵
    const ms=2.2, mx=W-N*ms-14, my=48; ctx.fillStyle='rgba(8,12,20,.7)'; ctx.fillRect(mx-4,my-4,N*ms+8,N*ms+8);
    if(!drawHUD.mm){ const c=document.createElement('canvas'); c.width=N; c.height=N; const g=c.getContext('2d'); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const t=MAP[y][x]; g.fillStyle=t.o&&t.o!=='lamp'?'#1a2a1a':TILECOL[t.h][0]; g.fillRect(x,y,1,1); } drawHUD.mm=c; }
    ctx.imageSmoothingEnabled=false; ctx.drawImage(drawHUD.mm,mx,my,N*ms,N*ms); ctx.imageSmoothingEnabled=true;
    for(const m of mons){ if(m.dead) continue; ctx.fillStyle=m.def.boss?'#ff4020':'#ff9a8a'; ctx.fillRect(mx+m.x*ms-1,my+m.y*ms-1,m.def.boss?4:2,m.def.boss?4:2); }
    NPC.forEach(n=>{ ctx.fillStyle='#ffd23f'; ctx.fillRect(mx+n.x*ms-1.5,my+n.y*ms-1.5,3,3); }); ctx.fillStyle='#5aff8a'; ctx.beginPath(); ctx.arc(mx+P.x*ms,my+P.y*ms,3,0,TAU); ctx.fill(); }
  function bar(x,y,w,h,r,c1,c2,label){ ctx.fillStyle='rgba(0,0,0,.6)'; rr(x,y,w,h,4); ctx.fill(); const g=ctx.createLinearGradient(x,0,x+w,0); g.addColorStop(0,c1); g.addColorStop(1,c2); ctx.fillStyle=g; rr(x,y,Math.max(0,w*clamp(r,0,1)),h,4); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='10px sans-serif'; ctx.textAlign='center'; ctx.fillText(label,x+w/2,y+h-2); ctx.textAlign='left'; }
  function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  // ---------------- 입력 ----------------
  function screenToTile(cx,cy){ const sx=W/2-cam.x, sy=H/2-cam.y-40; return unIso(cx-sx,cy-sy-TH/2); }
  function onClick(e){ if(!running||P.dead) return; ac(); const r=cv.getBoundingClientRect(); const cx=e.clientX-r.left, cy=e.clientY-r.top;
    // 몬스터·NPC 클릭(화면 거리)
    const sx=W/2-cam.x, sy=H/2-cam.y-40; const scr=(x,y)=>{ const p=iso(x,y); return {x:sx+p.x,y:sy+p.y+TH/2}; };
    let hit=null,hd=40; for(const m of mons){ if(m.dead) continue; const p=scr(m.x,m.y); const d=Math.hypot(p.x-cx,p.y-20*m.def.size-cy); if(d<hd*Math.max(1,m.def.size)){ hd=d; hit=m; } }
    if(hit){ target=hit; P.path=[]; return; }
    for(const n of NPC){ const p=scr(n.x,n.y); if(Math.hypot(p.x-cx,p.y-30-cy)<34){ if(Math.hypot(P.x-n.x,P.y-n.y)<2.5) openNpc(n.id); else { P.path=findPath(P.x,P.y,n.x,n.y+1); P.npcGoal=n.id; } return; } }
    const t=screenToTile(cx,cy); target=null; P.npcGoal=null; P.path=findPath(P.x,P.y,t.x,t.y); clickMark={x:t.x,y:t.y,life:.5}; }
  function onKey(e){ if(!running) return; if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)) return; const k=e.key.toLowerCase();
    if(['1','2','3'].includes(k)){ useSkill(+k-1); e.preventDefault(); } else if(k==='q') usePot('hp'); else if(k==='w') usePot('mp'); else if(k==='a'){ S.auto=!S.auto; log(S.auto?'🤖 자동 사냥 켜짐':'🤖 자동 사냥 꺼짐','#9fe0ff'); drawBar(); }
    else if(k==='i') openPanel('bag'); else if(k==='escape') closePanel(); }

  // ---------------- 패널(DOM) ----------------
  const $=s=>document.querySelector(s);
  function drawBar(){ const b=$('#rpg-bar'); if(!b) return; const C=CLASSES[S.cls];
    b.innerHTML=C.skills.map((sk,i)=>`<button class="rk" data-s="${i}" title="${esc(sk.n)} (MP ${sk.mp})"><i>${sk.ic}</i><small>${i+1}</small><b class="cd" data-cd="${sk.id}"></b></button>`).join('')+
      `<button class="rk" data-p="hp" title="체력 물약 (Q)"><i>🧪</i><small>Q</small><em>${S.pot.hp}</em></button><button class="rk" data-p="mp" title="마나 물약 (W)"><i>💧</i><small>W</small><em>${S.pot.mp}</em></button>
      <button class="rk wide ${S.auto?'on':''}" data-a="auto"><i>🤖</i><small>A 자동</small></button><button class="rk" data-a="bag"><i>🎒</i><small>I 가방</small></button><button class="rk" data-a="town"><i>🏠</i><small>귀환</small></button>`;
    b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>useSkill(+x.dataset.s)); b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{ usePot(x.dataset.p); drawBar(); });
    b.querySelector('[data-a=auto]').onclick=()=>{ S.auto=!S.auto; drawBar(); }; b.querySelector('[data-a=bag]').onclick=()=>openPanel('bag');
    b.querySelector('[data-a=town]').onclick=()=>{ if(P.dead) return; burst(P.x,P.y,30,{col:'#bfeaff',add:true,smin:1,smax:3,zmin:40,zmax:160}); P.x=VC.x; P.y=VC.y+2; P.path=[]; target=null; S.auto=false; drawBar(); log('🏠 마을로 귀환했습니다.','#9fe0ff'); }; }
  function cdTick(){ document.querySelectorAll('#rpg-bar .cd').forEach(el=>{ const sk=CLASSES[S.cls].skills.find(s=>s.id===el.dataset.cd); const v=(P.cds[el.dataset.cd]||0); el.style.height=v>0?`${clamp(v/sk.cd,0,1)*100}%`:'0'; }); }
  function closePanel(){ const p=$('#rpg-panel'); if(p) p.innerHTML='', p.style.display='none'; uiPanel=null; }
  function panel(html){ const p=$('#rpg-panel'); p.style.display='block'; p.innerHTML=`<button class="rx" id="rpg-x">✕</button>${html}`; $('#rpg-x').onclick=closePanel; }
  function openNpc(id){ if(id==='sage') return openQuiz(); if(id==='smith') return openPanel('smith'); if(id==='shop') return openPanel('shop'); }
  const eqLabel=(slot,it)=>`<span style="color:${GRADE[it.g].col}">[${GRADE[it.g].n}] ${it.e?'+'+it.e+' ':''}${esc(itemName(slot,it.t,it.g))}</span>`;
  function openPanel(k){ uiPanel=k;
    if(k==='bag'){ const st=stats(); panel(`<h3>🎒 가방 · 장비</h3><p class="mut">공격 ${st.atk} · 방어 ${st.def} · 은화 ${S.gold} · 강화 주문서 📜 ${S.scroll} · 축복 게이지 ${Math.round(S.bless*100)}%</p>
      <div class="eqs"><div>⚔ 무기: ${eqLabel('w',S.eq.w)}</div><div>🛡 갑옷: ${eqLabel('a',S.eq.a)}</div></div>
      <h4>가방 (${S.bag.length})</h4>${S.bag.length?S.bag.map((it,i)=>`<div class="it">${it.slot==='w'?'⚔':'🛡'} ${eqLabel(it.slot,it)} <button data-eq="${i}">장착</button> <button data-sell="${i}">팔기(${sellPrice(it)})</button></div>`).join(''):'<p class="mut">비어 있습니다. 몬스터를 처치하면 장비가 떨어집니다.</p>'}
      <p class="mut">등급별 떨굼 확률(일반 몬스터, 장비가 떨어질 때): 일반 약 60% · 희귀 약 32% · 영웅 약 8% / 보스: 희귀 30% · 영웅 45% · 전설 25%</p>`);
      document.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{ const it=S.bag.splice(+b.dataset.eq,1)[0]; const old=S.eq[it.slot]; S.eq[it.slot]={t:it.t,g:it.g,e:it.e}; S.bag.push({slot:it.slot,t:old.t,g:old.g,e:old.e}); persist(); openPanel('bag'); });
      document.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{ const it=S.bag.splice(+b.dataset.sell,1)[0]; S.gold+=sellPrice(it); persist(); sfx('coin'); openPanel('bag'); }); }
    if(k==='shop'){ panel(`<h3>🧪 상인 버들의 물약 상점</h3><p class="mut">은화 ${S.gold}</p>${[['hp','🧪 체력 물약 (최대 체력 35%)',20],['mp','💧 마나 물약 (최대 마나 40%)',25]].map(([p,n,c])=>`<div class="it">${n} · 보유 ${S.pot[p]} <button data-buy="${p}" data-c="${c}">1개 ${c}은화</button> <button data-buy="${p}" data-c="${c}" data-n="10">10개 ${c*10}은화</button></div>`).join('')}
      <label class="it"><input type="checkbox" id="rpg-ap" ${S.autoPot?'checked':''}> 체력 40% 아래에서 물약 자동 사용</label>`);
      document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{ const n=+(b.dataset.n||1), c=+b.dataset.c*n; if(S.gold<c){ b.textContent='은화 부족'; return; } S.gold-=c; S.pot[b.dataset.buy]+=n; persist(); sfx('coin'); drawBar(); openPanel('shop'); });
      $('#rpg-ap').onchange=e=>{ S.autoPot=e.target.checked; persist(); }; }
    if(k==='smith'){ const rows=['w','a'].map(sl=>{ const it=S.eq[sl]; const e=it.e; const base=e<10?ENCH[e]:0; const pr=Math.min(1,base+S.bless); return `<div class="it">${sl==='w'?'⚔':'🛡'} ${eqLabel(sl,it)} · ${e>=10?'최대 강화':`+${e}→+${e+1} 성공 확률 <b>${Math.round(pr*100)}%</b>${S.bless>0?` (기본 ${Math.round(base*100)}% + 축복 ${Math.round(S.bless*100)}%)`:''} <button data-en="${sl}" ${S.scroll<1?'disabled':''}>📜 1장으로 강화</button>`}</div>`; }).join('');
      panel(`<h3>🔨 대장장이 무쇠의 강화</h3><p class="mut">강화 주문서 📜 ${S.scroll}장 — 주문서는 <b>현자 다온의 퀴즈</b>로만 얻습니다(하루 ${SCROLL_DAY}장).</p>${rows}
      <h4>강화 확률표 (공개)</h4><table class="ench"><tr>${ENCH.map((p,i)=>`<td>+${i}→+${i+1}<br><b>${Math.round(p*100)}%</b></td>`).join('')}</tr></table>
      <p class="mut">실패해도 장비는 사라지거나 수치가 내려가지 않습니다. 대신 실패할 때마다 축복 게이지가 10%씩 쌓여 다음 강화 확률에 더해지고, 성공하면 0으로 돌아갑니다. +7 이상 무기는 빛을 냅니다. 실제 돈은 쓰지 않습니다.</p><div id="ench-fx"></div>`);
      document.querySelectorAll('[data-en]').forEach(b=>b.onclick=()=>enchant(b.dataset.en)); }
  }
  const sellPrice=it=>Math.round((10+it.t*20)*({c:1,r:2.5,e:6,l:15}[it.g]));
  function enchant(sl){ if(S.scroll<1) return; const it=S.eq[sl]; if(it.e>=10) return; S.scroll--; const pr=Math.min(1,ENCH[it.e]+S.bless); const ok=Math.random()<pr; const box=$('#ench-fx');
    if(box) box.innerHTML=`<div class="ench-anim">🔨 ${esc(itemName(sl,it.t,it.g))} 강화 중…</div>`;
    setTimeout(()=>{ if(ok){ it.e++; S.bless=0; sfx('ench'); fx.push({k:'pillar',x:P.x,y:P.y,life:1.2,max:1.2,col:it.e>=7?'#c070ff':'#ffd23f'}); burst(P.x,P.y,40,{col:'#ffe08a',add:true,smin:1,smax:4,zmin:40,zmax:160}); log(`✨ 강화 성공! ${itemName(sl,it.t,it.g)} +${it.e}`,'#ffd23f'); }
      else { S.bless=Math.min(.6,S.bless+.1); sfx('fail'); burst(P.x,P.y,16,{col:'#aaa',smin:.5,smax:2,zmin:10,zmax:60}); log(`💨 강화 실패… 축복 게이지 ${Math.round(S.bless*100)}% (장비는 그대로)`,'#c8c8c8'); }
      persist(); openPanel('smith'); const b2=$('#ench-fx'); if(b2) b2.innerHTML=`<div class="ench-res ${ok?'ok':'no'}">${ok?`✨ 성공! +${it.e}`:'💨 실패 — 장비는 그대로, 다음 확률 상승'}</div>`; },700); }
  // 현자 퀴즈: 학생 학년의 수학 소단원 퀴즈 + 과목 차시 첫 퀴즈
  function quizPool(){ const g=(profile()||{}).grade||'g22'; const out=[]; (D.curriculum&&D.curriculum.units||[]).forEach(u=>{ if(u.grade!==g) return; u.lessons.forEach(l=>(l.quiz||[]).forEach((q,i)=>{ if(q&&q.q&&q.opts) out.push({q,key:'lesson:'+l.id,i,src:'수학 · '+l.title}); })); });
    const band=window.ROOM&&window.ROOM.bandOf?window.ROOM.bandOf(g):''; Object.values(D.subjects||{}).forEach(s=>s.units.forEach(u=>{ const ug=u.grade||s.grade; if(!(ug===g||(band&&String(ug).slice(0,2)===String(g).slice(0,2)))) return; u.lessons.forEach(l=>{ const q=(l.quiz||[])[0]; if(q&&q.q&&q.opts) out.push({q,key:'sub:'+l.id,i:0,src:s.name+' · '+l.title}); }); }));
    return out; }
  function openQuiz(){ if(S.quizDay!==today()){ S.quizDay=today(); S.quizN=0; } const pool=quizPool();
    if(S.quizN>=SCROLL_DAY) return panel(`<h3>📖 현자 다온</h3><p>"오늘은 충분히 배웠구나. 내일 다시 오너라." (오늘 받은 주문서 ${SCROLL_DAY}장)</p><p class="mut">더 공부하고 싶다면 공부방의 복습 큐·차시 퀴즈를 풀어 게임 시간을 모으세요.</p>`);
    if(!pool.length) return panel(`<h3>📖 현자 다온</h3><p>학년에 맞는 문제를 찾지 못했습니다. 내 공부방에서 학년을 골라 주세요.</p>`);
    const it=pick(pool); const q=it.q;
    panel(`<h3>📖 현자 다온의 시험</h3><p class="mut">맞히면 강화 주문서 📜 1장 · 오늘 ${S.quizN}/${SCROLL_DAY} · 출처: ${esc(it.src)}</p><div class="qz"><p class="qq">${esc(q.q)}</p>${q.opts.map((o,j)=>`<button class="qo" data-j="${j}">${'①②③④⑤'[j]} ${esc(o)}</button>`).join('')}</div><div id="qz-fb"></div>`);
    if(window.renderMathInElement) try{ renderMathInElement($('#rpg-panel'),{delimiters:[{left:'$',right:'$',display:false}],throwOnError:false}); }catch(e){}
    document.querySelectorAll('.qo').forEach(b=>b.onclick=()=>{ const j=+b.dataset.j, ok=j===q.a; document.querySelectorAll('.qo').forEach(x=>{ x.disabled=true; if(+x.dataset.j===q.a) x.classList.add('ok'); }); if(!ok) b.classList.add('no');
      try{ logQ(it.key,it.i,ok,1); }catch(e){}
      if(ok){ S.scroll++; S.quizN++; S.quizOk++; sfx('loot'); fx.push({k:'pillar',x:P.x,y:P.y,life:1,max:1,col:'#ffe9a0'}); log('📜 강화 주문서를 받았습니다!','#ffe9a0'); }
      $('#qz-fb').innerHTML=`<p class="${ok?'ok':'no'}">${ok?'"훌륭하다! 주문서를 받아라."':'"아쉽구나. 다시 생각해 보거라."'}</p>${q.exp?`<p class="mut">풀이: ${esc(q.exp)}</p>`:''}<button id="qz-next">다음 문제</button>`; $('#qz-next').onclick=openQuiz; persist(); }); }

  // ---------------- 시작 화면·시간 ----------------
  function tok(){ return store.get('tok',{bal:0,earned:0,spent:0,day:{},log:[]}); }
  function spend(min){ const t=tok(); if(t.bal<min) return false; t.bal-=min; t.spent+=min; t.log=t.log||[]; t.log.unshift({m:-min,w:'은빛 대륙 입장',t:Date.now()}); t.log=t.log.slice(0,100); store.set('tok',t); return true; }
  function lobby(){ stop(); const t=tok(); const freeOk=S.freeDay!==today(); const opts=[10,20,30].filter(m=>m<=t.bal); timeLeft=store.get('rpgTime',0);
    if(!S.cls) return createChar();
    render(`<div class="rpg-lobby"><div class="lhead"><div class="eyebrow">탐구실 · 쿼터뷰 RPG</div><h1>⚔️ 은빛 대륙</h1><p class="lead">클릭으로 이동하고 몬스터를 누르면 자동으로 싸웁니다. 마을의 <b>현자 다온</b>에게 공부 문제를 맞히면 강화 주문서를 받고, <b>대장장이 무쇠</b>에게서 장비를 강화합니다. 플레이 시간은 공부로 번 🎟 게임 시간에서 씁니다.</p></div>
      <div class="grid"><div class="card"><h3>${CLASSES[S.cls].ic} ${esc(S.name||'용사')} · ${CLASSES[S.cls].n} Lv.${S.lv}</h3><p class="muted small">처치 ${S.kills} · 보스 ${S.bossKills} · 은화 ${S.gold} · 강화 주문서 ${S.scroll}<br>무기 +${S.eq.w.e} · 갑옷 +${S.eq.a.e}</p></div>
      <div class="card"><h3>⏱ 플레이 시간</h3><p>남은 시간 <b>${Math.floor(timeLeft/60)}분 ${Math.floor(timeLeft%60)}초</b> · 지갑 ${t.bal}분</p><div class="row" style="gap:6px;flex-wrap:wrap">${freeOk?`<button class="btn sm" data-free>오늘의 무료 ${FREE_MIN}분</button>`:''}${opts.map(m=>`<button class="btn sm ghost" data-m="${m}">지갑에서 ${m}분</button>`).join('')}${!opts.length&&!freeOk?'<a class="btn sm" href="#/rq">공부해서 시간 벌기 →</a>':''}</div></div></div>
      <div class="row" style="margin:12px 0"><button class="btn" id="rpg-go" ${timeLeft>0?'':'disabled'}>⚔️ 입장하기</button><button class="btn ghost" id="rpg-reset">캐릭터 새로 만들기</button><a class="btn ghost" href="#/tokens">🎟 게임 시간 지갑</a></div>
      <div class="box small">조작: 클릭 이동 · 몬스터 클릭 자동 공격 · 1~3 기술 · Q/W 물약 · A 자동 사냥 · I 가방 · 🏠 귀환. 확률형 요소(장비 떨굼·강화)는 모두 확률을 공개하며 실제 돈과는 관계없습니다. 세계관·이름·그림은 TAD 공부방 자작입니다.</div></div>`);
    document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ if(spend(+b.dataset.m)){ timeLeft+=+b.dataset.m*60; store.set('rpgTime',timeLeft); lobby(); } });
    const fb=document.querySelector('[data-free]'); if(fb) fb.onclick=()=>{ S.freeDay=today(); timeLeft+=FREE_MIN*60; store.set('rpgTime',timeLeft); persist(); lobby(); };
    $('#rpg-go').onclick=start; $('#rpg-reset').onclick=()=>{ if(confirm('지금 캐릭터를 지우고 새로 만들까요? (레벨·장비가 사라집니다)')){ S=blank(); persist(); createChar(); } }; }
  function createChar(){ render(`<div class="lhead"><div class="eyebrow">탐구실 · 쿼터뷰 RPG</div><h1>⚔️ 은빛 대륙 — 캐릭터 만들기</h1><p class="lead">직업을 고르고 이름을 정하세요.</p></div>
    <div class="grid">${Object.entries(CLASSES).map(([k,c])=>`<button class="card link rpg-cls" data-c="${k}"><h3>${c.ic} ${c.n}</h3><p class="muted small">${c.desc}</p><p class="small">체력 ${c.hp} · 마나 ${c.mp} · 공격 ${c.atk} · 사거리 ${c.range>2?'원거리':'근접'}</p><p class="small">${c.skills.map(s=>s.ic+' '+s.n).join(' · ')}</p></button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><input id="rpg-name" maxlength="8" placeholder="이름 (8자 이내)" style="max-width:220px"></div>`);
    document.querySelectorAll('.rpg-cls').forEach(b=>b.onclick=()=>{ S=blank(); S.cls=b.dataset.c; S.name=($('#rpg-name').value||'').trim().slice(0,8)||'용사'; persist(); lobby(); }); }
  function start(){ if(timeLeft<=0) return; render(`<div id="rpg-wrap"><canvas id="rpg"></canvas><div id="rpg-bar"></div><div id="rpg-panel"></div><button id="rpg-exit" title="나가기">✕ 나가기</button><button id="rpg-full" title="전체 화면">⛶</button></div>`);
    cv=$('#rpg'); ctx=cv.getContext('2d'); resize(); if(!mapCv) buildMapCanvas(); spawnPlayer(); if(!mons.length) populate(); const c=iso(P.x,P.y); cam.x=c.x; cam.y=c.y;
    cv.addEventListener('pointerdown',onClick); drawBar(); running=true; last=performance.now(); log(`⚔️ ${S.name||'용사'}, 은빛 대륙에 오신 것을 환영합니다!`,'#ffe9a0'); log('마을의 현자·대장장이·상인을 눌러 보세요. 몬스터는 밖에 있습니다.','#cfd8e8');
    $('#rpg-exit').onclick=()=>{ persist(); store.set('rpgTime',Math.max(0,Math.round(timeLeft))); location.hash='#/rpg'; lobby(); };
    $('#rpg-full').onclick=()=>{ const w=$('#rpg-wrap'); if(document.fullscreenElement) document.exitFullscreen(); else if(w.requestFullscreen) w.requestFullscreen(); setTimeout(resize,200); };
    raf=requestAnimationFrame(loop); }
  function resize(){ if(!cv) return; DPR=Math.min(2,window.devicePixelRatio||1); const r=cv.parentElement.getBoundingClientRect(); W=r.width; H=r.height; cv.width=W*DPR; cv.height=H*DPR; cv.style.width=W+'px'; cv.style.height=H+'px'; }
  let saveT=0, barT=0;
  function loop(now){ if(!running) return; let dt=clamp((now-last)/1000,0,.05); last=now;
    if(!document.hidden){ timeLeft-=dt; if(timeLeft<=0){ timeLeft=0; running=false; store.set('rpgTime',0); persist(); timeUp(); return; } }
    if(hitstop>0){ hitstop-=dt; dt=0; } if(dt>0) update(dt);
    if(P.npcGoal&&!P.path.length){ const n=NPC.find(x=>x.id===P.npcGoal); if(n&&Math.hypot(P.x-n.x,P.y-n.y)<2.6){ openNpc(n.id); } P.npcGoal=null; }
    draw(); saveT+=dt; if(saveT>5){ saveT=0; persist(); store.set('rpgTime',Math.round(timeLeft)); } barT+=dt; if(barT>.1){ barT=0; cdTick(); const em=document.querySelectorAll('#rpg-bar em'); if(em[0]) em[0].textContent=S.pot.hp; if(em[1]) em[1].textContent=S.pot.mp; }
    raf=requestAnimationFrame(loop); }
  function timeUp(){ panel(`<h3>⏱ 플레이 시간이 끝났습니다</h3><p>은빛 대륙은 공부로 번 시간만큼 머물 수 있어요. 진행 상황은 저장되었습니다.</p><div class="row" style="gap:6px"><a class="btn" href="#/rq">🔁 복습 큐로 시간 벌기</a><a class="btn ghost" href="#/me">🏠 내 공부방</a><button class="btn ghost" id="rpg-lob">로비로</button></div>`); $('#rpg-lob').onclick=lobby; }
  function stop(){ if(running){ running=false; persist(); store.set('rpgTime',Math.max(0,Math.round(timeLeft))); } cancelAnimationFrame(raf); if(cv) cv.removeEventListener('pointerdown',onClick); }
  window.addEventListener('keydown',onKey); window.addEventListener('resize',()=>{ if(running) resize(); });
  window.addEventListener('hashchange',()=>{ if(!/^#\/rpg/.test(location.hash)) stop(); });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden&&running){ persist(); store.set('rpgTime',Math.round(timeLeft)); } });

  function route(r,p){ if(r!=='rpg') return false; if(!profile()) { setup(); return true; } lobby(); return true; }
  window.RPG={route,_npc:openNpc,_state:()=>({S,P,mons,timeLeft,running}),_fast:(f)=>{ for(let i=0;i<f;i++) update(1/30); }};
};
