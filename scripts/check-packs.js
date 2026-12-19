// node scripts/check-packs.js — 지연 로딩 묶음(js/packs.js) 검사. check.js 끝에서 함께 실행된다.
// 묶음 파일이 실제로 있는지, index.html 과 겹치지 않는지, 해당 폴더의 새 파일이 묶음이나 index.html 에서 빠지지 않았는지.
const fs=require("fs"),path=require("path"),vm=require("vm"); const root=path.join(__dirname,"..");
const w={}; const c=vm.createContext({window:w,document:{},navigator:{}}); vm.runInContext(fs.readFileSync(path.join(root,"data/subject-index.js"),"utf8"),c); vm.runInContext(fs.readFileSync(path.join(root,"js/packs.js"),"utf8"),c);
const PF=Object.fromEntries(Object.keys(w.PACKS.PACK_FILES).map(k=>[k,w.PACKS.PACK_FILES[k]])), err=[]; const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const tags=new Set([...html.matchAll(/<script src="((?:data|js)\/[^"]+\.js)"><\/script>/g)].map(m=>m[1]));
const inPack=new Set(); Object.entries(PF).forEach(([n,list])=>list.forEach(f=>{ if(!fs.existsSync(path.join(root,f))) err.push("묶음 "+n+" 에 없는 파일 "+f); if(tags.has(f)) err.push("index.html 과 묶음에 모두 있음 "+f); if(inPack.has(f)) err.push("두 묶음에 중복 "+f); inPack.add(f); }));
[["data/visuals"],["data/lectures"],["data/lesson-motion"],["data/csat"],["data/unit-notes"],["data/subjects"],["data/problems"]].forEach(([d])=>fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith(".js")).forEach(f=>{ const p=d+"/"+f; if(!inPack.has(p)&&!tags.has(p)) err.push("어디에도 등록 안 된 파일 "+p+" → js/packs.js 또는 index.html"); }));
["csat","hs","study","sub","s","lectures","today","print","mock"].forEach(r=>w.PACKS.need(r,[r,"x","y"]).forEach(n=>{ if(!PF[n]) err.push("없는 묶음 이름 "+n); }));
// 홈(#/me)은 색인만으로 그려야 한다(첫 로딩이 가벼워야 하므로)
if(w.PACKS.need("me",["me"]).length||w.PACKS.need("",[]).length) err.push("홈 화면이 지연 묶음을 요구함 — 색인만으로 그려야 함");
if(err.length){ console.error(err.join("\n")); process.exit(1); } console.log(`OK packs — ${Object.entries(PF).map(([n,l])=>n+" "+l.length).join(" · ")} · 공통 ${tags.size}`);
