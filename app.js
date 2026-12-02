
(()=>{
"use strict";

const KEY="ghosttab_items_v3";
const CAT_KEY="ghosttab_categories_v1";
const THEME_KEY="ghosttab_theme_v1";
const DRAFT_KEY="ghosttab_form_draft_v1";
const GHOST_KEY="ghosttab_appearance_v1";

const defaults=["یادگیری","طراحی","سرگرمی","ابزارها","مطالعه","شخصی"];
let items=[],cats=[...defaults];

const $=id=>document.getElementById(id);
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function toast(t){
 const el=$("toast");
 if(!el)return;
 el.textContent=t;
 el.classList.add("show");
 clearTimeout(toast.timer);
 toast.timer=setTimeout(()=>el.classList.remove("show"),2200);
}

function setTheme(theme){
 const allowed=["violet","midnight","blue","green","light"];
 const value=allowed.includes(theme)?theme:"violet";

 document.body.dataset.theme=value;

 try{localStorage.setItem(THEME_KEY,value)}catch{}

 document.querySelectorAll("[data-theme-choice]").forEach(b=>{
  b.classList.toggle("selected",b.dataset.themeChoice===value);
  b.setAttribute("aria-pressed",String(b.dataset.themeChoice===value));
 });

 const meta=document.querySelector('meta[name="theme-color"]');

 if(meta){
  meta.content=value==="light"?"#f2f4fa":
   value==="blue"?"#07101f":
   value==="green"?"#071410":
   value==="midnight"?"#050608":"#090b16";
 }
}

/* Ghost appearance settings */

function getGhostSettings(){
 const defaults={style:"classic",color:"#a984ff",size:180};

 try{
  const saved=JSON.parse(localStorage.getItem(GHOST_KEY)||"null");
  return saved&&typeof saved==="object"?{...defaults,...saved}:defaults;
 }catch{
  return defaults;
 }
}

function createGhostImage(style,color){

 const faces={
  classic:`
   <circle cx="85" cy="94" r="8" fill="#29223c"/>
   <circle cx="135" cy="94" r="8" fill="#29223c"/>
   <path d="M96 120 Q110 132 124 120" fill="none" stroke="#29223c" stroke-width="5" stroke-linecap="round"/>
  `,

  playful:`
   <circle cx="85" cy="94" r="8" fill="#29223c"/>
   <circle cx="135" cy="94" r="8" fill="#29223c"/>
   <path d="M92 116 Q110 145 132 116" fill="none" stroke="#29223c" stroke-width="5" stroke-linecap="round"/>
   <circle cx="110" cy="137" r="7" fill="#ff7baf"/>
  `,

  neon:`
   <circle cx="85" cy="94" r="9" fill="#fff"/>
   <circle cx="135" cy="94" r="9" fill="#fff"/>
   <path d="M96 120 Q110 132 124 120" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  `,

  sleepy:`
   <path d="M73 96 Q85 108 97 96 M123 96 Q135 108 147 96" fill="none" stroke="#29223c" stroke-width="6" stroke-linecap="round"/>
   <path d="M99 122 Q110 128 121 122" fill="none" stroke="#29223c" stroke-width="4" stroke-linecap="round"/>
   <text x="155" y="58" font-size="24" fill="${color}">Z</text>
  `,

  pixel:`
   <rect x="76" y="85" width="18" height="18" fill="#29223c"/>
   <rect x="126" y="85" width="18" height="18" fill="#29223c"/>
   <rect x="96" y="120" width="28" height="8" fill="#29223c"/>
  `,

  mischievous:`
   <path d="M74 91 L96 98 M124 98 L146 91" stroke="#29223c" stroke-width="7" stroke-linecap="round"/>
   <circle cx="86" cy="101" r="5" fill="#29223c"/>
   <circle cx="134" cy="101" r="5" fill="#29223c"/>
   <path d="M94 122 Q120 143 137 115" fill="none" stroke="#29223c" stroke-width="5" stroke-linecap="round"/>
  `
 };

 const body=style==="pixel"
 ?`
  <path d="M55 170 V95 H70 V65 H90 V48 H130 V65 H150 V95 H165 V170 H145 V155 H125 V170 H105 V155 H85 V170 Z"
  fill="${color}" stroke="#29223c" stroke-width="4" stroke-linejoin="round"/>
 `
 :`
  <path d="M48 174 C48 145 52 95 67 72 C78 55 94 48 110 48 C126 48 142 55 153 72 C168 95 172 145 172 174 L151 158 L130 174 L110 158 L90 174 L69 158 Z"
  fill="${color}" stroke="${style==="neon"?"#fff":"#29223c"}" stroke-width="${style==="neon"?3:4}" stroke-linejoin="round"/>
 `;

 const glow=style==="neon"
 ?`<defs><filter id="g"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`
 :"";

 const filter=style==="neon"?'filter="url(#g)"':"";

 const svg=`
 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">
  ${glow}
  <g ${filter}>
   ${body}
   ${faces[style]||faces.classic}
  </g>
 </svg>`;

 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}

function updateGhostPreview(){
 const style=$("ghost-style");
 const color=$("ghost-color");
 const size=$("ghost-size");

 if(!style||!color||!size)return;

 const allowed=["classic","playful","neon","sleepy","pixel","mischievous"];

 const settings={
  style:allowed.includes(style.value)?style.value:"classic",
  color:/^#[0-9a-f]{6}$/i.test(color.value)?color.value:"#a984ff",
  size:Math.min(220,Math.max(80,Number(size.value)||180))
 };

 const src=createGhostImage(settings.style,settings.color);

 document.querySelectorAll(
  ".hero-art img, #ghost-preview-img, .brand img, .mobile-brand img"
 ).forEach(img=>{
  img.src=src;

  img.style.filter=settings.style==="neon"
   ?`drop-shadow(0 0 12px ${settings.color})`
   :`drop-shadow(0 8px 18px ${settings.color}88)`;
 });

 const preview=$("ghost-preview-img");

 if(preview){
  preview.style.width=settings.size+"px";
  preview.style.height=settings.size+"px";
 }

 const hero=document.querySelector(".hero-art img");

 if(hero){
  hero.style.transform=
   settings.style==="playful"?"rotate(-8deg)":
   settings.style==="mischievous"?"rotate(5deg)":
   settings.style==="sleepy"?"rotate(7deg)":"none";
 }
}

function applyGhostSettings(){
 const style=$("ghost-style");
 const color=$("ghost-color");
 const size=$("ghost-size");

 if(!style||!color||!size)return;

 const settings=getGhostSettings();
 const allowed=["classic","playful","neon","sleepy","pixel","mischievous"];

 style.value=allowed.includes(settings.style)?settings.style:"classic";
 color.value=/^#[0-9a-f]{6}$/i.test(settings.color)?settings.color:"#a984ff";
 size.value=Math.min(220,Math.max(80,Number(settings.size)||180));

 updateGhostPreview();
}

function saveGhostSettings(){
 const style=$("ghost-style");
 const color=$("ghost-color");
 const size=$("ghost-size");

 if(!style||!color||!size)return;

 const settings={
  style:style.value,
  color:color.value,
  size:Number(size.value)
 };

 try{
  localStorage.setItem(GHOST_KEY,JSON.stringify(settings));
 }catch{
  toast("ذخیره تنظیمات روح ممکن نشد");
 }

 updateGhostPreview();
}

function initGhostSettings(){
 ["ghost-style","ghost-color","ghost-size"].forEach(id=>{
  const field=$(id);

  if(field){
   field.addEventListener("input",saveGhostSettings);
   field.addEventListener("change",saveGhostSettings);
  }
 });

 applyGhostSettings();
}

/* Load saved data */

function load(){
 try{
  items=JSON.parse(localStorage.getItem(KEY)||"[]").map((x,i)=>({
   ...x,
   id:x.id||String(Date.now()+i),
   title:x.title||x.name||"لینک",
   url:x.url||x.link||"",
   category:x.category||"شخصی",
   note:x.note||"",
   tags:Array.isArray(x.tags)?x.tags.join(", "):String(x.tags||""),
   favorite:!!(x.favorite||x.fav),
   createdAt:x.createdAt||Date.now()
  }));
 }catch{
  items=[];
  toast("خواندن اطلاعات قبلی ممکن نشد");
 }

 try{
  const saved=JSON.parse(localStorage.getItem(CAT_KEY)||"null");

  if(Array.isArray(saved)){
   cats=[...new Set([...defaults,...saved.filter(x=>typeof x==="string")])];
  }
 }catch{}

 items.forEach(x=>{
  if(x.category&&!cats.includes(x.category))cats.push(x.category);
 });

 setTheme(localStorage.getItem(THEME_KEY)||"violet");
}

function persistCats(){
 try{
  localStorage.setItem(CAT_KEY,JSON.stringify(cats));
 }catch{
  toast("ذخیره دسته‌ها ممکن نشد");
 }
}

function save(){
 try{
  localStorage.setItem(KEY,JSON.stringify(items));
  render();
 }catch{
  toast("فضای ذخیره‌سازی دستگاه کافی نیست");
 }
}

function hostOf(url){
 try{
  return new URL(/^https?:\/\//i.test(url)?url:"https://"+url).hostname;
 }catch{
  return url;
 }
}

/* Link cards */

function card(x){
 return `<article class="card">
  <button class="star ${x.favorite?"is-favorite":""}" data-fav="${esc(x.id)}" aria-label="علاقه‌مندی">${x.favorite?"★":"☆"}</button>
  <div class="card-title-row"><span class="link-mark">↗</span><b>${esc(x.title)}</b></div>
  <small class="host" dir="ltr">${esc(hostOf(x.url))}</small>
  <p>${esc(x.note||"بدون یادداشت")}</p>
  ${x.tags?`<div class="card-tags">${String(x.tags).split(",").map(t=>t.trim()).filter(Boolean).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>`:""}
  <span class="tag">${esc(x.category)}</span>
  <div class="card-actions">
   <button data-open="${esc(x.id)}">باز کردن ↗</button>
   <button data-edit="${esc(x.id)}">ویرایش</button>
   <button data-del="${esc(x.id)}">حذف</button>
  </div>
 </article>`;
}

function grid(id,list){
 const el=$(id);
 if(el)el.innerHTML=list.map(card).join("");
}

function renderCategorySelect(selected){
 const select=$("category");
 if(!select)return;

 const previous=selected??select.value;

 select.replaceChildren(...cats.map(c=>{
  const option=document.createElement("option");
  option.value=c;
  option.textContent=c;
  return option;
 }));

 if(previous&&cats.includes(previous))select.value=previous;
 else if(cats.length)select.value=cats[0];
}

/* Render pages */

function render(){
 $("total").textContent=fa(items.length);
 $("favs").textContent=fa(items.filter(x=>x.favorite).length);
 $("cats").textContent=fa(cats.length);

 grid("recent",[...items].sort((a,b)=>b.createdAt-a.createdAt).slice(0,4));

 const q=($("search").value||"").toLowerCase();
 const sort=$("sort").value;

 let filtered=items.filter(x=>
  [x.title,x.url,x.note,x.tags,x.category].join(" ").toLowerCase().includes(q)
 );

 if(sort==="oldest")filtered.sort((a,b)=>a.createdAt-b.createdAt);
 else if(sort==="az")filtered.sort((a,b)=>a.title.localeCompare(b.title,"fa"));
 else filtered.sort((a,b)=>b.createdAt-a.createdAt);

 grid("all",filtered);
 grid("favorite-list",items.filter(x=>x.favorite));

 $("empty-links").hidden=filtered.length!==0;
 $("empty-favorites").hidden=items.some(x=>x.favorite);

 $("category-list").innerHTML=cats.map(c=>`
  <button class="category-tile" data-cat="${esc(c)}">
   <span>✧</span>
   <b>${esc(c)}</b>
   <small>${fa(items.filter(x=>x.category===c).length)} لینک</small>
  </button>
 `).join("");

 renderCategorySelect();
}

/* Form draft */

function readFormDraft(){
 try{
  return JSON.parse(localStorage.getItem(DRAFT_KEY)||"null");
 }catch{
  return null;
 }
}

function saveFormDraft(){
 if(!$("modal").classList.contains("open")||$("form").dataset.edit)return;

 const draft={
  title:$("title").value,
  url:$("url").value,
  category:$("category").value,
  tags:$("tags").value,
  note:$("note").value,
  favorite:$("favorite").checked
 };

 try{
  localStorage.setItem(DRAFT_KEY,JSON.stringify(draft));
 }catch{}
}

function restoreFormDraft(){
 const draft=readFormDraft();
 if(!draft||typeof draft!=="object")return;

 for(const id of ["title","url","tags","note"]){
  const field=$(id);
  if(!field.value&&typeof draft[id]==="string")field.value=draft[id];
 }

 if(draft.category&&cats.includes(draft.category)){
  $("category").value=draft.category;
 }

 if(typeof draft.favorite==="boolean"){
  $("favorite").checked=draft.favorite;
 }
}

/* Navigation */

function page(p){
 document.querySelectorAll(".page").forEach(x=>{
  x.classList.toggle("active",x.id===p);
 });

 document.querySelectorAll("[data-page]").forEach(x=>{
  x.classList.toggle("active",x.dataset.page===p);
 });

 $("crumb").textContent="فضای شخصی / "+({
  home:"خانه",
  links:"همه لینک‌ها",
  favorites:"علاقه‌مندی‌ها",
  categories:"دسته‌بندی‌ها",
  settings:"تنظیمات"
 }[p]||"خانه");

 window.scrollTo({top:0,behavior:"smooth"});
}

/* Link modal */

function modal(x){
 $("form").reset();

 if(x?.category&&!cats.includes(x.category)){
  cats.push(x.category);
  persistCats();
 }

 renderCategorySelect(x?.category||cats[0]);

 $("form").dataset.edit=x?.id||"";
 $("form-title").textContent=x?"ویرایش لینک":"ذخیره لینک جدید";

 if(x){
  $("title").value=x.title;
  $("url").value=x.url;
  $("category").value=x.category;
  $("tags").value=x.tags||"";
  $("note").value=x.note||"";
  $("favorite").checked=!!x.favorite;
 }else{
  restoreFormDraft();
 }

 $("modal").classList.add("open");
 $("modal").setAttribute("aria-hidden","false");
 document.body.style.overflow="hidden";
}

function closeModal(){
 $("modal").classList.remove("open");
 $("modal").setAttribute("aria-hidden","true");
 document.body.style.overflow="";
}

/* Click events */

document.addEventListener("click",e=>{
 const theme=e.target.closest("[data-theme-choice]");

 if(theme){
  setTheme(theme.dataset.themeChoice);
  toast("پوسته تغییر کرد");
  return;
 }

 const p=e.target.closest("[data-page]");

 if(p){
  e.preventDefault();
  page(p.dataset.page);
  return;
 }

 let b=e.target.closest("[data-fav]");

 if(b){
  const x=items.find(a=>a.id==b.dataset.fav);
  if(x){
   x.favorite=!x.favorite;
   save();
  }
  return;
 }

 b=e.target.closest("[data-del]");

 if(b){
  if(confirm("این لینک حذف شود؟")){
   items=items.filter(a=>a.id!=b.dataset.del);
   save();
   toast("لینک حذف شد");
  }
  return;
 }

 b=e.target.closest("[data-edit]");

 if(b){
  modal(items.find(a=>a.id==b.dataset.edit));
  return;
 }

 b=e.target.closest("[data-open]");

 if(b){
  const x=items.find(a=>a.id==b.dataset.open);

  if(x){
   window.open(
    /^https?:\/\//i.test(x.url)?x.url:"https://"+x.url,
    "_blank",
    "noopener"
   );
  }
  return;
 }

 b=e.target.closest("[data-cat]");

 if(b){
  page("links");
  $("search").value=b.dataset.cat;
  render();
 }
});

/* Form events */

$("new").addEventListener("click",()=>modal());
$("new2").addEventListener("click",()=>modal());

$("close").addEventListener("click",e=>{
 e.preventDefault();
 e.stopPropagation();
 closeModal();
});

$("close").addEventListener("pointerup",e=>{
 e.preventDefault();
 e.stopPropagation();
 closeModal();
});

$("modal").addEventListener("click",e=>{
 if(e.target===$("modal"))closeModal();
});

document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&$("modal").classList.contains("open")){
  closeModal();
 }
});

$("form").addEventListener("input",saveFormDraft);
$("form").addEventListener("change",saveFormDraft);
$("form").addEventListener("focusout",saveFormDraft);

$("form").addEventListener("focusin",e=>{
 const field=e.target;

 if(!["title","url","tags","note"].includes(field.id)||field.value)return;

 const draft=readFormDraft();

 if(draft&&typeof draft[field.id]==="string"){
  field.value=draft[field.id];
 }
});

$("form").addEventListener("submit",e=>{
 e.preventDefault();

 const id=e.currentTarget.dataset.edit;

 const data={
  title:$("title").value.trim(),
  url:$("url").value.trim(),
  category:$("category").value,
  tags:$("tags").value.trim(),
  note:$("note").value.trim(),
  favorite:$("favorite").checked
 };

 if(!data.title||!data.url||!data.category){
  toast("عنوان، آدرس و دسته‌بندی را کامل کن");
  return;
 }

 if(!/^https?:\/\//i.test(data.url)){
  data.url="https://"+data.url;
 }

 try{
  const parsed=new URL(data.url);

  if(!["http:","https:"].includes(parsed.protocol)||!parsed.hostname){
   throw new Error("url");
  }

  data.url=parsed.href;
 }catch{
  toast("آدرس لینک معتبر نیست");
  $("url").focus();
  return;
 }

 if(id){
  const old=items.find(x=>x.id==id);
  if(old)Object.assign(old,data);
 }else{
  items.unshift({...data,id:String(Date.now()),createdAt:Date.now()});
 }

 try{
  localStorage.removeItem(DRAFT_KEY);
 }catch{}

 closeModal();
 save();
 toast(id?"تغییرات ذخیره شد":"در GhostTab ذخیره شد");
});

/* Search and sorting */

$("search").addEventListener("input",render);
$("sort").addEventListener("change",render);

/* Categories */

$("addcat").addEventListener("click",()=>{
 const c=prompt("نام دسته‌بندی جدید:");

 if(c?.trim()&&!cats.includes(c.trim())){
  cats.push(c.trim());
  persistCats();
  render();
  toast("دسته‌بندی اضافه شد");
 }
});

/* Backup export */

$("export").addEventListener("click",()=>{
 const data={
  app:"GhostTab",
  version:3,
  exportedAt:new Date().toISOString(),
  items,
  categories:cats
 };

 const a=document.createElement("a");
 const u=URL.createObjectURL(
  new Blob([JSON.stringify(data,null,2)],{type:"application/json"})
 );

 a.href=u;
 a.download="GhostTab-backup.json";
 a.click();

 setTimeout(()=>URL.revokeObjectURL(u),1000);
 toast("فایل پشتیبان آماده شد");
});

/* Backup import */

$("import").addEventListener("change",async e=>{
 const file=e.target.files?.[0];
 if(!file)return;

 try{
  const d=JSON.parse(await file.text());

  if(!Array.isArray(d.items))throw new Error("invalid");

  if(confirm("اطلاعات فعلی با اطلاعات فایل پشتیبان جایگزین شود؟")){
   items=d.items.map((x,i)=>({
    ...x,
    id:x.id||String(Date.now()+i),
    favorite:!!(x.favorite||x.fav)
   }));

   cats=[
    ...new Set([
     ...defaults,
     ...(Array.isArray(d.categories)?d.categories.filter(x=>typeof x==="string"):[])
    ])
   ];

   items.forEach(x=>{
    if(x.category&&!cats.includes(x.category))cats.push(x.category);
   });

   persistCats();
   save();
   toast("بازیابی اطلاعات انجام شد");
  }
 }catch{
  toast("فایل پشتیبان معتبر نیست");
 }

 e.target.value="";
});

/* Start GhostTab */

load();
render();
initGhostSettings();

if("serviceWorker"in navigator&&location.protocol.startsWith("http")){
 navigator.serviceWorker.register("./sw.js").catch(()=>{});
}

})();
