import {scramble} from "./coder.js";
// Smooth scroll (Lenis) + scroll-driven motion (GSAP + ScrollTrigger).
// Everything degrades to a static page if the libraries are missing or the visitor prefers reduced motion.
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const GHOST={dossier:["THE PERSON","const person = new Coder();"],projects:["THE PROJECT","git log --oneline --all"],desk:["DOCUMENTED","npm run build && ship();"],log:["EVERY COMMIT","git commit -m \"every commit has a story\""],services:["CREATIVE","export default services;"],quote:["PERSONAL NOTES","/* clean code is good design */"],contact:["GOT AN IDEA","await fetch(\"/hello\");"]};
let lenis=null, live=false;

export function buildGhosts(){
  for(const [id,[word,code]] of Object.entries(GHOST)){
    const s=$("#"+id); if(!s||$(".ghostwrap",s)) continue;
    const w=document.createElement("div"); w.className="ghostwrap"; w.setAttribute("aria-hidden","true");
    w.innerHTML=`<div class="ghost g1">${(word+" ✳ ").repeat(8)}</div><div class="ghost g2">${(code+"     ").repeat(10)}</div>`; s.prepend(w);
  }
}
export const hooks={dossierStep:null};
const pad=n=>String(n).padStart(2,"0");
let dosST=null, deskTw=null;

/* dossier: opens when it scrolls into view, closes when you scroll back above it (not pinned) */
function buildDossier(){
  dosST?.kill(); dosST=null; if(!live||!hooks.dossierStep) return;
  dosST=window.ScrollTrigger.create({trigger:"#dos",start:"top 62%",onEnter:()=>hooks.dossierStep(0),onLeaveBack:()=>hooks.dossierStep(-1)});
}
/* desk: pin the board and slide the track sideways; the process steps pass by in order */
function buildDesk(){
  if(deskTw){ deskTw.scrollTrigger?.kill(); deskTw.kill(); deskTw=null; window.gsap.set("#deskTrack",{clearProps:"transform"}) }
  const track=$("#deskTrack"); if(!live||!track||track.dataset.hz!=="1") return;
  const board=$("#deskBoard"), bar=$("#hprog .hbar i"), label=$("#hprog span"), steps=$$(".n[data-st]",track), dist=()=>Math.max(0,track.offsetWidth-board.clientWidth);
  deskTw=window.gsap.to(track,{x:()=>-dist(),ease:"none",scrollTrigger:{trigger:"#deskPin",start:"center center",end:()=>"+="+Math.round(dist()+innerHeight*.25),pin:true,scrub:.7,anticipatePin:1,invalidateOnRefresh:true,
    onUpdate:self=>{ bar.style.transform=`scaleX(${self.progress})`; const k=Math.min(steps.length-1,Math.floor(self.progress*steps.length*.999)); label.textContent=`STEP ${pad(k+1)} / ${pad(steps.length)} — ${steps[k]?.dataset.st||""}`; steps.forEach((s,j)=>s.classList.toggle("cur",j===k)) }}});
}
export const rebuild=()=>{ if(!live) return; buildDossier(); buildDesk(); window.ScrollTrigger.refresh() };
export const refresh=()=>{ if(live) window.ScrollTrigger.refresh() };
export const stopScroll=()=>lenis?.stop();
export const startScroll=()=>lenis?.start();

