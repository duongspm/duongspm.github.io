// Local fallback dataset. Firestore doc `portfolio/main` mirrors this exact shape.
export default {
  profile:{name:"Dươngg Coder",brand:"dươngg",role:"FRONTEND DEVELOPER & UI SLICER",stack:["HTML5","CSS3/SCSS","Vanilla JS"],kicker:"FILE 001 / IDENTITY — FRONTEND DEVELOPER & UI SLICER",sub:["FRONTEND DEVELOPER","& UI SLICER."],vertical:"THE CREATIVE FILES — VOL.01 — ARCHIVE 2023/2026",
    cardTitle:["DEV","ID CARD"],cardStudio:"DƯƠNGG CODER STUDIO · VN",cardRole:"Frontend Dev",cardBased:"Việt Nam",cardExp:"5+ năm",cardPara:"THE HOLDER OF THIS CARD IS A CERTIFIED FRONTEND CRAFTSMAN OF THE CREATIVE FILES.",cardId:"0526",city:"VIỆT NAM",availability:"AVAILABLE FOR WORK · từ T12",
    bio:"Mình biến file thiết kế Figma, Adobe XD, Illustrator và Photoshop thành trang web chuẩn từng pixel, mượt và responsive — bằng HTML5, CSS3/SCSS và Vanilla JS. Làm việc hằng ngày với VS Code.",
    stamp:["FRONTEND","PIXEL-PERFECT","MOTION"],
    stats:[{n:"5+",l:"Năm kinh nghiệm"},{n:"60+",l:"Trang đã dựng"},{n:"30+",l:"Khách hàng"}],
    avatar:"https://duongspm.github.io/avt.png",tools:["VS Code","Figma","Adobe XD","Ai","Photoshop"],
    cardBack:["Pixel-perfect slicing","Vanilla JS & GSAP","Responsive mọi màn hình","Giao hàng đúng hẹn"],
    email:"hello@example.com",phone:"0900 000 000",zalo:"zalo.me/0900000000",
    socials:["Website|#","GitHub|https://github.com/","Behance|https://www.behance.net/","LinkedIn|https://www.linkedin.com/"],footerNote:"Frontend Developer & Motion"},
  dossier:{edition:"EDITION 01: DƯƠNGG CODER",no:"N° 002",title:["behind","the code"],
    rows:[["DESIGNER","DƯƠNGG CODER"],["BASED","VIỆT NAM"],["FIELD","FRONTEND DEVELOPER & UI SLICER"]],
    photoCaption:"góc làm việc, 2026",note:"← đây là mình\nmột buổi sáng thứ Hai",
    sheets:[
      {tab:"Tiểu sử",label:"BIOGRAPHY",year:"VIỆT NAM",name:"Dươngg Coder",role:"Frontend Developer & UI Slicer",meta:[["BASED","Việt Nam"],["EXP.","5+ năm"]],tags:["HTML5","CSS3/SCSS","Vanilla JS","Figma → Code"],title:"Mình là ai",type:"text",body:["Người thích chuyển động nhỏ mà tinh tế, và code gọn đến mức đồng đội đọc là hiểu.","Làm việc chủ yếu với HTML, CSS, JavaScript thuần, không bundler — nhẹ, nhanh, dễ bàn giao."]},
      {tab:"Kỹ năng",label:"SKILLS",year:"2026",title:"Công cụ",type:"skills",skills:[["HTML / CSS / SCSS",95],["Vanilla JavaScript",88],["GSAP · Lenis · Three.js",82],["Figma / XD → Code",92],["Photoshop / Illustrator",80]]},
      {tab:"Kinh nghiệm",label:"EXPERIENCE",year:"2024",title:"Đã đi qua",type:"timeline",rows:[
        ["2024 — nay","Freelance Frontend","Landing page, website doanh nghiệp, giao diện giáo dục trẻ nhỏ"],
        ["2022 — 2024","Frontend Developer","Dựng giao diện từ Figma/XD cho nhiều dự án khách hàng"],
        ["2020 — 2022","Web Slicer","Cắt giao diện từ Photoshop/Ai, chuẩn hoá HTML/CSS"],
        ["2016 — 2020","Học & tự học","Nền tảng thiết kế và lập trình web"]]}]},
  quote:{kicker:"FILE 007 / PERSONAL NOTES",title:["CLEAN CODE IS","good design."],body:"Mình không bắt đầu bằng thư viện. Mình bắt đầu bằng câu hỏi: người dùng sẽ cảm thấy gì khi trang này mở ra mà không ai giải thích?",sign:"Dươngg Coder",
    polas:[{cap:"06:10 — quán cà phê quen",img:""},{cap:"bản in thử thứ 7",img:""},{cap:"bàn số 4",img:""}]},
  footer:{tagline:"Frontend Developer & UI Slicer — Việt Nam",copy:"© DƯƠNGG CODER",vol:"THE CREATIVE FILES — VOL.01",credit:"Vercel + Firebase · thống kê ẩn danh, không cookie"},
  seo:{title:"",description:"",url:"",image:""},
  settings:{featuredMode:"views",boot:true,analytics:true,vercelAnalytics:false,mascot:true,mascotSide:"right"},
  projects:[
    {id:"lac-viet",client:"Lạc Việt Heritage Tea",role:"Dựng giao diện & motion",featured:true,title:"Lạc Việt",year:"2025",category:"WEBSITE VĂN HOÁ",tagline:"Quà tặng trà mang hoa văn trống đồng",summary:"Website giới thiệu thương hiệu với cuộn mượt và chuyển cảnh theo từng khu vực.",source:"Figma",tags:["HTML","SCSS","GSAP"],demo:"https://example.vercel.app",repo:"#",metric:"Tải dưới 1,2s",img:""},
    {id:"may-coffee",featured:true,title:"Mây Coffee",year:"2024",category:"LANDING PAGE",tagline:"Một ly cà phê trên mây",summary:"Landing page quán cà phê, menu lọc theo loại đồ uống.",source:"Adobe XD",tags:["HTML","CSS","JS"],demo:"https://example.vercel.app",repo:"#",metric:"Mobile 98/100",img:""},
    {id:"form",featured:true,title:"Form",year:"2024",category:"EDITORIAL",tagline:"Kiến trúc sống cùng thiên nhiên",summary:"Trang tạp chí kiến trúc với gallery lật trang.",source:"Photoshop",tags:["HTML","Swiper"],demo:"https://example.vercel.app",repo:"#",metric:"12 mẫu layout",img:""},
    {id:"echo",title:"Echo",year:"2025",category:"ÂM NHẠC",tagline:"Sóng âm trên trang web",summary:"Giao diện nghe nhạc với đường sóng SVG tương tác.",source:"Ai",tags:["SVG","JS"],demo:"https://example.vercel.app",repo:"#",metric:"60fps",img:""},
    {id:"mono",title:"Mono",year:"2023",category:"PORTFOLIO",tagline:"Đơn sắc, nhiều chi tiết",summary:"Portfolio đơn sắc tập trung vào typography.",source:"Figma",tags:["HTML","CSS"],demo:"https://example.vercel.app",repo:"#",metric:"Lighthouse 100",img:""},
    {id:"noise",title:"Noise",year:"2026",category:"THỬ NGHIỆM",tagline:"Experimental art direction",summary:"Thử nghiệm WebGL với Three.js và nhiễu hạt.",source:"Ai",tags:["Three.js","GLSL"],demo:"https://example.vercel.app",repo:"#",metric:"WebGL",img:""}],
  workflow:{title:["DOCUMENTED","ideas."],intro:"Các bước mình đi cùng mọi dự án. Giấy trên bàn kéo qua lại được — cứ sắp xếp lại theo cách của bạn.",notes:[
    {n:"01",t:"Inspect",s:"Đọc file thiết kế",b:"Đo khoảng cách, font, lưới trong Figma/XD trước khi viết dòng đầu.",f:"FIGMA · XD · AUDIT"},
    {n:"02",t:"Semantic",s:"HTML đúng nghĩa",b:"Cấu trúc đúng thẻ, dễ đọc cho người và máy.",f:"HTML5 · A11Y"},
    {n:"03",t:"Modular",s:"CSS theo module",b:"Biến màu, spacing thành token, chia module nhỏ.",f:"SCSS · TOKENS"},
    {n:"04",t:"Motion",s:"JS & chuyển động",b:"Tương tác nhẹ, không bundler, tôn trọng reduced motion.",f:"GSAP · LENIS"},
    {n:"05",t:"Ship",s:"Tối ưu & bàn giao",b:"Nén ảnh, kiểm tra Lighthouse, đẩy lên Vercel.",f:"VERCEL · FIREBASE"}]},
  milestones:[
    {date:"2026-09-07",title:"Ngày đầu làm dự án mới",note:"học được cách làm nhanh mà không ẩu",caption:"ngày đầu đi làm",color:"blue",img:""},
    {date:"2026-09-18",title:"Ra mắt Urban Pulse",note:"hero Three.js và trang admin",caption:"ảnh thẻ nhân viên",color:"yellow",img:""},
    {date:"2026-10-08",title:"Bản đồ Kanto xong",note:"click vùng là hiện danh sách",caption:"bản đồ",color:"yellow",img:""},
    {date:"2026-11-12",title:"SMTS: xong MV intro",note:"scene 1 và 2 chạy mượt, đã bàn giao",caption:"MV intro",color:"blue",img:""},
    {date:"2026-11-19",title:"Fancybox 5 refactor",note:"gallery gọn hơn nhiều",caption:"gallery",color:"yellow",img:""}],
  services:[
    {name:"Figma/XD to HTML",color:"red",summary:"Dựng giao diện đẹp trên file, đẹp cả khi ra trình duyệt. Mình làm từ cấu trúc HTML đến CSS chuẩn token.",checks:["Chuẩn pixel","Semantic HTML","Design token","Bàn giao sạch"],time:"3–5 ngày/trang",budget:"Từ 1.500.000đ"},
    {name:"Ps/Ai to Web",color:"kraft",summary:"Cắt ảnh tối ưu, xuất SVG từ Illustrator, giữ nguyên chất liệu thiết kế.",checks:["Cắt ảnh tối ưu","SVG từ Ai","Retina-ready","Nén nhẹ"],time:"3–6 ngày/trang",budget:"Từ 1.200.000đ"},
    {name:"Interactive JS & Motion",color:"tan",summary:"Cuộn mượt, chuyển cảnh, micro-interaction bằng GSAP và Lenis.",checks:["GSAP / Lenis","Scroll story","Micro-interaction","Reduced motion"],time:"Theo phạm vi",budget:"Báo giá theo brief"},
    {name:"Responsive & Refactor",color:"navy",summary:"Sửa tràn ngang, SCSS hoá, dọn code cũ cho dễ bảo trì.",checks:["Sửa tràn ngang","SCSS hoá","Dọn code cũ","Test đa thiết bị"],time:"1–3 ngày",budget:"Từ 800.000đ"},
    {name:"Landing Page Trọn Gói",color:"pink",summary:"Từ file thiết kế đến deploy: form liên hệ, Firebase, Vercel.",checks:["Dựng trọn gói","Form liên hệ","Vercel + Firebase","Hướng dẫn chỉnh sửa"],time:"5–7 ngày",budget:"Từ 3.000.000đ"}]
};
