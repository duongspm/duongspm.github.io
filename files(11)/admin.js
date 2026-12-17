import fallback from "./data.js";
import cfg from "./firebase-config.js";
import {SRC,SRC_LABEL,DEV,DEV_LABEL,LANG,LANG_LABEL,SECS,SEC_LABEL,LOCAL_KEY,dayKey} from "./analytics.js";
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const DRAFT="portfolioDraft";
const VW={}; let STD=30; let D=clone(fallback), fb=null, dirty=false, sec="profile", pvReady=false, tmr;
const S={open:new Set()};

/* ---------- path helpers ---------- */
const get=(o,p)=>p.split(".").reduce((a,k)=>a==null?a:a[k],o);
function set(o,p,v){const ks=p.split("."), last=ks.pop(); const t=ks.reduce((a,k)=>a[k],o); t[last]=v}

/* ---------- field renderers ---------- */
const T=(k,l,t="text",o={})=>({k,l,t,...o});
function fld(path,s){
  const v=get(D,path), P=`data-p="${path}"`;
  if(s.t==="img") return `<div class="f ${s.w||""}"><span>${esc(s.l)}</span><div class="imgf"><input ${P} data-t="text" value="${esc(v)}" placeholder="https://… (URL ảnh)"><span class="th" style="background-image:url('${esc(v)}')"></span>${cfg.storageBucket?`<button type="button" class="b sm" data-up="${path}">Tải lên</button>`:""}</div></div>`;
  if(s.t==="chk") return `<label class="f w2" style="grid-template-columns:auto 1fr;align-items:center;gap:8px"><input ${P} data-t="bool" type="checkbox" style="width:auto"${v?" checked":""}><span style="text-transform:none;font:500 .9rem 'Be Vietnam Pro'">${esc(s.l)}</span></label>`;
  let c;
  if(s.t==="area") c=`<textarea ${P} data-t="text" rows="${s.r||3}">${esc(v)}</textarea>`;
  else if(s.t==="lines") c=`<textarea ${P} data-t="lines" rows="${s.r||3}" placeholder="Mỗi dòng một mục">${esc((v||[]).join("\n"))}</textarea>${s.up&&cfg.storageBucket?`<button type="button" class="b sm" data-upl="${path}" style="justify-self:start">+ Tải ảnh lên và thêm vào danh sách</button>`:""}`;
  else if(s.t==="sel") c=`<select ${P} data-t="text" ${s.re?"data-re":""}>${s.o.map(o=>{const ov=typeof o==="string"?o:o.v,ol=typeof o==="string"?o:o.l;return `<option value="${esc(ov)}"${ov===v?" selected":""}>${esc(ol)}</option>`}).join("")}</select>`;
  else if(s.t==="num") c=`<input ${P} data-t="num" type="number" min="0" max="100" value="${esc(v)}">`;
  else c=`<input ${P} data-t="text" type="${s.t==="date"?"date":"text"}" value="${esc(v)}">`;
  return `<label class="f ${s.w||""}"><span>${esc(s.l)}</span>${c}</label>`;
}
const grid=(base,specs)=>`<div class="grid">${specs.map(s=>fld(base?`${base}.${s.k}`:s.k,s)).join("")}</div>`;
const fs=(legend,body)=>`<fieldset><legend>${esc(legend)}</legend>${body}</fieldset>`;

/* generic list with add / move / duplicate / delete */
const MK=[[/quote\.polas$/,()=>({cap:"",img:""})],[/\.meta$/,()=>["",""]],[/sheets\.\d+\.rows$/,()=>["","",""]],[/\.skills$/,()=>["",80]],[/dossier\.rows$/,()=>["",""]],[/dossier\.sheets$/,()=>({tab:"Tab mới",label:"LABEL",year:"2026",title:"Tiêu đề",type:"text",body:[""]})],
 [/projects$/,()=>({id:"project-"+Date.now().toString(36),title:"Dự án mới",year:"2026",category:"WEBSITE",tagline:"",summary:"",source:"Figma",featured:false,gallery:[],tags:["HTML","CSS","JS"],demo:"",repo:"",metric:"",img:""})],
 [/workflow\.notes$/,()=>({n:"06",t:"Tiêu đề",s:"Phụ đề",b:"Nội dung",f:"TAG"})],[/milestones$/,()=>({date:new Date().toISOString().slice(0,10),title:"Mốc mới",note:"",caption:"",color:"yellow",img:""})],
 [/services$/,()=>({name:"Dịch vụ mới",color:"red",summary:"",checks:["",""],time:"",budget:""})],[/profile\.stats$/,()=>({n:"0",l:"Nhãn"})]];
