// Mascot: a character that looks at your cursor/finger and reacts to what you do on the page.
// Built from two 3x3 sprite sheets (cells 512x342): assets/mascot/directions.webp and assets/mascot/reactions.webp.
const $=(s,r=document)=>r.querySelector(s);
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
export const CFG={deadZone:.16,threshold:.38,eyeX:.5,eyeY:.34,reactMs:750,sayMs:2800,idleMs:35000};
/* directions sheet: rows up/mid/down, columns left/mid/right (swap here if the gaze looks mirrored) */
const ROW={up:0,mid:1,down:2}, COL={left:0,mid:1,right:2};
/* reactions sheet cell index 0..8, left-to-right then top-to-bottom */
export const REACT={smile:0,heart:1,sparkle:2,surprise:3,stars:4,blush:5,sleep:6,dizzy:7,laugh:8};
const POKE=["smile","heart","sparkle","surprise","stars","blush","dizzy","laugh"];
const LINES={smile:"Hihi!",heart:"Thương quá!",sparkle:"Lấp lánh!",surprise:"Ơ kìa!",stars:"Wow!",blush:"Ngại quá…",dizzy:"Chóng mặt quá!",laugh:"Haha!"};
const KEY="mascotOff";
let root,dirEl,reactEl,sayEl,ready=false,visible=false,bound=false,pointer=null,frame=0,current="",reactT=0,sayT=0,idleT=0,sleeping=false,lastSay=0,lastPoke="";
const store=(v)=>{try{v===null?localStorage.removeItem(KEY):localStorage.setItem(KEY,v)}catch{}};
export const mascotOff=()=>{try{return localStorage.getItem(KEY)==="1"}catch{return false}};
export const isVisible=()=>visible;
const cell=(el,c,r)=>{el.style.setProperty("--c",c);el.style.setProperty("--r",r)};
const announce=()=>{ document.documentElement.classList.toggle("has-mascot",visible); document.dispatchEvent(new CustomEvent("mascot:visibility",{detail:{visible}})) };

/* ---------- gaze ---------- */
function aim(x,y){ pointer={x,y}; bump(); if(!frame) frame=requestAnimationFrame(update) }
function release(){ pointer=null; if(!frame) frame=requestAnimationFrame(update) }
function update(){
  frame=0; if(!root||sleeping) return;
  let col=COL.mid,row=ROW.mid;
  if(pointer){
    const b=root.getBoundingClientRect(), dx=pointer.x-(b.left+b.width*CFG.eyeX), dy=pointer.y-(b.top+b.height*CFG.eyeY), d=Math.hypot(dx,dy);
    if(d>b.width*CFG.deadZone){ const nx=dx/d, ny=dy/d, t=CFG.threshold;
      col=nx<-t?COL.left:nx>t?COL.right:COL.mid; row=ny<-t?ROW.up:ny>t?ROW.down:ROW.mid }
  }
  const key=col+","+row; if(key!==current){ current=key; cell(dirEl,col,row) }
}

/* ---------- speech bubble ---------- */
function speak(text){
  if(!sayEl||!text) return; const now=performance.now(); if(now-lastSay<1100) return; lastSay=now;
  sayEl.textContent=text; root.classList.add("say"); clearTimeout(sayT); sayT=setTimeout(()=>root.classList.remove("say"),CFG.sayMs);
}

/* ---------- reactions ---------- */
function bounce(){ if(reduce) return; root.classList.remove("is-poked"); void root.offsetWidth; root.classList.add("is-poked") }
export function react(name,text,ms){
  if(!ready||!visible) return; const i=REACT[name]; if(i==null) return;
  if(sleeping&&name!=="sleep") wake(true);
  cell(reactEl,i%3,Math.floor(i/3)); root.classList.add("is-reacting"); bounce();
  clearTimeout(reactT); if(name!=="sleep") reactT=setTimeout(()=>root.classList.remove("is-reacting"),ms||CFG.reactMs);
  if(text!==false) speak(text||LINES[name]);
}
function poke(){
  let n; do{ n=POKE[Math.floor(Math.random()*POKE.length)] }while(n===lastPoke); lastPoke=n; lastSay=0; react(n);
}

/* ---------- sleeping when nobody is around ---------- */
function sleep(){ if(!visible||sleeping||document.hidden) return; sleeping=true; lastSay=0; react("sleep","Zzz… gọi mình dậy nhé",0) }
function wake(silent){
  if(!sleeping) return; sleeping=false; clearTimeout(reactT); root.classList.remove("is-reacting");
  if(!silent){ lastSay=0; react("surprise","Ơ, mình ngủ quên mất!",900) }
}
function bump(){ if(!visible) return; if(sleeping) wake(); clearTimeout(idleT); idleT=setTimeout(sleep,CFG.idleMs) }

/* ---------- setup ---------- */
function bind(){
  if(bound) return; bound=true;
  addEventListener("pointermove",e=>aim(e.clientX,e.clientY),{passive:true});
  addEventListener("pointerdown",e=>aim(e.clientX,e.clientY),{passive:true});
  const onTouch=e=>{ const t=e.touches[0]; if(t) aim(t.clientX,t.clientY) };
  addEventListener("touchstart",onTouch,{passive:true}); addEventListener("touchmove",onTouch,{passive:true});
  document.documentElement.addEventListener("mouseleave",release); addEventListener("blur",release);
  addEventListener("resize",()=>{ if(!frame) frame=requestAnimationFrame(update) });
  ["scroll","wheel","keydown"].forEach(ev=>addEventListener(ev,bump,{passive:true}));
  $(".mascot__hit",root).addEventListener("click",poke);
  $(".mascot__x",root).addEventListener("click",hideMascot);
  /* reaching the footer = the visitor read the whole page */
  const foot=$(".foot"); if(foot&&"IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ let seen=false; try{seen=sessionStorage.getItem("mFoot")==="1";sessionStorage.setItem("mFoot","1")}catch{} io.disconnect(); if(!seen) setTimeout(()=>react("blush","Cảm ơn bạn đã xem tới cuối!",1400),500) } },{threshold:.5}); io.observe(foot) }
}
function show(){
  root.hidden=false; visible=true; bind();
  if(!ready){ Promise.all(["directions","reactions"].map(n=>new Promise(res=>{ const i=new Image(); i.onload=i.onerror=res; i.src=`assets/mascot/${n}.webp` }))).then(()=>{ ready=true; root.classList.add("is-ready");
      let hi=false; try{hi=sessionStorage.getItem("mHi")==="1";sessionStorage.setItem("mHi","1")}catch{}
      if(!hi) setTimeout(()=>speak(matchMedia("(pointer: coarse)").matches?"Chào bạn! Chạm vào mình nhé!":"Chào bạn! Di chuột thử xem, mình sẽ nhìn theo."),900) }) }
  bump(); announce();
}
export function initMascot({side="right",enabled=true}={}){
  root=$("#mascot"); if(!root) return;
  dirEl=$(".mascot__dir",root); reactEl=$(".mascot__react",root); sayEl=$("#mSay"); root.dataset.side=side;
  cell(dirEl,COL.mid,ROW.mid);
  if(!enabled||mascotOff()){ root.hidden=true; visible=false; announce(); return }
  show();
}
export function showMascot(){ if(!root) return; store(null); show(); setTimeout(()=>react("smile","Mình đây rồi!"),700) }
export function hideMascot(){ if(!root) return; store("1"); visible=false; sleeping=false; root.hidden=true; clearTimeout(idleT); clearTimeout(reactT); root.classList.remove("is-reacting","say"); announce() }
window.mascot={react,speak,CFG};
