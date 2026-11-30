// Smooth scroll (Lenis) + scroll-driven motion (GSAP + ScrollTrigger).
// Everything degrades to a static page if the libraries are missing or the visitor prefers reduced motion.
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const GHOST={dossier:"THE PERSON",projects:"THE PROJECT",desk:"DOCUMENTED",log:"EVERY COMMIT",services:"CREATIVE",contact:"GOT AN IDEA"};
let lenis=null, live=false;

export function buildGhosts(){
  for(const [id,t] of Object.entries(GHOST)){
    const s=$("#"+id); if(!s||$(".ghostwrap",s)) continue;
    const w=document.createElement("div"); w.className="ghostwrap"; w.setAttribute("aria-hidden","true");
    w.innerHTML=`<div class="ghost">${(t+" ✳ ").repeat(10)}</div>`; s.prepend(w);
  }
}
export const refresh=()=>{ if(live) window.ScrollTrigger.refresh() };
export const stopScroll=()=>lenis?.stop();
export const startScroll=()=>lenis?.start();

export function initMotion({smooth=true,animate=true}={}){
  buildGhosts();
  const {gsap,ScrollTrigger,Lenis}=window;
  if(!animate||reduce||!gsap||!ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger); live=true;

  /* smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync */
  if(smooth&&Lenis){
    lenis=new Lenis({lerp:.09,smoothWheel:true});
    lenis.on("scroll",ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0);
    document.addEventListener("click",e=>{
      const a=e.target.closest('a[href^="#"]'); const h=a?.getAttribute("href"); if(!h||h==="#") return;
      const el=$(h); if(!el) return; e.preventDefault(); lenis.scrollTo(el,{offset:h==="#hero"?0:-56,duration:1.4});
    });
  }

  /* giant faded words slide sideways as you scroll; neighbouring sections move in opposite directions */
  $$(".ghostwrap").forEach((w,i)=>{
    const dir=i%2?1:-1, g=$(".ghost",w);
    gsap.fromTo(g,{x:()=>dir>0?-innerWidth*.9:0},{x:()=>dir>0?0:-innerWidth*.9,ease:"none",
      scrollTrigger:{trigger:w.parentElement,start:"top bottom",end:"bottom top",scrub:.6,invalidateOnRefresh:true}});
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
  $$(".sh").forEach(sh=>reveal(`#${sh.parentElement.id} .sh h2, #${sh.parentElement.id} .sh .aside`,{y:80,stagger:.12,duration:1},sh));
  reveal("#dos",{y:90,duration:1.1},"#dos","top 88%");
  reveal("#stack",{x:-90,y:0,duration:1},".archive");
  reveal("#preview",{x:90,y:0,duration:1,delay:.15},".archive");
  reveal("#plist li",{y:34,stagger:.07,duration:.7},".plist","top 90%");
  reveal(".desk .n",{y:-180,rotate:0,stagger:.12,duration:1,ease:"back.out(1.5)"},".desk","top 78%");
  reveal(".calcard",{y:90,scale:.96,duration:1},".calcard");
  reveal(".calcard .pola",{y:-60,scale:.6,stagger:.15,duration:.8,ease:"back.out(1.8)",delay:.4},".calcard");
  reveal("#hl li",{x:40,y:0,stagger:.1,duration:.7},"#hl");
  reveal("#sTabs .st",{y:50,stagger:.08,duration:.7},"#sTabs");
  reveal("#sBody",{y:70,duration:1},"#sBody","top 92%");
  reveal("#contact .big, #contact .script, #contact .perf, #contact .cta",{y:60,stagger:.12,duration:.9},"#contact","top 70%");
  reveal("#mbwrap",{y:-100,duration:1.3,ease:"bounce.out"},"#contact","top 65%");
  reveal(".foot .fbig",{y:120,duration:1.2},".foot","top 95%");

  /* the kraft desk opens up like a sheet being unfolded */
  gsap.fromTo(".deskSec",{clipPath:"inset(7% 5% 7% 5% round 56px)"},{clipPath:"inset(0% 0% 0% 0% round 0px)",ease:"none",
    scrollTrigger:{trigger:".deskSec",start:"top 95%",end:"top 25%",scrub:true}});

  /* active link in the pill nav */
  const map={"#dossier":["#dossier","#dossier"],"#projects":["#projects","#desk"],"#log":["#log","#services"],"#contact":["#contact","#contact"]};
  Object.entries(map).forEach(([href,[a,b]])=>ScrollTrigger.create({trigger:a,endTrigger:b,start:"top 55%",end:"bottom 55%",
    onToggle:s=>$(`.pill a[href="${href}"]`)?.classList.toggle("on",s.isActive)}));

  document.fonts?.ready.then(()=>ScrollTrigger.refresh());
}
