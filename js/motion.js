/* 모션 풀이 엔진 — 단계별로 그려지고 강조되는 SVG 설명 애니메이션 (외부 라이브러리 없음).
   스펙: docs/MOTION-SCHEMA.md. 쓰는 곳: 수능 전략 패턴·고난도 해부(motion 필드).
   근거: Mayer 멀티미디어 학습 원리 — 신호 주기(signaling: 지금 볼 곳을 강조), 분절(segmenting: 학습자가 속도를 조절하는 단계 나눔),
         시간 근접(temporal contiguity: 설명과 그림을 같은 순간에), 이중 부호화(Paivio).
   window.MOTION.render(spec) → HTML 문자열, window.MOTION.mount(root) → 재생 연결. */
(function(){
  const W=640,H=360,PAD=36;
  const PAL=["#3b6ef5","#e0533d","#1f9d55","#d9a400","#8e5bd6","#0e9aa7","#6b7280"];
  const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/==(.+?)==/g,"<mark>$1</mark>");
  const col=c=>typeof c==="number"?PAL[c%PAL.length]:(c||PAL[0]);
  // 안전한 수식 → 함수: 숫자, x, + - * / ^ ( ) , 와 허용 함수만
  // 수식 → 함수: 작은 재귀 하강 파서(숫자, x, + - * / ^, 괄호, 곱셈 생략, 허용 함수·상수만). eval 을 쓰지 않는다.
  const FN1={sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,ln:Math.log,log:Math.log10,log2:Math.log2,sqrt:Math.sqrt,abs:Math.abs,floor:Math.floor,min:Math.min,max:Math.max};
  function fx(input){ const src=String(input).replace(/\s+/g,""); const T=src.match(/\d+\.?\d*|\.\d+|[a-z][a-z0-9]*|[-+*/^(),]/g)||[]; if(T.join("")!==src) return null; let i=0;
    const peek=()=>T[i], next=()=>T[i++];
    const startsPrimary=t=>t!=null&&(/^[\d.]/.test(t)||/^[a-z]/.test(t)||t==="(");
    function pexpr(){ let a=term(); while(peek()==="+"||peek()==="-"){ const op=next(), b=term(), l=a; a=op==="+"?x=>l(x)+b(x):x=>l(x)-b(x); } return a; }
    function term(){ let a=unary(); for(;;){ const t=peek(); if(t==="*"||t==="/"){ next(); const b=unary(), l=a; a=t==="*"?x=>l(x)*b(x):x=>l(x)/b(x); } else if(startsPrimary(t)){ const b=power(), l=a; a=x=>l(x)*b(x); } else break; } return a; }
    function unary(){ if(peek()==="-"){ next(); const a=unary(); return x=>-a(x); } if(peek()==="+"){ next(); return unary(); } return power(); }
    function power(){ const a=primary(); if(peek()==="^"){ next(); const b=unary(); return x=>Math.pow(a(x),b(x)); } return a; }
    function primary(){ const t=next(); if(t==null) throw 0; if(/^[\d.]/.test(t)){ const v=parseFloat(t); return ()=>v; }
      if(t==="("){ const a=pexpr(); if(next()!==")") throw 0; return a; }
      if(t==="x") return v=>typeof v==="number"?v:v.x; if(t==="y") return v=>typeof v==="number"?NaN:v.y; if(t==="t") return v=>typeof v==="number"?v:v.t; if(t==="pi") return ()=>Math.PI; if(t==="e") return ()=>Math.E;
      if(FN1[t]){ if(next()!=="(") throw 0; const args=[pexpr()]; while(peek()===","){ next(); args.push(pexpr()); } if(next()!==")") throw 0; const f=FN1[t]; return x=>f(...args.map(g=>g(x))); }
      throw 0; }
    try{ const f=pexpr(); if(i!==T.length) return null; f(1); return f; }catch(e){ return null; } }
  function frameOf(sp){ const fr=sp.frame; if(!fr) return {X:x=>x,Y:y=>y,graph:false};
    const [x0,x1]=fr.x||[-5,5],[y0,y1]=fr.y||[-5,5]; const sx=(W-2*PAD)/(x1-x0), sy=(H-2*PAD)/(y1-y0);
    return {X:x=>PAD+(x-x0)*sx, Y:y=>H-PAD-(y-y0)*sy, graph:true, fr, x0,x1,y0,y1}; }
  const P=(F,p)=>[F.X(p[0]),F.Y(p[1])];
  function axes(F){ const {fr,x0,x1,y0,y1}=F; let g="";
    if(fr.grid!==false){ const st=fr.step||1; for(let x=Math.ceil(x0/st)*st;x<=x1+1e-9;x+=st) g+=`<line x1="${F.X(x)}" x2="${F.X(x)}" y1="${F.Y(y0)}" y2="${F.Y(y1)}" class="mo-grid"/>`; const sty=fr.ystep||st; for(let y=Math.ceil(y0/sty)*sty;y<=y1+1e-9;y+=sty) g+=`<line y1="${F.Y(y)}" y2="${F.Y(y)}" x1="${F.X(x0)}" x2="${F.X(x1)}" class="mo-grid"/>`; }
    const ax=Math.min(Math.max(0,x0),x1), ay=Math.min(Math.max(0,y0),y1);
    g+=`<line x1="${F.X(x0)}" x2="${F.X(x1)}" y1="${F.Y(ay)}" y2="${F.Y(ay)}" class="mo-axis" marker-end="url(#mo-ar)"/><line y1="${F.Y(y0)}" y2="${F.Y(y1)}" x1="${F.X(ax)}" x2="${F.X(ax)}" class="mo-axis" marker-end="url(#mo-ar)"/>`;
    g+=`<text x="${F.X(x1)-4}" y="${F.Y(ay)-8}" class="mo-axl" text-anchor="end">${esc(fr.xl!=null?fr.xl:"x")}</text><text x="${F.X(ax)+8}" y="${F.Y(y1)+12}" class="mo-axl">${esc(fr.yl!=null?fr.yl:"y")}</text>`;
    if(fr.ticks!==false){ const st=fr.step||1; for(let x=Math.ceil(x0/st)*st;x<=x1-1e-9;x+=st){ if(Math.abs(x)<1e-9) continue; g+=`<text x="${F.X(x)}" y="${F.Y(ay)+14}" class="mo-tick" text-anchor="middle">${+x.toFixed(2)}</text>`; } const sty=fr.ystep||st; for(let y=Math.ceil(y0/sty)*sty;y<=y1-1e-9;y+=sty){ if(Math.abs(y)<1e-9) continue; g+=`<text x="${F.X(ax)-6}" y="${F.Y(y)+4}" class="mo-tick" text-anchor="end">${+y.toFixed(2)}</text>`; } if(x0<=0&&x1>=0&&y0<=0&&y1>=0) g+=`<text x="${F.X(ax)-6}" y="${F.Y(ay)+14}" class="mo-tick" text-anchor="end">O</text>`; }
    return g; }
  function curvePath(F,f,a,b){ const n=160; let d=""; let pen=false; for(let i=0;i<=n;i++){ const x=a+(b-a)*i/n; const y=f(x); if(!isFinite(y)||y<F.y0-(F.y1-F.y0)||y>F.y1+(F.y1-F.y0)){ pen=false; continue; } d+=(pen?"L":"M")+F.X(x).toFixed(1)+" "+F.Y(y).toFixed(1); pen=true; } return d; }
  function el(F,e){ if(e.px&&F.graph) F={X:x=>x,Y:y=>y,graph:false,clip:""}; const c=col(e.c); const id=`data-id="${esc(e.id)}"`; const lab=(x,y,t,anchor)=>t?`<text x="${x}" y="${y}" class="mo-lab" text-anchor="${anchor||"start"}" fill="${c}">${esc(t)}</text>`:"";
    switch(e.k){
      case "curve":{ const f=fx(e.f); if(!f) return `<!-- bad f ${esc(e.f)} -->`; const [a,b]=e.x||[F.x0,F.x1]; const d=curvePath(F,f,a,b); const lx=e.lx!=null?e.lx:b; const ly=f(lx);
        return `<g class="mo-el" ${id} data-draw="1" ${F.clip||""}><path d="${d}" fill="none" stroke="${c}" stroke-width="${e.w||3}" ${e.dash?'stroke-dasharray="7 6"':""}/>${e.t&&isFinite(ly)?lab(F.X(lx)+6,F.Y(ly)-6,e.t):""}</g>`; }
      case "area":{ const f=fx(e.f), g=fx(e.g||"0"); if(!f||!g) return ""; const [a,b]=e.x; const n=80; let d=""; for(let i=0;i<=n;i++){ const x=a+(b-a)*i/n; d+=(i?"L":"M")+F.X(x).toFixed(1)+" "+F.Y(f(x)).toFixed(1); } for(let i=n;i>=0;i--){ const x=a+(b-a)*i/n; d+="L"+F.X(x).toFixed(1)+" "+F.Y(g(x)).toFixed(1); }
        return `<g class="mo-el" ${id} ${F.clip||""}><path d="${d}Z" fill="${c}" fill-opacity="${e.op||.22}" stroke="none"/>${e.t?lab(F.X((a+b)/2),F.Y((f((a+b)/2)+g((a+b)/2))/2)+4,e.t,"middle"):""}</g>`; }
      case "point":{ const [x,y]=P(F,e.at); return `<g class="mo-el mo-pop" ${id} style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${e.r||6}" fill="${e.open?"var(--card,#fff)":c}" stroke="${c}" stroke-width="2.5"/>${lab(x+(e.dx??9),y+(e.dy??-9),e.t,e.anchor)}</g>`; }
      case "line": case "arrow":{ const [x1,y1]=P(F,e.from),[x2,y2]=P(F,e.to); return `<g class="mo-el" ${id} data-draw="1"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${e.w||2.5}" ${e.dash?'stroke-dasharray="6 5"':""} ${e.k==="arrow"?`marker-end="url(#mo-ah${PAL.indexOf(c)>=0?PAL.indexOf(c):0})"`:""}/>${lab((x1+x2)/2+(e.dx??6),(y1+y2)/2+(e.dy??-8),e.t,e.anchor)}</g>`; }
      case "vline": case "hline":{ const a=e.k==="vline"?[[e.x,F.graph?F.y0:0],[e.x,F.graph?F.y1:H]]:[[F.graph?F.x0:0,e.y],[F.graph?F.x1:W,e.y]]; return el(F,{...e,k:"line",from:a[0],to:a[1],dash:e.dash!==false}); }
      case "poly":{ const pts=e.pts.map(p=>P(F,p).join(",")).join(" "); return `<g class="mo-el" ${id} data-draw="1"><polygon points="${pts}" fill="${e.fill?c:"none"}" fill-opacity="${e.fill?(e.op||.15):0}" stroke="${c}" stroke-width="${e.w||2.5}"/>${(e.labels||[]).map((t,i)=>{ const [x,y]=P(F,e.pts[i]); return t?`<text x="${x+(e.ldx||0)}" y="${y-8}" class="mo-lab" text-anchor="middle" fill="${c}">${esc(t)}</text>`:""; }).join("")}</g>`; }
      case "circle":{ const [x,y]=P(F,e.at); const r=F.graph?Math.abs(F.X(e.at[0]+e.r)-x):e.r; return `<g class="mo-el" ${id} data-draw="1"><circle cx="${x}" cy="${y}" r="${r}" fill="${e.fill?c:"none"}" fill-opacity="${e.fill?.15:0}" stroke="${c}" stroke-width="${e.w||2.5}"/>${lab(x+r*0.72,y-r*0.72-4,e.t)}</g>`; }
      case "label":{ const [x,y]=P(F,e.at); return `<g class="mo-el mo-fade" ${id}><text x="${x}" y="${y}" class="mo-lab ${e.big?"big":""}" text-anchor="${e.anchor||"middle"}" fill="${e.c==null?"var(--ink)":c}">${esc(e.t)}</text></g>`; }
      case "box":{ const [x,y]=P(F,e.at); const w=e.w||150,h=e.h||46; const lines=String(e.t||"").split("\n"); return `<g class="mo-el mo-fade" ${id}><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="10" fill="${e.fill?c:"var(--card,#fff)"}" fill-opacity="${e.fill?.14:1}" stroke="${c}" stroke-width="2"/>${lines.map((l,i)=>`<text x="${x}" y="${y+5+(i-(lines.length-1)/2)*17}" class="mo-box" text-anchor="middle">${esc(l)}</text>`).join("")}</g>`; }
      case "tex":{ const [x,y]=P(F,e.at); const w=e.w||220,h=e.h||40; return `<g class="mo-el mo-fade" ${id}><foreignObject x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="mo-tex" style="color:${e.c==null?"inherit":c}">${esc(e.t)}</div></foreignObject></g>`; }
      case "bars":{ const [x0,y0]=P(F,e.at||[60,320]); const bw=e.bw||46, gap=e.gap||22, mx=Math.max(...e.data.map(Math.abs),1), hh=e.h||220; return `<g class="mo-el mo-grow" ${id}>${e.data.map((v,i)=>{ const h=hh*Math.abs(v)/mx; const x=x0+i*(bw+gap); return `<rect x="${x}" y="${y0-h}" width="${bw}" height="${h}" rx="4" fill="${col(e.cs?e.cs[i]:e.c)}" style="transform-origin:${x}px ${y0}px"/><text x="${x+bw/2}" y="${y0-h-6}" class="mo-tick" text-anchor="middle">${esc(e.vl?e.vl[i]:v)}</text><text x="${x+bw/2}" y="${y0+16}" class="mo-tick" text-anchor="middle">${esc((e.labels||[])[i]||"")}</text>`; }).join("")}<line x1="${x0-8}" x2="${x0+e.data.length*(bw+gap)}" y1="${y0}" y2="${y0}" class="mo-axis"/></g>`; }
      case "table":{ const [x0,y0]=P(F,e.at||[40,40]); const cw=e.cw||110, rh=e.rh||32; const rows=[e.head||[],...(e.rows||[])]; return `<g class="mo-el mo-rows" ${id}>${rows.map((r,i)=>`<g class="mo-row" data-row="${i}" style="--d:${i*120}ms">${r.map((t,j)=>`<rect x="${x0+j*cw}" y="${y0+i*rh}" width="${cw}" height="${rh}" fill="${i===0?"var(--line,#e5e7eb)":"var(--card,#fff)"}" stroke="var(--line,#d1d5db)"/><text x="${x0+j*cw+cw/2}" y="${y0+i*rh+rh/2+5}" class="mo-box ${i===0?"th":""}" text-anchor="middle">${esc(t)}</text>`).join("")}</g>`).join("")}</g>`; }
      case "text":{ // 문장 구조: 단어 칩을 줄 바꿈하며 배치, hi 로 칩 강조(id = 칩 id 목록은 parts[].id)
        const [x0,y0]=P(F,e.at||[30,60]); const maxW=e.width||W-60; let x=x0,y=y0; const lh=e.lh||40; return `<g class="mo-el mo-fade" ${id}>${(e.parts||[]).map(pt=>{ const t=String(pt.t); const w=Math.max(28,t.length*(/[가-힣]/.test(t)?15:8.4)+18); if(x+w>x0+maxW){ x=x0; y+=lh; } const r=`<g class="mo-chip" data-id="${esc(pt.id||"")}"><rect x="${x}" y="${y-22}" width="${w}" height="30" rx="8" fill="${pt.c!=null?col(pt.c):"var(--card,#fff)"}" fill-opacity="${pt.c!=null?.16:1}" stroke="${pt.c!=null?col(pt.c):"var(--line,#d1d5db)"}"/><text x="${x+w/2}" y="${y-2}" class="mo-box" text-anchor="middle">${esc(t)}</text></g>`; x+=w+6; return r; }).join("")}</g>`; }
      case "scene3d":{ const [x,y]=P(F,e.at||[320,180]); return `<g class="mo-el mo-fade mo-scene" ${id} data-scene="${esc(JSON.stringify({...e,cx:x,cy:y}))}"></g>`; }
      case "solid":{ const [x,y]=P(F,e.at||[320,190]); return `<g class="mo-el mo-fade mo-solid" ${id} data-solid="${esc(JSON.stringify({...e,cx:x,cy:y,col:c}))}"></g>`; }
      default: return "";
    } }
  // ---- 3D 입체 (k:"solid") — 직교 투영, 보이지 않는 모서리는 점선, 드래그로 회전, 천천히 흔들기 ----
  // shape: cuboid{a,b,h} (밑면 A B C D, 윗면 E F G H; E 는 A 위) · cone{r,h} (O 밑면 중심, V 꼭짓점, P 둘레) · cylinder{r,h} (O·O2 중심, P·P2 둘레)
  //        pyramid{a,h} (정사각뿔: A B C D, V, O) · 옵션 s(배율 px), yaw, pitch, dims{"AB":"3"}, segs[[p,q,c,dash]], tris[[p,q,r,c]], lab(꼭짓점 글자)
  function solidGeo(o){ const V={}, E=[], Fc=[]; const sh=o.shape;
    if(sh==="cuboid"){ const a=o.a||3,b=o.b||2,c=o.h||2; const hx=a/2,hy=b/2; Object.assign(V,{A:[-hx,-hy,0],B:[hx,-hy,0],C:[hx,hy,0],D:[-hx,hy,0],E:[-hx,-hy,c],F:[hx,-hy,c],G:[hx,hy,c],H:[-hx,hy,c]});
      Fc.push(["A","B","C","D"].reverse(),["E","F","G","H"],["A","B","F","E"],["B","C","G","F"],["C","D","H","G"],["D","A","E","H"]); }
    else if(sh==="pyramid"){ const a=o.a||3,h=o.h||3,hx=a/2; Object.assign(V,{A:[-hx,-hx,0],B:[hx,-hx,0],C:[hx,hx,0],D:[-hx,hx,0],V:[0,0,h],O:[0,0,0]}); Fc.push(["D","C","B","A"],["A","B","V"],["B","C","V"],["C","D","V"],["D","A","V"]); }
    else if(sh==="cone"||sh==="cylinder"){ const r=o.r||1.5,h=o.h||3; V.O=[0,0,0]; V.P=[r,0,0]; if(sh==="cone") V.V=[0,0,h]; else { V.O2=[0,0,h]; V.P2=[r,0,h]; } }
    return {V,Fc}; }
  function drawSolid(g,yaw,pitch){ const o=JSON.parse(g.dataset.solid); const {V,Fc}=solidGeo(o); const s=o.s||46, cx=o.cx, cy=o.cy; const cy0=Math.cos(yaw),sy0=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const zc=o.shape==="cuboid"?(o.h||2)/2:(o.h||3)/2;
    const pr=p=>{ const x=p[0]*cy0-p[1]*sy0, y=p[0]*sy0+p[1]*cy0, z=p[2]-zc; return [cx+x*s, cy-(z*cp+y*sp)*s, y*cp-z*sp]; };
    const Q={}; for(const k in V) Q[k]=pr(V[k]); const col=o.col||"#2f6fed"; let out="";
    const line=(a,b,c,dash,w)=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w||2.4}" ${dash?'stroke-dasharray="6 5" stroke-opacity=".75"':""} stroke-linecap="round"/>`;
    const vis=f=>{ const a=Q[f[0]],b=Q[f[1]],c=Q[f[2]]; return ((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<0; };
    if(Fc.length){ const edges={}; Fc.forEach(f=>{ const v=vis(f); f.forEach((p,i)=>{ const q=f[(i+1)%f.length]; const k=[p,q].sort().join(""); edges[k]=edges[k]||{p,q,v:false}; if(v) edges[k].v=true; }); });
      (o.tris||[]).forEach(t=>{ out+=`<polygon points="${t.slice(0,3).map(k=>Q[k][0].toFixed(1)+","+Q[k][1].toFixed(1)).join(" ")}" fill="${col_(t[3]!=null?t[3]:1)}" fill-opacity=".18" stroke="none"/>`; });
      Object.values(edges).sort((a,b)=>a.v-b.v).forEach(e=>{ out+=line(Q[e.p],Q[e.q],col,!e.v); }); }
    else { const r=o.r||1.5,h=o.h||3,n=72; const ring=z=>{ const pts=[]; for(let i=0;i<=n;i++){ const t=2*Math.PI*i/n; pts.push(pr([r*Math.cos(t),r*Math.sin(t),z])); } return pts; };
      const path=(pts,dash)=>{ let d="",pen=false; pts.forEach((p,i)=>{ const back=p[2]>0.001; const draw=dash?back:!back; if(draw){ d+=(pen?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1); pen=true; } else pen=false; }); return d?`<path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" ${dash?'stroke-dasharray="6 5" stroke-opacity=".75"':""}/>`:""; };
      const b=ring(0); let lo=b[0],hi=b[0]; b.forEach(p=>{ if(p[0]<lo[0]) lo=p; if(p[0]>hi[0]) hi=p; });
      if(o.shape==="cone"){ const top=Q.V; out+=path(b,true)+path(b,false)+line(lo,top,col)+line(hi,top,col); }
      else { const t=ring(h); const top=pitch>0; let lo2=t[0],hi2=t[0]; t.forEach(p=>{ if(p[0]<lo2[0]) lo2=p; if(p[0]>hi2[0]) hi2=p; }); out+=path(b,true)+path(b,false)+`<path d="${t.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join("")}" fill="none" stroke="${col}" stroke-width="2.4"/>`+line(lo,lo2,col)+line(hi,hi2,col); } }
    (o.segs||[]).forEach(t=>{ if(Q[t[0]]&&Q[t[1]]) out+=line(Q[t[0]],Q[t[1]],col_(t[2]!=null?t[2]:1),t[3],3.2); });
    const lab=(k,t,c)=>{ const p=Q[k]; if(!p) return ""; const dx=p[0]>=cx?8:-8; return `<text x="${(p[0]+dx).toFixed(1)}" y="${(p[1]-7).toFixed(1)}" class="mo-lab" text-anchor="${p[0]>=cx?"start":"end"}" fill="${c||"var(--ink)"}">${esc(t)}</text>`; };
    if(o.lab) for(const k in Q) out+=lab(k,k);
    Object.entries(o.dims||{}).forEach(([k,t])=>{ const m=k.match(/^(O2|P2|[A-Z])(O2|P2|[A-Z])$/); if(!m||!Q[m[1]]||!Q[m[2]]) return; const a=Q[m[1]],b=Q[m[2]]; const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2; const nx=mx-cx, ny=my-cy, L=Math.hypot(nx,ny)||1; out+=`<text x="${(mx+nx/L*14).toFixed(1)}" y="${(my+ny/L*14+5).toFixed(1)}" class="mo-lab" text-anchor="middle" fill="${col_(1)}">${esc(t)}</text>`; });
    g.innerHTML=out; }
  const col_=c=>col(c);
  function mountSolids(fig){ fig.querySelectorAll(".mo-solid").forEach(g=>{ const o=JSON.parse(g.dataset.solid); let yaw=o.yaw!=null?o.yaw:-0.6, pitch=o.pitch!=null?o.pitch:0.42, t0=performance.now(), drag=null, raf=0;
      const frame=now=>{ raf=0; if(!g.isConnected) return; const wob=(drag||reduce()||o.still)?0:Math.sin((now-t0)/1600)*0.32; drawSolid(g,yaw+wob,pitch); if(g.classList.contains("on")&&!document.hidden&&!reduce()&&!o.still) raf=requestAnimationFrame(frame); };
      drawSolid(g,yaw,pitch); new MutationObserver(()=>{ if(g.classList.contains("on")&&!raf) raf=requestAnimationFrame(frame); }).observe(g,{attributes:true,attributeFilter:["class"]});
      const svg=g.ownerSVGElement; g.style.cursor="grab"; g.style.pointerEvents="bounding-box";
      g.addEventListener("pointerdown",ev=>{ drag={x:ev.clientX,y:ev.clientY,yaw,pitch}; g.setPointerCapture(ev.pointerId); ev.preventDefault(); });
      g.addEventListener("pointermove",ev=>{ if(!drag) return; yaw=drag.yaw+(ev.clientX-drag.x)*0.012; pitch=Math.max(-0.2,Math.min(1.3,drag.pitch-(ev.clientY-drag.y)*0.01)); drawSolid(g,yaw,pitch); });
      g.addEventListener("pointerup",()=>{ drag=null; t0=performance.now(); if(!raf) raf=requestAnimationFrame(frame); }); }); }
  // ---- 3D 장면 (k:"scene3d") — 좌표축 + 매개곡선·곡면·점·벡터·평면·그림자(투영), 단계마다 카메라(cam) 이동 ----
  // 축: x 오른쪽, y 깊이, z 위. step.cam={yaw,pitch,zoom} 이면 그 단계로 넘어갈 때 1초 동안 시점이 부드럽게 이동(앞·옆·밑에서 보기).
  // 장면 안 item 에 id 가 있으면 steps 의 show/hide/hi 로 나타나고 강조된다. 새로 나타난 곡선은 그려지듯 자란다.
  const D3C={w:"#f8fafc",teal:"#2dd4bf",orange:"#fb923c",yellow:"#facc15",pink:"#f472b6",blue:"#60a5fa",red:"#f87171",green:"#4ade80",gray:"#94a3b8"};
  const c3=c=>D3C[c]||(typeof c==="number"?PAL[c%PAL.length]:(c||"currentColor"));
  function mountScenes(fig,steps){ const list=[];
    fig.querySelectorAll(".mo-scene").forEach(g=>{ const o=JSON.parse(g.dataset.scene); const its=o.items||[]; const fns={};
      its.forEach(it=>{ ["fx","fy","fz","f"].forEach(k=>{ if(it[k]!=null) fns[(it.id||"")+k]=fx(String(it[k])); }); });
      let cam={yaw:-0.7,pitch:0.45,zoom:1,...(o.cam||{})}, from={...cam}, to={...cam}, t0=0, vis=new Set(), hi=new Set(), born={}, raf=0, drag=null;
      const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
      function proj(p,C){ const cy0=Math.cos(C.yaw),sy0=Math.sin(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch); const s=(o.s||40)*C.zoom; const x=p[0]*cy0-p[1]*sy0, y=p[0]*sy0+p[1]*cy0, z=p[2]; return [o.cx+x*s, o.cy-(z*cp+y*sp)*s, y*cp-z*sp]; }
      const L=(a,b,c,w,dash,op)=>`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w||2}" ${dash?'stroke-dasharray="5 5"':""} ${op!=null?`stroke-opacity="${op}"`:""} stroke-linecap="round"/>`;
      const T=(p,t,c,big)=>`<text x="${(p[0]+8).toFixed(1)}" y="${(p[1]-8).toFixed(1)}" class="mo-lab${big?" big":""}" fill="${c}">${esc(t)}</text>`;
      const path=(pts,c,w,op,dash)=>{ let d="",pen=false; pts.forEach(p=>{ if(!p||!isFinite(p[0])||!isFinite(p[1])){ pen=false; return; } d+=(pen?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1); pen=true; }); return d?`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2.6}" ${op!=null?`stroke-opacity="${op}"`:""} ${dash?'stroke-dasharray="5 5"':""} stroke-linecap="round" stroke-linejoin="round"/>`:""; };
      function curvePts(it,C,prog,flat){ const [a,b]=it.t||[0,6.283]; const n=it.n||220; const fxx=fns[(it.id||"")+"fx"],fyy=fns[(it.id||"")+"fy"],fzz=fns[(it.id||"")+"fz"]; const out=[]; const m=Math.max(2,Math.round(n*prog));
        for(let i=0;i<=m;i++){ const tt=a+(b-a)*i/n; let P3=[fxx?fxx({t:tt,x:tt}):tt, fyy?fyy({t:tt,x:tt}):0, fzz?fzz({t:tt,x:tt}):0]; if(flat==="xy") P3[2]=(o.floor!=null?o.floor:0); if(flat==="xz") P3[1]=(o.wall!=null?o.wall:0); if(flat==="yz") P3[0]=(o.side!=null?o.side:0); out.push(proj(P3,C)); } return out; }
      function draw(C,now){ let out=""; const ax=o.axes; const on=it=>!it.id||vis.has(it.id); const prog=it=>{ if(!it.id||!born[it.id]) return 1; return Math.min(1,(now-born[it.id])/(it.dur||1300)); };
        if(ax){ const xs=ax.x||[-3,3],ys=ax.y||[-3,3],zs=ax.z||[-3,3]; const ac=c3(ax.c||"gray"); const lab=ax.labels||["x","y","z"];
          [[[xs[0],0,0],[xs[1],0,0],lab[0]],[[0,ys[0],0],[0,ys[1],0],lab[1]],[[0,0,zs[0]],[0,0,zs[1]],lab[2]]].forEach(([a,b,t])=>{ const A=proj(a,C),B=proj(b,C); out+=L(A,B,ac,1.4,false,.85)+(t?`<text x="${(B[0]+6).toFixed(1)}" y="${(B[1]-6).toFixed(1)}" class="mo-axl" fill="${ac}">${esc(t)}</text>`:""); }); }
        its.forEach(it=>{ if(!on(it)) return; const c=c3(it.c||"w"), H=it.id&&hi.has(it.id), w=(it.w||2.6)*(H?1.5:1);
          if(it.type==="curve"){ const pts=curvePts(it,C,prog(it)); out+=path(pts,c,w); if(it.head&&pts.length){ const p=pts[pts.length-1]; out+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5" fill="${c}"/>`; } if(it.label&&pts.length) out+=T(pts[pts.length-1],it.label,c); }
          else if(it.type==="shadow"){ const src=its.find(x=>x.id===it.of); if(src) out+=path(curvePts(src,C,prog(it),it.onto||"xy"),c,it.w||2,it.op!=null?it.op:.9,it.dash); }
          else if(it.type==="surface"){ const f=fns[(it.id||"")+"f"]; if(!f) return; const [x0,x1]=it.x||[-2,2],[y0,y1]=it.y||[-2,2],n=it.n||14; const g=prog(it);
            for(let i=0;i<=n;i++){ const xx=x0+(x1-x0)*i/n; const r=[],q=[]; for(let j=0;j<=n*3;j++){ const yy=y0+(y1-y0)*j/(n*3); r.push(proj([xx,yy,f({x:xx,y:yy})],C)); const xq=x0+(x1-x0)*j/(n*3), yq=y0+(y1-y0)*i/n; q.push(proj([xq,yq,f({x:xq,y:yq})],C)); } out+=path(r,c,1.1,.55*g)+path(q,c,1.1,.55*g); } }
          else if(it.type==="point"){ const p=proj(it.at,C); out+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${H?7:5}" fill="${c}"/>`+(it.t?T(p,it.t,c):""); }
          else if(it.type==="seg"||it.type==="vec"){ const A=proj(it.from,C),B=proj(it.to,C); const k=prog(it); const Bk=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k]; out+=L(A,Bk,c,w,it.dash); if(it.type==="vec"&&k>.95){ const ang=Math.atan2(Bk[1]-A[1],Bk[0]-A[0]); const h=10; out+=`<path d="M${Bk[0].toFixed(1)} ${Bk[1].toFixed(1)}L${(Bk[0]-h*Math.cos(ang-.4)).toFixed(1)} ${(Bk[1]-h*Math.sin(ang-.4)).toFixed(1)}L${(Bk[0]-h*Math.cos(ang+.4)).toFixed(1)} ${(Bk[1]-h*Math.sin(ang+.4)).toFixed(1)}Z" fill="${c}"/>`; } if(it.t) out+=T([(A[0]+Bk[0])/2,(A[1]+Bk[1])/2],it.t,c); }
          else if(it.type==="poly"){ const pts=it.pts.map(p=>proj(p,C)); out+=`<polygon points="${pts.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ")}" fill="${it.fill?c:"none"}" fill-opacity="${it.fill?(it.op||.18)*prog(it):0}" stroke="${c}" stroke-width="${w}" stroke-opacity="${prog(it)}"/>`; }
          else if(it.type==="circle3"){ const [cx,cy,cz]=it.at||[0,0,0], r=it.r||1, pl=it.plane||"xy"; const pts=[]; const m=Math.round(96*prog(it)); for(let i=0;i<=m;i++){ const a=2*Math.PI*i/96; const u=r*Math.cos(a),v=r*Math.sin(a); pts.push(proj(pl==="xy"?[cx+u,cy+v,cz]:pl==="xz"?[cx+u,cy,cz+v]:[cx,cy+u,cz+v],C)); } out+=path(pts,c,w,null,it.dash); }
          else if(it.type==="label"){ const p=proj(it.at,C); out+=`<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" class="mo-lab${it.big?" big":""}" fill="${c}" text-anchor="middle">${esc(it.t)}</text>`; } });
        g.innerHTML=out; }
      function frame(now){ raf=0; if(!g.isConnected) return; const u=t0?Math.min(1,(now-t0)/1000):1; const e=ease(u); const C={yaw:from.yaw+(to.yaw-from.yaw)*e,pitch:from.pitch+(to.pitch-from.pitch)*e,zoom:from.zoom+(to.zoom-from.zoom)*e}; cam=C; draw(C,now);
        const growing=its.some(it=>it.id&&born[it.id]&&now-born[it.id]<(it.dur||1300)); if((u<1||growing)&&!document.hidden) raf=requestAnimationFrame(frame); }
      const kick=()=>{ if(!raf) raf=requestAnimationFrame(frame); };
      list.push((k,V,Hh,animate)=>{ const now=performance.now(); its.forEach(it=>{ if(it.id&&V.has(it.id)&&!vis.has(it.id)) born[it.id]=animate&&!reduce()?now:0; }); vis=new Set(V); hi=new Set(Hh);
        let target={...(o.cam||{yaw:-0.7,pitch:0.45,zoom:1})}; for(let s=0;s<=k;s++){ const cs=steps[s]&&steps[s].cam; if(cs) target={...target,...(cs[o.id]||cs)}; } target={yaw:target.yaw??-0.7,pitch:target.pitch??0.45,zoom:target.zoom??1};
        from={...cam}; to=target; t0=animate&&!reduce()?now:0; if(!t0) cam=to; kick(); });
      g.style.cursor="grab"; g.style.pointerEvents="bounding-box";
      g.addEventListener("pointerdown",ev=>{ drag={x:ev.clientX,y:ev.clientY,c:{...cam}}; g.setPointerCapture(ev.pointerId); ev.preventDefault(); });
      g.addEventListener("pointermove",ev=>{ if(!drag) return; cam={...drag.c,yaw:drag.c.yaw+(ev.clientX-drag.x)*0.012,pitch:Math.max(-1.5,Math.min(1.5,drag.c.pitch-(ev.clientY-drag.y)*0.01))}; from=to=cam; t0=0; draw(cam,performance.now()); });
      g.addEventListener("pointerup",()=>{ drag=null; }); });
    return list; }
  let SEQ=0;
  function render(sp){ if(!sp||!sp.steps) return ""; const F=frameOf(sp); const cid="mo-clip"+(++SEQ); F.clip=F.graph?`clip-path="url(#${cid})"`:""; const defs=`<defs><marker id="mo-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted,#888)"/></marker>${PAL.map((c,i)=>`<marker id="mo-ah${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join("")}${F.graph?`<clipPath id="${cid}"><rect x="${PAD}" y="${PAD-6}" width="${W-2*PAD}" height="${H-2*PAD+6}"/></clipPath>`:""}</defs>`;
    const body=(F.graph?axes(F):"")+(sp.els||[]).map(e=>el(F,e)).join("");
    const data=esc(JSON.stringify(sp.steps.map(s=>({show:s.show||[],hi:s.hi||[],hide:s.hide||[],talk:s.talk||s.say||"",cam:s.cam||null,cap:sp.dark?String(s.say||"").replace(/\$[^$]*\$/g,m=>m.slice(1,-1).replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g,"$1/$2").replace(/\\sqrt\{([^{}]*)\}/g,"√($1)").replace(/\^2/g,"²").replace(/\^3/g,"³").replace(/\\(times|cdot)/g,"×").replace(/\\to/g,"→").replace(/\\pi/g,"π").replace(/\\theta/g,"θ").replace(/\\[a-zA-Z]+/g," ").replace(/[{}^_]/g,"")).replace(/\*\*|==/g,""):""}))));
    return `<figure class="motion${sp.dark?" mo-dark":""}" data-steps="${data}"><figcaption>🎬 ${md(sp.title||"모션 풀이")}</figcaption><div class="mo-stage"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(sp.title||"모션 풀이")}">${defs}${body}</svg>${sp.dark?`<div class="mo-cap" aria-hidden="true"></div>`:""}</div>
      <div class="mo-say" aria-live="polite">${sp.steps.map((s,i)=>`<div class="mo-line" data-i="${i}"><b class="mo-n">${i+1}</b><span>${md(s.say)}</span>${s.tex?`<div class="mo-eq">${esc(s.tex)}</div>`:""}</div>`).join("")}</div>
      <div class="mo-ctl"><button class="btn sm ghost mo-prev" aria-label="이전 단계">◀</button><button class="btn sm mo-play" aria-label="재생">▶ 재생</button><button class="btn sm ghost mo-next" aria-label="다음 단계">▶</button><span class="mo-dots">${sp.steps.map((_,i)=>`<i data-i="${i}"></i>`).join("")}</span><button class="btn sm ghost mo-reset">처음부터</button>${sp.voice&&window.VOICE?`<label class="mo-vo"><input type="checkbox" class="mo-voice" checked> 🔊 나레이션</label>`:""}</div></figure>`; }
  const reduce=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function mount(root){ (root||document).querySelectorAll("figure.motion:not([data-on])").forEach(fig=>{ fig.dataset.on="1"; const steps=JSON.parse(fig.dataset.steps||"[]"); let i=-1, timer=null;
    const els=id=>fig.querySelectorAll(`.mo-el[data-id="${CSS.escape(id)}"], .mo-chip[data-id="${CSS.escape(id)}"]`);
    // 선 그리기 준비
    fig.querySelectorAll('.mo-el[data-draw] path, .mo-el[data-draw] line, .mo-el[data-draw] polygon, .mo-el[data-draw] circle').forEach(p=>{ try{ const L=p.getTotalLength(); p.style.setProperty("--len",L); p.style.strokeDasharray=p.getAttribute("stroke-dasharray")?p.getAttribute("stroke-dasharray"):L; if(!p.getAttribute("stroke-dasharray")) p.style.strokeDashoffset=L; }catch(e){} });
    const state=k=>{ const vis=new Set(); let hi=new Set(); for(let s=0;s<=k;s++){ (steps[s].show||[]).forEach(x=>vis.add(x)); (steps[s].hide||[]).forEach(x=>vis.delete(x)); } if(k>=0) hi=new Set(steps[k].hi||[]); return {vis,hi}; };
    function go(k,animate){ k=Math.max(-1,Math.min(steps.length-1,k)); const prev=i; i=k; const {vis,hi}=state(k); const fresh=new Set(k>=0?(steps[k].show||[]):[]);
      fig.querySelectorAll(".mo-el").forEach(e=>{ const on=vis.has(e.dataset.id); e.classList.toggle("on",on); e.classList.toggle("hi",hi.has(e.dataset.id)); const draw=e.hasAttribute("data-draw");
        if(draw) e.querySelectorAll("path,line,polygon,circle").forEach(p=>{ if(p.style.strokeDashoffset===""&&!p.style.getPropertyValue("--len")) return; const L=p.style.getPropertyValue("--len"); if(!L) return; const dashed=p.getAttribute("stroke-dasharray"); if(dashed){ p.style.strokeDashoffset=0; return; } p.style.transition=(animate&&fresh.has(e.dataset.id)&&!reduce())?"stroke-dashoffset 1.1s ease":"none"; p.style.strokeDashoffset=on?0:L; }); });
      fig.querySelectorAll(".mo-chip").forEach(c=>c.classList.toggle("hi",hi.has(c.dataset.id)));
      if(fig._sc) fig._sc.forEach(f=>f(k,vis,hi,animate)); const cap=fig.querySelector(".mo-cap"); if(cap) cap.textContent=k>=0?(steps[k].cap||""):"";
      fig.querySelectorAll(".mo-line").forEach(l=>{ const n=+l.dataset.i; l.classList.toggle("on",n===k); l.classList.toggle("past",n<k); });
      fig.querySelectorAll(".mo-dots i").forEach(d=>d.classList.toggle("on",+d.dataset.i<=k));
      const cur=fig.querySelector(`.mo-line[data-i="${k}"]`); if(cur&&animate&&prev!==k){ const box=fig.querySelector(".mo-say"); box.scrollTop=cur.offsetTop-box.offsetTop-8; }
      fig.querySelector(".mo-prev").disabled=k<=0; fig.querySelector(".mo-next").disabled=k>=steps.length-1; }
    const stop=()=>{ clearTimeout(timer); timer=null; gen++; if(window.VOICE&&fig.querySelector(".mo-voice")) window.VOICE.cancel(); fig.querySelector(".mo-play").textContent="▶ 재생"; };
    const dwell=k=>{ const t=(fig.querySelector(`.mo-line[data-i="${k}"]`)||{}).textContent||""; return Math.min(9000,Math.max(2600,t.length*75)); };
    const vo=()=>{ const c=fig.querySelector(".mo-voice"); return c&&c.checked&&window.VOICE; }; let gen=0;
    const tick=()=>{ if(i>=steps.length-1){ stop(); fig.dispatchEvent(new CustomEvent("motion:end",{bubbles:true})); return; } go(i+1,true);
      if(vo()){ const my=++gen; timer=-1; window.VOICE.speak(window.VOICE.speakable(steps[i].talk)).then(()=>{ if(my!==gen||timer===null) return; timer=setTimeout(tick,450); }); }
      else timer=setTimeout(tick,dwell(i)); };
    fig.querySelector(".mo-play").onclick=()=>{ if(timer){ stop(); return; } if(i>=steps.length-1||i<=0) go(-1,false); fig.querySelector(".mo-play").textContent="⏸ 일시정지"; tick(); };
    fig.querySelector(".mo-next").onclick=()=>{ stop(); go(i+1,true); };
    fig.querySelector(".mo-prev").onclick=()=>{ stop(); go(i-1,false); };
    fig.querySelector(".mo-reset").onclick=()=>{ stop(); go(0,true); };
    fig.querySelectorAll(".mo-dots i").forEach(d=>d.onclick=()=>{ stop(); go(+d.dataset.i,true); });
    fig.querySelectorAll(".mo-line").forEach(l=>l.onclick=()=>{ stop(); go(+l.dataset.i,true); });
    fig.tabIndex=0; fig.onkeydown=ev=>{ if(ev.key==="ArrowRight"){ stop(); go(i+1,true); ev.preventDefault(); } if(ev.key==="ArrowLeft"){ stop(); go(i-1,false); ev.preventDefault(); } if(ev.key===" "){ fig.querySelector(".mo-play").click(); ev.preventDefault(); } };
    mountSolids(fig); fig._sc=mountScenes(fig,steps); fig.motionPlay=()=>{ if(!timer) fig.querySelector(".mo-play").click(); }; fig.motionStop=stop;
    go(0,true);
    if(window.renderMathInElement) renderMathInElement(fig,{delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false}],throwOnError:false});
  }); }
  window.MOTION={render,mount,fx,frameOf,curvePath,W,H,PAD};
})();
