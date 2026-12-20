// node scripts/check-nav.js — 화면 등록부(js/nav.js) 검사. check.js 끝에서 함께 실행된다.
// 규칙: 라우터가 처리하는 모든 화면은 nav.js 의 SECTIONS(메뉴) 또는 INTERNAL(하위 화면)에 등록되어야 한다.
//       메뉴 링크는 실제로 처리되는 화면이어야 한다. → 새 기능이 메뉴 자리 없이 쌓이는 것('중구난방')을 막는다.
const fs=require("fs"),path=require("path"),vm=require("vm"); const root=path.join(__dirname,"..");
const win={}; const doc={getElementById:()=>null,addEventListener:()=>{},querySelectorAll:()=>[]};
vm.runInContext(fs.readFileSync(path.join(root,"js/nav.js"),"utf8"),vm.createContext({window:Object.assign(win,{addEventListener:()=>{}}),document:doc,location:{hash:""}}));
const N=win.NAV, err=[];
const app=fs.readFileSync(path.join(root,"js/app.js"),"utf8"); const a=app.indexOf("function route(){"), b=app.indexOf('window.addEventListener("hashchange",route)');
const room=fs.readFileSync(path.join(root,"js/room.js"),"utf8"); const ra=room.indexOf("function route(r,p,qs){");
const code=app.slice(a,b)+room.slice(ra,ra+4000);
const routes=new Set([...code.matchAll(/r==="([a-z-]*)"/g)].map(m=>m[1]));
["csat","hs","go","rpg","parent"].forEach(r=>routes.add(r));
const menu=new Set(); N.SECTIONS.forEach(s=>s.items.forEach(it=>{ if(Array.isArray(it)){ const r=N.routeOf(it[0]); if(r) menu.add(r.split("/")[0]); } }));
routes.forEach(r=>{ if(!menu.has(r)&&!(r in N.INTERNAL)) err.push("메뉴에 없는 화면: #/"+r+" → js/nav.js SECTIONS 또는 INTERNAL 에 등록"); });
menu.forEach(r=>{ if(!routes.has(r)) err.push("처리되지 않는 메뉴 링크: #/"+r); });
const seen={}; N.SECTIONS.forEach(s=>s.items.forEach(it=>{ if(Array.isArray(it)&&!/^https?:/.test(it[0])){ if(seen[it[0]]&&seen[it[0]]!==s.id) err.push("두 메뉴에 중복: "+it[0]); seen[it[0]]=s.id; } }));
const main=N.SECTIONS.filter(s=>!s.side).length; if(main>6) err.push("학생 메뉴가 "+main+"개 — 6개 이하 유지");
if(err.length){ console.error(err.join("\n")); process.exit(1); } console.log(`OK nav — 메뉴 ${N.SECTIONS.length} · 화면 ${routes.size} · 링크 ${Object.keys(seen).length}`);
