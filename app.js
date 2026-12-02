
(()=>{
"use strict";

const KEY="ghosttab_items_v3";
const CAT_KEY="ghosttab_categories_v1";
const THEME_KEY="ghosttab_theme_v1";
const DRAFT_KEY="ghosttab_form_draft_v1";
const GHOST_KEY="ghosttab_appearance_v1";

const defaults=["یادگیری","طراحی","سرگرمی","ابزارها","مطالعه","شخصی"];
let items=[],cats=[...defaults];
let currentGhostMood="home";
let reminderTimer=null;
let reminderTarget=null;

const $=id=>document.getElementById(id);
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function toast(t){
 const el=$("toast");
 if(!el)return;
 el.textContent=t;
 el.classList.add("show");
 clearTimeout(toast.timer);
 toast.timer=setTimeout(()=>el.classList.remove("show"),3000);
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
 }catch{return defaults;}
}

function createGhostImage(style,color){
 const images={
  classic:"./ghost-classic.webp",
  playful:"./ghost-playful.webp",
  neon:"./ghost-neon.webp",
  sleepy:"./ghost-sleepy.webp",
  pixel:"./ghost-pixel.webp",
  mischievous:"./ghost-mischievous.webp"
 };
 return images[style]||images.classic;
}

/* Automatic Ghost moods */

function getMoodStyle(mood){
 const moods={
  home:null,happy:"playful",search:"mischievous",
  favorites:"playful",categories:"pixel",
  empty:"sleepy",settings:"neon"
 };
 return moods[mood]??null;
}

function setGhostMood(mood){
 currentGhostMood=mood||"home";
 updateGhostPreview();
}

function refreshGhostMood(){
 const active=document.querySelector(".page.active");
 const current=active?.id||"home";

 if(current==="favorites"){
  setGhostMood(items.some(x=>x.favorite)?"favorites":"empty");
  return;
 }
 if(current==="categories"){setGhostMood("categories");return;}
 if(current==="settings"){setGhostMood("settings");return;}

 if(current==="links"){
  const q=($("search")?.value||"").trim().toLowerCase();
  if(!q){setGhostMood("home");return;}

  const hasResults=items.some(x=>
   [x.title,x.url,x.note,x.tags,x.category]
    .join(" ").toLowerCase().includes(q)
  );
  setGhostMood(hasResults?"search":"empty");
  return;
 }

 setGhostMood(items.length?"home":"empty");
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

 document.querySelectorAll("#ghost-preview-img, .brand img, .mobile-brand img").forEach(img=>{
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
  const moodStyle=getMoodStyle(currentGhostMood)||settings.style;
  hero.src=createGhostImage(moodStyle,settings.color);
  hero.style.filter=moodStyle==="neon"
   ?`drop-shadow(0 0 12px ${settings.color})`
   :`drop-shadow(0 8px 18px ${settings.color}88)`;
  hero.style.transform=
   moodStyle==="playful"?"rotate(-8deg)":
   moodStyle==="mischievous"?"rotate(5deg)":
   moodStyle==="sleepy"?"rotate(7deg)":"none";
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

 const settings={style:style.value,color:color.value,size:Number(size.value)};
 try{localStorage.setItem(GHOST_KEY,JSON.stringify(settings));}
 catch{toast("ذخیره تنظیمات روح ممکن نشد");}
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

/* Pinned links styling */

function initPinStyles(){
 if($("ghost-pin-styles"))return;

 const style=document.createElement("style");
 style.id="ghost-pin-styles";
 style.textContent=`
  .card{position:relative}
  .card.is-pinned{
   border:1px solid var(--accent,#a984ff);
   box-shadow:0 0 0 1px color-mix(in srgb,var(--accent,#a984ff) 18%,transparent);
  }
  .pin-button,.reminder-button{
   border:1px solid var(--border,rgba(255,255,255,.14));
   background:transparent;
   color:inherit;
   border-radius:9px;
   padding:6px 10px;
   cursor:pointer;
   font:inherit;
   font-size:12px;
  }
  .pin-button.is-pinned{
   background:rgba(169,132,255,.16);
   border-color:#a984ff;
   color:#cbb6ff;
  }
  .pinned-label,.reminder-label{
   display:inline-block;
   margin:0 0 8px 6px;
   padding:3px 8px;
   border-radius:20px;
   background:rgba(169,132,255,.15);
   color:#cbb6ff;
   font-size:11px;
  }
  .reminder-overlay{
   position:fixed;inset:0;z-index:10000;
   display:none;align-items:center;justify-content:center;
   padding:18px;background:rgba(0,0,0,.7);
  }
  .reminder-overlay.open{display:flex}
  .reminder-box{
   width:min(100%,390px);padding:24px;
   border:1px solid #ffffff22;border-radius:20px;
   background:#171525;color:#fff;
   box-shadow:0 20px 70px #0008;
   font-family:inherit;
  }
  .reminder-box h3{margin:0 0 8px;font-size:20px}
  .reminder-box p{font-size:13px;line-height:1.8;color:#c5bfd7}
  .reminder-box input{
   width:100%;box-sizing:border-box;padding:12px;
   margin:10px 0 16px;border:1px solid #ffffff30;
   border-radius:10px;background:#24203a;color:#fff;
   font:inherit;direction:ltr;
  }
  .reminder-actions{display:flex;gap:8px;flex-wrap:wrap}
  .reminder-actions button{
   flex:1;padding:11px;border:0;border-radius:10px;
   font:inherit;cursor:pointer;
  }
  .reminder-save{background:#a984ff;color:#160f25}
  .reminder-cancel{background:#ffffff18;color:#fff}
  .reminder-remove{background:#6e283d;color:#fff}
  body[data-theme="light"] .reminder-box{
   background:#fff;color:#29223c;border-color:#ded5fb;
  }
  body[data-theme="light"] .reminder-box p{color:#665d79}
  body[data-theme="light"] .reminder-box input{
   background:#f1edff;color:#29223c;border-color:#ded5fb;
  }
 `;
 document.head.appendChild(style);
}

/* Reminders */

function localDateTimeValue(timestamp){
 const d=new Date(timestamp);
 const pad=n=>String(n).padStart(2,"0");
 return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function initReminderModal(){
 if($("reminder-overlay"))return;

 const overlay=document.createElement("div");
 overlay.id="reminder-overlay";
 overlay.className="reminder-overlay";
 overlay.innerHTML=`
  <div class="reminder-box" role="dialog" aria-modal="true" aria-labelledby="reminder-title">
   <h3 id="reminder-title">⏰ یادآور لینک</h3>
   <p id="reminder-description">زمانی را برای یادآوری انتخاب کن.</p>
   <label for="reminder-date">تاریخ و ساعت</label>
   <input id="reminder-date" type="datetime-local">
   <div class="reminder-actions">
    <button type="button" class="reminder-save" id="reminder-save">ذخیره یادآور</button>
    <button type="button" class="reminder-cancel" id="reminder-cancel">انصراف</button>
    <button type="button" class="reminder-remove" id="reminder-remove">حذف یادآور</button>
   </div>
  </div>
 `;
 document.body.appendChild(overlay);

 $("reminder-cancel").addEventListener("click",closeReminderModal);
 overlay.addEventListener("click",e=>{
  if(e.target===overlay)closeReminderModal();
 });

 $("reminder-save").addEventListener("click",saveReminderFromModal);
 $("reminder-remove").addEventListener("click",removeReminderFromModal);

 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&overlay.classList.contains("open")){
   closeReminderModal();
  }
 });
}

function openReminderModal(id){
 const item=items.find(x=>x.id===id);
 if(!item)return;

 reminderTarget=id;
 initReminderModal();

 $("reminder-description").textContent=`برای «${item.title}» یک زمان یادآوری انتخاب کن.`;
 $("reminder-date").min=localDateTimeValue(Date.now()+60000);
 $("reminder-date").value=item.reminderAt&&!item.reminderSent
  ?localDateTimeValue(item.reminderAt)
  :localDateTimeValue(Date.now()+3600000);

 $("reminder-remove").style.display=item.reminderAt?"block":"none";
 $("reminder-overlay").classList.add("open");
}

function closeReminderModal(){
 const overlay=$("reminder-overlay");
 if(overlay)overlay.classList.remove("open");
 reminderTarget=null;
}

async function requestNotificationPermission(){
 if(!("Notification"in window))return "unsupported";
 if(Notification.permission==="granted")return "granted";
 if(Notification.permission==="denied")return "denied";

 try{return await Notification.requestPermission();}
 catch{return "denied";}
}

async function saveReminderFromModal(){
 const item=items.find(x=>x.id===reminderTarget);
 if(!item)return;

 const value=$("reminder-date").value;
 const timestamp=new Date(value).getTime();

 if(!value||!Number.isFinite(timestamp)||timestamp<=Date.now()){
  toast("یک تاریخ و ساعت معتبر در آینده انتخاب کن");
  return;
 }

 item.reminderAt=timestamp;
 item.reminderSent=false;

 const permission=await requestNotificationPermission();

 save();
 closeReminderModal();

 if(permission==="granted"){
  toast("یادآور ذخیره شد و اعلان فعال است");
 }else if(permission==="unsupported"){
  toast("یادآور ذخیره شد؛ مرورگر از اعلان پشتیبانی نمی‌کند");
 }else{
  toast("یادآور ذخیره شد؛ اجازه اعلان داده نشده است");
 }

 checkReminders();
}

function removeReminderFromModal(){
 const item=items.find(x=>x.id===reminderTarget);
 if(item){
  delete item.reminderAt;
  delete item.reminderSent;
  save();
  toast("یادآور حذف شد");
 }
 closeReminderModal();
}

async function sendReminderNotification(item){
 const title="یادآور GhostTab";
 const options={
  body:`زمان بازکردن لینک «${item.title}» رسیده است.`,
  icon:"./icon.svg",
  tag:"ghosttab-reminder-"+item.id,
  data:{url:item.url}
 };

 try{
  if("serviceWorker"in navigator){
   const registration=await navigator.serviceWorker.getRegistration();
   if(registration&&registration.showNotification){
    await registration.showNotification(title,options);
    return true;
   }
  }

  if("Notification"in window&&Notification.permission==="granted"){
   const notification=new Notification(title,options);
   notification.onclick=()=>{
    window.focus();
    if(item.url)window.open(item.url,"_blank","noopener");
    notification.close();
   };
   return true;
  }
 }catch{}

 return false;
}

async function checkReminders(){
 const now=Date.now();
 const due=items.filter(x=>
  x.reminderAt&&!x.reminderSent&&Number(x.reminderAt)<=now
 );

 for(const item of due){
  item.reminderSent=true;
  const sent=await sendReminderNotification(item);

  if(!sent){
   toast("یادآور: "+item.title);
  }
 }

 if(due.length){
  try{localStorage.setItem(KEY,JSON.stringify(items));}catch{}
  render();
 }
}

function initReminderSystem(){
 initReminderModal();
 if(reminderTimer)clearInterval(reminderTimer);
 checkReminders();
 reminderTimer=setInterval(checkReminders,15000);
 document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)checkReminders();
 });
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
   pinned:!!x.pinned,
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
 try{localStorage.setItem(CAT_KEY,JSON.stringify(cats));}
 catch{toast("ذخیره دسته‌ها ممکن نشد");}
}

