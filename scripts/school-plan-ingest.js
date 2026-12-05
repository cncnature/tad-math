// node scripts/school-plan-ingest.js — 평가계획 파일 자동 수집·반영 (GitHub Actions school-plan.yml)
// 입력 ① 텔레그램: TAD 봇에게 평가계획 PDF·HWPX·TXT 를 보내면(TELEGRAM_CHAT_ID 와 같은 대화만 허용) 3시간마다 내려받는다.
//      ② 저장소 받은편지함: data/school-plan-files/inbox/ 에 파일을 올리면 push 즉시 처리한다(처리 후 파일은 지운다 — 원문은 저장소에 남기지 않음).
// 처리: 글자 추출(pdfjs-dist·jszip) → 학년도·학기·학년 판별(없으면 현재 학기·학년) → js/plan-extract.js 로 과목별 비율 추출
//      → data/school-plans.js 의 학교(daily-config: 고1 이후 highSchool, 아니면 school)·학기 subjects 갱신(status:"자동 추출", src, at)
//      → data/school-ingest-report.json + 텔레그램 답장(무엇을 읽었는지, 사이트 확인 링크). 실패해도 다른 파일은 계속.
// 사이트는 저장소 값이 이 기기 입력보다 새로우면 그것을 쓰고 '갱신 기록'에 남긴다(js/examloop.js regCheck).
// 파일 이름이나 텔레그램 캡션에 학교명·'2027-1' 같은 학기를 적으면 그 값을 우선한다. 예) "청라고 2028-1 평가계획.pdf"
const fs=require("fs"),path=require("path"),vm=require("vm"); const root=path.join(__dirname,"..");
const PX=require(path.join(root,"js/plan-extract.js"));
const load=f=>{ const ctx={window:{DATA:{}}}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),ctx); return ctx.window.DATA; };
const cfg=load("data/daily-config.js").dailyConfig||{}; const spPath=path.join(root,"data/school-plans.js"); const SP=load("data/school-plans.js").schoolPlans;
const now=new Date(Date.now()+9*3600e3); const today=now.toISOString().slice(0,10); const Y=now.getUTCFullYear(), M=now.getUTCMonth()+1;
const curTid=M>=3&&M<=8?`${Y}-1`:M>=9?`${Y}-2`:`${Y-1}-2`;
const TOKEN=process.env.TELEGRAM_BOT_TOKEN, CHAT=String(process.env.TELEGRAM_CHAT_ID||""); const SITE=cfg.site||"https://cncnature.github.io/tad-math/";
const inbox=path.join(root,"data/school-plan-files/inbox"); const stP=path.join(root,"data/school-plan-files/state.json");
const state=fs.existsSync(stP)?JSON.parse(fs.readFileSync(stP,"utf8")):{offset:0,seen:[]};
const NAMES={kor:"국어",math:"수학",eng:"영어",sci:"과학",soc:"사회",his:"역사"};
const tg=async(method,body)=>{ if(!TOKEN) return null; const r=await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}); return r.json(); };

