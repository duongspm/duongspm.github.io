// Lightweight, cookie-free analytics.
// - Daily counters in Firestore `stats/{YYYY-MM-DD}` and per-project counters in `projectViews/{id}`
//   (or in localStorage when Firebase is not configured).
// - No IP, no cookies, no user id. "Unique" = a flag in localStorage that says "this browser was counted today".
// - Honors Do Not Track / Global Privacy Control, an opt-out switch in the footer, and ignores bots, the admin
//   preview, and (when Firebase is configured) localhost.
export const SRC=["direct","search","facebook","zalo","linkedin","github","x","youtube","tiktok","email","other"];
export const SRC_LABEL={direct:"Trực tiếp",search:"Tìm kiếm",facebook:"Facebook",zalo:"Zalo",linkedin:"LinkedIn",github:"GitHub",x:"X / Twitter",youtube:"YouTube",tiktok:"TikTok",email:"Email",other:"Khác"};
export const DEV=["desktop","tablet","mobile"], DEV_LABEL={desktop:"Máy tính",tablet:"Máy tính bảng",mobile:"Điện thoại"};
export const LANG=["vi","en","other"], LANG_LABEL={vi:"Tiếng Việt",en:"English",other:"Khác"};
export const SECS=["dossier","projects","desk","log","services","quote","contact"];
export const SEC_LABEL={dossier:"Hồ sơ",projects:"Dự án",desk:"Quy trình",log:"Hành trình",services:"Dịch vụ",quote:"Trích dẫn",contact:"Liên hệ"};
export const ACTS=["mailbox","copy","contact","demo","repo","case","filter"];
export const DAILY_KEYS=["visits","uniques",...SRC.map(s=>"src_"+s),...DEV.map(d=>"dev_"+d),...LANG.map(l=>"lang_"+l),...SECS.map(s=>"sec_"+s),...ACTS.map(a=>"act_"+a)];
export const PROJ_KEYS=["views","demo","repo",...SRC.map(s=>"src_"+s),...DEV.map(d=>"dev_"+d)];
export const LOCAL_KEY="statsLocal";
const TZ_HOURS=7;                                   // days roll over at midnight UTC+7 (Vietnam)
export const dayKey=(t=Date.now())=>new Date(t+TZ_HOURS*36e5).toISOString().slice(0,10);

const isDev=/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
const flag=k=>{try{return localStorage.getItem(k)}catch{return null}}, put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const dnt=()=>navigator.doNotTrack==="1"||window.doNotTrack==="1"||navigator.globalPrivacyControl===true;
let cfg={on:false,remote:false,preview:false,enabled:true,vercel:false,getWriter:()=>null}, buf={d:{},p:{}}, timer=0, started=false, src="direct", dev="desktop";

function allowed(){
  if(cfg.preview||cfg.enabled===false) return false;
  if(flag("statsForce")==="1") return true;           // for testing only
  if(dnt()||flag("noTrack")==="1"||navigator.webdriver) return false;
  if(cfg.remote&&isDev) return false;                 // don't pollute real data from localhost
  return true;
}
export function configure(o){ cfg={...cfg,...o}; cfg.on=allowed() }
export const trackingOn=()=>cfg.on;
export const optedOut=()=>flag("noTrack")==="1";
export function setOptOut(v){ v?put("noTrack","1"):(()=>{try{localStorage.removeItem("noTrack")}catch{}})(); cfg.on=allowed() }

/* ---------- classification ---------- */
function classify(s){
  s=String(s||"").toLowerCase(); if(!s) return null;
  if(/mail\.google|outlook|mail\.yahoo|gmail|^email$|newsletter/.test(s)) return "email";
  if(/facebook|fb\.com|fb\.me|^fb$|messenger/.test(s)) return "facebook";
  if(/zalo/.test(s)) return "zalo"; if(/linkedin|lnkd\.in/.test(s)) return "linkedin"; if(/github/.test(s)) return "github";
  if(/(^|\.)t\.co$|twitter|(^|\.)x\.com$|^x$/.test(s)) return "x"; if(/youtube|youtu\.be/.test(s)) return "youtube"; if(/tiktok/.test(s)) return "tiktok";
  if(/google|bing|duckduckgo|coccoc|yahoo|search|baidu|ecosia/.test(s)) return "search";
  return null;
}
function detectSource(){
  let s=null; try{s=sessionStorage.getItem("src")}catch{}; if(s) return s;
  const q=new URLSearchParams(location.search), u=q.get("utm_source")||q.get("ref")||q.get("source");
  if(u) s=classify(u)||"other";
  if(!s){ let host=""; try{host=new URL(document.referrer).hostname}catch{} if(!host||host===location.hostname) s="direct"; else s=classify(host)||"other" }
  try{sessionStorage.setItem("src",s)}catch{}; return s;
}
const detectDevice=()=>innerWidth<768?"mobile":innerWidth<1100?"tablet":"desktop";
const detectLang=()=>{const l=(navigator.language||"").slice(0,2).toLowerCase(); return l==="vi"?"vi":l==="en"?"en":"other"};

