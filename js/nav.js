/* TAD 공부방 — 화면 등록부와 메뉴 (js/nav.js) · B안 단계적 재구축 1·2단계 (2026-12-19)
   원칙
   - 모든 화면(라우트)은 여기 한 곳에 '어느 메뉴에 속하는지' 등록한다. 메뉴·허브(#/go/메뉴)·검사(scripts/check-nav.js)가 이 표에서 만들어진다.
   - 학생 동선은 메뉴 5개(오늘 · 과목 · 내신 · 수능 · 탐구실), 학부모·운영 화면은 ⚙️ 보호자·운영으로 분리한다.
     근거: 힉의 법칙(선택지 수와 결정 시간), 점진적 공개(Nielsen Norman Group), 인지부하 이론(Sweller 1988).
   - 새 화면을 만들면 반드시 SECTIONS 의 items 또는 INTERNAL 에 넣는다(넣지 않으면 check.js 가 실패한다).
   - 옛 주소는 그대로 동작한다. 메뉴 위치만 바뀐다. */
(function(){
const SECTIONS=[
  { id:"today", icon:"🏠", name:"오늘", desc:"매일 여는 화면. 오늘 할 일, 복습, 짧은 루틴.", items:[
    ["#/me","🏠","내 공부방","오늘 할 일과 과목별 진도"],
    ["#/today","📬","오늘의 5줄","꼭·함정·출제·퀴즈·할 일 — 매일 브리핑과 같은 내용"],
    ["#/rq","🔁","복습 큐","1·3·7·14일 간격으로 다시 풀 문제"],
    ["#/daily","⏱","하루 10분","수학 10분 루틴"],
    ["#/notes","📒","내 오답 노트","틀린 문제와 이유 태그"],
    ["#/review","🪞","주간 돌아보기","한 주 기록을 보고 다음 주 계획"],
    ["#/tokens","🎟","게임 시간 지갑","공부로 번 게임 시간"]
  ]},
  { id:"subj", icon:"📚", name:"과목", desc:"6과목 모두 과목 홈 → 단원 → 차시 같은 순서로 공부합니다.", items:[
    ["#/s/kor","📖","국어",""],["#/s/eng","🔤","영어",""],["#/s/math","🧮","수학",""],["#/s/sci","🔬","과학",""],["#/s/soc","🌏","사회",""],["#/s/his","🏛","역사 · 한국사",""],
    { group:"수학 도구" },
    ["#/mathme","📊","수학 학습 분석","소단원 목표율·약점·컨설팅"],
    ["#/lectures","🎓","개념 강의","판서·모션 강의 모음"],
    ["#/roadmap","🗺","개념 지도","중1~고3 개념 연결 지도"],
    ["#/formulas","📐","공식 사전","모든 공식과 유도"],
    ["#/concepts","📖","개념 사전","용어 뜻 찾기"],
    ["#/recall","🧠","공식 암기법","공식 되살리기 연습"],
    ["#/bridge","🔗","개념 연결","학년을 잇는 개념 사다리"],
    ["#/diagnostic","🧭","진단","빈 곳 찾기 진단"],
    ["#/mix","🔀","섞어 풀기","여러 단원 섞어 풀기"],
    ["#/essay","✍️","서술형·증명","서술형 답안 쓰기와 채점 기준"],
    ["#/lab","🔬","매스랩","슬라이더·드래그로 개념 만지기"]
  ]},
  { id:"naesin", icon:"📝", name:"내신", desc:"중간·기말·학교 시험. 시험 날짜를 기준으로 무엇을 할지 정합니다.", items:[
    ["#/exam-prep","🧭","시험 대비","범위·체크리스트·D-day 플랜·모의 시험지"],
    ["#/exam-loop","🔄","시험 피드백","지난 시험지 → 공부법 성공률·선생님 출제 경향"],
    ["#/exam","📝","중간·기말 전 훑기","수학 시험 직전 훑어보기"],
    ["#/schooltest","🏫","학교 시험 필수 문제","학교 시험에 잘 나오는 수학 문제"],
    ["#/weekly","🗓","주간 테스트","한 주 범위 테스트"],
    ["#/survival","🔥","서바이벌 모의고사","시간 재고 실전처럼"],
    ["#/clinic","🩺","오답 클리닉","틀린 개념만 다시"],
    ["#/types","🗂","유형 히트맵","어느 유형이 약한지 한눈에"]
  ]},
  { id:"csat", icon:"🎯", name:"수능", desc:"2031학년도 수능(대수·미적분Ⅰ·확률과 통계 공통)까지의 장기 트랙.", items:[
    ["#/csat","🎯","수능 전략 센터","전 영역 출제 패턴·고난도 해부·섞어 풀기"],
    ["#/hs","🚀","고교수학 선행","2022 개정 18단원 카드·수능 출제 확률"],
    ["#/patterns","🧭","수능 패턴 도감","수학 31구조 · 10년 기출 빈도 · 알아맞히기 (전략 센터와 연결)"],
    ["#/track","🛤","선행·심화 트랙","학년을 넘는 진도 계획"],
    ["#/nonsul","🎓","대학별 수리논술","논술형 문제와 풀이"],
    ["#/olympiad","🏅","올림피아드 퀴즈","사고력 심화"]
  ]},
  { id:"lab", icon:"🧪", name:"탐구실", desc:"시험과 상관없이 수학을 재미있게. 흥미가 생길 때 들러 보세요.", items:[
    ["#/rpg","⚔️","에델란 연대기 (RPG)","공부로 번 시간에 하는 쿼터뷰 RPG"],
    ["#/slides","🎞","슬라이드","그림으로 보는 개념"],
    ["#/play","🎮","플레이","수학 게임"],
    ["#/forge","🔥","공식 유도 공방","공식을 직접 만들어 보기"],
    ["#/spot","🔍","틀린 풀이 찾기","어디서 틀렸는지 찾기"],
    ["#/ecosystem","🌐","수학의 생태계","개념들이 어떻게 이어지나"],
    ["#/life","🌍","생활 속 수학","도면·그림으로 보는 생활 수학"],
    ["#/people","👤","수학 인물","수학자 이야기"],
    ["https://cncnature.github.io/onepyeong-empire/","🏰","일평제국","시대 진화 게임 + 액션 슈팅 전투(새 창)"]
  ]},
  { id:"admin", icon:"⚙️", name:"보호자·운영", side:true, desc:"학부모·선생님·운영자용 화면. 학생 메뉴에서는 숨겨 둡니다.", items:[
    ["#/parent","👨‍👩‍👧","부모 대시보드","로그인 — 성취도·로드맵·수능·대입·고입 정보·게임 설정"],
    ["#/report","📄","학부모 리포트","과목별 진도·시험 결과"],
    ["#/advisor","👩‍🏫","전담 AI 선생님","교육과정·내신 경향 게시판"],
    ["#/admissions","🎓","입시 컨설팅","수시·정시 일정과 전략"],
    ["#/schedule","📅","일정·스케줄","시험·학평·수능 일정 등록"],
    ["#/textbooks","📘","교과서 고르기","학교 출판사에 맞춰 단원 순서 맞추기"],
    ["#/teacher","🏫","교사 대시보드","반 학생 기록 보기"],
    ["#/about","ℹ️","소개 · 수정 기록","저작권·출처·수정 기록"]
  ]}
];
// 메뉴에 직접 나오지 않는 하위 화면 → 속한 메뉴(현재 위치 표시·검사용)
const INTERNAL={ "":"today", go:null, setup:"today", start:"today", intro:"admin", search:null,
  sub:"subj", subjects:"subj", practice:"subj", test:"subj", study:"subj",
  mock:"naesin", paper:"naesin", print:"naesin" };

const ext=h=>/^https?:/.test(h);
const routeOf=h=>{ if(ext(h)) return null; const p=h.replace(/^#\/?/,"").split("?")[0].split("/"); return p[0]==="s"&&p[1]?"s/"+p[1]:p[0]; };
const sectionOfRoute={}; SECTIONS.forEach(s=>s.items.forEach(it=>{ if(Array.isArray(it)){ const r=routeOf(it[0]); if(r&&!sectionOfRoute[r]) sectionOfRoute[r]=s.id; } }));
Object.entries(INTERNAL).forEach(([r,s])=>{ if(s&&!sectionOfRoute[r]) sectionOfRoute[r]=s; });
function sectionOf(hash){ const p=(hash||"").replace(/^#\/?/,"").split("?")[0].split("/"); if(p[0]==="go") return p[1]||null; if(p[0]==="s"&&p[1]) return sectionOfRoute["s/"+p[1]]||"subj"; return sectionOfRoute[p[0]]||null; }

const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const link=it=>`<a href="${esc(it[0])}"${ext(it[0])?' target="_blank" rel="noopener" class="ext"':""}>${it[1]} ${esc(it[2])}</a>`;
function menuHtml(s){ return `<details class="more nav-sec" data-sec="${s.id}"><summary>${s.icon} ${esc(s.name)} ▾</summary><div class="menu"><a class="nav-hub" href="#/go/${s.id}">${s.icon} ${esc(s.name)} 전체 보기 →</a>${s.items.map(it=>Array.isArray(it)?link(it):`<span class="nav-grp">${esc(it.group)}</span>`).join("")}</div></details>`; }
function build(){ const nav=document.getElementById("nav"); if(!nav) return;
  nav.innerHTML=SECTIONS.filter(s=>!s.side).map(menuHtml).join("")+SECTIONS.filter(s=>s.side).map(s=>menuHtml(s).replace('class="more nav-sec"','class="more nav-sec nav-side"')).join("");
  // 한 번에 하나만 열리게
  nav.querySelectorAll("details.nav-sec").forEach(d=>d.addEventListener("toggle",()=>{ if(d.open) nav.querySelectorAll("details.nav-sec[open]").forEach(o=>{ if(o!==d) o.removeAttribute("open"); }); }));
  mark(); }
function mark(){ const cur=sectionOf(location.hash); document.querySelectorAll("#nav .nav-sec").forEach(d=>d.classList.toggle("on",d.dataset.sec===cur)); }
document.addEventListener("click",e=>{ if(!e.target.closest("#nav")) document.querySelectorAll("#nav details.nav-sec[open]").forEach(d=>d.removeAttribute("open")); });
window.addEventListener("hashchange",mark);
build();

// 허브 화면 #/go/<메뉴>
window.NAV_INIT=function(A){
  const {render}=A;
  function hub(id){ const s=SECTIONS.find(x=>x.id===id); if(!s) return A.notFound(); let html=""; let grp=null; const cards=[];
    const flush=()=>{ if(cards.length){ html+=(grp?`<h2>${esc(grp)}</h2>`:"")+`<div class="grid hub-grid">${cards.join("")}</div>`; cards.length=0; } };
    s.items.forEach(it=>{ if(!Array.isArray(it)){ flush(); grp=it.group; return; } cards.push(`<a class="card link hub-card" href="${esc(it[0])}"${ext(it[0])?' target="_blank" rel="noopener"':""}><span class="hub-ico">${it[1]}</span><h3>${esc(it[2])}</h3>${it[3]?`<p class="muted small">${esc(it[3])}</p>`:""}</a>`); });
    flush();
    render(`<div class="lhead"><div class="eyebrow">메뉴</div><h1>${s.icon} ${esc(s.name)}</h1><p class="lead">${esc(s.desc)}</p></div>
      <div class="pill-row noprint">${SECTIONS.map(x=>`<a class="pill ${x.id===id?"on":""}" href="#/go/${x.id}">${x.icon} ${esc(x.name)}</a>`).join("")}</div>${html}`); }
  function route(r,p){ if(r!=="go") return false; hub(p[1]||"today"); return true; }
  window.NAV.route=route;
};
window.NAV={SECTIONS,INTERNAL,sectionOf,routeOf,build,route:()=>false};
})();
