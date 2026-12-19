/* TAD 공부방 — 학습 기록 엔진 (js/learn.js) · B안 단계적 재구축 3단계 (2026-12-19)
   하나의 저장소(localStorage imm:learn)에 '언제 다시 볼지'가 있는 모든 기록을 모은다.
     출처(src)   예전 키     항목 키              다시 볼 때
     rq          imm:rq      sub:차시#문항 등      n<4 이고 next 지남   (복습 큐 — 과목 퀴즈·단계별 문제·수학 퀴즈 오답)
     csat        imm:csat    패턴 id              streak<5 이고 next 지남 (수능 전략 센터)
     hs          imm:hsprep  단원#문항            next 지남            (고교수학 선행)
     srs         imm:srs     공식 id              due 지남             (공식 암기법)
     clinic      imm:clinic  소단원 id            done<3 이고 next 지남 (오답 클리닉)
   방식: app.js 의 store.get/set 이 위 다섯 키를 이 엔진으로 넘긴다(LEARN.owns). 기능 코드는 예전 형식 그대로 읽고 쓰므로 바뀌지 않는다.
   안전: 예전 키는 지우지 않는다(백업). 처음 한 번 + 예전 키 내용이 바뀌었을 때(다른 기기의 옛 버전이 동기화한 경우) '없는 항목만' 합친다.
   Firebase 동기화(js/sync.js)는 imm:* 전체를 올리므로 imm:learn 도 자동으로 동기화된다.
   근거: 간격 반복(Cepeda et al. 2006), 섞어 복습(Rohrer & Taylor 2007) — 출처가 달라도 오늘 볼 것을 한 목록에서 섞어 보여 준다. */
(function(){
const KEY="imm:learn", GAPS=[1,3,7,14,30], DAY=864e5;
const SRC={ rq:"rq", csat:"csat", hsprep:"hs", srs:"srs", clinic:"clinic" };       // 예전 키 → 출처
const NESTED={ csat:"p", hsprep:"p" };                                               // 항목이 v.p 안에 있는 키
const raw=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const parse=s=>{ try{ return JSON.parse(s); }catch(e){ return null; } };
let L=null;
function load(){ if(L) return L; L=parse(raw(KEY))||{v:1,it:{},ext:{},mig:{}}; L.it=L.it||{}; L.ext=L.ext||{}; L.mig=L.mig||{}; migrate(); return L; }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(L)); if(window.SYNC) window.SYNC.onChange(); }catch(e){ console.warn("learn save",e); } }
const fp=s=>{ let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return s.length+":"+h; };
function itemsOf(k,v){ if(!v||typeof v!=="object") return {}; return NESTED[k]?(v[NESTED[k]]||{}):v; }
function migrate(){ let ch=false;
  Object.entries(SRC).forEach(([k,s])=>{ const r=raw("imm:"+k); if(r==null) return; const f=fp(r); if(L.mig[k]===f) return;
    const v=parse(r); const items=itemsOf(k,v); let n=0;
    Object.entries(items).forEach(([id,d])=>{ const key=s+"|"+id; if(!(key in L.it)){ L.it[key]=d; n++; } });
    if(NESTED[k]&&v){ const rest={...v}; delete rest[NESTED[k]]; L.ext[k]={...rest,...(L.ext[k]||{})}; }
    L.mig[k]=f; L.log=(L.log||[]).concat([{t:Date.now(),k,n}]).slice(-20); ch=true; });
  if(ch) save(); }
// ----- 예전 형식 그대로 읽고 쓰기 (store.get/set 이 부른다) -----
function owns(k){ return k in SRC; }
function legacyGet(k,d){ load(); const s=SRC[k]; const items={}; const pre=s+"|"; for(const key in L.it) if(key.startsWith(pre)) items[key.slice(pre.length)]=L.it[key];
  if(!Object.keys(items).length&&!L.ext[k]&&raw("imm:"+k)==null) return d;
  return NESTED[k]?{...(L.ext[k]||{}),[NESTED[k]]:items}:items; }
