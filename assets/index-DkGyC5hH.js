(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const h of r.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&i(h)}).observe(document,{childList:!0,subtree:!0});function a(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=a(s);fetch(s.href,r)}})();const M=[{index:0,plateStart:0,platePeakStart:0,platePeakEnd:.11,plateEnd:.18,overlayStart:0,overlayEnd:.105,glowHex:"#d97745",elevationM:0,panX:0,panY:0},{index:1,plateStart:.11,platePeakStart:.18,platePeakEnd:.28,plateEnd:.35,overlayStart:.145,overlayEnd:.285,glowHex:"#c8683c",elevationM:1.8,panX:-12,panY:6},{index:2,plateStart:.28,platePeakStart:.35,platePeakEnd:.45,plateEnd:.52,overlayStart:.32,overlayEnd:.46,glowHex:"#94a3b8",elevationM:3.6,panX:10,panY:-8},{index:3,plateStart:.45,platePeakStart:.52,platePeakEnd:.62,plateEnd:.69,overlayStart:.495,overlayEnd:.635,glowHex:"#a8c7ff",elevationM:5.8,panX:-10,panY:-4},{index:4,plateStart:.62,platePeakStart:.69,platePeakEnd:.79,plateEnd:.87,overlayStart:.67,overlayEnd:.805,glowHex:"#d9a77e",elevationM:7.4,panX:8,panY:4},{index:5,plateStart:.79,platePeakStart:.87,platePeakEnd:1,plateEnd:1,overlayStart:.855,overlayEnd:1.01,glowHex:"#f2b872",elevationM:7.4,panX:0,panY:0}];function L(e){return Math.max(0,Math.min(1,e))}function E(e,t,a){if(t===e)return a>=t?1:0;const i=L((a-e)/(t-e));return i*i*(3-2*i)}class pe{wrapper;plates;onUpdate;reducedMotion;targetProgress=0;currentProgress=0;rafId=null;isActive=!0;lastGlow="";lastSnapshotKey="";observer=null;constructor(t,a,i){this.wrapper=t,this.plates=a,this.onUpdate=i,this.reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches,this.targetProgress=this.readScrollProgress(),this.currentProgress=this.targetProgress,this.applyFrame(this.currentProgress),window.addEventListener("scroll",this.handleScroll,{passive:!0}),window.addEventListener("resize",this.handleScroll,{passive:!0}),this.observer=new IntersectionObserver(s=>{const r=s.some(h=>h.isIntersecting);this.setActive(r)},{threshold:.01}),this.observer.observe(this.wrapper)}setActive(t){this.isActive=t,t?this.schedule():this.rafId!==null&&(window.cancelAnimationFrame(this.rafId),this.rafId=null)}jumpToProgress(t){const a=L(t),i=Math.max(0,this.wrapper.offsetHeight-window.innerHeight);window.scrollTo({top:a*i,behavior:this.reducedMotion?"auto":"smooth"})}dispose(){window.removeEventListener("scroll",this.handleScroll),window.removeEventListener("resize",this.handleScroll),this.observer?.disconnect(),this.rafId!==null&&(window.cancelAnimationFrame(this.rafId),this.rafId=null)}handleScroll=()=>{this.targetProgress=this.readScrollProgress(),this.isActive&&this.schedule()};readScrollProgress(){const t=this.wrapper.getBoundingClientRect(),a=Math.max(1,this.wrapper.offsetHeight-window.innerHeight);return L(-t.top/a)}schedule(){this.rafId!==null||!this.isActive||(this.rafId=window.requestAnimationFrame(this.tick))}tick=()=>{if(this.rafId=null,!this.isActive)return;const t=this.targetProgress-this.currentProgress;this.reducedMotion||Math.abs(t)<4e-4?this.currentProgress=this.targetProgress:this.currentProgress+=t*.14,this.applyFrame(this.currentProgress),Math.abs(this.targetProgress-this.currentProgress)>=4e-4&&this.schedule()};applyFrame(t){let a=0,i=-1;for(let d=0;d<this.plates.length;d+=1){const c=M[d],y=this.plates[d];if(!c||!y)continue;let b=0;if(d===0)b=t<=c.platePeakEnd?1:1-E(c.platePeakEnd,c.plateEnd,t);else if(d===this.plates.length-1)b=t>=c.platePeakStart?1:E(c.plateStart,c.platePeakStart,t);else if(t>=c.plateStart&&t<=c.plateEnd){const C=E(c.plateStart,c.platePeakStart,t),F=1-E(c.platePeakEnd,c.plateEnd,t);b=Math.min(C,F)}b>i&&(i=b,a=d);const ce=Math.max(.01,c.plateEnd-c.plateStart),T=L((t-c.plateStart)/ce);if(this.reducedMotion)y.style.opacity=b.toFixed(4),y.style.transform="scale(1)";else{const C=1+T*.075,F=(T-.5)*c.panX,de=(T-.5)*c.panY;y.style.opacity=b.toFixed(4),y.style.transform=`translate3d(${F.toFixed(2)}px, ${de.toFixed(2)}px, 0) scale(${C.toFixed(4)})`}y.style.visibility=b>.002?"visible":"hidden"}const s=M[a]??M[0];this.lastGlow!==s.glowHex&&(this.lastGlow=s.glowHex,this.wrapper.style.setProperty("--story-glow",s.glowHex));let r=-1;for(const d of M)if(t>=d.overlayStart&&t<=d.overlayEnd){r=d.index;break}const h=Math.min(7.4,Math.max(0,E(.08,.78,t)*7.4)),v=`${Math.round(t*200)}:${a}:${r}`;v!==this.lastSnapshotKey&&(this.lastSnapshotKey=v,this.onUpdate?.({progress:t,activePlateIndex:a,activeOverlayIndex:r,elevationM:h}))}}function N(e,t,a){return Math.min(a,Math.max(t,e))}function me(e=".glass-card"){const t=window.matchMedia("(pointer: fine)").matches,a=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(!t||a)return()=>{};let i=null;const s=r=>{if(r.pointerType==="touch")return;const h=r.target;if(!(h instanceof Element))return;const v=h.closest(e);if(!v){i&&(i.style.removeProperty("--mx"),i.style.removeProperty("--my"),i=null);return}i&&i!==v&&(i.style.removeProperty("--mx"),i.style.removeProperty("--my")),i=v;const d=v.getBoundingClientRect();if(d.width<=0||d.height<=0)return;const c=N((r.clientX-d.left)/d.width*100,0,100),y=N((r.clientY-d.top)/d.height*100,0,100);v.style.setProperty("--mx",`${c.toFixed(1)}%`),v.style.setProperty("--my",`${y.toFixed(1)}%`)};return window.addEventListener("pointermove",s,{passive:!0}),()=>{window.removeEventListener("pointermove",s),i&&(i.style.removeProperty("--mx"),i.style.removeProperty("--my"),i=null)}}const ue=[{id:"all",label:"Tümü"},{id:"konut",label:"Konut"},{id:"otel",label:"Otel"},{id:"diger",label:"Diğer"}],q=[{id:"hilal-koyu-butik-otel",title:"Hilal Koyu Butik Otel",category:"otel",categoryLabel:"Butik otel",metric:"4 kat · 24 oda",summary:"Misafir odasını gelmeden gezer. Ekibiniz aynı maketten bütün oteli görür.",points:["Oda, banyo ve teras 360° gezilir; gündüz ve akşam ışığı seçilir","Misafir tarihini seçer ve rezervasyon isteği bırakır","Resepsiyon, kat hizmetleri ve mutfağın ayrı ekranı vardır"],gallery:["otel-cephe","otel-yonetici","otel-yatak","otel-manzara"],coverAlt:"Hilal Koyu Butik Otel: akşam ışığında havuz ve oda balkonları",demos:[{label:"Misafir gibi gez",url:"./demos/hilal-koyu/"},{label:"Otel ekranını aç",url:"./demos/hilal-koyu/#otel"}]},{id:"condo-an-residences",title:"Condo AN Residences",category:"konut",categoryLabel:"Konut projesi",metric:"4 kat · 10 daire",summary:"Alıcı binayı telefonunda döndürür, katları açar ve beğendiği daireyi seçer.",points:["Müsait ve rezerve daireler maket üzerinde renkli görünür","Günün her saatinde güneşin nereye geldiği izlenir","PDF katalog tek dokunuşla iner"],gallery:["condo-maket","condo-aksam","condo-gunduz","condo-salon"],coverAlt:"Condo AN maketi: katlar ayrılmış, daireler yeşil ve kırmızı renkli",demos:[{label:"Projeyi gez",url:"https://batuhanerbenn03.github.io/ErbenStudio/"}]},{id:"eve-donus-uc-villa",title:"Eve Dönüş",category:"konut",categoryLabel:"Villa projesi",metric:"3 villa · 60 adet 360° görünüm",summary:"Üç villanın odaları, satış başlamadan gösterilebilecek 360° görünümlerle hazırlandı.",points:["Mimari çizimden üretilen dış cephe ve iç mekân görselleri","Kat planından odaya geçiş"],gallery:["villa-dis","villa-salon"],coverAlt:"Eve Dönüş villasının dış cephesi ve bahçesi",demos:[{label:"Villayı gez",url:"./demos/eve-donus/"}]},{id:"hikaye-deposu",title:"Proje Hikâyeleri",category:"konut",categoryLabel:"Lansman anlatımı",metric:"25 hikâye · 6 konut tipi",summary:"Ziyaretçi parmağını kaydırdıkça projeniz çizgiden binaya dönüşür.",points:["Kule, apartman, site, villa, sıra ev ve yamaç evleri için hazır anlatımlar","Beğendiğiniz hikâye kendi projenize uyarlanır"],gallery:["hikaye-kule","hikaye-apartman","hikaye-villa"],coverAlt:"Gece ışıklı çizgiyle sarılan kule, proje hikâyesi sahnesi",demos:[{label:"Hikâyeleri izle",url:"./demos/hikaye-deposu/"}]},{id:"atelier-kronos",title:"Atelier Kronos",category:"diger",categoryLabel:"Ürün tanıtımı",metric:"3D saat",summary:"Müşteri saati her açıdan inceler; kasa, kadran ve kordonu kendisi seçer.",points:["Mobilya, mücevher veya makine için de aynı yöntem kullanılabilir"],gallery:["saat"],coverAlt:"Atelier Kronos 3D saat tanıtım ekranı",demos:[{label:"Saati incele",url:"./demos/atelier-kronos/"}]}],o={brand:"batuhancooks",fullName:"Batuhan Erben",location:"Menemen, İzmir",phoneDisplay:"0506 135 49 20",whatsappNumber:"905061354920",email:"batuhan.erben03@gmail.com",siteUrl:"https://batuhanerbenn03.github.io/batuhancooks/"},O=[{id:"satis-vitrini",title:"3D Satış Vitrini",delivery:"4–7 gün",price:"20.000 ₺",summary:"İnşaat projeleri ve oteller için. Müşteri binayı, daireyi veya odayı telefonunda gezer.",features:["Çiziminizden veya modelinizden gezilebilir 3D maket","360° oda gezintisi ve kat planı","Kat ve daire seçimi, güneş görünümü","WhatsApp düğmesi ve broşüre basılacak QR kod"]},{id:"tanitim-sayfasi",title:"Tanıtım Sayfası",delivery:"48–72 saat",price:"5.000 ₺",summary:"Firmanızı veya tek bir projeyi anlatan, telefonda hızlı açılan tek sayfalık site.",features:["Fotoğraf ve metinlerinizle düzenlenmiş tasarım","Google aramalarına uygun hazırlık","Kendi alan adınızda yayın"]},{id:"ozel-proje",title:"Özel Proje",delivery:"1–3 hafta",price:"40.000 ₺",summary:"Lansman, fuar veya ürün tanıtımı için size özel hazırlanan 3D anlatım.",features:["Kaydırdıkça ilerleyen proje hikâyesi","Renk ve malzeme seçilebilen 3D ürün","Bilgisayar ve telefon için ayrı düzen"]}],he=[{title:"Konuşuruz",description:"Projenizi, elinizdeki çizimleri ve tarihinizi netleştiririz."},{title:"Örneği görürsünüz",description:"Renk, ışık ve genel görünümü ilk örnek üzerinde onaylarsınız."},{title:"Hazırlarım",description:"Maketi, görselleri ve sayfayı tamamlarım."},{title:"Yayınlarız",description:"Telefon ve bilgisayarda denenir, bağlantısı ve QR kodu size teslim edilir."}],Q=["5.000 – 20.000 ₺","20.000 – 40.000 ₺","40.000 – 80.000 ₺","80.000 ₺ üzeri"],X=["Çok acil","1 hafta içinde","2–3 hafta","1 ay ve üzeri"],ve="Merhaba Batuhan, sitenizi gördüm. Projem için bilgi almak istiyorum.";function ye(e){const t=[["Ad / Firma",e.name],["Proje türü",e.service],["Bütçe",e.budget],["Süre",e.timeline],["Not",e.notes]];return[ve,"",...t.filter(([,a])=>a.trim()).map(([a,i])=>`${a}: ${i.trim()}`)].join(`
`)}function be(e){const t=encodeURIComponent(e);return`https://wa.me/${o.whatsappNumber}?text=${t}`}function ge(e,t){const a=encodeURIComponent(e),i=encodeURIComponent(t);return`mailto:${o.email}?subject=${a}&body=${i}`}const fe='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"',p=e=>`<svg ${fe}>${e}</svg>`,n={arrowUpRight:p('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>'),play:p('<polygon points="7 5 19 12 7 19 7 5"/>'),close:p('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),copy:p('<rect width="13" height="13" x="9" y="9" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),check:p('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),qr:p('<rect width="6" height="6" x="3" y="3" rx="1"/><rect width="6" height="6" x="15" y="3" rx="1"/><rect width="6" height="6" x="3" y="15" rx="1"/><path d="M15 15h2v2h-2z"/><path d="M19 15h2v2h-2z"/><path d="M15 19h2v2h-2z"/><path d="M19 19h2v2h-2z"/><path d="M12 3v6"/><path d="M3 12h6"/><path d="M12 12h3"/>'),download:p('<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19h14"/>'),whatsapp:p('<path d="M20.5 11.7a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.7Z"/><path d="M9.2 8.7c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7a6.6 6.6 0 0 0 2.7 2.4c.3.1.5.1.7-.1l.6-.7c.2-.2.5-.3.7-.2l1.5.7c.3.1.4.3.4.6 0 .5-.3 1.2-.8 1.5-.6.4-1.4.4-2.3.1a10.2 10.2 0 0 1-5.6-4.9c-.6-1.2-.7-2.2-.1-3.1Z"/>'),mail:p('<rect width="18" height="14" x="3" y="5" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),github:p('<path d="M15 21v-3.5a3.2 3.2 0 0 0-.9-2.5c3-.3 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.2-.4-3.8 1.4a13 13 0 0 0-6.8 0C5.6 2.7 4.4 3.1 4.4 3.1a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.4 6.2 6.7a3.2 3.2 0 0 0-.9 2.5V21"/><path d="M9 18c-3.8 1.2-4.2-1.7-5.5-2"/>'),mapPin:p('<path d="M20 10c0 5.2-6.5 11-8 11s-8-5.8-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>'),sparkles:p('<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="m19 3 .6 1.9L21.5 5.5l-1.9.6L19 8l-.6-1.9-1.9-.6 1.9-.6L19 3Z"/><path d="m5 16 .5 1.5L7 18l-1.5.5L5 20l-.5-1.5L3 18l1.5-.5L5 16Z"/>'),layers:p('<path d="m12 3 9 4.8-9 4.8-9-4.8L12 3Z"/><path d="m3 12 9 4.8 9-4.8"/><path d="m3 16.5 9 4.8 9-4.8"/>'),clock:p('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 1.8"/>'),external:p('<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M19 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4.5"/>'),chevronRight:p('<path d="m9 6 6 6-6 6"/>'),flame:p('<path d="M12 22c4 0 7-2.9 7-7 0-3.1-1.8-5.7-4-7.8-.4 2-1.6 3.1-2.6 3.5.3-3.2-1.1-6.2-3.4-8.2-.2 3-1.9 5.5-3.4 7.7C4.6 11.7 5 13.5 5 15c0 4.1 3 7 7 7Z"/><path d="M12 22a3.2 3.2 0 0 0 3.2-3.2c0-1.6-.9-2.8-2.2-3.8-.5 1.3-1.4 2-2.2 2.2-.8.2-2 1.1-2 2.5A2.5 2.5 0 0 0 12 22Z"/>'),maximize:p('<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>'),minimize:p('<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>'),volumeOn:p('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'),volumeOff:p('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>'),skipForward:p('<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>'),chevronDown:p('<path d="m6 9 6 6 6-6"/>')},z=[{id:"driving-ambition",title:"Driving Ambition",artist:"Mixkit (Telifsiz)",src:"./audio/driving-ambition.mp3"},{id:"valley-sunset",title:"Valley Sunset",artist:"Mixkit (Telifsiz)",src:"./audio/valley-sunset.mp3"}];class ke{audio;listeners=new Set;trackIndex=0;isPlaying=!1;targetVolume=.26;fadeTimer=null;constructor(){this.audio=new Audio(z[0].src),this.audio.loop=!0,this.audio.preload="metadata",this.audio.volume=0}getState(){return{isPlaying:this.isPlaying,trackIndex:this.trackIndex,track:z[this.trackIndex]}}onStateChange(t){return this.listeners.add(t),t(this.getState()),()=>{this.listeners.delete(t)}}setVolume(t){this.targetVolume=Math.max(0,Math.min(1,t)),this.isPlaying&&(this.stopFade(),this.audio.volume=this.targetVolume)}async toggle(){return this.isPlaying?(this.pause(),!1):this.play()}async nextTrack(){const t=this.isPlaying;if(this.stopFade(),this.trackIndex=(this.trackIndex+1)%z.length,this.audio.src=z[this.trackIndex].src,this.audio.currentTime=0,t){this.audio.volume=0;try{await this.audio.play(),this.isPlaying=!0,this.fadeTo(this.targetVolume,800)}catch{this.isPlaying=!1}}this.emit()}dispose(){this.stopFade(),this.audio.pause(),this.audio.src="",this.listeners.clear()}async play(){this.stopFade(),this.audio.volume=0;try{return await this.audio.play(),this.isPlaying=!0,this.fadeTo(this.targetVolume,800),this.emit(),!0}catch{return this.isPlaying=!1,this.emit(),!1}}pause(){if(this.stopFade(),this.audio.volume<=.01){this.audio.pause(),this.isPlaying=!1,this.emit();return}this.isPlaying=!1,this.emit(),this.fadeTo(0,300,()=>{this.isPlaying||this.audio.pause()})}stopFade(){this.fadeTimer!==null&&(window.clearInterval(this.fadeTimer),this.fadeTimer=null)}fadeTo(t,a,i){this.stopFade();const s=this.audio.volume,r=25,h=Math.max(1,Math.round(a/r));let v=0;this.fadeTimer=window.setInterval(()=>{v+=1;const d=Math.min(1,v/h),c=s+(t-s)*d;this.audio.volume=Math.max(0,Math.min(1,c)),d>=1&&(this.stopFade(),i&&i())},r)}emit(){const t=this.getState();this.listeners.forEach(a=>a(t))}}const P=[{index:0,shortLabel:"Tuğla",kicker:"01 / İLK TUĞLA",title:"Fikirleri kodla pişiriyorum.",text:"Tek bir tuğladan yaşayan bir mimariye — ve sıfır kasmalı interaktif web deneyimlerine.",plate:"./story/plate-01.webp",plateAlt:"Koyu stüdyo ışığında süzülen tek bir terracotta tuğla",progress:0},{index:1,shortLabel:"Duvar",kicker:"02 / YIĞMA DUVARLAR",title:"Geometri satır satır yükselir.",text:"Her büyük dijital ürün gibi her gerçek yapı da doğru temel ve temiz bir ritimle başlar.",plate:"./story/plate-02.webp",plateAlt:"Sabah ışığında yükselen terracotta tuğla duvarlar",progress:.21},{index:2,shortLabel:"Beton",kicker:"03 / TAŞIYICI SİSTEM",title:"Konsol beton ve net mühendislik.",text:"Görünen estetiğin arkasında hafif, sağlam ve yıllarca sorunsuz çalışan temiz bir mimari durur.",plate:"./story/plate-03.webp",plateAlt:"Brüt beton konsol plaklar ve çelik kolonlar",progress:.39},{index:3,shortLabel:"Cephe",kicker:"04 / CEPHE & CAM",title:"Işığı içeri alan modern kabuk.",text:"Yansımalı cam yüzeyler, mat beyaz sıva ve sıcak tuğla vurgusuyla karakter netleşir.",plate:"./story/plate-04.webp",plateAlt:"Beyaz sıva ve boydan boya cam giydirme cepheli villa",progress:.56},{index:4,shortLabel:"Yaşam",kicker:"05 / YAŞAM & PEYZAJ",title:"Mekân, çevreyle anlam kazanır.",text:"Zeytin ağaçları, taş avlu ve sakin yansıma havuzuyla proje gerçek yaşam hissine ulaşır.",plate:"./story/plate-05.webp",plateAlt:"Gün ışığında peyzaj ve yansıma havuzuyla tamamlanmış villa",progress:.74},{index:5,shortLabel:"Teslim",kicker:"06 / ALACAKARANLIK",title:"Işıklar yanar, proje yayında.",text:"Şimdi gerçek projelerimi incele ve kendi fikrini birlikte hayata geçirelim.",plate:"./story/plate-06.webp",plateAlt:"Alacakaranlıkta iç ışıkları yanan lüks villa",progress:.96}],H="https://github.com/batuhanerbenn03",u={name:"",service:O[0].title,budget:Q[1],timeline:X[1],notes:""};let V="all",I=null,K=0,D=!1,g=!1,j;const W=document.getElementById("app");if(!W)throw new Error("batuhancooks mount element missing.");function J(){try{return new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:!1}).format(new Date)}catch{const e=new Date;return`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`}}function l(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function ee(e){return`./media/${e}.webp`}function we(e){return`./media/${e}_k.webp`}function te(e){const t=e==="all"?q:q.filter(a=>a.category===e);return t.map((a,i)=>{const s=`${String(i+1).padStart(2,"0")} / ${String(t.length).padStart(2,"0")}`,r=a.demos[0]??null,h=ee(a.gallery[0]??"saat"),v=r?'<span class="live-badge"><span class="live-dot" aria-hidden="true"></span><span>Canlı</span></span>':`<span class="deck-counter">${a.gallery.length} Görsel</span>`,d=a.demos.map((y,b)=>`
          <button
            type="button"
            class="btn ${b===0?"btn-primary":"btn-secondary"} btn-sm"
            data-open-project="${l(a.id)}"
            data-demo-idx="${b}"
          >
            <span class="icon">${n.play}</span>
            <span>${l(y.label)}</span>
          </button>
        `).join(""),c=r?`<a class="btn btn-secondary btn-sm" href="${l(r.url)}" target="_blank" rel="noopener noreferrer">
            <span class="icon">${n.external}</span>
            <span>Yeni Sekme</span>
          </a>`:"";return`
        <article class="deck-scene" data-project-id="${l(a.id)}">
          <div class="deck-sticky">
            <div class="deck-card glass-card">
              <div class="deck-media">
                <div class="deck-media-inner">
                  <img
                    src="${l(h)}"
                    alt="${l(a.coverAlt)}"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div class="deck-media-scrim" aria-hidden="true"></div>
                <div class="deck-badges">
                  <span class="deck-counter">${s}</span>
                  ${v}
                </div>
              </div>
              <div class="deck-content">
                <div class="deck-meta">
                  <span class="deck-kicker">${l(a.categoryLabel)}</span>
                  <span class="deck-year">${l(a.metric)}</span>
                </div>
                <h3 class="deck-title">${l(a.title)}</h3>
                <p class="deck-desc">${l(a.summary)}</p>
                <div class="tag-list">
                  ${a.points.slice(0,3).map(y=>`<span class="tag-pill">${l(y)}</span>`).join("")}
                </div>
                <div class="deck-actions">
                  ${d}
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    data-open-gallery="${l(a.id)}"
                  >
                    <span class="icon">${n.layers}</span>
                    <span>Galeri</span>
                  </button>
                  ${c}
                </div>
              </div>
            </div>
          </div>
        </article>
      `}).join("")}W.innerHTML=`
  <header class="top-nav" role="banner">
    <a href="#top" class="brand" aria-label="batuhancooks ana sayfa">
      <span class="brand-mark">${n.flame}</span>
      <span>${o.brand}</span>
    </a>
    <nav class="nav-links" aria-label="Ana menü">
      <a class="nav-link" href="#isler">İşler</a>
      <a class="nav-link" href="#hizmetler">Hizmetler</a>
      <a class="nav-link" href="#surec">Süreç</a>
      <a class="nav-link" href="#brief">İletişim</a>
    </nav>
    <div class="nav-actions">
      <div class="audio-pill" id="audio-pill" role="region" aria-label="Arka plan müziği">
        <button
          type="button"
          class="audio-pill-btn"
          id="btn-audio-toggle"
          aria-label="Müziği oynat veya duraklat"
          title="Müzik Aç / Kapat"
        >
          <span class="icon" id="audio-toggle-icon">${n.volumeOff}</span>
        </button>
        <div class="eq-bars" aria-hidden="true">
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
        </div>
        <span class="audio-track-name" id="audio-track-name">Driving Ambition</span>
        <button
          type="button"
          class="audio-pill-btn"
          id="btn-audio-next"
          aria-label="Sonraki parça"
          title="Sonraki parça"
        >
          <span class="icon">${n.skipForward}</span>
        </button>
      </div>
      <div class="clock-pill" title="İzmir yerel saati">
        <span class="clock-dot" aria-hidden="true"></span>
        <span id="izmir-clock">${J()}</span>
      </div>
      <a class="btn btn-primary btn-sm nav-cta" href="#brief">
        <span>Brief</span>
        <span class="icon">${n.arrowUpRight}</span>
      </a>
    </div>
  </header>

  <main id="top">
    <section class="cinema-wrapper" id="cinema-wrapper" aria-label="Tuğladan Villaya Sinematik Scrollytelling">
      <div class="cinema-sticky">
        <div class="cinema-plates" aria-hidden="true">
          ${P.map((e,t)=>`
            <img
              class="cinema-plate"
              data-cinema-plate="${e.index}"
              src="${l(e.plate)}"
              alt="${l(e.plateAlt)}"
              loading="${t<=1?"eager":"lazy"}"
              decoding="async"
              style="opacity:${t===0?1:0};visibility:${t===0?"visible":"hidden"};"
            />
          `).join("")}
        </div>

        <div class="cinema-scrim" aria-hidden="true"></div>
        <div class="cinema-glow" aria-hidden="true"></div>

        <div class="cinema-safe-zone">
          <!-- Overlay 0: Hero Identity Card opposite floating terracotta brick -->
          <div class="cinema-overlay cinema-hero-card is-active" data-cinema-overlay="0">
            <div class="hero-eyebrow">
              <span class="icon">${n.sparkles}</span>
              <span>${o.fullName} · ${o.location}</span>
            </div>
            <h1 class="cinema-hero-title">Fikirleri kodla<br />pişiriyorum.</h1>
            <p class="cinema-hero-subtitle">${P[0].text}</p>
            <div class="story-contact-pills">
              <a class="story-contact-pill" href="https://wa.me/${o.whatsappNumber}" target="_blank" rel="noopener noreferrer">
                ${n.whatsapp}
                <span>${o.phoneDisplay}</span>
              </a>
              <a class="story-contact-pill" href="mailto:${o.email}">
                ${n.mail}
                <span>${o.email}</span>
              </a>
              <a class="story-contact-pill" href="${H}" target="_blank" rel="noopener noreferrer">
                ${n.github}
                <span>batuhanerbenn03</span>
              </a>
            </div>
            <div class="hero-actions" style="justify-content:flex-start;margin-top:0.25rem;">
              <a href="#isler" class="btn btn-primary btn-sm">
                <span>Projeleri İncele</span>
                <span class="icon">${n.arrowUpRight}</span>
              </a>
              <a href="#qr-card" class="btn btn-secondary btn-sm">
                <span class="icon">${n.qr}</span>
                <span>QR Kartvizit</span>
              </a>
            </div>
          </div>

          <!-- Overlays 1–4: Mutually exclusive architectural phase cards -->
          ${P.slice(1,5).map(e=>`
            <article class="cinema-overlay cinema-caption-card" data-cinema-overlay="${e.index}">
              <div class="section-kicker section-kicker--warm" style="margin-bottom:0.15rem;">
                ${n.layers}
                <span>${l(e.kicker)}</span>
              </div>
              <h2 class="cinema-caption-title">${l(e.title)}</h2>
              <p class="cinema-caption-text">${l(e.text)}</p>
              <div class="cinema-caption-meta">
                <span>KOT +${M[e.index].elevationM.toFixed(1)} m</span>
                <span>·</span>
                <span>Aşama 0${e.index+1} / 06</span>
              </div>
            </article>
          `).join("")}

          <!-- Overlay 5: Twilight Finale + QR Code Card opposite glowing villa -->
          <aside class="cinema-overlay cinema-finale-card" data-cinema-overlay="5" aria-label="Batuhan Erben QR kartvizit ve projelere geçiş">
            <div style="display:flex;align-items:center;gap:1rem;">
              <div class="story-qr-box">
                <img
                  src="./qr/batuhancooks-qr.svg"
                  alt="batuhancooks QR kodu"
                  width="108"
                  height="108"
                />
              </div>
              <div style="min-width:0;">
                <div class="section-kicker section-kicker--warm" style="margin-bottom:0.25rem;">
                  ${n.flame}
                  <span>06 / TESLİM</span>
                </div>
                <h2 style="font-size:1.38rem;letter-spacing:-0.03em;line-height:1.15;margin-bottom:0.2rem;">
                  ${o.fullName}
                </h2>
                <p style="font-size:0.82rem;color:var(--text-muted);">
                  ${o.brand} · ${o.location}
                </p>
              </div>
            </div>
            <div class="story-contact-pills">
              <a class="story-contact-pill" href="https://wa.me/${o.whatsappNumber}" target="_blank" rel="noopener noreferrer">
                ${n.whatsapp}
                <span>${o.phoneDisplay}</span>
              </a>
              <a class="story-contact-pill" href="mailto:${o.email}">
                ${n.mail}
                <span>E-posta</span>
              </a>
              <a class="story-contact-pill" href="${H}" target="_blank" rel="noopener noreferrer">
                ${n.github}
                <span>GitHub</span>
              </a>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
              <a href="#isler" class="btn btn-primary btn-sm" style="flex:1;">
                <span>Projelerimi İncele</span>
                <span class="icon">${n.chevronDown}</span>
              </a>
              <a href="./qr/batuhancooks-qr.png" download="batuhancooks-qr.png" class="btn btn-secondary btn-sm">
                <span class="icon">${n.download}</span>
                <span>QR PNG</span>
              </a>
            </div>
          </aside>
        </div>

        <!-- Dedicated Bottom Safe-Zone Timeline Bar -->
        <nav class="cinema-timeline" aria-label="İnşa aşamaları">
          <div class="cinema-steps">
            ${P.map(e=>`
              <button
                type="button"
                class="cinema-step-btn${e.index===0?" is-active":""}"
                data-cinema-jump="${e.progress}"
                aria-label="${l(e.kicker)}"
              >
                <span class="cinema-step-num">0${e.index+1}</span>
                <span class="cinema-step-label">${l(e.shortLabel)}</span>
              </button>
            `).join("")}
          </div>
          <div class="cinema-readout">
            <span id="cinema-elevation">KOT +0.0 m</span>
            <span class="cinema-readout-pill" id="cinema-pct">00%</span>
          </div>
        </nav>
      </div>
    </section>

    <section class="section projects-section" id="isler" aria-labelledby="isler-title">
      <div class="container">
        <div class="section-header section-header--split">
          <div>
            <div class="section-kicker">${n.layers}<span>Seçili İşler</span></div>
            <h2 class="section-title" id="isler-title">Beş deneyim, tek sahne.</h2>
            <p class="section-subtitle">
              Her projeyi canlı önizlemede veya tek tıkla <strong>tam ekranda</strong> inceleyebilirsin.
            </p>
          </div>
          <div class="filter-bar" role="group" aria-label="Proje kategorileri">
            ${ue.map(e=>`
              <button
                type="button"
                class="filter-btn${e.id==="all"?" is-active":""}"
                data-filter="${e.id}"
                aria-pressed="${e.id==="all"}"
              >
                ${l(e.label)}
              </button>
            `).join("")}
          </div>
        </div>

        <div class="deck-list" id="deck-list">
          ${te("all")}
        </div>
      </div>
    </section>

    <section class="section" id="hizmetler" aria-labelledby="hizmetler-title">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker section-kicker--warm">${n.sparkles}<span>Hizmet Paketleri</span></div>
          <h2 class="section-title" id="hizmetler-title">İhtiyacına göre ölçeklenen üretim.</h2>
          <p class="section-subtitle">
            Hızlı tanıtım sayfasından tam özel 3D lansman sahnesine kadar net kapsam ve teslim süreleri.
          </p>
        </div>

        <div class="services-grid">
          ${O.map((e,t)=>`
            <article class="service-card glass-card">
              <div class="service-top">
                <span class="service-index">${String(t+1).padStart(2,"0")} · ${l(e.price)}</span>
                <span class="delivery-pill">
                  <span class="icon">${n.clock}</span>
                  <span>${l(e.delivery)}</span>
                </span>
              </div>
              <h3 class="service-title">${l(e.title)}</h3>
              <p class="service-summary">${l(e.summary)}</p>
              <ul class="service-list">
                ${e.features.map(a=>`
                  <li>
                    <span class="icon">${n.check}</span>
                    <span>${l(a)}</span>
                  </li>
                `).join("")}
              </ul>
              <button
                type="button"
                class="btn btn-accent service-cta"
                data-select-service="${l(e.title)}"
              >
                <span>Bu Paketi Seç</span>
                <span class="icon">${n.chevronRight}</span>
              </button>
            </article>
          `).join("")}
        </div>
      </div>
    </section>

    <section class="section" id="surec" aria-labelledby="surec-title">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker">${n.clock}<span>Üretim Süreci</span></div>
          <h2 class="section-title" id="surec-title">Dört net adımda yayında.</h2>
        </div>

        <div class="process-rail">
          ${he.map((e,t)=>`
            <article class="process-step glass-card">
              <div class="process-step-head">
                <span class="process-num">${String(t+1).padStart(2,"0")}</span>
              </div>
              <h3 class="process-title">${l(e.title)}</h3>
              <p class="process-desc">${l(e.description)}</p>
            </article>
          `).join("")}
        </div>
      </div>
    </section>

    <section class="section" id="brief" aria-labelledby="brief-title">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker section-kicker--warm">${n.whatsapp}<span>Brief &amp; İletişim</span></div>
          <h2 class="section-title" id="brief-title">Birlikte yeni bir şey pişirelim.</h2>
          <p class="section-subtitle">
            Kapsamını seç; mesajın otomatik hazırlansın ve tek tıkla WhatsApp ya da e-posta ile gönder.
          </p>
        </div>

        <div class="brief-grid">
          <div class="brief-card glass-card">
            <div class="brief-form">
              <div class="field-group">
                <label class="field-label" for="brief-name">Ad / Marka</label>
                <input
                  id="brief-name"
                  type="text"
                  placeholder="Örn: Ege Yapı / Selin Yılmaz"
                  autocomplete="name"
                  style="width:100%;min-height:44px;padding:0 14px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid var(--border);color:var(--text);"
                />
              </div>

              <div class="field-group">
                <span class="field-label">Paket Seçimi</span>
                <div class="chip-group" id="brief-services">
                  ${O.map(e=>`
                    <button
                      type="button"
                      class="chip-btn${e.title===u.service?" is-active":""}"
                      data-service-chip="${l(e.title)}"
                    >${l(e.title)}</button>
                  `).join("")}
                </div>
              </div>

              <div class="field-group">
                <span class="field-label">Tahmini Bütçe</span>
                <div class="chip-group" id="brief-budgets">
                  ${Q.map(e=>`
                    <button
                      type="button"
                      class="chip-btn${e===u.budget?" is-active":""}"
                      data-budget-chip="${l(e)}"
                    >${l(e)}</button>
                  `).join("")}
                </div>
              </div>

              <div class="field-group">
                <span class="field-label">Hedef Süre</span>
                <div class="chip-group" id="brief-timelines">
                  ${X.map(e=>`
                    <button
                      type="button"
                      class="chip-btn${e===u.timeline?" is-active":""}"
                      data-timeline-chip="${l(e)}"
                    >${l(e)}</button>
                  `).join("")}
                </div>
              </div>

              <div class="field-group">
                <label class="field-label" for="brief-notes">Kısa Proje Notu</label>
                <textarea
                  id="brief-notes"
                  class="brief-textarea"
                  rows="3"
                  placeholder="Aklındaki projeden, elindeki çizim/modelden veya hedeflediğin tarihten kısaca bahset..."
                ></textarea>
              </div>

              <div class="brief-preview">
                <div class="brief-preview-label">Canlı Mesaj Önizlemesi</div>
                <pre class="brief-preview-text" id="brief-preview-text"></pre>
              </div>

              <div class="brief-actions">
                <a id="btn-wa-send" class="btn btn-primary" href="#" target="_blank" rel="noopener noreferrer">
                  <span class="icon">${n.whatsapp}</span>
                  <span>WhatsApp ile Gönder</span>
                </a>
                <a id="btn-mail-send" class="btn btn-secondary" href="#">
                  <span class="icon">${n.mail}</span>
                  <span>E-posta</span>
                </a>
                <button type="button" id="btn-copy-brief" class="btn btn-secondary">
                  <span class="icon">${n.copy}</span>
                  <span>Kopyala</span>
                </button>
              </div>
            </div>
          </div>

          <aside class="qr-card glass-card" id="qr-card" aria-label="QR Kartvizit ve iletişim bilgileri">
            <div class="qr-head">
              <h3 class="qr-title">QR Kartvizit</h3>
              <p class="qr-subtitle">Telefon kamerasıyla tara, portföyü anında aç.</p>
            </div>
            <div class="qr-box">
              <img
                src="./qr/batuhancooks-qr.svg"
                alt="batuhancooks QR kodu"
                width="216"
                height="216"
              />
            </div>
            <div class="qr-actions">
              <a class="btn btn-primary btn-sm" href="./qr/batuhancooks-qr.png" download="batuhancooks-qr.png">
                <span class="icon">${n.download}</span>
                <span>PNG İndir</span>
              </a>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-site">
                <span class="icon">${n.copy}</span>
                <span>Linki Kopyala</span>
              </button>
            </div>

            <div class="profile-links">
              <div class="profile-link">
                <span class="icon">${n.mapPin}</span>
                <span class="profile-link-text">${o.location}</span>
              </div>
              <a class="profile-link" href="https://wa.me/${o.whatsappNumber}" target="_blank" rel="noopener noreferrer">
                <span class="icon">${n.whatsapp}</span>
                <span class="profile-link-text">${o.phoneDisplay}</span>
              </a>
              <a class="profile-link" href="mailto:${o.email}">
                <span class="icon">${n.mail}</span>
                <span class="profile-link-text">${o.email}</span>
              </a>
              <a class="profile-link" href="${H}" target="_blank" rel="noopener noreferrer">
                <span class="icon">${n.github}</span>
                <span class="profile-link-text">github.com/batuhanerbenn03</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-copy">© 2026 ${o.brand} · ${o.fullName}</div>
      <div class="footer-meta">${o.location} · ${o.phoneDisplay} · Müzik: Mixkit (telifsiz)</div>
    </div>
  </footer>

  <dialog class="preview-dialog" id="preview-dialog" aria-labelledby="preview-title">
    <div class="preview-header">
      <div class="preview-title-group">
        <h3 class="preview-title" id="preview-title"></h3>
        <span id="preview-badge"></span>
      </div>
      <div class="preview-controls" id="preview-controls"></div>
    </div>
    <div class="preview-body" id="preview-body"></div>
  </dialog>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;const $e=document.getElementById("cinema-wrapper"),xe=Array.from(document.querySelectorAll("[data-cinema-plate]")),Ee=Array.from(document.querySelectorAll("[data-cinema-overlay]")),ae=Array.from(document.querySelectorAll("[data-cinema-jump]")),Me=document.getElementById("cinema-elevation"),Se=document.getElementById("cinema-pct"),G=document.getElementById("scroll-beam"),ze=document.getElementById("audio-pill"),Pe=document.getElementById("btn-audio-toggle"),Le=document.getElementById("audio-toggle-icon"),Ie=document.getElementById("audio-track-name"),Ae=document.getElementById("btn-audio-next"),ie=document.getElementById("deck-list"),Y=document.querySelector(".filter-bar"),Be=document.getElementById("izmir-clock"),m=document.getElementById("preview-dialog"),Te=document.getElementById("preview-title"),Ce=document.getElementById("preview-badge"),Fe=document.getElementById("preview-controls"),$=document.getElementById("preview-body"),R=document.getElementById("toast"),U=document.getElementById("brief-name"),_=document.getElementById("brief-notes"),se=document.getElementById("brief-preview-text"),He=document.getElementById("btn-wa-send"),je=document.getElementById("btn-mail-send"),Re=document.getElementById("btn-copy-brief"),qe=document.getElementById("btn-copy-site");function f(e){R.textContent=e,R.classList.add("is-visible"),j!==void 0&&window.clearTimeout(j),j=window.setTimeout(()=>{R.classList.remove("is-visible")},2400)}const ne=new pe($e,xe,e=>{Ee.forEach(t=>{const a=Number(t.dataset.cinemaOverlay??"-1");t.classList.toggle("is-active",a===e.activeOverlayIndex)}),ae.forEach((t,a)=>{t.classList.toggle("is-active",a===e.activePlateIndex)}),Me.textContent=`KOT +${e.elevationM.toFixed(1)} m`,Se.textContent=`${String(Math.round(e.progress*100)).padStart(2,"0")}%`});ae.forEach(e=>{e.addEventListener("click",()=>{const t=Number(e.dataset.cinemaJump??"0");ne.jumpToProgress(t)})});let S=0;function le(){if(S=0,!G)return;const e=Math.max(1,document.documentElement.scrollHeight-window.innerHeight),t=Math.max(0,Math.min(1,window.scrollY/e));G.style.transform=`scaleX(${t.toFixed(4)})`}function re(){S===0&&(S=window.requestAnimationFrame(le))}window.addEventListener("scroll",re,{passive:!0});le();const x=new ke,Oe=x.onStateChange(e=>{ze.classList.toggle("is-playing",e.isPlaying),Le.innerHTML=e.isPlaying?n.volumeOn:n.volumeOff,Ie.textContent=e.track.title});Pe.addEventListener("click",()=>{x.toggle().then(e=>{const t=x.getState();f(e?`Çalıyor: ${t.track.title}`:"Müzik duraklatıldı")})});Ae.addEventListener("click",()=>{x.nextTrack().then(()=>{const e=x.getState();f(`Parça: ${e.track.title}`)})});function k(){const e=ye({name:u.name,service:u.service,budget:u.budget,timeline:u.timeline,notes:u.notes});se.textContent=e,He.href=be(e),je.href=ge(`batuhancooks Brief — ${u.service}`,e)}function A(e,t,a){const i=document.getElementById(e);i&&i.querySelectorAll(`button[${t}]`).forEach(s=>{s.classList.toggle("is-active",s.getAttribute(t)===a)})}function Ke(){return document.fullscreenElement===m||g}function w(){const e=document.getElementById("btn-fullscreen-dialog");if(!e)return;const t=Ke();e.innerHTML=`<span class="icon">${t?n.minimize:n.maximize}</span>`,e.setAttribute("aria-label",t?"Tam ekrandan çık":"Tam ekran aç"),e.setAttribute("title",t?"Tam ekrandan çık":"Tam ekran")}function De(){if(document.fullscreenElement===m){document.exitFullscreen().catch(()=>{g=!1,m.classList.remove("is-fullscreen"),w()});return}if(g){g=!1,m.classList.remove("is-fullscreen"),w();return}typeof m.requestFullscreen=="function"?m.requestFullscreen().catch(()=>{g=!0,m.classList.add("is-fullscreen"),w()}):(g=!0,m.classList.add("is-fullscreen"),w())}document.addEventListener("fullscreenchange",()=>{document.fullscreenElement!==m&&!g&&m.classList.remove("is-fullscreen"),w()});function B(){const e=$.querySelector("iframe");e&&(e.src="about:blank",e.remove()),D=!1}function oe(e){B();const t=Math.max(0,Math.min(e.gallery.length-1,K)),a=e.gallery[t]??"saat",i=e.gallery.length>1?`<div class="gallery-thumbs">
          ${e.gallery.map((s,r)=>`
            <button
              type="button"
              class="gallery-thumb${r===t?" is-active":""}"
              data-thumb-idx="${r}"
              aria-label="${l(e.title)} görsel ${r+1}"
            >
              <img src="${l(we(s))}" alt="" loading="lazy" />
            </button>
          `).join("")}
        </div>`:"";$.innerHTML=`
    <div class="gallery-stage">
      <img src="${l(ee(a))}" alt="${l(e.coverAlt)}" />
    </div>
    <p class="gallery-caption">${l(e.summary)} · ${l(e.metric)}</p>
    ${i}
  `}function Ne(e,t){B(),$.innerHTML="";const a=document.createElement("iframe");a.className="preview-iframe",a.src=t,a.title=`${e} canlı önizleme`,a.allow="fullscreen; autoplay",a.loading="eager",$.appendChild(a),D=!0}function Z(e,t,a=0){const i=q.find(h=>h.id===e);if(!i)return;I=i,K=0;const s=i.demos[a]??i.demos[0]??null;Te.textContent=i.title,Ce.innerHTML=t==="demo"&&s?`<span class="live-badge"><span class="live-dot" aria-hidden="true"></span><span>${l(s.label)}</span></span>`:`<span class="deck-counter">${l(i.metric)}</span>`;const r=s?`<a class="btn btn-secondary btn-sm" href="${l(s.url)}" target="_blank" rel="noopener noreferrer">
        <span class="icon">${n.external}</span>
        <span>Yeni Sekme</span>
      </a>`:"";Fe.innerHTML=`
    ${r}
    <button type="button" class="btn-icon" id="btn-fullscreen-dialog" aria-label="Tam ekran aç" title="Tam ekran">
      <span class="icon">${n.maximize}</span>
    </button>
    <button type="button" class="btn-icon" id="btn-close-dialog" aria-label="Önizlemeyi kapat">
      <span class="icon">${n.close}</span>
    </button>
  `,document.getElementById("btn-fullscreen-dialog")?.addEventListener("click",De),document.getElementById("btn-close-dialog")?.addEventListener("click",()=>{m.close()}),t==="demo"&&s?Ne(i.title,s.url):oe(i),m.open||m.showModal(),w()}m.addEventListener("close",()=>{document.fullscreenElement===m&&document.exitFullscreen().catch(()=>{}),g=!1,m.classList.remove("is-fullscreen"),B(),$.innerHTML="",I=null});m.addEventListener("click",e=>{e.target===m&&m.close()});$.addEventListener("click",e=>{const t=e.target.closest("[data-thumb-idx]");!t||!I||D||(K=Number(t.dataset.thumbIdx??"0"),oe(I))});Y.addEventListener("click",e=>{const t=e.target.closest("[data-filter]");if(!t)return;const a=t.dataset.filter;!a||a===V||(V=a,Y.querySelectorAll("[data-filter]").forEach(i=>{const s=i.dataset.filter===a;i.classList.toggle("is-active",s),i.setAttribute("aria-pressed",String(s))}),ie.innerHTML=te(a))});ie.addEventListener("click",e=>{const t=e.target.closest("[data-open-project]");if(t){const i=t.dataset.openProject,s=Number(t.dataset.demoIdx??"0");i&&Z(i,"demo",s);return}const a=e.target.closest("[data-open-gallery]");if(a){const i=a.dataset.openGallery;i&&Z(i,"gallery",0)}});document.addEventListener("click",e=>{const t=e.target.closest("[data-select-service]");if(!t)return;const a=t.dataset.selectService;a&&(u.service=a,A("brief-services","data-service-chip",a),k(),document.getElementById("brief")?.scrollIntoView({behavior:"smooth"}),f(`${a} paketi seçildi`))});U.addEventListener("input",()=>{u.name=U.value,k()});_.addEventListener("input",()=>{u.notes=_.value,k()});document.getElementById("brief-services")?.addEventListener("click",e=>{const t=e.target.closest("[data-service-chip]");!t||!t.dataset.serviceChip||(u.service=t.dataset.serviceChip,A("brief-services","data-service-chip",u.service),k())});document.getElementById("brief-budgets")?.addEventListener("click",e=>{const t=e.target.closest("[data-budget-chip]");!t||!t.dataset.budgetChip||(u.budget=t.dataset.budgetChip,A("brief-budgets","data-budget-chip",u.budget),k())});document.getElementById("brief-timelines")?.addEventListener("click",e=>{const t=e.target.closest("[data-timeline-chip]");!t||!t.dataset.timelineChip||(u.timeline=t.dataset.timelineChip,A("brief-timelines","data-timeline-chip",u.timeline),k())});Re.addEventListener("click",()=>{const e=se.textContent??"";navigator.clipboard?.writeText(e).then(()=>f("Brief metni panoya kopyalandı"),()=>f("Metni seçip Ctrl+C ile kopyalayabilirsin"))});qe.addEventListener("click",()=>{navigator.clipboard?.writeText(o.siteUrl).then(()=>f("Site linki kopyalandı"),()=>f(o.siteUrl))});const Ve=me(".glass-card");k();const Ge=window.setInterval(()=>{Be.textContent=J()},1e3);window.addEventListener("beforeunload",()=>{window.clearInterval(Ge),window.removeEventListener("scroll",re),S!==0&&window.cancelAnimationFrame(S),Oe(),x.dispose(),ne.dispose(),B(),Ve()});
