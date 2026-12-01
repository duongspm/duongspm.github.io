// Mobile menu, scroll-spy (active link follows the section being read) and auto-hiding header on small screens.
import {stopScroll,startScroll} from "./motion.js";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const IDS=["dossier","projects","desk","log","services","quote","contact"];

export function initNav(){
  const burger=$("#burger"), menu=$("#mnav"), head=$(".top"); if(!burger||!menu) return;
  let open=false, lastY=scrollY, raf=0, hold=0;
  const setOpen=v=>{
    open=v; menu.classList.toggle("open",v); menu.setAttribute("aria-hidden",String(!v));
    burger.setAttribute("aria-expanded",String(v)); burger.setAttribute("aria-label",v?"Đóng menu":"Mở menu");
    document.documentElement.classList.toggle("menu-open",v); head.classList.remove("hide");
    if(v){ stopScroll(); setTimeout(()=>$("a",menu)?.focus({preventScroll:true}),350) } else { startScroll() }
  };
  burger.addEventListener("click",()=>setOpen(!open));
  /* capture phase: restart Lenis before the anchor handler scrolls */
  menu.addEventListener("click",e=>{ if(e.target.closest("a")) setOpen(false) },true);
  addEventListener("keydown",e=>{ if(e.key==="Escape"&&open){ setOpen(false); burger.focus() } });
  matchMedia("(min-width:901px)").addEventListener("change",e=>{ if(e.matches&&open) setOpen(false) });

  document.addEventListener("click",e=>{ if(e.target.closest('a[href^="#"]')){ hold=performance.now()+1700; head.classList.remove("hide") } },true);
  const links=$$("[data-spy]"), secs=IDS.map(id=>[id,document.getElementById(id)]).filter(x=>x[1]);
  const tick=()=>{ raf=0;
    const mid=innerHeight*.42; let cur=null;
    for(const [id,el] of secs){ const r=el.getBoundingClientRect(); if(r.top<=mid&&r.bottom>mid) cur=id }
    if(!cur&&$(".foot")?.getBoundingClientRect().top<=mid) cur="contact";
    links.forEach(a=>{ const on=!!cur&&a.dataset.spy.split(" ").includes(cur); a.classList.toggle("on",on); on?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current") });
    const y=scrollY, dy=y-lastY;                     /* hide on scroll down, show on scroll up (small screens only, via CSS) */
    if(!open){ if(performance.now()<hold) head.classList.remove("hide"); else if(y>140&&dy>6) head.classList.add("hide"); else if(dy<-6||y<80) head.classList.remove("hide") }
    lastY=y;
  };
  const req=()=>{ if(!raf) raf=requestAnimationFrame(tick) };
  addEventListener("scroll",req,{passive:true}); addEventListener("resize",req); tick();
}