const maker=p=>MK.find(([r])=>r.test(p))?.[1];
function list(path,item,title,addLabel="+ Thêm mục"){
  const arr=get(D,path)||[];
  return `<div>${arr.map((it,i)=>{const p=`${path}.${i}`;
    return `<details class="item" data-op="${p}"${S.open.has(p)?" open":""}><summary><b>${esc(title(it,i)||"(trống)")}</b><span class="act"><button type="button" data-a="up" data-p="${path}" data-i="${i}" aria-label="Lên">↑</button><button type="button" data-a="down" data-p="${path}" data-i="${i}" aria-label="Xuống">↓</button><button type="button" data-a="dup" data-p="${path}" data-i="${i}" aria-label="Nhân bản">⧉</button><button type="button" data-a="del" data-p="${path}" data-i="${i}" aria-label="Xoá">✕</button></span></summary><div class="grid">${item(it,p,i)}</div></details>`}).join("")}<button type="button" class="b" data-a="add" data-p="${path}">${addLabel}</button></div>`;
}
const cells=(labels,types=[])=>(it,p)=>labels.map((l,j)=>fld(`${p}.${j}`,T("",l,types[j]||"text"))).join("");

/* ---------- sections ---------- */
const COL=["red","kraft","tan","navy","pink"];
const SECTIONS=[
 {id:"profile",label:"Hồ sơ & thẻ",go:"#hero",html:()=>
  `<h2>Hồ sơ & thẻ ID</h2><p class="sub">Tên, giới thiệu, số liệu, thẻ ID và thông tin liên hệ.</p>`+
  fs("Thương hiệu",grid("profile",[T("name","Tên hiển thị"),T("brand","Tên thương hiệu (logo)"),T("role","Vai trò"),T("city","Địa điểm"),T("availability","Trạng thái nhận việc",  "text",{w:"w2"})]))+
  fs("Hero",grid("profile",[T("kicker","Dòng nhỏ trên tiêu đề","text",{w:"w2"}),T("sub","Dòng phụ dưới tên (mỗi dòng một dòng; bắt đầu bằng & để in nghiêng)","lines"),T("vertical","Chữ dọc bên trái"),T("stack","Công nghệ chính (hiện trong cửa sổ code ở hero)","lines")]))+
  fs("Hiệu ứng",`<div class="grid">${fld("settings.boot",T("boot","Màn hình khởi động kiểu terminal khi mở trang (chỉ hiện một lần mỗi phiên)","chk"))}${fld("settings.analytics",T("analytics","Bật thống kê truy cập ẩn danh (không cookie)","chk"))}${fld("settings.mascot",T("mascot","Hiện mascot ở góc trang (nhìn theo con trỏ, phản ứng khi bấm)","chk"))}${fld("settings.mascotSide",T("mascotSide","Vị trí mascot","sel",{o:[{v:"right",l:"Góc phải"},{v:"left",l:"Góc trái"}]}))}${fld("settings.vercelAnalytics",T("vercelAnalytics","Nạp Vercel Analytics (chỉ cần khi web chạy trên Vercel bằng tên miền riêng; *.vercel.app tự bật)","chk"))}</div>`)+
  fs("Giới thiệu",grid("profile",[T("bio","Tiểu sử ngắn","area",{w:"w2",r:4}),T("stamp","Tem đỏ (mỗi dòng một chữ)","lines"),T("tools","Công cụ","lines"),T("footerNote","Dòng ở chân trang","text",{w:"w2"})]))+
  fs("Số liệu",list("profile.stats",(it,p)=>grid(p,[T("n","Số"),T("l","Nhãn")]),it=>`${it.n} — ${it.l}`))+
  fs("Thẻ ID",grid("profile",[T("avatar","Ảnh đại diện","img",{w:"w2"}),T("cardTitle","Tiêu đề thẻ (2 dòng)","lines"),T("cardStudio","Dòng studio trên thẻ"),T("cardRole","Chức danh trên thẻ"),T("cardBased","Nơi ở trên thẻ"),T("cardExp","Kinh nghiệm trên thẻ"),T("cardPara","Đoạn nhỏ cuối thẻ","area",{w:"w2"}),T("cardId","Số thẻ"),T("cardNote","Ghi chú viết tay mặt sau"),T("cardBack","Danh sách ✓ mặt sau","lines",{w:"w2"})]))+
  fs("Liên hệ",grid("profile",[T("email","Email"),T("phone","Điện thoại"),T("zalo","Zalo / link"),T("socials","Mạng xã hội (mỗi dòng: Tên|URL)","lines")]))},
 {id:"dossier",label:"Hồ sơ folder",go:"#dossier",html:()=>
  `<h2>Hồ sơ folder</h2><p class="sub">Bìa folder đỏ và các trang bên trong (Tiểu sử, Kỹ năng, Kinh nghiệm…).</p>`+
  fs("Bìa",grid("dossier",[T("edition","Dòng edition"),T("no","Số hồ sơ"),T("title","Tiêu đề bìa (2 dòng)","lines"),T("photoCaption","Chú thích ảnh"),T("note","Ghi chú viết tay","area",{w:"w2"})])+`<p class="mono tiny">THÔNG TIN DƯỚI BÌA</p>`+list("dossier.rows",cells(["Nhãn","Giá trị"]),it=>it[0]))+
  fs("Các trang",list("dossier.sheets",(s,p)=>grid(p,[T("tab","Tên tab"),T("label","Nhãn trang"),T("year","Năm"),T("title","Tiêu đề trang"),T("type","Kiểu nội dung","sel",{o:["text","skills","timeline"],re:1})])+
    (s.type==="text"?grid(p,[T("name","Tên lớn (tuỳ chọn)"),T("role","Dòng vai trò"),T("body","Đoạn văn (mỗi dòng một đoạn)","lines",{w:"w2",r:5}),T("tags","Nhãn cuối trang (mỗi dòng một nhãn)","lines",{w:"w2"})])+`<div class="f w2"><span>Thông tin nhỏ (nhãn và giá trị)</span>${list(p+".meta",cells(["Nhãn","Giá trị"]),it=>it[0])}</div>`:
     s.type==="skills"?`<div class="f w2"><span>Kỹ năng (tên và %)</span>${list(p+".skills",cells(["Tên","%"],["text","num"]),it=>it[0])}</div>`:
     `<div class="f w2"><span>Mốc thời gian</span>${list(p+".rows",cells(["Thời gian","Chức danh","Mô tả"]),it=>it[1])}</div>`),s=>s.tab,"+ Thêm trang"))},
 {id:"projects",label:"Dự án",go:"#projects",html:()=>
  `<h2>Dự án & Live Demo</h2><p class="sub">3 dự án nổi bật hiện ở trên cùng, danh sách đầy đủ ở dưới. Lượt xem tăng mỗi khi khách mở Case Study hoặc bấm Live Demo.</p>`+
  fs("Chọn 3 dự án nổi bật",grid("settings",[T("featuredMode","Cách chọn","sel",{w:"w2",o:[{v:"views",l:"Nhiều lượt xem nhất (tự động)"},{v:"featured",l:"Tiêu biểu: dự án tôi đánh dấu (thiếu thì bù bằng nhiều lượt xem)"}]})]))+
  list("projects",(pr,p)=>grid(p,[T("title","Tên dự án"),T("year","Năm"),T("category","Danh mục"),T("source","Nguồn thiết kế","sel",{o:["Figma","Adobe XD","Ai","Photoshop","Khác"]}),T("tagline","Câu giới thiệu","text",{w:"w2"}),T("summary","Mô tả","area",{w:"w2"}),T("tags","Công nghệ (mỗi dòng một tag)","lines"),T("metric","Chỉ số nổi bật"),T("client","Khách hàng"),T("role","Vai trò của bạn"),T("demo","Live Demo URL","text",{w:"w2"}),T("repo","Repo / Case study URL","text",{w:"w2"}),T("img","Ảnh thumbnail","img",{w:"w2"}),T("gallery","Ảnh gallery trong Case Study (mỗi dòng một URL, ảnh đầu là ảnh chính)","lines",{w:"w2",r:4,up:true}),T("featured","Đánh dấu là dự án tiêu biểu","chk")]),pr=>`${pr.title} · ◉ ${VW[String(pr.id).replace(/[\/\s]/g,"_")]||0} lượt xem`,"+ Thêm dự án")},
 {id:"workflow",label:"Quy trình",go:"#desk",html:()=>
  `<h2>Bàn làm việc & quy trình</h2><p class="sub">Các tờ giấy note kéo thả được.</p>`+
  fs("Tiêu đề",grid("workflow",[T("title","Tiêu đề (2 dòng: dòng 1, dòng 2 nghiêng)","lines"),T("intro","Giới thiệu","area")]))+
  fs("Tờ note",list("workflow.notes",(n,p)=>grid(p,[T("n","Số"),T("t","Tiêu đề"),T("s","Phụ đề viết tay"),T("f","Tag chân"),T("b","Nội dung","area",{w:"w2"})]),n=>`${n.n} ${n.t}`,"+ Thêm note"))},
 {id:"milestones",label:"Nhật ký",go:"#log",html:()=>
  `<h2>Nhật ký & lịch</h2><p class="sub">Mỗi mốc hiện thành một polaroid ghim đinh trên ngày tương ứng.</p>`+
  list("milestones",(m,p)=>grid(p,[T("date","Ngày","date"),T("color","Màu polaroid","sel",{o:["blue","yellow"]}),T("title","Tiêu đề","text",{w:"w2"}),T("note","Ghi chú viết tay","text",{w:"w2"}),T("caption","Chú thích dưới ảnh"),T("img","Ảnh","img")]),m=>`${m.date} — ${m.title}`,"+ Thêm mốc")},
 {id:"services",label:"Dịch vụ",go:"#services",html:()=>
  `<h2>Dịch vụ (phòng ban)</h2><p class="sub">Mỗi dịch vụ là một tab folder có màu riêng.</p>`+
  list("services",(s,p)=>grid(p,[T("name","Tên dịch vụ"),T("color","Màu tab","sel",{o:COL}),T("summary","Mô tả","area",{w:"w2"}),T("checks","Hạng mục ✓ (mỗi dòng một mục)","lines",{w:"w2"}),T("time","Thời gian"),T("budget","Ngân sách"),T("cta","Chữ liên kết cuối panel (vd: Đặt lịch trao đổi →)","text",{w:"w2"})]),s=>s.name,"+ Thêm dịch vụ")},
 {id:"quote",label:"Trích dẫn & chân trang",go:"#quote",html:()=>
  `<h2>Trích dẫn & chân trang</h2><p class="sub">Câu trích lớn có polaroid, và phần chân trang đỏ.</p>`+
  fs("Trích dẫn",grid("quote",[T("kicker","Dòng nhỏ phía trên"),T("sign","Chữ ký"),T("title","Tiêu đề (2 dòng: dòng 1, dòng 2 nghiêng)","lines"),T("body","Đoạn văn","area",{w:"w2"})]))+
  fs("Polaroid (hiện tối đa 3)",list("quote.polas",(o,p)=>grid(p,[T("cap","Chú thích"),T("img","Ảnh","img")]),o=>o.cap,"+ Thêm polaroid"))+
  fs("Chân trang",grid("footer",[T("tagline","Dòng giới thiệu"),T("copy","Bản quyền"),T("vol","Dòng giữa"),T("credit","Dòng bên phải")]))},
 {id:"stats",label:"Thống kê",go:"#hero",html:()=>
  `<h2>Thống kê truy cập</h2><p class="sub">Người xem đến từ đâu, xem tới đâu, quan tâm dự án nào. Dữ liệu ẩn danh, không cookie, không lưu địa chỉ IP.</p>
  <div class="srow"><div class="seg" role="group" aria-label="Khoảng thời gian">${[7,30,90].map(d=>`<button type="button" data-sd="${d}" class="${d===STD?"on":""}">${d} ngày</button>`).join("")}</div><button type="button" class="b sm" id="stRefresh">Làm mới</button>
  <label class="chk2"><input type="checkbox" id="noTrack"${localStorage.getItem("noTrack")==="1"?" checked":""}> Không tính lượt truy cập từ trình duyệt này</label></div><div id="stBody"><p class="mono tiny">Đang tải…</p></div>`},
 {id:"seo",label:"SEO & chia sẻ",go:"#hero",html:()=>
  `<h2>SEO & chia sẻ</h2><p class="sub">Thông tin hiện trên Google và khi dán link vào Facebook, Zalo, Slack… Để trống ô nào thì dùng giá trị tự động từ hồ sơ.</p>`+
  fs("Tìm kiếm & chia sẻ",grid("seo",[T("title","Tiêu đề trang (nên dưới 60 ký tự)","text",{w:"w2"}),T("description","Mô tả (nên 120–160 ký tự)","area",{w:"w2",r:3}),T("url","Địa chỉ website chính thức (vd: https://ten-ban.vercel.app)","text",{w:"w2"}),T("image","Ảnh chia sẻ 1200×630 (để trống = og-image.png)","img",{w:"w2"})]))+
  `<p class="sub">Lưu ý: Facebook, Zalo và một số trình đọc link không chạy JavaScript, nên họ đọc thẻ trong <code>index.html</code>. Hãy thay <code>YOUR-DOMAIN.vercel.app</code> trong index.html, robots.txt, sitemap.xml (xem README). Google thì đọc được giá trị sửa ở đây.</p>`}
];

