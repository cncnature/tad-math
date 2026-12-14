// node scripts/check-hsprep.js — 고교수학 선행(data/hs-prep.js) 검사. check.js 끝에서 함께 실행된다.
const vm=require("vm"),fs=require("fs"),path=require("path"); const root=path.join(__dirname,"..");
const w={DATA:{}}; const ctx=vm.createContext({window:w});
["curriculum-h1","curriculum-h23","csat/math","hs-prep"].forEach(f=>vm.runInContext(fs.readFileSync(path.join(root,"data",f+".js"),"utf8"),ctx));
const D=w.DATA, H=D.hsPrep, err=[]; const L=new Set(); (D.curriculumExtra||[]).forEach(u=>u.lessons.forEach(l=>L.add(u.id+"/"+l.id))); const P=new Set((D.csatPatterns||[]).map(p=>p.id));
const ids=new Set(); let nq=0;
H.units.forEach(u=>{ if(ids.has(u.id)) err.push("dup "+u.id); ids.add(u.id); if(!H.courses.some(c=>c.id===u.course)) err.push("course "+u.id);
  ["core","lecture","patterns","problems","traps","check"].forEach(k=>{ if(!(u[k]&&u[k].length)) err.push(k+" "+u.id); });
  if(!u.csat||typeof u.csat.direct!=="boolean") err.push("csat "+u.id);
  u.study.forEach(s=>{ if(!L.has(s[0]+"/"+s[1])) err.push("study link "+u.id+":"+s.join("/")); });
  u.csatP.forEach(p=>{ if(!P.has(p)) err.push("csat pattern "+u.id+":"+p); });
  u.problems.forEach((q,i)=>{ nq++; if(!q.q||!(q.sol&&q.sol.length)) err.push("problem "+u.id+"#"+i); if(q.opts){ if(!(Number.isInteger(q.a)&&q.a>=0&&q.a<q.opts.length)) err.push("mc answer "+u.id+"#"+i); } else if(typeof q.a!=="string") err.push("short answer "+u.id+"#"+i); });
  [...u.core,...u.lecture.map(s=>s.b)].forEach(s=>{ if(((s.match(/\$/g)||[]).length)%2) err.push("unbalanced $ "+u.id+": "+s.slice(0,40)); }); });
H.plan.forEach(p=>p.units.forEach(x=>{ if(!ids.has(x)) err.push("plan unit "+x); }));
if(err.length){ console.error(err.join("\n")); process.exit(1); } console.log(`OK hs-prep — 단원 ${H.units.length} 문제 ${nq}`);