/* ---------- buffer + flush ---------- */
function schedule(ms=2500){ if(!timer) timer=setTimeout(flush,ms) }
export function stat(field,n=1){ if(!cfg.on) return; buf.d[field]=(buf.d[field]||0)+n; schedule() }
export function statProject(id,fields){ if(!cfg.on||!id) return; const o=buf.p[id]=buf.p[id]||{}; for(const [k,n] of Object.entries(fields)) o[k]=(o[k]||0)+n; schedule() }
export const projectAttrs=()=>({["src_"+src]:1,["dev_"+dev]:1});

function writeLocal(d,p){
  let s={}; try{s=JSON.parse(flag(LOCAL_KEY)||"{}")}catch{}
  s.daily=s.daily||{}; s.proj=s.proj||{}; const day=dayKey(), dd=s.daily[day]=s.daily[day]||{};
  for(const [k,n] of Object.entries(d)) dd[k]=(dd[k]||0)+n;
  for(const [id,f] of Object.entries(p)){ const pp=s.proj[id]=s.proj[id]||{}; for(const [k,n] of Object.entries(f)) pp[k]=(pp[k]||0)+n }
  put(LOCAL_KEY,JSON.stringify(s));
}
async function flush(){
  timer=0; if(!cfg.on) { buf={d:{},p:{}}; return }
  const {d,p}=buf; if(!Object.keys(d).length&&!Object.keys(p).length) return;
  if(!cfg.remote){ buf={d:{},p:{}}; writeLocal(d,p); return }
  const w=cfg.getWriter(); if(!w){ schedule(3000); return }      // Firebase still loading: keep the buffer
  buf={d:{},p:{}};
  try{ if(Object.keys(d).length) await w("stats",dayKey(),d); for(const [id,f] of Object.entries(p)) await w("projectViews",id,f) }catch{}
}
addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden") flush() });
addEventListener("pagehide",flush);

/* ---------- one visit ---------- */
export function startSession(){
  if(!cfg.on||started) return; started=true;
  src=detectSource(); dev=detectDevice();
  let first=true; try{first=sessionStorage.getItem("sv")!=="1"; sessionStorage.setItem("sv","1")}catch{}
  if(first){
    const day=dayKey(), uniq=flag("lastDay")!==day; put("lastDay",day);
    stat("visits"); if(uniq) stat("uniques"); stat("src_"+src); stat("dev_"+dev); stat("lang_"+detectLang());
  }
  /* which sections did this visitor actually reach (once per tab session) */
  let seen=new Set(); try{seen=new Set(JSON.parse(sessionStorage.getItem("secs")||"[]"))}catch{}
  const io=new IntersectionObserver(es=>es.forEach(e=>{ const id=e.target.id; if(e.isIntersecting&&!seen.has(id)){ seen.add(id); try{sessionStorage.setItem("secs",JSON.stringify([...seen]))}catch{} stat("sec_"+id) } }),{threshold:.15});
  SECS.forEach(id=>{ const el=document.getElementById(id); if(el) io.observe(el) });
  /* contact clicks (mailto / tel / Zalo) */
  document.addEventListener("click",e=>{ const a=e.target.closest('a[href^="mailto:"],a[href^="tel:"],a[href*="zalo.me"]'); if(a) stat("act_contact") },true);
  /* Vercel Web Analytics (countries, browsers, pages): only when the site is hosted on Vercel (*.vercel.app, or settings.vercelAnalytics for a custom domain) */
  if(cfg.vercel&&!isDev&&!document.querySelector('script[src*="_vercel/insights"]')){
    window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
    const s=document.createElement("script"); s.defer=true; s.src="/_vercel/insights/script.js"; document.head.append(s);
  }
}