/* ---------- UI plumbing ---------- */
const toast=(t,err)=>{const e=$("#toast");e.textContent=t;e.className="toast show"+(err?" err":"");clearTimeout(toast.t);toast.t=setTimeout(()=>e.className="toast",2800)};
function status(){const s=$("#st");s.textContent=dirty?"● Chưa lưu":"✓ Đã lưu";s.className="st"+(dirty?" dirty":"")}
function render(){
  $("#nav").innerHTML=SECTIONS.map(s=>`<button data-s="${s.id}" class="${s.id===sec?"on":""}">${s.label}</button>`).join("");
  $("#main").innerHTML=SECTIONS.find(s=>s.id===sec).html();
  if(sec==="stats") loadStats();
}
function pv(msg){ if(pvReady) $("#pv").contentWindow.postMessage(msg,location.origin) }
const pushPreview=()=>pv({type:"portfolio-preview",data:D});
function changed(){dirty=true;status();try{localStorage.setItem(DRAFT,JSON.stringify(D))}catch{}clearTimeout(tmr);tmr=setTimeout(pushPreview,200)}
addEventListener("message",e=>{if(e.origin===location.origin&&e.data?.type==="preview-ready"){pvReady=true;pushPreview();pv({type:"goto",id:SECTIONS.find(s=>s.id===sec).go})}});
addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});

