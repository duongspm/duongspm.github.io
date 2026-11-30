import fallback from "./data.js";
import cfg from "./firebase-config.js";
import {initMotion,refresh,stopScroll,startScroll} from "./motion.js";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
let D=structuredClone(fallback), fb=null;
const S={tab:2,open:false,fi:0,mp:0,si:0,mi:-1,sel:null,mail:false};

/* ---------- Firebase (optional) ---------- */
async function initFirebase(){
  if(!cfg.apiKey) return;
  const V="https://www.gstatic.com/firebasejs/10.12.2/";
  const [{initializeApp},fs,au]=await Promise.all([import(V+"firebase-app.js"),import(V+"firebase-firestore.js"),import(V+"firebase-auth.js")]);
  const app=initializeApp(cfg), db=fs.getFirestore(app), auth=au.getAuth(app), ref=fs.doc(db,"portfolio","main");
  fb={fs,au,db,auth,ref};
  fb.vInc=k=>fs.setDoc(fs.doc(db,"projectViews",k),{views:fs.increment(1)},{merge:true}).catch(()=>{});
  fs.onSnapshot(fs.collection(db,"projectViews"),sn=>{sn.forEach(d=>{V[d.id]=d.data().views||0});projects()},()=>{});
  fs.onSnapshot(ref,s=>{ if(s.exists()){ D={...fallback,...s.data()}; renderAll(); } },()=>{});
}

/* ---------- Placeholders (swap in real image URLs via admin) ---------- */
const portrait=`<svg viewBox="0 0 120 150" width="100%" height="100%" preserveAspectRatio="xMidYMax slice"><circle cx="60" cy="58" r="26" fill="#e9c9a6"/><path d="M30 150c2-40 18-52 30-52s28 12 30 52z" fill="#23304f"/><path d="M33 56c0-26 18-34 30-30 16 2 26 16 24 34-4-14-12-20-26-20s-24 6-28 16z" fill="#2b1a14"/></svg>`;
const bg=u=>u?`style="background-image:url('${esc(u)}')"`:"";

