import fallback from "./data.js";
import cfg from "./firebase-config.js";
import {initMotion,rebuild,hooks,stopScroll,startScroll} from "./motion.js";
import {buildTabs,initChrome,boot} from "./coder.js";
import {initNav} from "./nav.js";
import {initMascot,react,showMascot,hideMascot,mascotOff,isVisible} from "./mascot.js";
import {configure,startSession,stat,statProject,projectAttrs,trackingOn,optedOut,setOptOut} from "./analytics.js";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
let D=structuredClone(fallback), fb=null;
const S={tab:2,open:false,fi:0,mp:0,gi:0,si:0,pf:"all",ps:"def",mi:-1,sel:null,mail:false};

/* ---------- Firebase (optional) ---------- */
async function initFirebase(){
  if(!cfg.apiKey) return;
  const V="https://www.gstatic.com/firebasejs/10.12.2/";
  const [{initializeApp},fs,au]=await Promise.all([import(V+"firebase-app.js"),import(V+"firebase-firestore.js"),import(V+"firebase-auth.js")]);
  const app=initializeApp(cfg), db=fs.getFirestore(app), auth=au.getAuth(app), ref=fs.doc(db,"portfolio","main");
  fb={fs,au,db,auth,ref};
  fb.writer=(coll,id,fields)=>fs.setDoc(fs.doc(db,coll,id),Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,fs.increment(n)])),{merge:true});
  fs.onSnapshot(fs.collection(db,"projectViews"),sn=>{sn.forEach(d=>{V[d.id]=d.data().views||0});projects()},()=>{});
  fs.onSnapshot(ref,s=>{ if(s.exists()){ D={...fallback,...s.data()}; renderAll(); } },()=>{});
}

/* ---------- Placeholders (swap in real image URLs via admin) ---------- */
const portrait=`<svg viewBox="0 0 120 150" width="100%" height="100%" preserveAspectRatio="xMidYMax slice"><circle cx="60" cy="58" r="26" fill="#e9c9a6"/><path d="M30 150c2-40 18-52 30-52s28 12 30 52z" fill="#23304f"/><path d="M33 56c0-26 18-34 30-30 16 2 26 16 24 34-4-14-12-20-26-20s-24 6-28 16z" fill="#2b1a14"/></svg>`;
const bg=u=>u?`style="background-image:url('${esc(u)}')"`:"";

