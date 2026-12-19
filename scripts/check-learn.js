// node scripts/check-learn.js — 학습 기록 엔진(js/learn.js) 마이그레이션·왕복 시험. check.js 끝에서 함께 실행된다.
// 예전 키(rq·csat·hsprep·srs·clinic) → imm:learn → 예전 형식으로 읽기 = 원본, 예전 키 보존, 옛 버전 동기화 시 없는 항목만 합치기.
const fs=require("fs"),vm=require("vm");
function env(seed){ const ls=Object.assign({},seed); const localStorage={getItem:k=>k in ls?ls[k]:null,setItem:(k,v)=>{ls[k]=String(v)},removeItem:k=>delete ls[k]};
  const window={}; vm.runInContext(fs.readFileSync(require("path").join(__dirname,"../js/learn.js"),"utf8"),vm.createContext({window,localStorage,console})); return {L:window.LEARN,ls}; }
const now=Date.now(), D=864e5;
const legacy={ rq:{"sub:kor-1#0":{n:1,next:now-D,since:now-5*D},"lesson:poly-ops#2":{n:4,next:now-D}},
  csat:{p:{"m-explog-base":{n:2,ok:1,streak:1,next:now-1000,ill:1}},extra:7},
  hsprep:{p:{"hp-poly#0":{n:1,st:0,ok:0,next:now-1}},c:{"hp-poly":[0,1]}},
  srs:{"cube-expansion":{n:2,due:now-1}}, clinic:{"poly-ops":{done:1,next:now-1}} };
const seed={}; Object.entries(legacy).forEach(([k,v])=>seed["imm:"+k]=JSON.stringify(v));
let {L,ls}=env(seed); let ok=true; const eq=(a,b,m)=>{ if(JSON.stringify(a)!==JSON.stringify(b)){ ok=false; console.log("FAIL",m,JSON.stringify(a),JSON.stringify(b)); } };
Object.keys(legacy).forEach(k=>{ const got=L.legacyGet(k); const exp=legacy[k]; const norm=o=>JSON.parse(JSON.stringify(o,Object.keys(o).sort())); eq(Object.keys(got).sort(),Object.keys(exp).sort(),"keys "+k); eq(JSON.stringify(got[ k==="csat"||k==="hsprep"?"p":Object.keys(exp)[0] ]),JSON.stringify(exp[k==="csat"||k==="hsprep"?"p":Object.keys(exp)[0]]),"items "+k); });
eq(L.legacyGet("csat").extra,7,"ext csat"); eq(L.legacyGet("hsprep").c,{"hp-poly":[0,1]},"ext hs");

eq(L.counts(),{rq:1,csat:1,hs:1,srs:1,clinic:1},"counts");
// 쓰기: 새 항목이 learn 에 들어가고 예전 키는 그대로
const r=L.legacyGet("rq"); r["p2:x#1"]={n:0,next:now+D}; L.legacySet("rq",r); eq(Object.keys(L.legacyGet("rq")).length,3,"set rq"); eq(ls["imm:rq"],seed["imm:rq"],"legacy untouched");
// 다른 기기 옛 버전이 예전 키를 바꿔 동기화 → 없는 항목만 합침, 기존 learn 항목은 유지
const old=JSON.parse(ls["imm:rq"]); old["sub:new#3"]={n:0,next:now}; old["sub:kor-1#0"]={n:0,next:0}; ls["imm:rq"]=JSON.stringify(old); L._reload();
const r2=L.legacyGet("rq"); eq(!!r2["sub:new#3"],true,"merge new"); eq(r2["sub:kor-1#0"].n,1,"keep learn version"); eq(!!r2["p2:x#1"],true,"keep learn-only");
// 빈 상태: 기본값 반환
({L}=env({})); eq(L.legacyGet("csat",{p:{}}),{p:{}},"default"); eq(L.legacyGet("rq",{}),{},"default rq");
if(!ok) process.exit(1); console.log("OK learn — 마이그레이션·왕복·병합 시험 통과");
