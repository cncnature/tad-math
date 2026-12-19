// node scripts/check-grade.js — 학년 전환 검사 (B안 6단계, 2026-12-19). check.js 끝에서 함께 실행된다.
// 1) 서버 브리핑: 학년(daily-config 키)마다 '수학' 줄이 나와야 한다 — 고교 h1·h2·h3 은 수학 학기 키(h11·h12·h2a…)로 바꿔 고른다.
// 2) 학생 프로필 자동 전환 규칙(js/app.js GNEXT)이 서버 규칙(scripts/auto-update.js NEXT)과 같은 날짜(3/1·9/1)를 쓰는지.
const fs=require("fs"),path=require("path"),vm=require("vm"); const root=path.join(__dirname,".."); const err=[];
const w={DATA:{},WIDGETS:{}}; const ctx=vm.createContext({window:w,document:{createElement:()=>({}),documentElement:{}},getComputedStyle:()=>({getPropertyValue:()=>""})});
const base=["curriculum","curriculum-m1","curriculum-m21","curriculum-h1","curriculum-h23","suneung","study-methods","standards","daily-config","overrides"];
[...base.map(f=>"data/"+f+".js"),...fs.readdirSync(path.join(root,"data/subjects")).map(f=>"data/subjects/"+f)].forEach(f=>vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),ctx,{filename:f}));
const D=w.DATA; require("./../js/merge.js").apply(D); const BRIEF=require("./../js/brief.js");
[["g22","2026-12-21"],["g31","2027-03-02"],["g32","2027-09-02"],["h1","2028-03-02"],["h1","2028-09-02"],["h2","2029-03-02"],["h3","2030-03-02"]].forEach(([g,date])=>{
  let b; try{ b=BRIEF.build({D,date,grade:g,name:"",exams:[],daily:["수학","국어","과학"]}); }catch(e){ err.push(`브리핑 오류 ${g} ${date}: ${e.message}`); return; }
  const txt=JSON.stringify(b); if(!/"subject":"수학"/.test(txt)) err.push(`브리핑에 수학 없음: 학년 ${g} (${date})`); });
const app=fs.readFileSync(path.join(root,"js/app.js"),"utf8"), au=fs.readFileSync(path.join(root,"scripts/auto-update.js"),"utf8");
const pairs=s=>Object.fromEntries([...s.matchAll(/(\w+):\["(\w+)","(\d\d-\d\d)"\]/g)].map(m=>[m[1],[m[2],m[3]]]));
const C=pairs((app.match(/const GNEXT=\{[^}]*\}/)||[""])[0]), S=pairs((au.match(/const NEXT=\{[^}]*\}/)||[""])[0]);
if(!Object.keys(C).length) err.push("js/app.js GNEXT 를 찾지 못함"); if(!Object.keys(S).length) err.push("auto-update.js NEXT 를 찾지 못함");
[["g22","g31"],["g31","g32"]].forEach(([a,b])=>{ if(!C[a]||!S[a]||C[a][0]!==b||C[a][1]!==S[a][1]) err.push(`학년 전환 날짜 불일치 ${a}: 학생 ${C[a]} / 서버 ${S[a]}`); });
if((C.g32||[])[1]!==(S.g32||[])[1]) err.push("중3-2 → 고1 전환 날짜 불일치");
if(err.length){ console.error(err.join("\n")); process.exit(1); } console.log("OK grade — 브리핑 수학 7개 학년·학기 · 전환 날짜 학생=서버");