function legacySet(k,v){ load(); const s=SRC[k]; const pre=s+"|"; for(const key in L.it) if(key.startsWith(pre)) delete L.it[key];
  const items=itemsOf(k,v); Object.entries(items).forEach(([id,d])=>{ L.it[pre+id]=d; });
  if(NESTED[k]&&v){ const rest={...v}; delete rest[NESTED[k]]; L.ext[k]=rest; }
  save(); }
// ----- 오늘 다시 볼 것 (출처 통합) -----
function dueOf(s,id,d,now){ if(!d) return false;
  if(s==="rq") return (d.n||0)<4&&d.next<=now;
  if(s==="csat") return (d.streak||0)<GAPS.length&&d.next&&d.next<=now;
  if(s==="hs") return !!(d.next&&d.next<=now);
  if(s==="srs") return d.due!=null&&d.due<=now;
  if(s==="clinic") return (d.done||0)<3&&d.next<=now;
  return false; }
const META={ rq:["🔁","복습 큐","#/rq"], csat:["🎯","수능 패턴","#/csat"], hs:["🚀","고교 선행","#/hs"], srs:["🧠","공식 암기","#/recall"], clinic:["🩺","오답 클리닉","#/clinic"] };
function link(s,id){ const D=window.DATA||{};
  if(s==="csat"){ const p=(D.csatPatterns||[]).find(x=>x.id===id); return {title:p?p.name:id,href:"#/csat/p/"+id}; }
  if(s==="hs"){ const [u,i]=id.split("#"); const x=((D.hsPrep||{}).units||[]).find(y=>y.id===u); return {title:(x?x.title:u)+" 문제 "+(+i+1),href:"#/hs/u/"+u+"?t=prob"}; }
  if(s==="srs"){ const f=(D.formulas||[]).find(x=>x.id===id); return {title:f?f.title:id,href:"#/recall"}; }
  if(s==="clinic"){ let t=id; ((D.curriculum||{}).units||[]).some(u=>(u.lessons||[]).some(l=>{ if(l.id===id){ t=l.title; return true; } return false; })); return {title:t,href:"#/clinic/"+id}; }
  return {title:id,href:"#/rq"}; }
function due(){ load(); const now=Date.now(); const out=[]; for(const key in L.it){ const i=key.indexOf("|"); const s=key.slice(0,i), id=key.slice(i+1); if(dueOf(s,id,L.it[key],now)) out.push({s,id,d:L.it[key]}); } return out; }
function counts(){ const c={}; due().forEach(x=>c[x.s]=(c[x.s]||0)+1); return c; }
function total(){ return due().length; }
function stats(){ load(); const by={}; for(const key in L.it){ const s=key.slice(0,key.indexOf("|")); by[s]=(by[s]||0)+1; } return {items:Object.keys(L.it).length,by,log:L.log||[]}; }
// 복습 큐 화면 위에 붙는 '오늘 복습 — 전 출처' 패널
function panel(){ const c=counts(); const others=Object.keys(META).filter(s=>s!=="rq"&&c[s]);
  const tot=Object.values(c).reduce((a,b)=>a+b,0);
  const list=due().filter(x=>x.s!=="rq").slice(0,12).map(x=>{ const m=META[x.s], l=link(x.s,x.id); return `<a class="tag" href="${l.href}">${m[0]} ${String(l.title).replace(/[<>&]/g,"")}</a>`; }).join("");
  return `<div class="card learn-panel"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>📚 오늘 다시 볼 것 — 전체 ${tot}개</b><span class="muted small">출처가 달라도 한 목록에서 섞어 복습합니다</span></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">${Object.entries(META).map(([s,m])=>`<a class="pill ${c[s]?"on":""}" href="${m[2]}">${m[0]} ${m[1]} ${c[s]||0}</a>`).join("")}</div>
    ${others.length?`<div class="row" style="gap:4px;flex-wrap:wrap">${list}</div>`:`<p class="muted small">복습 큐 밖(수능 패턴·고교 선행·공식·클리닉)에 오늘 볼 것은 없습니다.</p>`}</div>`; }
window.LEARN={GAPS,owns,legacyGet,legacySet,due,counts,total,stats,panel,link,META,_reload(){ L=null; return load(); }};
})();
