// node scripts/build-index.js [--check] — 과목 요약 색인(data/subject-index.js) 만들기 · B안 단계적 재구축 '요약 색인' (2026-12-19)
// 왜: 과목 본문(data/subjects)·단계별 문제(data/problems)는 첫 방문 다운로드의 절반이다. 홈·진도율·'오늘의 5줄'은 본문 전체가 아니라
//     제목·성취기준·문항 수·첫 줄만 쓴다. 그래서 공통 묶음에는 이 색인만 두고, 본문은 과목별 묶음(js/packs.js 'subj-<과목>')으로 필요할 때 불러온다.
// 색인 형식: 원본과 같은 등록 형태(DATA.subjects / subjectsExtra / problemsAdd)에 가벼운 '대역(stub)'을 넣는다 → merge.js 가 원본과 똑같이 합치고
//   overrides·교과서 대조표·학기 정렬이 그대로 적용된다. 차시 대역: l._stub=1, 퀴즈는 첫 문항만 실물(나머지는 {s:1}, 개수 유지),
//   concept·pitfalls·points·pattern 은 첫 줄만, 120자 넘는 기타 필드는 뺀다. 문제 대역: {lv,kind} (개수 계산용).
// 파일 목록: data/subjects/*.js 와 data/problems/*.js 전부. 순서는 기존 색인 순서를 지키고, 새 파일은 같은 과목의 기본 파일(<과목>.js) 다음, 이름순 뒤에 붙는다.
// --check: 다시 만든 결과가 저장된 색인과 다르면 실패(check.js 에서 실행). 배포(pages.yml)는 검사 전에 이 스크립트를 실행해 항상 최신으로 만든다.
const fs=require("fs"),path=require("path"),vm=require("vm"); const root=path.join(__dirname,".."); const OUT=path.join(root,"data/subject-index.js");
const CHECK=process.argv.includes("--check");
const sidOf=f=>path.basename(f).split(/[-.]/)[0];
function fileOrder(){ const all=[...fs.readdirSync(path.join(root,"data/subjects")).map(f=>"data/subjects/"+f),...fs.readdirSync(path.join(root,"data/problems")).map(f=>"data/problems/"+f)].filter(f=>f.endsWith(".js"));
  let prev=[]; try{ const w={}; vm.runInContext(fs.readFileSync(OUT,"utf8"),vm.createContext({window:w})); prev=(w.DATA&&w.DATA.subjectIndex&&w.DATA.subjectIndex.order)||[]; }catch(e){}
  if(!prev.length){ // 처음 만들 때: 예전 index.html 의 태그 순서(git 기록)를 쓰고, 없으면 기본 파일 → 나머지 이름순
    const html=fs.readFileSync(path.join(root,"index.html"),"utf8"); prev=[...html.matchAll(/<script src="(data\/(?:subjects|problems)\/[^"]+\.js)"><\/script>/g)].map(m=>m[1]); }
  const keep=prev.filter(f=>all.includes(f)); const rest=all.filter(f=>!keep.includes(f)).sort((a,b)=>{ const pa=/^data\/problems/.test(a), pb=/^data\/problems/.test(b); if(pa!==pb) return pa?1:-1; const ba=path.basename(a)===sidOf(a)+".js", bb=path.basename(b)===sidOf(b)+".js"; if(ba!==bb) return ba?-1:1; return a.localeCompare(b); });
  return [...keep,...rest]; }
const BRIEF=["concept","pitfalls","points","pattern"];
function stubLesson(l){ const o={};
  for(const [k,v] of Object.entries(l)){
    if(k==="quiz"){ o.quiz=(v||[]).map((q,i)=>i===0?{q:q.q,opts:q.opts,a:q.a}:{s:1}); continue; }   // 5줄 미리보기는 첫 문항의 문제·보기만 쓴다
    if(k==="concept"&&l.memo) continue; if(k==="points"&&l.pattern&&l.pattern.length) continue;          // 5줄: memo||concept[0], pattern[0]||points[0]
    if(BRIEF.includes(k)){ o[k]=Array.isArray(v)?v.slice(0,1):v; continue; }
    if(k==="problems"){ o.problems=(v||[]).map(q=>({lv:q.lv,kind:q.kind})); continue; }
    const j=JSON.stringify(v); if(j===undefined) continue; if(j.length<=120||["id","title","std","memo"].includes(k)) o[k]=v; }
  o._stub=1; return o; }
const stubUnits=units=>(units||[]).map(u=>{ const o={}; for(const [k,v] of Object.entries(u)) o[k]=k==="lessons"?(v||[]).map(stubLesson):v; return o; });
function build(){ const order=fileOrder(); const w={DATA:{}}; const ctx=vm.createContext({window:w,String,Object,Array,JSON,Math});
  order.forEach(f=>vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),ctx,{filename:f}));
  const D=w.DATA; const subjects={}; Object.entries(D.subjects||{}).forEach(([sid,s])=>{ subjects[sid]={...s,units:stubUnits(s.units)}; });
  const extra=(D.subjectsExtra||[]).map(x=>({...x,units:stubUnits(x.units)}));
  const probs=(D.problemsAdd||[]).map(obj=>Object.fromEntries(Object.entries(obj).map(([id,list])=>[id,(list||[]).map(q=>({lv:q.lv,kind:q.kind}))])));
  const files={}; order.forEach(f=>{ (files[sidOf(f)]=files[sidOf(f)]||[]).push(f); });
  const nl=Object.values(subjects).reduce((n,s)=>n+s.units.reduce((m,u)=>m+u.lessons.length,0),0)+extra.reduce((n,x)=>n+x.units.reduce((m,u)=>m+u.lessons.length,0),0);
  const head=`// 자동 생성 — 손으로 고치지 말 것. node scripts/build-index.js (원본: data/subjects/*.js, data/problems/*.js)\n// 과목 요약 색인: 홈·진도율·오늘의 5줄용 대역. 본문은 js/packs.js 'subj-<과목>' 묶음이 필요할 때 불러와 바꿔 끼운다.\n`;
  const body=`window.DATA = window.DATA || {};\nwindow.DATA.subjectIndex = ${JSON.stringify({v:1,order,files,lessons:nl})};\nwindow.DATA.subjects = Object.assign(window.DATA.subjects || {}, ${JSON.stringify(subjects)});\n(window.DATA.subjectsExtra = window.DATA.subjectsExtra || []).push(...${JSON.stringify(extra)});\n(window.DATA.problemsAdd = window.DATA.problemsAdd || []).push(...${JSON.stringify(probs)});\n`;
  return head+body; }
const txt=build();
if(CHECK){ const cur=fs.existsSync(OUT)?fs.readFileSync(OUT,"utf8"):""; if(cur!==txt){ console.error("data/subject-index.js 가 원본과 다릅니다 → node scripts/build-index.js 를 실행하세요"); process.exit(1); } console.log("OK subject-index — 최신"); }
else { fs.writeFileSync(OUT,txt); console.log(`subject-index: ${(txt.length/1024).toFixed(0)}KB`); }