/* ---------- Render ---------- */
let rt; function renderAll(){ head(); dossier(); projects(); desk(); calendar(); services(); contact(); clearTimeout(rt); rt=setTimeout(refresh,150); }
function head(){
  const p=D.profile; document.title=p.name+" — "+p.role;
  $("#logoName").textContent=p.brand; $("#city").textContent=p.city; $("#avail").textContent=p.availability;
  $("#role").textContent=p.role; $("#name").textContent=p.name; $("#bio").textContent=p.bio;
  $("#stats").innerHTML=p.stats.map(s=>`<div><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join("");
  $("#stamp").innerHTML=p.stamp.map(esc).join("<br>"); $("#cardName").textContent=p.name; $("#cardRole").textContent=p.role; $("#cardTools").textContent=p.tools.join(" · ");
  $("#cardId").textContent="N° "+(p.cardId||"0926"); $("#cardFoot").textContent=(p.cardId||"0926")+" · THE CREATIVE FILES";
  $("#avatar").innerHTML=p.avatar?"":portrait; $("#avatar").style.backgroundImage=p.avatar?`url("${esc(p.avatar)}")`:"";
  $("#lnyText").textContent=Array(6).fill(p.name.toUpperCase()+" ✳ "+(p.stamp[0]||"FRONTEND")+" ✳ ").join("");
  $("#cardMail").textContent=p.email; $("#cardPhone").textContent=p.phone; $("#cardNote").textContent=p.cardNote||"cà phê sữa là cách nhanh nhất để rủ mình làm dự án :)";
  $("#cardBack").innerHTML=p.cardBack.map(x=>`<li>${esc(x)}</li>`).join("");
  $("#liveLink").href=D.projects[0]?.demo||"#projects"; $("#fBrand").innerHTML=esc(p.brand)+"*"; $("#fNote").textContent=p.footerNote;
}
function sheet(i){
  const s=D.dossier.sheets[i]; let b="";
  if(s.type==="text") b=s.body.map(t=>`<p>${esc(t)}</p>`).join("");
  if(s.type==="skills") b=s.skills.map(([n,v])=>`<div class="sk">${esc(n)} <span class="mono">${v}%</span><i><u style="width:0" data-w="${v}"></u></i></div>`).join("");
  if(s.type==="timeline") b=s.rows.map(r=>`<div class="tl"><b>${esc(r[0])}</b><div><strong>${esc(r[1])}</strong><span>${esc(r[2])}</span></div></div>`).join("");
  return `<div class="sheet"><div class="hd"><span>SHEET ${pad(i+1)} — ${esc(s.label)}</span><span>${esc(s.year)}</span></div><h5>${esc(s.title)}</h5>${b}</div>`;
}
function dossier(){
  const d=D.dossier, el=$("#dos"); el.className="dossier"+(S.open?" open":"");
  el.innerHTML=`<div class="book"><div class="lp"><div class="polaroid"><i class="clipper"></i><div class="im">${portrait}</div><em>${esc(d.photoCaption)}</em></div><p class="hand note">${esc(d.note)}</p></div>
  <div class="rp">${S.open?sheet(S.tab):""}<div class="cover"><div class="mono"><span>${esc(d.edition)}</span><span>${esc(d.no)}</span></div><h4>${d.title.map(esc).join("<br>")}</h4><div class="meta">${d.rows.map(r=>`<p>${esc(r[0])}: ${esc(r[1])}</p>`).join("")}</div></div></div>
  <div class="stabs">${d.sheets.map((s,i)=>`<button class="stab${S.open&&i===S.tab?" on":""}" data-t="${i}">${esc(s.tab.toUpperCase())}</button>`).join("")}</div></div>
  <button class="pillbtn closebtn" id="closeD">Đóng hồ sơ</button>`;
  requestAnimationFrame(()=>$$("[data-w]",el).forEach(u=>u.style.width=u.dataset.w+"%"));
}
/* ---------- Projects: top 3 + full list + view counter ---------- */
const V={}; try{Object.assign(V,JSON.parse(localStorage.getItem("pv")||"{}"))}catch{}
const vk=id=>String(id).replace(/[\/\s]/g,"_"), views=id=>V[vk(id)]||0, LAST={};
function featured(){
  const P=D.projects, mode=D.settings?.featuredMode||"views";
  const byViews=[...P].sort((a,b)=>views(b.id)-views(a.id)||P.indexOf(a)-P.indexOf(b));
  const f=mode==="featured"?P.filter(p=>p.featured).slice(0,3):[];
  for(const p of byViews){ if(f.length>=3) break; if(!f.includes(p)) f.push(p) }
  return f;
}
function countView(id){
  if(PREVIEW||!id) return;                       // never count the admin preview
  const now=Date.now(); if(now-(LAST[id]||0)<10000) return; LAST[id]=now;   // ignore double-clicks within 10s
  const k=vk(id); V[k]=(V[k]||0)+1;
  if(fb?.vInc) fb.vInc(k); else { try{localStorage.setItem("pv",JSON.stringify(V))}catch{} }
  projects();
}
function projects(){
  const P=D.projects, F=featured(), tx=["0%","20%","42%"]; S.fi=Math.max(0,Math.min(S.fi,F.length-1));
  const mode=D.settings?.featuredMode||"views";
  $("#pcount").innerHTML=`<span>TOP ${pad(F.length)} · ${mode==="featured"?"TIÊU BIỂU":"NHIỀU LƯỢT XEM NHẤT"}</span><br><span class="hand">rút một folder ra xem nhé</span>`;
  $("#stack").innerHTML=F.map((p,i)=>`<button class="fld${i===S.fi?" on":""}" data-i="${i}" style="--i:${i};--tx:${tx[i%3]}"><b>${pad(i+1)} ${esc(p.title.toUpperCase())}<span>${views(p.id)} ◉</span></b></button>`).join("");
  const p=F[S.fi];
  $("#preview").innerHTML=p?`<span class="idx">FILE INDEX — THE CREATIVE FILES</span><div class="polaroid"><i class="clipper"></i><div class="im" ${bg(p.img)}></div><em>FIG. ${pad(S.fi+1)} — ${esc(p.title.toUpperCase())}</em></div>
  <div class="nc"><div class="mono"><span>N° ${pad(S.fi+1)} / ${pad(F.length)} · ${views(p.id)} LƯỢT XEM</span><span>${esc(p.category)}</span></div><h3>${esc(p.title)}</h3><p class="sub">${esc(p.tagline)}</p><p>${esc(p.summary)}</p>
  <div>${p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join("")}<span class="tag" style="background:var(--red)">${esc(p.source)}</span></div><p class="mono tiny">${esc(p.metric)}</p>
  <a class="pillbtn red" data-view="${esc(p.id)}" href="${esc(p.demo)}" target="_blank" rel="noopener">Live Demo</a> <button class="pillbtn" id="openCase" data-id="${esc(p.id)}">Mở Case Study</button></div>`:"";
  $("#plCount").textContent=`TẤT CẢ DỰ ÁN · ${pad(P.length)} HỒ SƠ`;
  $("#plist").innerHTML=P.map((q,i)=>`<li><button class="prow" data-r="${i}"><span class="pn mono">${pad(i+1)}</span><span class="pt"><strong>${esc(q.title)}</strong><em>${esc(q.tagline)}</em></span><span class="pc mono">${esc(q.category)} · ${esc(q.year)}</span><span class="pg">${q.tags.slice(0,3).map(t=>`<i class="tag">${esc(t)}</i>`).join("")}</span><span class="pvw mono">◉ ${views(q.id)}</span><span class="par">→</span></button></li>`).join("");
}
function caseStudy(i){
  const n=D.projects.length; S.mp=(i+n)%n; const p=D.projects[S.mp]; countView(p.id);
  $("#mBody").innerHTML=`<p class="mono tiny">${esc(p.category)} · ${esc(p.year)} · ${views(p.id)} LƯỢT XEM</p><h3 style="font:800 2.4rem var(--gro);margin:6px 0">${esc(p.title)}</h3><p class="hand">${esc(p.tagline)}</p><p>${esc(p.summary)}</p><p class="mono tiny">THIẾT KẾ: ${esc(p.source)} · ${esc(p.tags.join(", "))} · ${esc(p.metric)}</p><a class="pillbtn red" data-view="${esc(p.id)}" href="${esc(p.demo)}" target="_blank" rel="noopener">Live Demo</a> <a class="pillbtn" href="${esc(p.repo)}" target="_blank" rel="noopener">Repo</a>`;
  if(!$("#modal").open){ stopScroll(); $("#modal").showModal() }
}
function desk(){
  const W=D.workflow, pos=[[2,40,-4],[24,170,3],[50,20,-2],[76,60,4],[40,330,2]];
  $("#dkTitle").innerHTML=`${esc(W.title[0])}<br><i>${esc(W.title[1])}</i>`; $("#dkIntro").textContent=W.intro;
  const bw=$("#deskBoard").clientWidth||1100, mob=bw<700, nw=Math.min(230,bw*.6);
  const notes=W.notes.map((n,i)=>{const [l,t,r]=pos[i%pos.length]; const L=mob?(i%2)*(bw-nw):Math.min(l/100*bw,bw-nw), T=mob?i*150+10:t; return `<div class="n" style="left:${L}px;top:${T}px;rotate:${r}deg"><i class="pin"></i><big>${esc(n.n)}</big><h6>${esc(n.t)}</h6><p class="hand">${esc(n.s)}</p><p>${esc(n.b)}</p><small>${esc(n.f)}</small></div>`}).join("");
  const extra=`<div class="n sw" style="left:${mob?10:Math.round(bw*.08)}px;top:${mob?W.notes.length*150+20:420}px;rotate:-6deg">${["#14284B","#A81E2A","#D9A5A8","#E8DCC4"].map((c,k)=>`<i style="--k:${k};background:${c}"></i>`).join("")}</div><div class="n aa" style="left:${mob?bw-180:Math.round(bw*.78)}px;top:${mob?W.notes.length*150+20:330}px;rotate:3deg">Aa<small>BRICOLAGE · PLAYFAIR</small></div>
  <svg class="arrow" style="left:34%;top:300px" viewBox="0 0 90 70"><path d="M5 60C10 20 45 5 80 18m0 0-14-12m14 12-12 14" fill="none" stroke="#2B4FBF" stroke-width="3" stroke-linecap="round"/></svg>`;
  $("#deskBoard").innerHTML=notes+extra;
}
const months=()=>[...new Set(D.milestones.map(m=>m.date.slice(0,7)))].sort();
function calendar(){
  const ms=months(); if(!ms.length) return; if(S.mi<0||S.mi>=ms.length) S.mi=ms.length-1;
  const [y,m]=ms[S.mi].split("-").map(Number), first=new Date(y,m-1,1).getDay(), dim=new Date(y,m,0).getDate(), prev=new Date(y,m-1,0).getDate();
  $("#month").innerHTML=`Tháng ${m} <small>${y}</small>`; $("#cnt").textContent=`${pad(S.mi+1)}/${pad(ms.length)}`;
  $("#dow").innerHTML=["CN","T2","T3","T4","T5","T6","T7"].map(d=>`<span>${d}</span>`).join("");
  const mm=D.milestones.filter(x=>x.date.startsWith(ms[S.mi])); let h="";
  for(let c=0;c<42;c++){const d=c-first+1;
    if(d<1) h+=`<div class="c dim">${prev+d}</div>`; else if(d>dim) h+=`<div class="c dim">${d-dim}</div>`;
    else{const key=`${y}-${pad(m)}-${pad(d)}`, e=mm.find(x=>x.date===key);
      h+=`<div class="c${e?.color==="yellow"?" today":""}"><b>${d}</b>${e?`<button class="pola ${esc(e.color)}${S.sel===key?" sel":""}" data-k="${key}" style="--r:${d%2?-6:5}deg" aria-label="${esc(e.title)}"><i class="pin"></i><span class="pi" ${bg(e.img)}></span><em>${esc(e.caption)}</em></button>`:""}</div>`}}
  $("#grid").innerHTML=h;
  $("#hl").innerHTML=mm.map(x=>`<li><button data-k="${x.date}" class="${S.sel===x.date?"sel":""}"><b>${x.date.slice(8)}.${x.date.slice(5,7)}</b><div><strong>${esc(x.title)}</strong><span>${esc(x.note)}</span></div></button></li>`).join("")||"<li><p>Chưa có mốc nào trong tháng này.</p></li>";
  $("#chips").innerHTML=ms.map((k,i)=>`<button data-m="${i}" class="${i===S.mi?"on":""}">${k.slice(5)}/${k.slice(0,4)}</button>`).join("");
}
function services(){
  const V=D.services; S.si=Math.min(S.si,V.length-1);
  $("#sTabs").innerHTML=V.map((s,i)=>`<button class="st ${esc(s.color)}${i===S.si?" on":""}" data-s="${i}"><s>${pad(i+1)}</s>${esc(s.name)}</button>`).join("");
  const s=V[S.si], c={red:"#A81E2A",kraft:"#E8DCC4",tan:"#CDB38A",navy:"#14284B",pink:"#D9A5A8"}[s.color]||"#A81E2A";
  const f=$("#sBody"); f.style.setProperty("--c",c);
  f.innerHTML=`<div><div class="mono"><span>DEPT. ${pad(S.si+1)} / ${pad(V.length)}</span><span>CREATIVE DEPARTMENTS</span></div><h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p><div class="ck">${s.checks.map(x=>`<span>${esc(x)}</span>`).join("")}</div><div class="tb"><div><small>THỜI GIAN</small><b>${esc(s.time)}</b></div><div><small>NGÂN SÁCH</small><b>${esc(s.budget)}</b></div></div></div>
  <div class="fv"><div class="polaroid" style="top:0;left:0"><i class="tape"></i><div class="im"></div><em>${esc(s.name)}</em></div><div class="polaroid"><i class="tape"></i><div class="im" style="background:linear-gradient(150deg,#A81E2A,#14284B)"></div><em>sản phẩm</em></div></div>`;
  f.style.minHeight="400px";
}
function contact(){
  const p=D.profile;
  $("#cEmail").textContent=p.email+" →"; $("#cEmail").href="mailto:"+p.email; $("#cPhone").textContent="Zalo "+p.phone; $("#cPhone").href="https://"+p.zalo.replace(/^https?:\/\//,"");
  $("#mcard").innerHTML=`<div class="mono">DEAR YOU,</div><p class="hand">Cảm ơn bạn đã ghé hộp thư của mình!</p>${[["EMAIL",p.email],["PHONE",p.phone],["ZALO",p.zalo]].map(([k,v])=>`<div class="ln"><span><small>${k}</small>${esc(v)}</span><button data-v="${esc(v)}" aria-label="Sao chép ${k}">⧉</button></div>`).join("")}<div class="so">${p.socials.map(x=>`<span>${esc(x)}</span>`).join("")}</div><div class="sg">thân, ${esc(p.name)}</div>`;
  $("#mbwrap").classList.toggle("open",S.mail);
}

/* ---------- Events (delegated, bound once) ---------- */
document.addEventListener("click",async e=>{
  const lv=e.target.closest("a[data-view]"); if(lv) countView(lv.dataset.view);
  const t=e.target.closest("button,.fld"); if(!t) return;
  if(t.matches(".stab")){S.tab=+t.dataset.t;S.open=true;dossier()}
  else if(t.id==="closeD"){S.open=false;dossier()}
  else if(t.matches(".fld")){S.fi=+t.dataset.i;projects()}
  else if(t.matches(".prow")) caseStudy(+t.dataset.r)
  else if(t.id==="openCase") caseStudy(D.projects.findIndex(p=>String(p.id)===t.dataset.id));
  else if(t.id==="mPrev") caseStudy(S.mp-1); else if(t.id==="mNext") caseStudy(S.mp+1);
  else if(t.matches(".pola,#hl button")){S.sel=t.dataset.k;calendar()}
  else if(t.id==="prev"){S.mi=Math.max(0,S.mi-1);S.sel=null;calendar()}
  else if(t.id==="next"){S.mi=Math.min(months().length-1,S.mi+1);S.sel=null;calendar()}
  else if(t.dataset.m!==undefined){S.mi=+t.dataset.m;S.sel=null;calendar()}
  else if(t.matches(".st")){S.si=+t.dataset.s;services()}
  else if(t.id==="mailbox"){S.mail=!S.mail;$("#mailbox").setAttribute("aria-expanded",S.mail);$("#mbwrap").classList.toggle("open",S.mail)}
  else if(t.dataset.v&&t.closest(".ln")){try{await navigator.clipboard.writeText(t.dataset.v);t.textContent="✓"}catch{}}
});
/* ---------- Lanyard badge: two coupled pendulums (strap + card), drag, release, flip ---------- */
const rig=$("#rig"), hold=$("#hold"), card=$("#idcard"), anchor=$(".hr");
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const P={a:0,v:0,b:0,w:0,pv:0,t:0,drag:false,moved:false,lt:0,sx:0,sy:0};
let last=performance.now(); P.v=reduce?0:.7;
const flip=()=>{const f=card.classList.toggle("flip"); P.v+=(f?1:-1)*(reduce?0:.9)};
(function step(now){
  const dt=Math.min(.033,(now-last)/1000)||.016; last=now; P.t+=dt;
  if(!P.drag){const wind=reduce?0:.18*(.9*Math.sin(P.t*.8)+.5*Math.sin(P.t*1.9+1));
    P.pv=P.v; P.v+=(-5.2*P.a-.55*P.v+wind)*dt; P.a+=P.v*dt;}
  const A=Math.max(-40,Math.min(40,(P.v-P.pv)/dt)); P.pv=P.v;
  P.w+=(-40*P.b-2.6*P.w-A*.28-P.v*.12)*dt; P.b+=P.w*dt; P.b=Math.max(-.55,Math.min(.55,P.b));
  rig.style.transform=`rotate(${P.a}rad)`; hold.style.transform=`rotate(${P.b}rad)`; hold.style.setProperty("--sx",(P.a*70).toFixed(1)+"px");
  requestAnimationFrame(step);
})(last);
hold.addEventListener("pointerdown",e=>{P.drag=true;P.moved=false;P.sx=e.clientX;P.sy=e.clientY;P.lt=performance.now();hold.classList.add("drag");hold.setPointerCapture(e.pointerId)});
hold.addEventListener("pointermove",e=>{if(!P.drag) return;
  if(Math.hypot(e.clientX-P.sx,e.clientY-P.sy)>6) P.moved=true; if(!P.moved) return;
  const r=anchor.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=Math.max(60,e.clientY-r.top);
  const na=Math.max(-.8,Math.min(.8,Math.atan2(dx,dy))), now=performance.now(), dt=Math.max(.008,(now-P.lt)/1000);
  P.pv=P.v; P.v=Math.max(-8,Math.min(8,(na-P.a)/dt)); P.a=na; P.lt=now});
const release=e=>{if(!P.drag) return; P.drag=false; hold.classList.remove("drag"); if(!P.moved) flip()};
hold.addEventListener("pointerup",release); hold.addEventListener("pointercancel",()=>{P.drag=false;hold.classList.remove("drag")});
card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flip()} if(e.key==="ArrowLeft") P.v-=1.2; if(e.key==="ArrowRight") P.v+=1.2});
addEventListener("scroll",()=>{const h=document.documentElement; $("#progress").style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+"%"},{passive:true});
/* draggable notes */
const board=$("#deskBoard"); let cur,ox,oy,z=5;
board.addEventListener("pointerdown",e=>{cur=e.target.closest(".n"); if(!cur) return; const r=cur.getBoundingClientRect(); ox=e.clientX-r.left; oy=e.clientY-r.top; cur.classList.add("drag"); cur.style.zIndex=++z; cur.setPointerCapture(e.pointerId)});
board.addEventListener("pointermove",e=>{if(!cur) return; const r=board.getBoundingClientRect();
  cur.style.left=Math.max(0,Math.min(r.width-cur.offsetWidth,e.clientX-r.left-ox))+"px"; cur.style.top=Math.max(0,Math.min(r.height-cur.offsetHeight,e.clientY-r.top-oy))+"px"});
const drop=()=>{cur?.classList.remove("drag");cur=null}; board.addEventListener("pointerup",drop); board.addEventListener("pointercancel",drop);

/* ---------- Admin entry + live-preview channel ---------- */
const PREVIEW=new URLSearchParams(location.search).has("preview");
if(PREVIEW){
  document.documentElement.classList.add("is-preview");
  addEventListener("message",e=>{ if(e.origin!==location.origin) return; const m=e.data||{};
    if(m.type==="portfolio-preview"){D={...fallback,...m.data};renderAll()}
    if(m.type==="goto") document.querySelector(m.id)?.scrollIntoView({behavior:"smooth"}); });
  parent.postMessage({type:"preview-ready"},location.origin);
}
addEventListener("keydown",e=>{if(e.ctrlKey&&e.shiftKey&&e.key==="E") location.href="admin.html"});

renderAll(); initMotion({smooth:!PREVIEW,animate:!PREVIEW}); $("#modal").addEventListener("close",startScroll);
if(!PREVIEW) initFirebase().catch(()=>{});
