// node scripts/school-watch.js — 학교 평가계획 자동 감시 (GitHub Actions auto-update.yml 에서 매일 실행)
// 1) data/daily-config.js 의 school(중학교)·highSchool(정해지면)을 data/school-plans.js 레지스트리와 대조 → 없으면 '레지스트리 항목 추가' 할 일
// 2) 공시 시기(4·5월=1학기, 9·10월=2학기)에 현재 학기 평가계획이 '확인' 이 아니면 '학교알리미 공시 확인' 할 일 + 텔레그램 알림
// 3) 레지스트리에 학교 홈페이지(home)가 있으면 공지 목록에서 watchKeywords(평가계획·시험범위…) 새 글을 감지
// 4) 고1 진급(grade h1)인데 highSchool 이 비어 있으면 입력 요청
// 결과는 docs/BACKLOG.md '## 학교 평가계획 (자동)' 단락과 data/watch-report.json changes(텔레그램 요약에 포함)에 남는다. 실패해도 멈추지 않는다.
const fs=require("fs"),path=require("path"),vm=require("vm"); const root=path.join(__dirname,"..");
const load=f=>{ const ctx={window:{DATA:{}}}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),ctx); return ctx.window.DATA; };
const cfg=load("data/daily-config.js").dailyConfig||{}; const SP=load("data/school-plans.js").schoolPlans||{schools:{}};
const now=new Date(Date.now()+9*3600e3); const today=now.toISOString().slice(0,10); const Y=now.getUTCFullYear(), M=now.getUTCMonth()+1;
const tid=M>=3&&M<=8?`${Y}-1`:M>=9?`${Y}-2`:`${Y-1}-2`; const disclose=(M>=4&&M<=5)||(M>=9&&M<=10);
const stP=path.join(root,"data/school-watch-state.json"); const state=fs.existsSync(stP)?JSON.parse(fs.readFileSync(stP,"utf8")):{};
const todo=[], changes=[];
const isHigh=/^h/.test(cfg.grade||""); const schools=[cfg.school,cfg.highSchool].filter(Boolean);
if(isHigh&&!cfg.highSchool) todo.push({key:`hs-missing`,text:`고등학생 학년(${cfg.grade})인데 data/daily-config.js highSchool 이 비어 있음 — 고등학교 이름을 적고 data/school-plans.js 에 항목 추가(weekly-advisor 4-0'')`});
if(!isHigh&&cfg.highSchool&&!SP.schools[cfg.highSchool]) todo.push({key:`reg-${cfg.highSchool}`,text:`진학 예정 고교 '${cfg.highSchool}' 레지스트리 항목 없음 — 주소·홈페이지·교과서·평가계획(학교알리미)을 조사해 data/school-plans.js 에 추가`});
const active=isHigh&&cfg.highSchool?cfg.highSchool:cfg.school;
for(const name of schools){ const R=SP.schools[name];
  if(!R){ todo.push({key:`reg-${name}`,text:`'${name}' 레지스트리 항목 없음 — data/school-plans.js template 형식으로 추가`}); continue; }
  if(!R.home) todo.push({key:`home-${name}`,text:`'${name}' 홈페이지(공지 목록) 주소 미등록 — data/school-plans.js home 에 적으면 시험범위·평가계획 공지를 매일 감시`});
  const T=(R.terms||{})[tid];
  if(name===active&&disclose&&!(T&&T.status==="확인")) { const k=`plan-${name}-${tid}`; todo.push({key:k,text:`학교알리미 ${tid} '교과별(학년별) 교수·학습 및 평가계획' 공시 확인 → #/exam-loop?t=school 에 파일 올려 추출 → 레지스트리 내보내기로 data/school-plans.js 갱신 (${name})`}); if(!state[k]) changes.push({source:"학교 평가계획",title:`${name} ${tid} 평가계획 공시 시기 — 학교알리미에서 받아 사이트에 올려 주세요`,href:"https://www.schoolinfo.go.kr",affects:["data/school-plans.js"]}); state[k]=today; }
  if(name===active&&!T) todo.push({key:`term-${name}-${tid}`,text:`data/school-plans.js '${name}' terms 에 ${tid} 학기 항목 추가(학년 ${cfg.grade})`});
}
(async()=>{
  for(const name of schools){ const R=SP.schools[name]; if(!R||!R.home) continue;
    try{ const ac=new AbortController(); const t=setTimeout(()=>ac.abort(),20000); const r=await fetch(R.home,{signal:ac.signal,headers:{"User-Agent":"Mozilla/5.0 (tad-math school-watch)"}}); clearTimeout(t); const html=await r.text();
      const re=/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi; let m; const seen=new Set((state["home-"+name]||{}).titles||[]); const titles=[];
      while((m=re.exec(html))){ const title=m[2].replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim(); if(title.length<4||title.length>120) continue; if(!(R.watchKeywords||[]).some(k=>title.includes(k))) continue; titles.push(title); if(!seen.has(title)){ let href=m[1]; try{ href=new URL(href,R.home).href; }catch(e){} changes.push({source:`${name} 공지`,title,href,affects:["data/school-plans.js","data/daily-config.js"]}); } }
      state["home-"+name]={titles:[...new Set([...titles,...seen])].slice(0,80),checked:today}; }
    catch(e){ state["home-"+name]={...(state["home-"+name]||{}),error:String(e.message).slice(0,100),checked:today}; } }
  fs.writeFileSync(stP,JSON.stringify(state,null,1));
  // BACKLOG
  const bp=path.join(root,"docs/BACKLOG.md"); let b=fs.readFileSync(bp,"utf8"); const H="## 학교 평가계획 (자동 — scripts/school-watch.js)";
  if(!b.includes(H)) b+=`\n${H}\n`; let added=0;
  for(const x of todo){ const tag=`<!--${x.key}-->`; if(b.includes(tag)) continue; b=b.replace(H+"\n",`${H}\n- [ ] ${today} ${x.text} ${tag}\n`); added++; }
  for(const c of changes){ if(c.href&&b.includes(c.href)&&c.source!=="학교 평가계획") continue; const tag=`<!--sw-${Buffer.from(c.title).toString("base64").slice(0,24)}-->`; if(b.includes(tag)) continue; b=b.replace(H+"\n",`${H}\n- [ ] ${today} ${c.source}: ${c.title} — ${c.href} ${tag}\n`); added++; }
  fs.writeFileSync(bp,b);
  // 텔레그램 요약에 합류
  const wp=path.join(root,"data/watch-report.json"); try{ const w=fs.existsSync(wp)?JSON.parse(fs.readFileSync(wp,"utf8")):{date:today,sources:[],changes:[]}; w.changes=[...(w.changes||[]),...changes]; w.sources=[...(w.sources||[]),{id:"school-watch",name:"학교 평가계획",ok:true,found:schools.length,fresh:changes.length}]; fs.writeFileSync(wp,JSON.stringify(w,null,1)); }catch(e){}
  console.log(`school-watch ${today} · 학교 ${schools.join(", ")||"없음"} · 학기 ${tid} · 공시 시기 ${disclose} · 할 일 ${todo.length} · 감지 ${changes.length} · 백로그 추가 ${added}`);
})();
