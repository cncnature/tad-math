/* TAD 공부방 — 묶음 나누기·지연 로딩 (js/packs.js) · B안 단계적 재구축 5단계 (2026-12-19)
   첫 화면에 필요 없는 무거운 묶음을 그 화면에 들어갈 때 불러온다. 화면 코드는 이미 'window.X 가 있으면' 형태라 그대로 동작한다.
   - 개발(개별 파일): PACK_FILES 의 파일을 순서대로 불러온다.  배포(scripts/build.js): 묶음마다 해시 이름 파일 1개(window.PACK_BUILT).
   - 새 데이터 파일을 묶음에 넣으려면 아래 목록에 추가(index.html 에는 넣지 않는다). 검사: scripts/check-packs.js
   - 불러온 뒤 처리: visuals → MERGE.attachVisuals(차시에 붙이기), csat → CSAT_INIT(화면 초기화) */
(function(){
const PACK_FILES={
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
// 화면 → 필요한 묶음 (순서 중요: motion 은 csat 보다 먼저)
function need(r,p){ p=p||[];
  if(r==="csat") return ["motion","csat"];
  if(r==="hs"||r==="patterns") return ["csat"];
  if(r==="study") return p[2]?["visuals","motion"]:[];
  if(r==="sub") return ["visuals","motion"];
  if(r==="lectures") return ["motion"];
  if(r==="s") return p[2]?["visuals"]:[];
  if(r==="print"||r==="paper"||r==="mock"||r==="test"||r==="exam-prep") return ["visuals"];
  return []; }
const loaded={}, pending={};
const one=src=>new Promise((res,rej)=>{ const s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=()=>rej(new Error("불러오기 실패: "+src)); document.body.appendChild(s); });
function after(name){ const D=window.DATA||{};
  if(name==="visuals"&&window.MERGE&&window.MERGE.attachVisuals) window.MERGE.attachVisuals(D,[window.APP&&window.APP.lessonsAll]);
  if(name==="csat"&&window.CSAT_INIT&&!window.CSAT&&window.APP){ try{ window.CSAT_INIT(window.APP); }catch(e){ console.error("CSAT init",e); } } }
function loadPack(name){ if(loaded[name]) return Promise.resolve(); if(pending[name]) return pending[name];
  const built=(window.PACK_BUILT||{})[name];
  pending[name]=(built?one(built):PACK_FILES[name].reduce((pr,f)=>pr.then(()=>one(f)),Promise.resolve()))
    .then(()=>{ loaded[name]=true; after(name); }).finally(()=>{ delete pending[name]; });
  return pending[name]; }
function ready(r,p){ return need(r,p).every(n=>loaded[n]); }
function load(r,p){ return need(r,p).reduce((pr,n)=>pr.then(()=>loadPack(n)),Promise.resolve()); }
// 첫 화면을 그린 뒤 한가할 때 미리 받아 두기(다음 클릭이 빨라지도록). 데이터 절약 모드면 하지 않는다.
function prefetch(){ const c=navigator.connection; if(c&&(c.saveData||/2g/.test(c.effectiveType||""))) return; const go=()=>["visuals","motion","csat"].reduce((pr,n)=>pr.then(()=>loadPack(n)).catch(()=>{}),Promise.resolve()); (window.requestIdleCallback||(f=>setTimeout(f,3000)))(go,{timeout:8000}); }
window.PACKS={PACK_FILES,need,ready,load,loadPack,loaded,prefetch};
})();