async function toText(buf,name){ name=name.toLowerCase();
  if(name.endsWith(".pdf")){ const pdfjs=require("pdfjs-dist/legacy/build/pdf.js"); const pdf=await pdfjs.getDocument({data:new Uint8Array(buf),disableFontFace:true}).promise; let s=""; for(let i=1;i<=pdf.numPages;i++){ const pg=await pdf.getPage(i); const tc=await pg.getTextContent(); let lastY=null; tc.items.forEach(it=>{ const y=Math.round(it.transform[5]); if(lastY!==null&&Math.abs(y-lastY)>4) s+="\n"; else if(s&&!/\s$/.test(s)) s+=" "; s+=it.str; lastY=y; }); s+="\n"; } return s; }
  if(name.endsWith(".hwpx")){ const JSZip=require("jszip"); const z=await JSZip.loadAsync(buf); const secs=Object.keys(z.files).filter(n=>/Contents\/section\d+\.xml$/i.test(n)).sort(); let s=""; for(const n of secs){ const xml=await z.file(n).async("string"); s+=xml.replace(/<\/hp:p>/g,"\n").replace(/<\/hp:tc>/g," | ").replace(/<[^>]+>/g,"").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&")+"\n"; } return s; }
  if(name.endsWith(".hwp")) throw new Error("HWP 구버전은 읽을 수 없음 — 한글에서 PDF 또는 HWPX 로 저장해 다시 보내 주세요");
  return buf.toString("utf8"); }

function apply(text,hint){ const det=PX.detect(text+" "+(hint||"")); const isHigh=/^h/.test(cfg.grade||"");
  let school=(isHigh&&cfg.highSchool)?cfg.highSchool:cfg.school; Object.keys(SP.schools||{}).concat([cfg.school,cfg.highSchool].filter(Boolean)).forEach(n=>{ const short=n.replace(/^(인천|서울|경기)/,"").replace(/(중학교|고등학교)$/,""); if(hint&&(hint.includes(n)||(short.length>=2&&hint.includes(short)))) school=n; });
  let tid=curTid; const hm=(hint||"").match(/(20\d\d)\s*[-_.]\s*([12])/); if(hm) tid=`${hm[1]}-${hm[2]}`; else if(det.year&&det.sem) tid=`${det.year}-${det.sem}`;
  const gNow=PX.gradeNum(cfg.grade); const gm=(hint||"").match(/([1-3])\s*학년/); const grade=gm?+gm[1]:(det.grades.length===1?det.grades[0]:gNow);
  const ex=PX.extract(text,{grade}); const ks=Object.keys(ex); if(!ks.length) return {school,tid,grade,found:0,msg:"과목별 비율을 찾지 못했습니다(표가 이미지이거나 형식이 다름)"};
  SP.schools=SP.schools||{}; const S=SP.schools[school]||(SP.schools[school]=JSON.parse(JSON.stringify(SP.template||{terms:{}}))); S.terms=S.terms||{}; if(!SP.schools[school].level) S.level=/고등학교$/.test(school)?"high":"middle";
  const T=S.terms[tid]||(S.terms[tid]={label:`${tid} ${grade||""}학년`,subjects:{}}); T.subjects=T.subjects||{};
  const before=JSON.stringify(T.subjects); ks.forEach(sid=>{ const prev=T.subjects[sid]; if(prev&&prev.status==="확인"&&prev.locked) return; T.subjects[sid]={...ex[sid],status:"자동 추출",src:`학교알리미 평가계획 파일(${(hint||"").slice(0,60)})`,at:today}; });
  T.status="자동 추출(사람 확인 전)"; T.updated=today; delete T.todo; SP.updated=today;
  return {school,tid,grade,found:ks.length,changed:before!==JSON.stringify(T.subjects),summary:ks.map(sid=>`${NAMES[sid]} ${["mid","final","perf","essay"].filter(k=>ex[sid][k]!=null).map(k=>({mid:"중간",final:"기말",perf:"수행",essay:"서술형"})[k]+" "+ex[sid][k]+"%").join("/")}`)}; }

function save(){ const src=fs.readFileSync(spPath,"utf8"); const headEnd=src.indexOf("window.DATA = window.DATA"); const head=src.slice(0,headEnd>0?headEnd:0);
  fs.writeFileSync(spPath,`${head}window.DATA = window.DATA || {};\nwindow.DATA.schoolPlans = ${JSON.stringify(SP,null,1)};\n`); }

(async()=>{ const jobs=[]; const report={date:today,files:[]};
  // ① 받은편지함
  if(fs.existsSync(inbox)) for(const f of fs.readdirSync(inbox)){ if(f.startsWith(".")||f==="README.md") continue; jobs.push({name:f,hint:f,buf:fs.readFileSync(path.join(inbox,f)),done:()=>fs.unlinkSync(path.join(inbox,f))}); }
  // ② 텔레그램
  if(TOKEN&&CHAT){ try{ const up=await tg("getUpdates",{offset:state.offset||0,timeout:0,allowed_updates:["message"]}); for(const u of (up&&up.result)||[]){ state.offset=u.update_id+1; const m=u.message; if(!m||String(m.chat.id)!==CHAT||!m.document) continue; const d=m.document; if(!/\.(pdf|hwpx|hwp|txt)$/i.test(d.file_name||"")) continue; if(state.seen.includes(d.file_unique_id)) continue;
        const fi=await tg("getFile",{file_id:d.file_id}); if(!fi||!fi.ok) continue; const r=await fetch(`https://api.telegram.org/file/bot${TOKEN}/${fi.result.file_path}`); const buf=Buffer.from(await r.arrayBuffer());
        jobs.push({name:d.file_name,hint:`${d.file_name} ${m.caption||""}`,buf,reply:m.message_id,done:()=>{ state.seen=[d.file_unique_id,...state.seen].slice(0,200); }}); } }catch(e){ report.telegramError=String(e.message).slice(0,120); } }
  for(const j of jobs){ const rec={name:j.name}; try{ const text=await toText(j.buf,j.name); const r=apply(text,j.hint); Object.assign(rec,r); j.done&&j.done(); }catch(e){ rec.error=String(e.message).slice(0,160); if(/HWP 구버전/.test(rec.error)) j.done&&j.done(); }
    report.files.push(rec);
    const lines=rec.error?[`⚠️ 평가계획 파일 처리 실패: ${j.name}`,rec.error]:rec.found?[`🏫 평가계획 자동 반영 — ${rec.school} ${rec.tid}${rec.grade?" "+rec.grade+"학년":""}`,...rec.summary.map(x=>"· "+x),`확인·수정: ${SITE}#/exam-loop?t=school`,"(자동 추출값 — 원문과 다르면 사이트 표에서 고치면 그 값이 우선)"]:[`🏫 ${j.name}: ${rec.msg}`,`사이트에서 글을 붙여 넣어 추출해 보세요: ${SITE}#/exam-loop?t=school`];
    if(TOKEN&&CHAT) try{ await tg("sendMessage",{chat_id:CHAT,text:lines.join("\n"),reply_to_message_id:j.reply,allow_sending_without_reply:true}); }catch(e){} }
  if(report.files.some(f=>f.found)) save();
  fs.mkdirSync(path.dirname(stP),{recursive:true}); fs.writeFileSync(stP,JSON.stringify(state,null,1)); fs.writeFileSync(path.join(root,"data/school-ingest-report.json"),JSON.stringify(report,null,1));
  console.log(`school-plan-ingest ${today} · 파일 ${jobs.length} · 반영 ${report.files.filter(f=>f.found).length}${report.telegramError?" · 텔레그램 오류 "+report.telegramError:""}`);
  report.files.forEach(f=>console.log(" -",f.name,f.error||`${f.school} ${f.tid} ${f.found}과목 ${(f.summary||[]).join(" | ")}`));
})();
