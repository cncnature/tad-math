// node scripts/check-patterns.js — 수능 패턴 체계 통합(data/pattern-map.js) 검사. check.js 끝에서 함께 실행된다.
// 도감(D.suneung.patterns)의 모든 패턴이 지도에 있고, 연결된 전략 센터 패턴(D.csatPatterns)이 실제로 있어야 한다.
const fs=require("fs"),path=require("path"),vm=require("vm"); const root=path.join(__dirname,"..");
const w={DATA:{}}; const ctx=vm.createContext({window:w}); ["suneung","csat/math","pattern-map"].forEach(f=>vm.runInContext(fs.readFileSync(path.join(root,"data",f+".js"),"utf8"),ctx));
const D=w.DATA, M=D.patternMap, C=new Set(D.csatPatterns.map(p=>p.id)), err=[];
D.suneung.patterns.forEach(p=>{ if(!(p.id in M)) err.push("지도에 없는 도감 패턴 "+p.id); else if(M[p.id]&&!C.has(M[p.id])) err.push("없는 전략 센터 패턴 "+p.id+"→"+M[p.id]); });
Object.keys(M).forEach(k=>{ if(!D.suneung.patterns.some(p=>p.id===k)) err.push("지도에만 있는 id "+k); });
if(D.suneung.subjects.some(s=>/수학[ⅠⅡ]/.test(s.name))) err.push("2015 개정 과목명이 남아 있음");
if(err.length){ console.error(err.join("\n")); process.exit(1); }
const linked=Object.values(M).filter(Boolean).length; console.log(`OK patterns — 도감 ${D.suneung.patterns.length} · 전략 센터 연결 ${linked} · 범위 밖 ${D.suneung.patterns.length-linked}`);