const main=$("#main");
main.addEventListener("input",e=>{const el=e.target.closest("[data-p]");if(!el) return;
  const t=el.dataset.t; let v=el.value;
  if(t==="bool") v=el.checked; if(t==="lines") v=v.split("\n").map(x=>x.trim()).filter(Boolean); if(t==="num") v=Number(v)||0;
  set(D,el.dataset.p,v); const th=el.closest(".imgf")?.querySelector(".th"); if(th) th.style.backgroundImage=`url('${v}')`;
  changed()});
main.addEventListener("change",e=>{if(e.target.matches("[data-re]")) render()});
main.addEventListener("toggle",e=>{const d=e.target;if(d.dataset?.op){d.open?S.open.add(d.dataset.op):S.open.delete(d.dataset.op)}},true);
main.addEventListener("click",async e=>{
  const up=e.target.closest("[data-up]"); if(up){upload(up.dataset.up);return}
  const upl=e.target.closest("[data-upl]"); if(upl){upload(upl.dataset.upl,true);return}
  const b=e.target.closest("[data-a]"); if(!b) return; e.preventDefault(); e.stopPropagation();
  const a=b.dataset.a, path=b.dataset.p, i=+b.dataset.i, arr=get(D,path)||(set(D,path,[]),get(D,path));
  if(a==="add"){const mk=maker(path); arr.push(mk?mk():""); S.open.add(`${path}.${arr.length-1}`)}
  if(a==="del"){if(!confirm("Xoá mục này?")) return; arr.splice(i,1); S.open.clear()}
  if(a==="dup"){const cp=clone(arr[i]); if(cp&&cp.id) cp.id=cp.id+"-"+Date.now().toString(36); arr.splice(i+1,0,cp); S.open.clear()}
  if(a==="up"&&i>0){[arr[i-1],arr[i]]=[arr[i],arr[i-1]]; S.open.clear()}
  if(a==="down"&&i<arr.length-1){[arr[i+1],arr[i]]=[arr[i],arr[i+1]]; S.open.clear()}
  const sc=main.scrollTop; render(); main.scrollTop=sc; changed();
});
$("#nav").addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(!b) return; sec=b.dataset.s; render(); main.scrollTop=0; pv({type:"goto",id:SECTIONS.find(s=>s.id===sec).go})});