export function initMotion({smooth=true,animate=true}={}){
  buildGhosts();
  const {gsap,ScrollTrigger,Lenis}=window;
  if(!animate||reduce||!gsap||!ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger); live=true;
  document.documentElement.classList.add("motion"); $("#ide")?.classList.add("go");
  /* decode-style scramble on file tabs and kicker lines, footer prompt types itself */
  $$(".ftab span, .kick span").forEach(s=>{ const t=s.textContent; if(!t) return; ScrollTrigger.create({trigger:s,start:"top 92%",once:true,onEnter:()=>scramble(s,t)}) });
  ScrollTrigger.create({trigger:".foot",start:"top 88%",once:true,onEnter:()=>$(".foot").classList.add("go")});

  /* smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync */
  if(smooth&&Lenis){
    lenis=new Lenis({lerp:.09,smoothWheel:true});
    lenis.on("scroll",ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0);
    document.addEventListener("click",e=>{
      const a=e.target.closest('a[href^="#"]'); const h=a?.getAttribute("href"); if(!h||h==="#") return;
      const el=$(h); if(!el) return; e.preventDefault(); if(h==="#main"){el.setAttribute("tabindex","-1");el.focus({preventScroll:true})} lenis.scrollTo(el,{offset:h==="#hero"?0:-56,duration:1.4});
    });
  }

  /* giant faded words slide sideways as you scroll; neighbouring sections move in opposite directions */
  $$(".ghostwrap").forEach((w,i)=>{
    const dir=i%2?1:-1, st={trigger:w.parentElement,start:"top bottom",end:"bottom top",scrub:.6,invalidateOnRefresh:true};
    gsap.fromTo($(".g1",w),{x:()=>dir>0?-innerWidth*1.25:0},{x:()=>dir>0?0:-innerWidth*1.25,ease:"none",scrollTrigger:st});   /* giant outlined word */
    gsap.fromTo($(".g2",w),{x:()=>dir>0?0:-innerWidth*.8},{x:()=>dir>0?-innerWidth*.8:0,ease:"none",scrollTrigger:{...st}});  /* code line runs the other way */
  });

  /* hero entrance */
  const tl=gsap.timeline({defaults:{ease:"power3.out"}});
  tl.from("#hero h1",{y:70,opacity:0,duration:1})
    .from("#hero .hl > *:not(h1):not(.scribble)",{y:30,opacity:0,duration:.8,stagger:.1},"-=.6")
    .from("#hero .hr",{y:-220,opacity:0,duration:1.3,ease:"elastic.out(1,.6)"},0.1)
    .from("#hero .stamp",{scale:0,duration:.6,ease:"back.out(2.4)"},"-=.5")
    .from("#hero .stats > div",{y:30,opacity:0,stagger:.1,duration:.7},"-=.5");
  gsap.to("#hero .stamp",{y:-70,ease:"none",scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom top",scrub:true}});
  gsap.to("#hero .scribble",{y:-40,x:30,ease:"none",scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom top",scrub:true}});

  /* section headings and content reveal once as they enter */
  const reveal=(sel,vars={},trigger,start="top 85%")=>{ const els=$$(sel); if(!els.length) return;
    gsap.from(els,{y:60,opacity:0,duration:.9,ease:"power3.out",...vars,scrollTrigger:{trigger:trigger||els[0],start,once:true}}) };
  const maskLines=h=>{ if(h.dataset.m) return null; h.dataset.m=1; h.innerHTML=h.innerHTML.split(/<br\s*\/?>/i).map(l=>`<span class="lm"><span class="li">${l}</span></span>`).join(""); return $$(".li",h) };
  $$(".sh h2, #qTitle, #contact .big").forEach(h=>{ const li=maskLines(h); if(li) gsap.from(li,{yPercent:118,duration:1.15,stagger:.14,ease:"power4.out",scrollTrigger:{trigger:h,start:"top 88%",once:true}}) });
  $$(".sh .aside").forEach(a=>reveal(".sh .aside",{y:40,duration:1},a));
  reveal("#dos",{y:90,duration:1.1},"#dos","top 88%");
  reveal("#stack",{x:-90,y:0,duration:1},".archive");
  reveal("#preview",{x:90,y:0,duration:1,delay:.15},".archive");
  reveal("#plist li",{y:60,scale:.96,stagger:.09,duration:.8},".plist","top 88%");
  reveal(".desk .n",{y:-180,rotate:0,stagger:.12,duration:1,ease:"back.out(1.5)"},".desk","top 78%");
  reveal(".calcard",{y:90,scale:.96,duration:1},".calcard");
  reveal(".calcard .pola",{y:-60,scale:.6,stagger:.15,duration:.8,ease:"back.out(1.8)",delay:.4},".calcard");
  reveal("#hl li",{x:40,y:0,stagger:.1,duration:.7},"#hl");
  reveal("#sTabs .st",{y:50,stagger:.08,duration:.7},"#sTabs");
  reveal("#sBody",{y:70,duration:1},"#sBody","top 92%");
  reveal("#contact .script, #contact .perf, #contact .cta",{y:60,stagger:.12,duration:.9},"#contact","top 70%");
  reveal("#mbwrap",{y:-100,duration:1.3,ease:"bounce.out"},"#contact","top 65%");
  reveal("#quote .qb, #quote .qsign",{y:70,stagger:.12,duration:1},"#quote","top 70%");
  reveal("#quote .qp",{y:80,scale:.7,stagger:.18,duration:.9,ease:"back.out(1.6)"},"#quote","top 70%");
  reveal(".foot .fcols > div",{y:40,stagger:.1,duration:.8},".fcols","top 95%");
  reveal(".foot .fbig",{y:120,duration:1.2},".foot","top 95%");

  /* the kraft desk opens up like a sheet being unfolded */
  gsap.fromTo(".deskSec",{clipPath:"inset(7% 5% 7% 5% round 56px)"},{clipPath:"inset(0% 0% 0% 0% round 0px)",ease:"none",
    scrollTrigger:{trigger:".deskSec",start:"top 95%",end:"top 25%",scrub:true}});

  /* parallax: elements drift at different speeds through their section (uses the 'translate' property, so it never fights other tweens) */
  const PX=[["#hero h1",46],[".hero .loops",-80],[".pv .polaroid",34],[".pv .nc",-34],[".qp0",-80],[".qp1",-150],[".qp2",-40],[".qstar",-110],["#mbwrap",-50],[".foot .fbig",-60],[".calcard",28],[".fv .polaroid:nth-child(1)",-30],[".fv .polaroid:nth-child(2)",40],[".lp .polaroid",-22]], k=innerWidth<700?.5:1;
  PX.forEach(([sel,amp])=>$$(sel).forEach(el=>{ el.classList.add("px"); gsap.fromTo(el,{"--py":`${-amp*k}px`},{"--py":`${amp*k}px`,ease:"none",scrollTrigger:{trigger:el.closest("section")||el,start:"top bottom",end:"bottom top",scrub:true}}) }));
  /* the folder rises, straightens and grows as it scrolls into view (scrubbed, never fixed) */
  gsap.fromTo("#dos",{"--bk":"90px","--bs":.93},{"--bk":"0px","--bs":1,ease:"none",scrollTrigger:{trigger:"#dos",start:"top 108%",end:"top 50%",scrub:.6}});
  buildDossier(); buildDesk();
  document.fonts?.ready.then(()=>ScrollTrigger.refresh());
}
