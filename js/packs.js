/* TAD 공부방 — 묶음 나누기·지연 로딩 (js/packs.js) · B안 단계적 재구축 5단계 (2026-12-19)
   첫 화면에 필요 없는 무거운 묶음을 그 화면에 들어갈 때 불러온다. 화면 코드는 이미 'window.X 가 있으면' 형태라 그대로 동작한다.
   - 개발(개별 파일): PACK_FILES 의 파일을 순서대로 불러온다.  배포(scripts/build.js): 묶음마다 해시 이름 파일 1개(window.PACK_BUILT).
   - 새 데이터 파일을 묶음에 넣으려면 아래 목록에 추가(index.html 에는 넣지 않는다). 검사: scripts/check-packs.js
   - 불러온 뒤 처리: visuals → MERGE.attachVisuals(차시에 붙이기), csat → CSAT_INIT(화면 초기화) */
(function(){
const PACK_FILES_BASE={
 "csat": [
  "data/csat/kor.js",
  "data/csat/eng.js",
  "data/csat/math.js",
  "data/csat/soc.js",
  "data/csat/sci.js",
  "data/csat/his.js",
  "data/csat/hard-eng.js",
  "data/csat/hard-kor.js",
  "data/csat/hard-his.js",
  "data/csat/hard-math.js",
  "data/csat/hard-inq.js",
  "data/csat/motion-sample.js",
  "data/csat/motion-eng.js",
  "data/csat/motion-kor.js",
  "data/csat/motion-his.js",
  "data/csat/motion-math.js",
  "data/csat/motion-inq.js",
  "js/csat.js"
 ],
 "motion": [
  "js/motion.js",
  "js/voice.js",
  "js/board.js",
  "js/board-auto.js",
  "js/lecture.js",
  "data/lectures/math-g22.js",
  "data/lectures/math-g22b.js",
  "data/lectures/math-g3.js",
  "data/lectures/math-h1.js",
  "data/lectures/math-h23.js",
  "data/lesson-motion/math-g22.js",
  "data/lesson-motion/sci-g22.js"
 ],
 "visuals": [
  "data/visuals/pilot.js",
  "data/visuals/kor-mid.js",
  "data/visuals/kor-high.js",
  "data/visuals/eng-all.js",
  "data/visuals/sci-mid.js",
  "data/visuals/sci-h1.js",
  "data/visuals/soc-all.js",
  "data/visuals/his-all.js",
  "data/visuals/math-mid1.js",
  "data/visuals/math-mid3-h1.js",
  "data/visuals/math-h23.js",
  "data/visuals/visang-g22.js",
  "data/visuals/g1.js",
  "data/visuals/h3.js",
  "data/visuals/his-h2.js",
  "data/visuals/soc-h2.js",
  "data/visuals/sci-h2.js",
  "data/visuals/images.js"
 ]
};
PACK_FILES_BASE.rpg=["js/rpg.js"];
PACK_FILES_BASE.parent=["data/parent-guide.js","js/parent.js"];
PACK_FILES_BASE.notes=["data/unit-notes/g22.js", "data/unit-notes/g3-h.js", "data/unit-notes/g1-h3.js", "data/unit-notes/his-h2.js", "data/unit-notes/soc-h2.js", "data/unit-notes/sci-h2.js"];
// 과목 본문 묶음 'subj-<과목>' 의 파일 목록은 생성된 색인(data/subject-index.js, scripts/build-index.js)에 있다
const SUBJ=["kor","eng","sci","soc","his"];
const PACK_FILES=new Proxy(PACK_FILES_BASE,{ get(t,k){ if(typeof k==="string"&&k.startsWith("subj-")){ const ix=((window.DATA||{}).subjectIndex||{}).files||{}; return ix[k.slice(5)]; } return t[k]; },
  ownKeys(t){ const ix=((window.DATA||{}).subjectIndex||{}).files||{}; return [...Reflect.ownKeys(t),...Object.keys(ix).map(s=>"subj-"+s)]; },
  getOwnPropertyDescriptor(t,k){ return {enumerable:true,configurable:true,value:PACK_FILES[k]}; } });
const ALLSUBJ=[...SUBJ.map(s=>"subj-"+s),"notes"];
const sj=sid=>SUBJ.includes(sid)?["subj-"+sid]:[];
// 화면 → 필요한 묶음 (순서 중요: motion 은 csat 보다 먼저)
function need(r,p){ p=p||[];
  if(r==="csat") return ["motion","csat"];
  if(r==="hs"||r==="patterns") return ["csat"];
  if(r==="study") return p[2]?["notes","visuals","motion"]:[];
  if(r==="sub") return [...sj(p[1]),"notes","visuals","motion"];
  if(r==="lectures") return ["motion"];
  if(r==="rpg") return ["rpg"];
  if(r==="parent") return ["parent"];
  if(r==="s") return p[2]?[...sj(p[1]),"notes","visuals"]:["notes"];          // 과목 홈은 색인 + 단원 노트로 충분
  if(r==="test"||r==="mock") return [...sj(p[1]),"notes","visuals"];
  if(r==="print") return [...sj(p[2]),"notes","visuals"];
  // 여러 과목 본문을 쓰는 화면
  if(["today","rq","exam-prep","exam-loop","search","notes","review","schedule","setup","subjects","textbooks","paper"].includes(r)) return [...ALLSUBJ,"visuals"];
  return []; }   // 그 밖(홈 포함)은 색인으로 충분
const loaded={}, pending={};
const one=src=>new Promise((res,rej)=>{ const s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=()=>rej(new Error("불러오기 실패: "+src)); document.body.appendChild(s); });
// 과목 본문: 원본 파일을 격리된 window 에서 실행 → 원본과 같은 방식(merge.js)으로 합침 → 색인 대역을 바꿔 끼움
function subjAfter(sid,code,pre){ const D=window.DATA, SW={DATA:pre||{}}; if(code!=null) new Function("window",code)(SW);
  const tb=(()=>{ try{ return (JSON.parse(localStorage.getItem("imm:me")||"null")||{}).textbooks||{}; }catch(e){ return {}; } })();
  const T={subjects:SW.DATA.subjects||{},subjectsExtra:SW.DATA.subjectsExtra||[],problemsAdd:SW.DATA.problemsAdd||[],overrides:D.overrides,textbookMapsAdd:Object.values(D.textbookMaps||{})};
  window.MERGE.apply(T,{curriculum:false,textbooks:tb});
  Object.entries(T.subjects).forEach(([id,s])=>{ s.units.forEach(u=>u.lessons.forEach(l=>{ const v=(D.visuals||{})[l.id]; if(v) l.visuals=[...v]; })); D.subjects[id]=s; });
  (T.hiddenLessons||[]).forEach(x=>D.hiddenLessons&&D.hiddenLessons.add(x)); D.problems=Object.assign(D.problems||{},T.problems||{}); }
function after(name){ const D=window.DATA||{};
  if(name==="notes"){ (D.unitNotesAdd||[]).forEach(obj=>Object.entries(obj).forEach(([id,n])=>{ D.unitNotes=D.unitNotes||{}; D.unitNotes[id]=Object.assign(D.unitNotes[id]||{},n); })); D.unitNotesAdd=[]; }
  if(name==="visuals"&&window.MERGE&&window.MERGE.attachVisuals) window.MERGE.attachVisuals(D,[window.APP&&window.APP.lessonsAll]);
  if(name==="parent"&&window.PARENT_INIT&&!window.PARENT&&window.APP){ try{ window.PARENT_INIT(window.APP); }catch(e){ console.error("PARENT init",e); } }
  if(name==="rpg"&&window.RPG_INIT&&!window.RPG&&window.APP){ try{ window.RPG_INIT(window.APP); }catch(e){ console.error("RPG init",e); } }
  if(name==="csat"&&window.CSAT_INIT&&!window.CSAT&&window.APP){ try{ window.CSAT_INIT(window.APP); }catch(e){ console.error("CSAT init",e); } } }
function loadPack(name){ if(loaded[name]) return Promise.resolve(); if(pending[name]) return pending[name];
  const built=(window.PACK_BUILT||{})[name]; const list=PACK_FILES[name]; if(!list&&!built) return Promise.reject(new Error("없는 묶음: "+name));
  const text=u=>fetch(u).then(r=>{ if(!r.ok) throw new Error("불러오기 실패: "+u); return r.text(); });
  // file:// 로 직접 연 경우 fetch 가 막히므로, 원본 파일을 <script> 로 읽는 동안만 window.DATA 를 격리 저장소로 바꿔 끼운다
  const viaScripts=()=>{ const real=window.DATA, SW={}; window.DATA=SW; return list.reduce((pr,f)=>pr.then(()=>one(f)),Promise.resolve()).finally(()=>{ window.DATA=real; }).then(()=>subjAfter(name.slice(5),null,SW)); };
  const job=name.startsWith("subj-")
    ? (!built&&location.protocol==="file:"?viaScripts():(built?text(built):Promise.all(list.map(text)).then(a=>a.join("\n;\n"))).then(code=>subjAfter(name.slice(5),code)))
    : (built?one(built):list.reduce((pr,f)=>pr.then(()=>one(f)),Promise.resolve()));
  pending[name]=job
    .then(()=>{ loaded[name]=true; after(name); }).finally(()=>{ delete pending[name]; });
  return pending[name]; }
function ready(r,p){ return need(r,p).every(n=>loaded[n]); }
// 열어 둔 화면이 배포 전 것이면 옛 해시 묶음은 서버에 없다(404). 실제로 새 빌드가 나와 있을 때만 화면을 새로 고친다(1분에 한 번까지).
function reloadIfOutdated(err){ const cur=document.documentElement.dataset.build; if(!cur) throw err;
  let last=0; try{ last=+sessionStorage.getItem("tad:packReload")||0; }catch(e){ throw err; } if(Date.now()-last<60000) throw err;
  return fetch("./index.html",{cache:"no-store"}).then(r=>r.ok?r.text():"").catch(()=>"").then(t=>{ const m=t.match(/data-build="([0-9a-f]+)"/); if(!m||m[1]===cur) throw err;
    sessionStorage.setItem("tad:packReload",String(Date.now())); location.reload(); return new Promise(()=>{}); }); }
function load(r,p){ return need(r,p).reduce((pr,n)=>pr.then(()=>loadPack(n)),Promise.resolve()).catch(reloadIfOutdated); }
// 첫 화면을 그린 뒤 한가할 때 미리 받아 두기(다음 클릭이 빨라지도록). 데이터 절약 모드면 하지 않는다.
function prefetch(){ const c=navigator.connection; if(c&&(c.saveData||/2g/.test(c.effectiveType||""))) return; const go=()=>[...ALLSUBJ,"visuals","motion","csat"].reduce((pr,n)=>pr.then(()=>loadPack(n)).catch(()=>{}),Promise.resolve()); (window.requestIdleCallback||(f=>setTimeout(f,3000)))(go,{timeout:8000}); }
window.PACKS={PACK_FILES,SUBJ,need,ready,load,loadPack,loaded,prefetch};
})();