/* ---------- analytics dashboard ---------- */
const nf=n=>Number(n||0).toLocaleString("vi-VN"), pc=(a,b)=>b?Math.round(a/b*100)+"%":"–";
const bars=(rows,total,color,rel)=>{ const mx=Math.max(1,...rows.map(r=>r[1])); return rows.length?rows.map(([l,v])=>`<div class="brow"><span>${esc(l)}</span><div class="pbar"><i style="width:${total?Math.max(2,v/(rel?mx:total)*100):0}%;${color?`background:${color}`:""}"></i></div><b>${nf(v)} <small>${pc(v,total)}</small></b></div>`).join(""):'<p class="mono tiny">Chưa có dữ liệu.</p>' };
async function loadStats(){
  const box=$("#stBody"); if(!box) return;
  const start=dayKey(Date.now()-(STD-1)*864e5); let daily={}, proj={}, note="";
  try{
    if(fb?.auth.currentUser){
      const q=fb.fs.query(fb.fs.collection(fb.db,"stats"),fb.fs.where(fb.fs.documentId(),">=",start));
      (await fb.fs.getDocs(q)).forEach(d=>{daily[d.id]=d.data()}); (await fb.fs.getDocs(fb.fs.collection(fb.db,"projectViews"))).forEach(d=>{proj[d.id]=d.data()});
    } else if(!cfg.apiKey){
      const s=JSON.parse(localStorage.getItem(LOCAL_KEY)||"{}"); Object.entries(s.daily||{}).forEach(([k,v])=>{ if(k>=start) daily[k]=v }); proj=s.proj||{};
      note="Chưa cấu hình Firebase: đang hiện số liệu lưu trong trình duyệt này (chỉ để xem thử). Cấu hình Firebase để gom dữ liệu của mọi người xem.";
    } else { box.innerHTML='<p class="msg">Hãy đăng nhập để xem thống kê.</p>'; return }
  }catch(err){ box.innerHTML=`<p class="msg">Không đọc được thống kê (${esc(err.code||err.message)}). Kiểm tra Firestore rules cho collection <code>stats</code>.</p>`; return }
  const days=Array.from({length:STD},(_,i)=>dayKey(Date.now()-(STD-1-i)*864e5)), sum=k=>days.reduce((t,d)=>t+(daily[d]?.[k]||0),0);
  const visits=sum("visits"), uniq=sum("uniques"), cases=sum("act_case"), demos=sum("act_demo"), talk=sum("act_contact")+sum("act_copy")+sum("act_mailbox");
  const kpi=(l,v,s="")=>`<div class="kpi"><small>${l}</small><b>${nf(v)}</b><em>${s}</em></div>`;
  const vis=days.map(d=>daily[d]?.visits||0), un=days.map(d=>daily[d]?.uniques||0), max=Math.max(1,...vis), W=680,H=170,pad=26,bw=(W-pad*2)/days.length;
  const chart=`<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Lượt truy cập theo ngày">${[0,.5,1].map(f=>`<line x1="${pad}" x2="${W-pad}" y1="${H-24-(H-44)*f}" y2="${H-24-(H-44)*f}" stroke="rgba(20,40,75,.12)"/>`).join("")}
    ${vis.map((v,i)=>{const h=(H-44)*v/max, x=pad+i*bw+bw*.12, w=Math.max(2,bw*.76); return `<rect x="${x}" y="${H-24-h}" width="${w}" height="${Math.max(h,v?2:0)}" rx="2" fill="#14284B" opacity=".88"><title>${days[i]}: ${v} lượt truy cập, ${un[i]} khách duy nhất</title></rect><rect x="${x+w*.28}" y="${H-24-(H-44)*un[i]/max}" width="${w*.44}" height="${(H-44)*un[i]/max}" rx="1" fill="#A81E2A"/>`}).join("")}
    <text x="${pad}" y="${H-6}" font-size="10" fill="#14284B" opacity=".6">${days[0].slice(5)}</text><text x="${W-pad}" y="${H-6}" font-size="10" text-anchor="end" fill="#14284B" opacity=".6">${days[days.length-1].slice(5)}</text><text x="${pad}" y="12" font-size="10" fill="#14284B" opacity=".6">tối đa ${max}/ngày</text></svg>`;
  const srcRows=SRC.map(s=>[SRC_LABEL[s],sum("src_"+s)]).filter(r=>r[1]).sort((a,b)=>b[1]-a[1]), srcTot=srcRows.reduce((t,r)=>t+r[1],0);
  const devRows=DEV.map(s=>[DEV_LABEL[s],sum("dev_"+s)]).filter(r=>r[1]), devTot=devRows.reduce((t,r)=>t+r[1],0);
  const langRows=LANG.map(s=>[LANG_LABEL[s],sum("lang_"+s)]).filter(r=>r[1]), langTot=langRows.reduce((t,r)=>t+r[1],0);
  const secRows=SECS.map(s=>[SEC_LABEL[s],sum("sec_"+s)]);
  const key=p=>String(p.id).replace(/[\/\s]/g,"_");
  const prows=D.projects.map(p=>{const f=proj[key(p)]||{}, top=SRC.map(s=>[s,f["src_"+s]||0]).sort((a,b)=>b[1]-a[1])[0], dv=(f.dev_desktop||0)+(f.dev_tablet||0)+(f.dev_mobile||0);
    return {t:p.title,v:f.views||0,d:f.demo||0,r:f.repo||0,top:top&&top[1]?SRC_LABEL[top[0]]:"–",m:pc(f.dev_mobile||0,dv)}}).sort((a,b)=>b.v-a.v);
  const ins=[]; if(srcRows[0]) ins.push(`Nguồn nhiều nhất: <b>${esc(srcRows[0][0])}</b> (${pc(srcRows[0][1],srcTot)} lượt truy cập).`);
  if(prows[0]?.v) ins.push(`Dự án được xem nhiều nhất: <b>${esc(prows[0].t)}</b> với ${nf(prows[0].v)} lượt xem${prows[0].d?`, ${nf(prows[0].d)} lần bấm Live Demo`:""}.`);
  if(visits) ins.push(`${pc(sum("sec_projects"),visits)} người đã cuộn tới mục Dự án, ${pc(sum("sec_contact"),visits)} tới mục Liên hệ, và ${pc(talk,visits)} có thao tác liên hệ.`);
  box.innerHTML=`${note?`<p class="banner">${note}</p>`:""}
  <div class="kpis">${kpi("Lượt truy cập",visits,`${STD} ngày qua`)}${kpi("Khách duy nhất",uniq,"theo từng ngày")}${kpi("Mở case study",cases)}${kpi("Bấm Live Demo",demos,pc(demos,cases)+" so với case study")}${kpi("Thao tác liên hệ",talk,"email, sao chép, hộp thư")}</div>
  ${ins.length?`<ul class="insights">${ins.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}
  <fieldset><legend>Lượt truy cập theo ngày <span class="lg"><i style="background:#14284B"></i>truy cập <i style="background:#A81E2A"></i>duy nhất</span></legend>${visits?chart:'<p class="mono tiny">Chưa có lượt truy cập nào trong khoảng này.</p>'}</fieldset>
  <div class="two"><fieldset><legend>Nguồn truy cập</legend>${bars(srcRows,srcTot,"",true)}</fieldset><fieldset><legend>Thiết bị</legend>${bars(devRows,devTot,"#2B4FBF",true)}<legend class="l2">Ngôn ngữ</legend>${bars(langRows,langTot,"#10B981",true)}</fieldset></div>
  <fieldset><legend>Cuộn tới đâu <span class="lg">số người đã xem từng mục</span></legend>${bars(secRows,visits,"#A81E2A")}</fieldset>
  <fieldset><legend>Dự án <span class="lg">tính từ trước tới nay</span></legend><div class="tw"><table class="tbl"><thead><tr><th>Dự án</th><th>Xem</th><th>Demo</th><th>Repo</th><th>Demo/Xem</th><th>Nguồn chính</th><th>Điện thoại</th></tr></thead><tbody>${prows.map(r=>`<tr><td>${esc(r.t)}</td><td>${nf(r.v)}</td><td>${nf(r.d)}</td><td>${nf(r.r)}</td><td>${pc(r.d,r.v)}</td><td>${esc(r.top)}</td><td>${r.m}</td></tr>`).join("")}</tbody></table></div></fieldset>
  <p class="sub">Quốc gia, trình duyệt và trang xem nhiều: xem trong <b>Vercel Analytics</b> (Dashboard → dự án → Analytics, cần bật trước). Mẹo gắn nguồn: thêm <code>?utm_source=zalo</code> (hoặc facebook, linkedin, cv…) vào link bạn đăng.</p>`;
}
main.addEventListener("click",e=>{ const r=e.target.closest("[data-sd]"); if(r){ STD=+r.dataset.sd; render(); return } if(e.target.closest("#stRefresh")) loadStats() });
main.addEventListener("change",e=>{ if(e.target.id==="noTrack"){ e.target.checked?localStorage.setItem("noTrack","1"):localStorage.removeItem("noTrack"); toast(e.target.checked?"Trình duyệt này sẽ không bị tính vào thống kê.":"Trình duyệt này sẽ được tính vào thống kê.") } });

/* ---------- image upload (needs storageBucket in firebase-config.js) ---------- */
function upload(path,append){
  if(!fb?.storage||!fb.auth.currentUser) return toast("Cần đăng nhập Firebase và cấu hình storageBucket.",1);
  const f=document.createElement("input"); f.type="file"; f.accept="image/*";
  f.onchange=async()=>{const file=f.files[0]; if(!file) return; if(file.size>5*1024*1024) return toast("Ảnh tối đa 5MB.",1);
    try{toast("Đang tải ảnh lên…"); const r=fb.st.ref(fb.storage,`uploads/${Date.now()}-${file.name.replace(/[^\w.-]/g,"_")}`);
      await fb.st.uploadBytes(r,file); {const url=await fb.st.getDownloadURL(r); set(D,path,append?[...(get(D,path)||[]),url]:url)} const sc=main.scrollTop; render(); main.scrollTop=sc; changed(); toast("Đã tải ảnh lên.")}
    catch(err){toast("Tải ảnh thất bại: "+(err.code||err.message),1)}};
  f.click();
}

/* ---------- Firebase ---------- */
async function initFirebase(){
  const V="https://www.gstatic.com/firebasejs/10.12.2/";
  const [{initializeApp},fsx,au]=await Promise.all([import(V+"firebase-app.js"),import(V+"firebase-firestore.js"),import(V+"firebase-auth.js")]);
  const app=initializeApp(cfg); fb={fs:fsx,au,db:fsx.getFirestore(app),auth:au.getAuth(app)}; fb.ref=fsx.doc(fb.db,"portfolio","main");
  if(cfg.storageBucket){const st=await import(V+"firebase-storage.js"); fb.st=st; fb.storage=st.getStorage(app)}
}
async function loadRemote(){
  try{const sn=await fb.fs.getDocs(fb.fs.collection(fb.db,"projectViews")); sn.forEach(d=>{VW[d.id]=d.data().views||0})}catch{}
  try{const s=await fb.fs.getDoc(fb.ref); if(s.exists()) D={...clone(fallback),...s.data()}}catch(err){toast("Không đọc được Firestore: "+(err.code||""),1)}
}
function enter(){
  try{ if(localStorage.getItem("noTrack")===null) localStorage.setItem("noTrack","1") }catch{}
  $("#login").hidden=true; $("#app").hidden=false; render(); status();
  $("#pv").src="./?preview=1";
  let draft=null; try{draft=JSON.parse(localStorage.getItem(DRAFT)||"null")}catch{}
  if(draft&&JSON.stringify(draft)!==JSON.stringify(D)&&confirm("Có bản nháp chưa lưu trên máy này. Khôi phục?")){D=draft;dirty=true;render();status()}
}
async function boot(){
  if(!cfg.apiKey){ $("#banner").hidden=false; $("#banner").textContent="Chưa cấu hình Firebase (firebase-config.js): bạn vẫn sửa và xem thử được, dùng “Xuất JSON” để lưu. Điền cấu hình để lưu thẳng lên Firestore."; $("#bSave").hidden=true; enter(); return }
  try{await initFirebase()}catch{ $("#login").hidden=false; $("#lmsg").textContent="Không tải được Firebase SDK. Kiểm tra kết nối mạng."; return }
  fb.au.onAuthStateChanged(fb.auth,async u=>{
    if(!u){$("#app").hidden=true;$("#login").hidden=false;return}
    $("#who").textContent=u.email; $("#bOut").hidden=false; await loadRemote(); enter()});
}
$("#lf").onsubmit=async e=>{e.preventDefault(); $("#lmsg").textContent="";
  try{await fb.au.signInWithEmailAndPassword(fb.auth,$("#em").value,$("#pw").value)}catch(err){$("#lmsg").textContent=({"auth/invalid-credential":"Sai email hoặc mật khẩu.","auth/too-many-requests":"Thử quá nhiều lần, vui lòng đợi."})[err.code]||"Đăng nhập thất bại: "+err.code}};
$("#bOut").onclick=()=>fb.au.signOut(fb.auth);
$("#bSave").onclick=async()=>{ if(!fb?.auth.currentUser) return toast("Bạn cần đăng nhập.",1);
  try{await fb.fs.setDoc(fb.ref,D); dirty=false; localStorage.removeItem(DRAFT); status(); toast("Đã lưu. Trang công khai đã cập nhật.")}catch(err){toast(err.code==="permission-denied"?"Không có quyền ghi: kiểm tra Firestore rules.":"Lưu thất bại: "+(err.code||err.message),1)}};
$("#bPv").onclick=()=>{const w=$(".wrap"),h=w.classList.toggle("nopv"); $("#bPv").textContent=h?"Hiện xem thử":"Ẩn xem thử"};
$("#bExp").onclick=()=>{const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:"application/json"})); a.download="portfolio-data.json"; a.click(); URL.revokeObjectURL(a.href)};
$("#bImp").onclick=()=>{const f=document.createElement("input"); f.type="file"; f.accept="application/json"; f.onchange=async()=>{try{D={...clone(fallback),...JSON.parse(await f.files[0].text())}; render(); changed(); toast("Đã nhập JSON.")}catch{toast("File JSON không hợp lệ.",1)}}; f.click()};
$("#bRst").onclick=()=>{if(confirm("Đặt lại toàn bộ về dữ liệu mặc định? (chưa lưu lên Firebase cho đến khi bạn bấm Lưu)")){D=clone(fallback);S.open.clear();render();changed()}};
boot();