/* ---------- Render ---------- */
let rt; function renderAll(){ head(); dossier(); projects(); desk(); calendar(); services(); contact(); clearTimeout(rt); rt=setTimeout(rebuild,150); }
const soc=x=>{const [l,u]=String(x).split("|"); return {l:l||"",u:u||"#"}};
const setM=(sel,attr,v)=>{const e=document.head.querySelector(sel); if(e) e.setAttribute(attr,v)};
function applySEO(){
  const p=D.profile, s=D.seo||{}, origin=(s.url||location.origin).replace(/\/$/,"")+"/";
  const title=s.title||`${p.name} — Frontend Developer`, desc=s.description||p.bio, img=new URL(s.image||"og-image.png",origin).href;
  document.title=title; setM('meta[name="description"]',"content",desc);
  setM('meta[property="og:title"]',"content",title); setM('meta[property="og:description"]',"content",desc); setM('meta[property="og:url"]',"content",origin); setM('meta[property="og:image"]',"content",img); setM('meta[property="og:site_name"]',"content",p.name);
  setM('meta[name="twitter:title"]',"content",title); setM('meta[name="twitter:description"]',"content",desc); setM('meta[name="twitter:image"]',"content",img); setM('link[rel="canonical"]',"href",origin);
  const ld=document.getElementById("ld"); if(ld) ld.textContent=JSON.stringify({"@context":"https://schema.org","@type":"Person",name:p.name,jobTitle:p.cardRole||"Frontend Developer",url:origin,description:desc,image:img,
    sameAs:(p.socials||[]).map(x=>soc(x).u).filter(u=>/^https?:/.test(u)),knowsAbout:[...(p.stack||[]),...(p.tools||[])]});
}
function head(){
  const p=D.profile;
  $("#mAvail").textContent=p.availability; $("#mMail").textContent=p.email; $("#mMail").href="mailto:"+p.email;
  $("#logoName").textContent=p.brand; $("#city").textContent=p.city; $("#avail").textContent=p.availability;
  $("#vert").textContent=p.vertical||""; $("#kicker").textContent=p.kicker||p.role; $("#name").textContent=p.name; $("#bio").textContent=p.bio;
  $("#sub").innerHTML=(p.sub||[p.role]).map((l,k)=>esc(l).replace(/^&amp;/,"<i>&amp;</i>")).join("<br>");
  $("#stats").innerHTML=p.stats.map(s=>`<div><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join("");
  $("#stamp").innerHTML=p.stamp.map(esc).join("<br>");
  $("#cardTitle").innerHTML=(p.cardTitle||["DEV","ID CARD"]).map(esc).join("<br>"); $("#cardStudio").textContent=p.cardStudio||"";
  $("#cardId").textContent="N° "+(p.cardId||"0526"); $("#cardId2").textContent=p.cardId||"0526";
  $("#cardName").textContent=p.name; $("#cardRole").textContent=p.cardRole||p.role; $("#cardBased").textContent=p.cardBased||p.city; $("#cardExp").textContent=p.cardExp||"";
  $("#cardPara").textContent=p.cardPara||""; $("#cardSig").textContent=p.name; $("#cardMono").textContent=(p.name||"d")[0].toLowerCase();
  $("#cardFoot").textContent=(p.cardId||"0526")+" · THE CREATIVE FILES";
  $("#avatar").innerHTML=p.avatar?"":portrait; $("#avatar").style.backgroundImage=p.avatar?`url("${esc(p.avatar)}")`:"";
  $("#lnyText").textContent=Array(6).fill(p.name.toUpperCase()+" ✳ THE CREATIVE FILES ✳ ").join("");
  $("#cardMail").textContent=p.email; $("#cardPhone").textContent=p.phone; $("#cardNote").textContent=p.cardNote||"cà phê sữa là cách nhanh nhất để rủ mình làm dự án :)";
  $("#cardBack").innerHTML=p.cardBack.map(x=>`<li>${esc(x)}</li>`).join("");
  $("#liveLink").href=D.projects[0]?.demo||"#projects";
  const T=(c,t)=>`<span class="t-${c}">${esc(t)}</span>`, st=(p.stack||[]).map(x=>T("s",`"${x}"`)).join(T("p",", ")), tl=(p.tools||[]).slice(0,4).map(x=>T("s",`"${x}"`)).join(T("p",", "));
  const L=[T("c","// developer.js — từ file thiết kế đến DOM"),T("k","const ")+T("v","dev")+T("p"," = {"),"  "+T("pr","name")+T("p",": ")+T("s",`"${p.name}"`)+T("p",","),"  "+T("pr","role")+T("p",": ")+T("s",`"${p.cardRole||"Frontend Dev"}"`)+T("p",","),"  "+T("pr","stack")+T("p",": [")+st+T("p","],"),"  "+T("pr","tools")+T("p",": [")+tl+T("p","],"),"  "+T("pr","available")+T("p",": ")+T("n","true")+T("p",",  ")+T("c","// ● "+(p.availability||"")),T("p","};")];
  $("#ic").innerHTML=L.map((x,i)=>`<span class="ln" style="--i:${i}"><span class="lt">${x}</span></span>`).join("");
  const q=D.quote||{}, PG=["linear-gradient(150deg,#c9a77c,#7a4b36)","linear-gradient(150deg,#D9A5A8,#A81E2A)","linear-gradient(150deg,#14284B,#2B4FBF)"];
  $("#qKick").textContent=q.kicker||""; $("#qTitle").innerHTML=`${esc((q.title||[])[0])}<br><i>${esc((q.title||[])[1]||"")}</i>`; $("#qBody").textContent=q.body||""; $("#qSign").textContent=q.sign||"";
  $("#qPolas").innerHTML=(q.polas||[]).slice(0,3).map((o,k)=>`<figure class="qp qp${k}"><i class="tape"></i><div class="im" style="${o.img?`background:url('${esc(o.img)}') center/cover`:`background:${PG[k%3]}`}"></div><figcaption class="hand">${esc(o.cap)}</figcaption></figure>`).join("");
  const f=D.footer||{}; $("#fBrand").textContent=p.brand; $("#fNote").textContent=f.tagline||p.footerNote||"";
  $("#fMail").textContent=p.email; $("#fMail").href="mailto:"+p.email; $("#fPhone").textContent=p.phone; $("#fPhone").href="tel:"+String(p.phone).replace(/\s/g,"");
  $("#fZalo").textContent=p.zalo; $("#fZalo").href="https://"+String(p.zalo).replace(/^https?:\/\//,"");
  $("#fSocial").innerHTML=p.socials.map(soc).map(s=>`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.l)}</a>`).join("");
  const mm=$("#fMas"); if(mm) mm.textContent=mascotOff()?"Hiện mascot":"Ẩn mascot";
  const oo=$("#fOpt"); if(oo) oo.textContent=optedOut()?"Đang tắt theo dõi · bật lại":"Tắt theo dõi trên thiết bị này";
  $("#fCopy").textContent=f.copy||""; $("#fVol").textContent=f.vol||""; $("#fCredit").textContent=f.credit||"";
  applySEO();
}
function sheet(i){
  const s=D.dossier.sheets[i]; let b="";
  if(s.type==="text") b=(s.name?`<h5 class="nm">${esc(s.name)}</h5>${s.role?`<p class="rl">${esc(s.role)}</p>`:""}`:`<h5>${esc(s.title)}</h5>`)+s.body.map(t=>`<p>${esc(t)}</p>`).join("")+((s.meta||[]).length?`<div class="mt">${s.meta.map(m=>`<div><small class="mono">${esc(m[0])}</small><b>${esc(m[1])}</b></div>`).join("")}</div>`:"");
  else if(s.type==="skills") b=`<h5>${esc(s.title)}</h5>`+s.skills.map(([n,v])=>`<div class="sk">${esc(n)} <span class="mono">${v}%</span><i><u style="width:0" data-w="${v}"></u></i></div>`).join("");
  else b=`<h5>${esc(s.title)}</h5>`+s.rows.map(r=>`<div class="tl"><b>${esc(r[0])}</b><div><strong>${esc(r[1])}</strong><span>${esc(r[2])}</span></div></div>`).join("");
  const tg=(s.tags||[]).length?`<div class="stags">${s.tags.map((t,k)=>`<span class="t${k%4}">${esc(t)}</span>`).join("")}</div>`:"";
  return `<div class="sheet"><div class="hd"><span>SHEET ${pad(i+1)} — ${esc(s.label)}</span><span>${esc(s.year)}</span></div>${b}${tg}</div>`;
}
const barsIn=el=>requestAnimationFrame(()=>$$("[data-w]",el).forEach(u=>u.style.width=u.dataset.w+"%"));
const setTabs=()=>$$(".stab").forEach((b,k)=>b.classList.toggle("on",S.open&&k===S.tab));
function dossier(){
  const d=D.dossier, el=$("#dos"); S.tab=Math.min(S.tab,d.sheets.length-1); el.className="dossier"+(S.open?" open":"");
  el.innerHTML=`<div class="book"><div class="lp"><div class="polaroid"><i class="clipper"></i><div class="im">${portrait}</div><em>${esc(d.photoCaption)}</em></div><p class="hand note">${esc(d.note)}</p></div>
  <div class="rp">${sheet(S.tab)}<div class="cover"><div class="cvf"><div class="mono"><span>${esc(d.edition)}</span><span>${esc(d.no)}</span></div><h4>${d.title.map(esc).join("<br>")}</h4><div class="meta">${d.rows.map(r=>`<p>${esc(r[0])}: ${esc(r[1])}</p>`).join("")}</div></div><div class="cvb"></div></div></div>
  <div class="stabs">${d.sheets.map((s,i)=>`<button class="stab${S.open&&i===S.tab?" on":""}" data-t="${i}">${esc(s.tab.toUpperCase())}</button>`).join("")}</div></div>
  <button class="pillbtn closebtn" id="closeD">Đóng hồ sơ</button>`;
  barsIn(el);
}
function openBook(i){
  const el=$("#dos"); if(!$(".rp",el)) return;
  if(S.open){ goTab(i); return }
  if(i!==S.tab){ S.tab=i; const t=document.createElement("div"); t.innerHTML=sheet(i); $(".sheet",el).replaceWith(t.firstElementChild) }
  S.open=true; el.classList.add("open"); setTabs(); barsIn(el);
}
function closeBook(){ S.open=false; $("#dos").classList.remove("open"); setTabs() }
/* scrolling the folder into view opens it once; scrolling back above it closes it (no pinning) */
const dossierStep=i=>{ if(i<0){ if(S.open) closeBook() } else if(!S.open) openBook(i) };
hooks.dossierStep=dossierStep;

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
  if(PREVIEW||!id||!trackingOn()) return;        // admin preview, Do Not Track, opt-out, bots: never counted
  const now=Date.now(); if(now-(LAST[id]||0)<10000) return; LAST[id]=now;   // ignore double-clicks within 10s
  const k=vk(id); V[k]=(V[k]||0)+1;
  statProject(k,{views:1,...projectAttrs()});    // views + where from + which device (batched, written by analytics.js)
  if(!cfg.apiKey){ try{localStorage.setItem("pv",JSON.stringify(V))}catch{} }
  projects();
}
const LC={html:"#E34F26",html5:"#E34F26",css:"#2965F1",css3:"#2965F1","css3/scss":"#CD6799",scss:"#CD6799",js:"#F7DF1E",javascript:"#F7DF1E","vanilla js":"#F7DF1E",gsap:"#88CE02",svg:"#FFB13B","three.js":"#049EF4",swiper:"#6332F6",glsl:"#5586A4",lenis:"#10B981",figma:"#A259FF"};
const tag=(t,tagName="span")=>`<${tagName} class="tag" style="--c:${LC[String(t).toLowerCase()]||"#10B981"}">${esc(t)}</${tagName}>`;
function projects(){
  const P=D.projects, F=featured(), tx=["0%","20%","42%"]; S.fi=Math.max(0,Math.min(S.fi,F.length-1));
  const mode=D.settings?.featuredMode||"views";
  $("#pcount").innerHTML=`<span>TOP ${pad(F.length)} · ${mode==="featured"?"TIÊU BIỂU":"NHIỀU LƯỢT XEM NHẤT"}</span><br><span class="hand">rút một folder ra xem nhé</span>`;
  $("#stack").innerHTML=F.map((p,i)=>`<button class="fld${i===S.fi?" on":""}" data-i="${i}" style="--i:${i};--tx:${tx[i%3]}"><b>${pad(i+1)} ${esc(p.title.toUpperCase())}<span>${views(p.id)} ◉</span></b></button>`).join("");
  const p=F[S.fi];
  $("#preview").innerHTML=p?`<span class="idx">FILE INDEX — THE CREATIVE FILES</span><div class="polaroid"><i class="clipper"></i><div class="im" ${bg(p.img)}></div><em class="mono">~/projects/${esc(p.id)}</em></div>
  <div class="nc"><div class="mono"><span>N° ${pad(S.fi+1)} / ${pad(F.length)} · ${views(p.id)} LƯỢT XEM</span><span>${esc(p.category)}</span></div><h3>${esc(p.title)}</h3><p class="sub">${esc(p.tagline)}</p><p>${esc(p.summary)}</p>
  <div>${p.tags.map(t=>tag(t)).join("")}<span class="tag" style="background:var(--red)">${esc(p.source)}</span></div><div class="nm3"><div><small class="mono">KHÁCH HÀNG</small><b>${esc(p.client||"Dự án cá nhân")}</b></div><div><small class="mono">VAI TRÒ</small><b>${esc(p.role||p.source)}</b></div><div><small class="mono">NĂM</small><b>${esc(p.year)}</b></div></div>
  <button class="pillbtn navy" id="openCase" data-id="${esc(p.id)}">Mở case study <span>→</span></button> <a class="lnk" data-view="${esc(p.id)}" href="${esc(p.demo)}" target="_blank" rel="noopener">Live Demo ↗</a></div>`:"";
  const srcs=[...new Set(P.map(q=>q.source).filter(Boolean))]; if(S.pf!=="all"&&!srcs.includes(S.pf)) S.pf="all";
  $("#pfil").innerHTML=["all",...srcs].map(s=>`<button type="button" class="pf mono${S.pf===s?" on":""}" data-f="${esc(s)}" aria-pressed="${S.pf===s}">${s==="all"?"Tất cả":esc(s)}</button>`).join("");
  $("#psort").textContent=S.ps==="views"?"Sắp xếp: lượt xem":"Sắp xếp: thứ tự"; $("#psort").setAttribute("aria-pressed",S.ps==="views");
  let idx=P.map((q,k)=>k).filter(k=>S.pf==="all"||P[k].source===S.pf); if(S.ps==="views") idx.sort((x,y)=>views(P[y].id)-views(P[x].id)||x-y);
  $("#plCount").textContent=`TẤT CẢ DỰ ÁN · ${pad(idx.length)}${idx.length!==P.length?" / "+pad(P.length):""} HỒ SƠ`;
  $("#pempty").hidden=idx.length>0;
  $("#plist").innerHTML=idx.map((k,n)=>{ const q=P[k], realRepo=q.repo&&q.repo!=="#", realDemo=q.demo&&q.demo!=="#";
    const media=q.img?`<img src="${esc(q.img)}" alt="${esc(q.title)}" loading="lazy" decoding="async" draggable="false">`:`<div class="pc-ph" style="background:${PH[k%PH.length]}"><b>${esc(q.title)}</b><i class="mono">${esc(q.source)}</i></div>`;
    return `<li class="pcard" style="--k:${n}"><article><button type="button" class="pc-img" data-r="${k}" aria-label="Xem case study ${esc(q.title)}"><span class="pc-bar" aria-hidden="true"><i></i><i></i><i></i><em class="mono">~/projects/${esc(q.id)}</em></span><span class="pc-media">${media}</span><span class="pc-badge mono">${esc(q.source)}</span><span class="pc-views mono" title="Lượt xem">◉ ${views(q.id)}</span></button><i class="pc-tape" aria-hidden="true"></i>
    <div class="pc-body"><p class="pc-meta mono">${esc(q.category)} · ${esc(q.year)}</p><h4>${esc(q.title)}</h4><p class="pc-tag">${esc(q.tagline)}</p><p class="pc-desc">${esc(q.summary)}</p>
    <div class="pc-tags">${(q.tags||[]).slice(0,4).map(t=>tag(t,"span")).join("")}</div>
    <div class="pc-foot"><button type="button" class="pc-open" data-r="${k}">Case study <span>→</span></button>${realDemo?`<a class="pc-demo" data-view="${esc(q.id)}" href="${esc(q.demo)}" target="_blank" rel="noopener">Live Demo ↗</a>`:""}${realRepo?`<a class="pc-repo mono" data-repo="${esc(q.id)}" href="${esc(q.repo)}" target="_blank" rel="noopener">Repo</a>`:""}</div>${q.metric?`<p class="pc-metric mono">${esc(q.metric)}</p>`:""}</div></article></li>`}).join("");
  $("#plist").classList.toggle("fresh",!!S.pAnim); if(S.pAnim){ S.pAnim=false; clearTimeout(S.pT); S.pT=setTimeout(()=>$("#plist")?.classList.remove("fresh"),1100) }
}
const PH=["linear-gradient(150deg,#c9a77c,#7a4b36)","linear-gradient(150deg,#A81E2A,#14284B)","linear-gradient(150deg,#D9A5A8,#E8DCC4)","linear-gradient(150deg,#14284B,#2B4FBF)"];
const galleryOf=p=>{const g=(p.gallery||[]).filter(Boolean); if(g.length) return g.map(u=>({u})); if(p.img) return [{u:p.img}]; return PH.slice(0,3).map((ph,i)=>({ph,i,t:p.title}))};
const anim=(el,cls)=>{el.classList.remove("tn","tp","gf"); void el.offsetWidth; el.classList.add(cls)};
function gallery(fade=true){
  const p=D.projects[S.mp], G=galleryOf(p); S.gi=((S.gi||0)+G.length)%G.length; const c=G[S.gi];
  $("#gL").innerHTML=`<div class="gmain"><div class="gslide${fade?" gf":""}">${c.u?`<img src="${esc(c.u)}" alt="${esc(p.title)} — ảnh ${S.gi+1}" draggable="false">`:`<div class="gph" style="background:${c.ph}"><b>${esc(c.t)}</b><i class="mono">FIG. ${pad(c.i+1)}</i></div>`}</div>
  ${G.length>1?`<button class="ga gp" data-ga="-1" aria-label="Ảnh trước">‹</button><button class="ga gn" data-ga="1" aria-label="Ảnh sau">›</button>`:""}<span class="gc mono tiny">${pad(S.gi+1)} / ${pad(G.length)}</span></div>
  <p class="hand gcap">fig. ${pad(S.gi+1)} — ${esc(p.title)}</p>
  ${G.length>1?`<div class="gths">${G.map((g,k)=>`<button class="gth${k===S.gi?" on":""}" data-g="${k}" style="background:${g.u?`url('${esc(g.u)}') center/cover`:g.ph}" aria-label="Xem ảnh ${k+1}"></button>`).join("")}</div>`:""}`;
}
function caseStudy(i,dir=0){
  const n=D.projects.length; if(!n) return; stat("act_case"); const prev=S.mp; S.mp=((i%n)+n)%n; const p=D.projects[S.mp]; if(S.mp!==prev||!$("#modal").open) S.gi=0; countView(p.id);
  $("#mCount").textContent=`N° ${pad(S.mp+1)} / ${pad(n)} · ${views(p.id)} LƯỢT XEM`;
  $("#gR").innerHTML=`<div class="mhd mono tiny"><span>${esc(p.category)}</span><span>${esc(p.year)}</span></div><h3>${esc(p.title)}</h3><p class="sub">${esc(p.tagline)}</p><p class="msum">${esc(p.summary)}</p>
  <dl class="mm mono tiny"><dt>THIẾT KẾ</dt><dd>${esc(p.source)}</dd><dt>CÔNG NGHỆ</dt><dd>${esc((p.tags||[]).join(" · "))}</dd><dt>CHỈ SỐ</dt><dd>${esc(p.metric)}</dd></dl>
  <div class="mact"><a class="pillbtn red" data-view="${esc(p.id)}" href="${esc(p.demo)}" target="_blank" rel="noopener">Live Demo</a> <a class="pillbtn" data-repo="${esc(p.id)}" href="${esc(p.repo)}" target="_blank" rel="noopener">Repo / Case study</a></div>`;
  $("#mDots").innerHTML=D.projects.map((q,k)=>`<button class="mdot${k===S.mp?" on":""}" data-pj="${k}" aria-label="${esc(q.title)}"></button>`).join("");
  gallery(!dir);
  if(dir){ anim($("#gR"),dir>0?"tn":"tp"); anim($("#gL"),dir>0?"gf":"gf"); }
  if(!$("#modal").open){ stopScroll(); $("#modal").showModal() }
}
/* ---------- dossier page turning ---------- */
let flipQ=[], flipping=false, flipTarget=0;
function goTab(i){                       /* several tabs away = turn the pages one by one, quickly */
  if(!flipping&&i===S.tab) return;
  const from=flipping?flipTarget:S.tab; flipTarget=i; flipQ=[]; const dir=i>from?1:-1;
  for(let k=from+dir;k!==i+dir;k+=dir) flipQ.push(k);
  if(!flipping) nextFlip();
}
function nextFlip(){ const k=flipQ.shift(); if(k==null){ flipping=false; return } flipping=true; flipTo(k,flipQ.length?.8:1.2,nextFlip) }
function flipTo(i,dur=1.2,cb){
  const rp=$(".dossier .rp"); if(!rp||i===S.tab){ cb&&cb(); return }
  const old=$(".sheet",rp), dir=i>S.tab?1:-1, tmp=document.createElement("div"); tmp.innerHTML=sheet(i); const nu=tmp.firstElementChild;
  const vert=matchMedia("(max-width:900px)").matches;           /* stacked layout: the page lifts over its top edge, like a notepad */
  S.tab=i; setTabs();
  const turn=document.createElement("div"), front=document.createElement("div"), back=document.createElement("div"), cast=document.createElement("i");
  turn.className="turn "+(dir>0?"fwd":"back")+(vert?" v":""); front.className="tf"; back.className="tb"; cast.className="cast"+(vert?" v":"");
  front.append((dir>0?old:nu).cloneNode(true)); turn.append(front,back); rp.append(cast,turn); barsIn(front);
  if(dir>0){ old.replaceWith(nu); barsIn(nu) }
  let finished=false;
  const done=()=>{ if(finished) return; finished=true; if(dir<0){ old.replaceWith(nu); barsIn(nu) } turn.remove(); cast.remove(); cb&&cb() };
  if(reduce){ done(); return }
  if(window.gsap){
    turn.dataset.js="1"; const faces=[front,back], R=vert?"rotateX":"rotateY", from=dir>0?0:(vert?180:-180), to=dir>0?(vert?180:-180):0, sk=vert?"skewX":"skewY";
    gsap.timeline({onComplete:done})
      .fromTo(turn,{[R]:from},{[R]:to,duration:dur,ease:"power3.inOut"},0)
      .fromTo(turn,{[sk]:0},{[sk]:(dir>0?-1:1)*(vert?2.4:3),duration:dur/2,ease:"sine.inOut",yoyo:true,repeat:1},0)
      .fromTo(turn,{"--sh":0},{"--sh":.85,duration:dur/2,ease:"sine.inOut",yoyo:true,repeat:1},0)
      .fromTo(cast,{opacity:0},{opacity:1,duration:dur/2,ease:"sine.out",yoyo:true,repeat:1},0)
      .fromTo(faces,{opacity:dir>0?1:0},{opacity:dir>0?0:1,duration:dur*.3,ease:"none"},dir>0?dur*.7:0);
  } else { turn.addEventListener("animationend",e=>{ if(e.target===turn) done() }); setTimeout(done,1300) }
}
const HZMQ="(min-width:1000px) and (min-height:680px) and (prefers-reduced-motion: no-preference)";
function desk(){
  const W=D.workflow, board=$("#deskBoard"), bw=board.clientWidth||1100, HZ=!!(window.gsap&&window.ScrollTrigger&&!PREVIEW&&matchMedia(HZMQ).matches), mob=!HZ&&bw<760, nw=Math.min(230,bw*.6), TW=3250;
  $("#dkTitle").innerHTML=`${esc(W.title[0])}<br><i>${esc(W.title[1])}</i>`; $("#dkIntro").textContent=W.intro;
  const pos=[[4,50,-3],[29,200,2],[52,55,-2],[62,300,3],[80,80,4]], NX=i=>70+i*470, NY=[60,250,40,270,70];
  const notes=W.notes.map((n,i)=>{ let L,T,r=pos[i%pos.length][2];
    if(HZ){ L=NX(i); T=NY[i%5]+(i>4?40:0) } else { const [l,t]=pos[i%pos.length]; L=mob?(i%2)*(bw-nw):Math.min(l/100*bw,bw-nw); T=mob?i*215+10:t+(i>4?(i-4)*40:0) }
    return `<div class="n" data-st="${esc(n.t)}" style="left:${L}px;top:${T}px;rotate:${r}deg"><i class="pin"></i>${i===1||i===3?'<i class="tape2"></i>':""}${i===2?'<svg class="clip" viewBox="0 0 30 70"><path d="M8 52V14a7 7 0 0 1 14 0v36a11 11 0 0 1-22 0V18" transform="translate(4 2)" fill="none" stroke="#9aa3b2" stroke-width="3" stroke-linecap="round"/></svg>':""}<big>${esc(n.n)}</big><h6>${esc(n.t)}</h6><p class="hand">${esc(n.s)}</p><p>${esc(n.b)}</p><small>${esc(n.f)}</small></div>`}).join("");
  const m0=W.notes.length*215+20;
  const at=(l,t,r,x)=>HZ?`left:${x}px;top:${t}px;rotate:${r}deg`:mob?`left:${l<50?10:bw-210}px;top:${m0+t}px;rotate:${r}deg`:`left:${Math.round(l/100*bw)}px;top:${t}px;rotate:${r}deg`;
  const extra=`
  <div class="n term" style="${at(2,430,-4,2480)}"><div class="tbar"><i></i><i></i><i></i><span class="mono">build.sh</span></div><pre>$ npm run build
<b>✓</b> inspect design
<b>✓</b> semantic html
<b>✓</b> modular css
<b>✓</b> vanilla js + motion
<b>✓</b> shipped to vercel</pre></div>
  <div class="n yel" style="${at(24,470,-4,2540)}"><p class="hand">nhớ test trên Safari iOS ☕</p></div>
  <div class="n fan" style="${at(45,430,0,2800)}">${["#E8DCC4","#A81E2A","#14284B","#2B4FBF","#D9A5A8"].map((c,k)=>`<i style="--k:${k};background:${c}"></i>`).join("")}<b></b></div>
  <div class="n aa" style="${at(80,380,3,2960)}"><span>Aa</span><p>ABCDEFGHI<br>JKLMNOPQR<br>STUVWXYZ<br>abcdefghi<br>nopqrstuv</p></div>
  <div class="n pnk" style="${at(84,520,5,3030)}"><p class="hand">nén ảnh dưới 200KB!</p></div>`;
  const AD='<path d="M4 8C40 0 78 20 80 58m0 0-12-12m12 12 6-16" fill="none" stroke="#2B4FBF" stroke-width="3" stroke-linecap="round"/>', AU='<path d="M6 80C10 30 40 10 82 20m0 0-14-8m14 8-10 14" fill="none" stroke="#2B4FBF" stroke-width="3" stroke-linecap="round"/>';
  const arrows=mob?"":HZ?[0,1,2,3].map(k=>`<svg class="arw" style="left:${NX(k)+222}px;top:${k%2?150:120}px;width:96px" viewBox="0 0 90 90">${k%2?AU:AD}</svg>`).join("")+`<span class="hlab mono" style="left:40px;top:6px">// design.fig</span><span class="hlab mono" style="left:3040px;top:6px">// live DOM ✓</span>`
    :`<svg class="arw" style="left:${Math.round(.20*bw)}px;top:120px;width:90px" viewBox="0 0 90 70">${AD}</svg><svg class="arw" style="left:${Math.round(.455*bw)}px;top:130px;width:80px" viewBox="0 0 90 90">${AU}</svg><svg class="arw" style="left:${Math.round(.745*bw)}px;top:250px;width:90px" viewBox="0 0 90 90">${AU}</svg>`;
  board.innerHTML=`<div id="deskTrack" class="track" data-hz="${HZ?1:0}" style="${HZ?`width:${TW}px`:""}">${notes}${extra}${arrows}</div>`;
  board.style.height=HZ?"520px":mob?(m0+560)+"px":"740px";
  const pr=$("#hprog"); if(pr) pr.hidden=!HZ; $("#deskPin").classList.toggle("hz",HZ);
}
const months=()=>[...new Set(D.milestones.map(m=>m.date.slice(0,7)))].sort();
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,"0").slice(0,7)};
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
  $("#hl").innerHTML=mm.map(x=>`<li><button data-k="${x.date}" class="${S.sel===x.date?"sel":""}"><b>${hash(x.date+x.title)}</b><div><strong>${esc(x.title)}</strong><span>${esc(x.note)}</span><small class="mono">${x.date.slice(8)}.${x.date.slice(5,7)}.${x.date.slice(0,4)} · main</small></div></button></li>`).join("")||"<li><p>Chưa có mốc nào trong tháng này.</p></li>";
  $("#chips").innerHTML=ms.map((k,i)=>`<button data-m="${i}" class="${i===S.mi?"on":""}">${k.slice(5)}/${k.slice(0,4)}</button>`).join("");
}
function services(){
  const V=D.services; S.si=Math.min(S.si,V.length-1);
  $("#sTabs").innerHTML=V.map((s,k)=>`<button class="st ${esc(s.color)}${k===S.si?" on":""}" data-s="${k}"><s>${pad(k+1)}</s>${esc(s.name)}</button>`).join("");
  const s=V[S.si], C={red:["#A81E2A","#F3E8D0","#F3E8D0"],kraft:["#E8DCC4","#14284B","#A81E2A"],tan:["#CDB38A","#14284B","#A81E2A"],navy:["#14284B","#F3E8D0","#F3E8D0"],pink:["#D9A5A8","#14284B","#A81E2A"]}[s.color]||["#A81E2A","#F3E8D0","#F3E8D0"];
  const f=$("#sBody"); f.style.setProperty("--bg",C[0]); f.style.setProperty("--fg",C[1]); f.style.setProperty("--ck",C[2]);
  f.innerHTML=`<div><div class="mono"><span>DEPT. ${pad(S.si+1)} / ${pad(V.length)}</span><span>CREATIVE DEPARTMENTS</span></div><h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p><div class="ck">${s.checks.map(x=>`<span>${esc(x)}</span>`).join("")}</div><div class="tb"><div><small>THỜI GIAN</small><b>${esc(s.time)}</b></div><div><small>NGÂN SÁCH</small><b>${esc(s.budget)}</b></div></div><a class="cta2" href="#contact">${esc(s.cta||"Đặt lịch trao đổi →")}</a></div>
  <div class="fv"><div class="polaroid" style="top:0;left:0"><i class="tape"></i><div class="im"></div><em>${esc(s.name)}</em></div><div class="polaroid"><i class="tape"></i><div class="im" style="background:linear-gradient(150deg,#A81E2A,#14284B)"></div><em>sản phẩm</em></div></div>`;
}
function contact(){
  const p=D.profile;
  $("#cEmail").textContent=p.email+" →"; $("#cEmail").href="mailto:"+p.email; $("#cPhone").textContent="Zalo "+p.phone; $("#cPhone").href="https://"+p.zalo.replace(/^https?:\/\//,"");
  $("#mcard").innerHTML=`<div class="mono">DEAR YOU,</div><p class="hand">Cảm ơn bạn đã ghé hộp thư của mình!</p>${[["EMAIL",p.email],["PHONE",p.phone],["ZALO",p.zalo]].map(([k,v])=>`<div class="ln"><span><small>${k}</small>${esc(v)}</span><button data-v="${esc(v)}" aria-label="Sao chép ${k}">⧉</button></div>`).join("")}<div class="so">${p.socials.map(x=>`<span>${esc(soc(x).l)}</span>`).join("")}</div><div class="sg">thân, ${esc(p.name)}</div>`;
  $("#mbwrap").classList.toggle("open",S.mail);
}

/* ---------- Events (delegated, bound once) ---------- */
document.addEventListener("click",async e=>{
  const lv=e.target.closest("a[data-view]"); if(lv){ countView(lv.dataset.view); statProject(vk(lv.dataset.view),{demo:1}); stat("act_demo"); react("stars","Mở demo thôi!") }
  const rl=e.target.closest("a[data-repo]"); if(rl){ statProject(vk(rl.dataset.repo),{repo:1}); stat("act_repo") }
  const t=e.target.closest("button,.fld"); if(!t) return;
  if(t.matches(".stab")) openBook(+t.dataset.t);
  else if(t.id==="closeD") closeBook();
  else if(t.matches(".fld")){S.fi=+t.dataset.i;projects()}
  else if(t.matches(".prow,.pc-open,.pc-img")) caseStudy(+t.dataset.r)
  else if(t.matches(".pf")){ S.pf=t.dataset.f; S.pAnim=true; stat("act_filter"); projects() }
  else if(t.id==="psort"){ S.ps=S.ps==="views"?"def":"views"; S.pAnim=true; stat("act_filter"); projects() }
  else if(t.id==="openCase") caseStudy(D.projects.findIndex(p=>String(p.id)===t.dataset.id));
  else if(t.id==="mPrev") caseStudy(S.mp-1,-1); else if(t.id==="mNext") caseStudy(S.mp+1,1);
  else if(t.matches(".ga")){S.gi+=+t.dataset.ga;gallery()}
  else if(t.matches(".gth")){S.gi=+t.dataset.g;gallery()}
  else if(t.matches(".mdot")){const k=+t.dataset.pj; caseStudy(k,k>S.mp?1:-1)}
  else if(t.matches(".pola,#hl button")){S.sel=t.dataset.k;calendar()}
  else if(t.id==="prev"){S.mi=Math.max(0,S.mi-1);S.sel=null;calendar()}
  else if(t.id==="next"){S.mi=Math.min(months().length-1,S.mi+1);S.sel=null;calendar()}
  else if(t.dataset.m!==undefined){S.mi=+t.dataset.m;S.sel=null;calendar()}
  else if(t.matches(".st")){S.si=+t.dataset.s;services()}
  else if(t.id==="fMas"){ mascotOff()?showMascot():hideMascot() }
  else if(t.id==="fOpt"){ setOptOut(!optedOut()); t.textContent=optedOut()?"Đang tắt theo dõi · bật lại":"Tắt theo dõi trên thiết bị này" }
  else if(t.id==="mailbox"){S.mail=!S.mail; if(S.mail){ stat("act_mailbox"); react("heart","Cảm ơn bạn đã ghé hộp thư!") }$("#mailbox").setAttribute("aria-expanded",S.mail);$("#mbwrap").classList.toggle("open",S.mail)}
  else if(t.dataset.v&&t.closest(".ln")){stat("act_copy"); react("laugh","Chép xong rồi nhé!"); try{await navigator.clipboard.writeText(t.dataset.v);t.textContent="✓"}catch{}}
});
/* ---------- Lanyard badge: two coupled pendulums (strap + card), drag, release, flip ---------- */
const rig=$("#rig"), hold=$("#hold"), card=$("#idcard"), anchor=$(".hr");
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const P={a:0,v:0,b:0,w:0,pv:0,t:0,drag:false,moved:false,lt:0,sx:0,sy:0};
let last=performance.now(); P.v=reduce?0:.7;
const flip=()=>{const f=card.classList.toggle("flip"); react("sparkle","Thẻ xịn chưa?"); P.v+=(f?1:-1)*(reduce?0:.9)};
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
const release=e=>{if(!P.drag) return; P.drag=false; hold.classList.remove("drag"); if(!P.moved) flip(); else if(Math.abs(P.v)>3.2||Math.abs(P.a)>.52) react("dizzy","Chóng mặt quá…")};
hold.addEventListener("pointerup",release); hold.addEventListener("pointercancel",()=>{P.drag=false;hold.classList.remove("drag")});
card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flip()} if(e.key==="ArrowLeft") P.v-=1.2; if(e.key==="ArrowRight") P.v+=1.2});
addEventListener("scroll",()=>{const h=document.documentElement; $("#progress").style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+"%"},{passive:true});
/* draggable notes */
const board=$("#deskBoard"); let cur,ox,oy,z=5;
board.addEventListener("pointerdown",e=>{ if(e.pointerType==="touch") return; cur=e.target.closest(".n"); if(!cur) return; const r=cur.getBoundingClientRect(); ox=e.clientX-r.left; oy=e.clientY-r.top; cur.classList.add("drag"); cur.style.zIndex=++z; cur.setPointerCapture(e.pointerId)});
board.addEventListener("pointermove",e=>{if(!cur) return; const r=($("#deskTrack")||board).getBoundingClientRect();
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

renderAll();
{ const live=!!cfg.apiKey, skip=PREVIEW||D.settings?.boot===false;
  configure({preview:PREVIEW,enabled:D.settings?.analytics!==false,remote:!!cfg.apiKey,vercel:/\.vercel\.app$/i.test(location.hostname)||D.settings?.vercelAnalytics===true,getWriter:()=>fb?.writer||null});
  (skip?Promise.resolve():boot({live})).then(()=>{ startSession(); buildTabs(); initMascot({side:D.settings?.mascotSide||"right",enabled:D.settings?.mascot!==false&&!PREVIEW}); if(!PREVIEW){ initChrome({live}); initNav(); } initMotion({smooth:!PREVIEW,animate:!PREVIEW}); }); } $("#modal").addEventListener("close",()=>{ startScroll(); react("smile","Dự án đẹp đúng không?") });
$("#modal").addEventListener("click",e=>{if(e.target===$("#modal")) $("#modal").close()});
document.addEventListener("keydown",e=>{ if(!$("#modal").open) return; if(e.key==="ArrowRight") caseStudy(S.mp+1,1); if(e.key==="ArrowLeft") caseStudy(S.mp-1,-1) });
let swx=null; $("#gL").addEventListener("pointerdown",e=>{swx=e.clientX});
$("#gL").addEventListener("pointerup",e=>{if(swx==null) return; const d=e.clientX-swx; swx=null; if(Math.abs(d)>50){S.gi+=d<0?1:-1;gallery()}});
if(!PREVIEW) initFirebase().catch(()=>{});

document.addEventListener("mascot:visibility",e=>{ const m=$("#fMas"); if(m) m.textContent=e.detail.visible?"Ẩn mascot":"Hiện mascot" });