function save(){
 try{
  localStorage.setItem(KEY,JSON.stringify(items));
  render();
  refreshGhostMood();
 }catch{
  toast("فضای ذخیره‌سازی دستگاه کافی نیست");
 }
}

function hostOf(url){
 try{return new URL(/^https?:\/\//i.test(url)?url:"https://"+url).hostname;}
 catch{return url;}
}

/* Link cards */

function card(x){
 const reminderLabel=x.reminderAt
  ?(x.reminderSent?"یادآور انجام شد":"⏰ "+new Date(x.reminderAt).toLocaleString("fa-IR"))
  :"";

 return `<article class="card ${x.pinned?"is-pinned":""}">
  ${x.pinned?'<span class="pinned-label">📌 سنجاق‌شده</span>':""}
  ${reminderLabel?`<span class="reminder-label">${esc(reminderLabel)}</span>`:""}
  <button class="star ${x.favorite?"is-favorite":""}" data-fav="${esc(x.id)}" aria-label="علاقه‌مندی">${x.favorite?"★":"☆"}</button>
  <div class="card-title-row"><span class="link-mark">↗</span><b>${esc(x.title)}</b></div>
  <small class="host" dir="ltr">${esc(hostOf(x.url))}</small>
  <p>${esc(x.note||"بدون یادداشت")}</p>
  ${x.tags?`<div class="card-tags">${String(x.tags).split(",").map(t=>t.trim()).filter(Boolean).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>`:""}
  <span class="tag">${esc(x.category)}</span>
  <div class="card-actions">
   <button class="pin-button ${x.pinned?"is-pinned":""}" data-pin="${esc(x.id)}">${x.pinned?"📌 برداشتن سنجاق":"📍 پین کردن"}</button>
   <button class="reminder-button" data-reminder="${esc(x.id)}">${x.reminderAt?"⏰ تغییر یادآور":"⏰ یادآوری"}</button>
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

 const pinnedFirst=(a,b)=>Number(!!b.pinned)-Number(!!a.pinned);

 grid("recent",[...items].sort((a,b)=>pinnedFirst(a,b)||b.createdAt-a.createdAt).slice(0,4));

 const q=($("search").value||"").toLowerCase();
 const sort=$("sort").value;

 let filtered=items.filter(x=>
  [x.title,x.url,x.note,x.tags,x.category].join(" ").toLowerCase().includes(q)
 );

 if(sort==="oldest")filtered.sort((a,b)=>pinnedFirst(a,b)||a.createdAt-b.createdAt);
 else if(sort==="az")filtered.sort((a,b)=>pinnedFirst(a,b)||a.title.localeCompare(b.title,"fa"));
 else filtered.sort((a,b)=>pinnedFirst(a,b)||b.createdAt-a.createdAt);

 grid("all",filtered);
 grid("favorite-list",items.filter(x=>x.favorite).sort(pinnedFirst));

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
 try{return JSON.parse(localStorage.getItem(DRAFT_KEY)||"null");}
 catch{return null;}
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
 try{localStorage.setItem(DRAFT_KEY,JSON.stringify(draft));}catch{}
}

function restoreFormDraft(){
 const draft=readFormDraft();
 if(!draft||typeof draft!=="object")return;

 for(const id of ["title","url","tags","note"]){
  const field=$(id);
  if(!field.value&&typeof draft[id]==="string")field.value=draft[id];
 }
 if(draft.category&&cats.includes(draft.category))$("category").value=draft.category;
 if(typeof draft.favorite==="boolean")$("favorite").checked=draft.favorite;
}

/* Navigation */

function page(p){
 document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===p));
 document.querySelectorAll("[data-page]").forEach(x=>x.classList.toggle("active",x.dataset.page===p));

 $("crumb").textContent="فضای شخصی / "+({
  home:"خانه",links:"همه لینک‌ها",favorites:"علاقه‌مندی‌ها",
  categories:"دسته‌بندی‌ها",settings:"تنظیمات"
 }[p]||"خانه");

 refreshGhostMood();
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

 let b=e.target.closest("[data-reminder]");
 if(b){
  openReminderModal(b.dataset.reminder);
  return;
 }

 b=e.target.closest("[data-pin]");
 if(b){
  const x=items.find(a=>a.id==b.dataset.pin);
  if(x){
   x.pinned=!x.pinned;
   save();
   toast(x.pinned?"لینک پین شد و به بالای فهرست رفت":"سنجاق لینک برداشته شد");
  }
  return;
 }

 b=e.target.closest("[data-fav]");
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
   window.open(/^https?:\/\//i.test(x.url)?x.url:"https://"+x.url,"_blank","noopener");
  }
  return;
 }

 b=e.target.closest("[data-cat]");
 if(b){
  page("links");
  $("search").value=b.dataset.cat;
  render();
  refreshGhostMood();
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
 if(e.key==="Escape"&&$("modal").classList.contains("open"))closeModal();
});

$("form").addEventListener("input",saveFormDraft);
$("form").addEventListener("change",saveFormDraft);
$("form").addEventListener("focusout",saveFormDraft);

$("form").addEventListener("focusin",e=>{
 const field=e.target;
 if(!["title","url","tags","note"].includes(field.id)||field.value)return;

 const draft=readFormDraft();
 if(draft&&typeof draft[field.id]==="string")field.value=draft[field.id];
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

 if(!/^https?:\/\//i.test(data.url))data.url="https://"+data.url;

 try{
  const parsed=new URL(data.url);
  if(!["http:","https:"].includes(parsed.protocol)||!parsed.hostname)throw new Error("url");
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
  items.unshift({...data,id:String(Date.now()),createdAt:Date.now(),pinned:false});
 }

 try{localStorage.removeItem(DRAFT_KEY);}catch{}

 closeModal();
 save();
 toast(id?"تغییرات ذخیره شد":"در GhostTab ذخیره شد");
 setGhostMood("happy");
});

/* Search and sorting */

$("search").addEventListener("input",()=>{
 render();
 refreshGhostMood();
});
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
 const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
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
    favorite:!!(x.favorite||x.fav),
    pinned:!!x.pinned
   }));

   cats=[...new Set([
    ...defaults,
    ...(Array.isArray(d.categories)?d.categories.filter(x=>typeof x==="string"):[ ])
   ])];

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
initPinStyles();
initReminderSystem();
render();
initGhostSettings();
refreshGhostMood();

if("serviceWorker"in navigator&&location.protocol.startsWith("http")){
 navigator.serviceWorker.register("./sw.js").catch(()=>{});
}

})();
