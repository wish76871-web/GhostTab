
(()=>{
"use strict";

const KEY="ghosttab_items_v3";
const CAT_KEY="ghosttab_categories_v1";
const THEME_KEY="ghosttab_theme_v1";
const DRAFT_KEY="ghosttab_form_draft_v1";
const GHOST_KEY="ghosttab_appearance_v1";
const COLLECTION_KEY="ghosttab_collections_v1";
const HISTORY_KEY="ghosttab_history_v1";

const defaults=["یادگیری","طراحی","سرگرمی","ابزارها","مطالعه","شخصی"];
let items=[],cats=[...defaults],collections=[],historyItems=[];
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
  .pin-button,.reminder-button,.collection-button{
   border:1px solid var(--border,rgba(255,255,255,.14));
   background:transparent;color:inherit;border-radius:9px;
   padding:6px 10px;cursor:pointer;font:inherit;font-size:12px;
  }
  .pin-button.is-pinned{
   background:rgba(169,132,255,.16);
   border-color:#a984ff;color:#cbb6ff;
  }
  .pinned-label,.reminder-label,.collection-label{
   display:inline-block;margin:0 0 8px 6px;padding:3px 8px;
   border-radius:20px;background:rgba(169,132,255,.15);
   color:#cbb6ff;font-size:11px;
  }
  .reminder-overlay,.collection-overlay,.history-overlay{
   position:fixed;inset:0;z-index:10000;display:none;
   align-items:center;justify-content:center;padding:18px;
   background:rgba(0,0,0,.7);
  }
  .reminder-overlay.open,.collection-overlay.open,.history-overlay.open{display:flex}
  .reminder-box,.collection-box,.history-box{
   width:min(100%,430px);max-height:85vh;overflow:auto;
   padding:24px;border:1px solid #ffffff22;border-radius:20px;
   background:#171525;color:#fff;box-shadow:0 20px 70px #0008;
   font-family:inherit;
  }
  .reminder-box h3,.collection-box h3,.history-box h3{margin:0 0 8px;font-size:20px}
  .reminder-box p,.collection-box p,.history-box p{
   font-size:13px;line-height:1.8;color:#c5bfd7
  }
  .reminder-box input,.collection-box input{
   width:100%;box-sizing:border-box;padding:12px;margin:10px 0 16px;
   border:1px solid #ffffff30;border-radius:10px;
   background:#24203a;color:#fff;font:inherit;
  }
  .reminder-box input{direction:ltr}
  .reminder-actions,.collection-actions,.history-actions{
   display:flex;gap:8px;flex-wrap:wrap;margin-top:12px
  }
  .reminder-actions button,.collection-actions button,
  .collection-row button,.collection-link button,
  .history-actions button,.history-entry button{
   flex:1;padding:10px;border:0;border-radius:10px;
   font:inherit;cursor:pointer
  }
  .reminder-save,.collection-primary,.history-primary{background:#a984ff;color:#160f25}
  .reminder-cancel,.collection-secondary,.history-secondary{background:#ffffff18;color:#fff}
  .reminder-remove,.collection-danger,.history-danger{background:#6e283d;color:#fff}
  .collection-row,.collection-link,.history-entry{
   display:flex;align-items:center;justify-content:space-between;
   gap:10px;padding:12px;margin:8px 0;
   border:1px solid #ffffff20;border-radius:12px;
  }
  .collection-row strong,.collection-link strong,
  .history-entry strong{
   display:block;font-size:13px;overflow-wrap:anywhere
  }
  .collection-row small,.collection-link small,
  .history-entry small{
   display:block;margin-top:4px;color:#c5bfd7;font-size:11px
  }
  .collection-row>div:first-child,.collection-link>div:first-child,
  .history-entry>div:first-child{min-width:0;flex:1}
  .collection-row .collection-actions{margin:0;flex:1}
  .collection-row .collection-actions button{font-size:11px;padding:8px 5px}
  .collection-check{
   display:flex;align-items:center;gap:9px;padding:10px 4px;
   font-size:13px;border-bottom:1px solid #ffffff12
  }
  .collection-check input{width:auto;margin:0;accent-color:#a984ff}
  .collection-empty,.history-empty{
   text-align:center;padding:22px 10px;color:#c5bfd7;font-size:13px
  }
  .collection-top,.history-top{
   display:flex;align-items:center;justify-content:space-between;gap:10px
  }
  .collection-top button,.history-top button{
   border:0;background:#ffffff18;color:inherit;border-radius:9px;
   padding:7px 12px;font:inherit;cursor:pointer
  }
  .history-entry{align-items:flex-start}
  .history-entry .history-entry-actions{
   display:flex;flex-direction:column;gap:6px;flex:0 0 86px
  }
  .history-entry button{font-size:11px;padding:8px 5px}
  .history-url{
   direction:ltr;text-align:left;overflow-wrap:anywhere;
   max-width:100%;font-size:10px!important
  }
  body[data-theme="light"] .reminder-box,
  body[data-theme="light"] .collection-box,
  body[data-theme="light"] .history-box{
   background:#fff;color:#29223c;border-color:#ded5fb
  }
  body[data-theme="light"] .reminder-box p,
  body[data-theme="light"] .collection-box p,
  body[data-theme="light"] .history-box p,
  body[data-theme="light"] .collection-row small,
  body[data-theme="light"] .collection-link small,
  body[data-theme="light"] .history-entry small{color:#665d79}
  body[data-theme="light"] .reminder-box input,
  body[data-theme="light"] .collection-box input{
   background:#f1edff;color:#29223c;border-color:#ded5fb
  }
  body[data-theme="light"] .collection-row,
  body[data-theme="light"] .collection-link,
  body[data-theme="light"] .history-entry{border-color:#ded5fb}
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
  if(e.key==="Escape"&&overlay.classList.contains("open"))closeReminderModal();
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

 if(permission==="granted")toast("یادآور ذخیره شد و اعلان فعال است");
 else if(permission==="unsupported")toast("یادآور ذخیره شد؛ مرورگر از اعلان پشتیبانی نمی‌کند");
 else toast("یادآور ذخیره شد؛ اجازه اعلان داده نشده است");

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
  icon:"./icon.svg",tag:"ghosttab-reminder-"+item.id,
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
 const due=items.filter(x=>x.reminderAt&&!x.reminderSent&&Number(x.reminderAt)<=now);

 for(const item of due){
  item.reminderSent=true;
  const sent=await sendReminderNotification(item);
  if(!sent)toast("یادآور: "+item.title);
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

/* Personal collections */

function loadCollections(){
 try{
  const saved=JSON.parse(localStorage.getItem(COLLECTION_KEY)||"[]");
  collections=Array.isArray(saved)?saved.filter(x=>x&&x.id&&x.name).map(x=>({
   id:String(x.id),name:String(x.name),createdAt:Number(x.createdAt)||Date.now()
  })):[];
 }catch{collections=[];}

 items.forEach(item=>{
  item.collections=Array.isArray(item.collections)
   ?item.collections.map(String).filter(id=>collections.some(c=>c.id===id))
   :[];
 });
}

function saveCollections(){
 try{
  localStorage.setItem(COLLECTION_KEY,JSON.stringify(collections));
  localStorage.setItem(KEY,JSON.stringify(items));
 }catch{
  toast("ذخیره مجموعه‌ها ممکن نشد");
 }
}

function initCollectionUI(){
 if($("collection-overlay"))return;

 const overlay=document.createElement("div");
 overlay.id="collection-overlay";
 overlay.className="collection-overlay";
 overlay.innerHTML=`
  <div class="collection-box" role="dialog" aria-modal="true" aria-labelledby="collection-title">
   <div class="collection-top">
    <h3 id="collection-title">▣ مجموعه‌های من</h3>
    <button type="button" id="collection-close">بستن ✕</button>
   </div>
   <div id="collection-content"></div>
  </div>
 `;
 document.body.appendChild(overlay);

 $("collection-close").addEventListener("click",closeCollectionUI);
 overlay.addEventListener("click",e=>{
  if(e.target===overlay)closeCollectionUI();
 });
}

function openCollectionUI(){
 initCollectionUI();
 showCollectionManager();
 $("collection-overlay").classList.add("open");
}

function closeCollectionUI(){
 $("collection-overlay")?.classList.remove("open");
}

function showCollectionManager(){
 const content=$("collection-content");
 if(!content)return;

 $("collection-title").textContent="▣ مجموعه‌های من";

 content.innerHTML=`
  <p>لینک‌هایت را در مجموعه‌های جداگانه مرتب کن.</p>
  <input id="collection-new-name" maxlength="45" placeholder="نام مجموعه جدید...">
  <div class="collection-actions">
   <button type="button" class="collection-primary" id="collection-create">＋ ساخت مجموعه</button>
  </div>
  <div id="collection-list"></div>
 `;

 $("collection-create").addEventListener("click",createCollection);
 $("collection-new-name").addEventListener("keydown",e=>{
  if(e.key==="Enter")createCollection();
 });

 renderCollectionList();
}

function renderCollectionList(){
 const list=$("collection-list");
 if(!list)return;

 if(!collections.length){
  list.innerHTML='<div class="collection-empty">هنوز مجموعه‌ای نساخته‌ای.</div>';
  return;
 }

 list.innerHTML=collections.map(c=>{
  const count=items.filter(x=>(x.collections||[]).includes(c.id)).length;
  return `
   <div class="collection-row">
    <div>
     <strong>${esc(c.name)}</strong>
     <small>${fa(count)} لینک</small>
    </div>
    <div class="collection-actions">
     <button type="button" class="collection-primary" data-collection-open="${esc(c.id)}">باز کردن</button>
     <button type="button" class="collection-secondary" data-collection-rename="${esc(c.id)}">تغییر نام</button>
     <button type="button" class="collection-danger" data-collection-delete="${esc(c.id)}">حذف</button>
    </div>
   </div>
  `;
 }).join("");
}

function createCollection(){
 const field=$("collection-new-name");
 const name=field?.value.trim();
 if(!name){toast("نام مجموعه را وارد کن");return;}

 if(collections.some(c=>c.name.toLowerCase()===name.toLowerCase())){
  toast("این نام قبلاً استفاده شده است");
  return;
 }

 collections.push({id:"col_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),name,createdAt:Date.now()});
 saveCollections();
 showCollectionManager();
 toast("مجموعه ساخته شد");
}

function renameCollection(id){
 const collection=collections.find(c=>c.id===id);
 if(!collection)return;

 const name=prompt("نام جدید مجموعه:",collection.name);
 if(name===null)return;
 const clean=name.trim();

 if(!clean){toast("نام مجموعه نمی‌تواند خالی باشد");return;}
 if(collections.some(c=>c.id!==id&&c.name.toLowerCase()===clean.toLowerCase())){
  toast("این نام قبلاً استفاده شده است");
  return;
 }

 collection.name=clean;
 saveCollections();
 showCollectionManager();
 toast("نام مجموعه تغییر کرد");
}

function deleteCollection(id){
 const collection=collections.find(c=>c.id===id);
 if(!collection)return;

 if(!confirm(`مجموعه «${collection.name}» حذف شود؟ لینک‌های داخل آن حذف نمی‌شوند.`))return;

 collections=collections.filter(c=>c.id!==id);
 items.forEach(item=>{
  item.collections=(item.collections||[]).filter(x=>x!==id);
 });

 saveCollections();
 showCollectionManager();
 toast("مجموعه حذف شد؛ لینک‌ها باقی ماندند");
}

function openCollectionDetails(id){
 const collection=collections.find(c=>c.id===id);
 if(!collection)return;

 const content=$("collection-content");
 const linked=items.filter(x=>(x.collections||[]).includes(id));

 $("collection-title").textContent=collection.name;
 content.innerHTML=`
  <div class="collection-actions">
   <button type="button" class="collection-secondary" id="collection-back">← بازگشت به مجموعه‌ها</button>
  </div>
  <p>${fa(linked.length)} لینک در این مجموعه</p>
  <div id="collection-links"></div>
 `;

 $("collection-back").addEventListener("click",showCollectionManager);

 const holder=$("collection-links");
 if(!linked.length){
  holder.innerHTML='<div class="collection-empty">این مجموعه هنوز لینکی ندارد. از دکمه «▣ مجموعه‌ها» روی کارت لینک‌ها استفاده کن.</div>';
  return;
 }

 holder.innerHTML=linked.map(item=>`
  <div class="collection-link">
   <div>
    <strong>${esc(item.title)}</strong>
    <small dir="ltr">${esc(hostOf(item.url))}</small>
   </div>
   <button type="button" class="collection-danger" data-collection-remove="${esc(item.id)}" data-from-collection="${esc(id)}">برداشتن</button>
  </div>
 `).join("");
}

function openCollectionAssignment(itemId){
 const item=items.find(x=>x.id===itemId);
 if(!item)return;

 initCollectionUI();
 const content=$("collection-content");
 $("collection-title").textContent="افزودن به مجموعه";

 if(!collections.length){
  content.innerHTML=`
   <p>برای مرتب‌کردن این لینک، ابتدا یک مجموعه بساز.</p>
   <input id="collection-new-name" maxlength="45" placeholder="نام مجموعه جدید...">
   <div class="collection-actions">
    <button type="button" class="collection-primary" id="collection-create">＋ ساخت مجموعه</button>
    <button type="button" class="collection-secondary" id="collection-assignment-close">بستن</button>
   </div>
  `;
  $("collection-create").addEventListener("click",()=>{
   createCollection();
   openCollectionAssignment(itemId);
  });
  $("collection-new-name").addEventListener("keydown",e=>{
   if(e.key==="Enter")$("collection-create").click();
  });
  $("collection-assignment-close").addEventListener("click",closeCollectionUI);
  $("collection-overlay").classList.add("open");
  return;
 }

 content.innerHTML=`
  <p>انتخاب کن این لینک در کدام مجموعه‌ها قرار بگیرد.</p>
  <div id="collection-check-list"></div>
  <div class="collection-actions">
   <button type="button" class="collection-primary" id="collection-assignment-save">ذخیره انتخاب‌ها</button>
   <button type="button" class="collection-secondary" id="collection-assignment-cancel">انصراف</button>
  </div>
 `;

 $("collection-check-list").innerHTML=collections.map(c=>`
  <label class="collection-check">
   <input type="checkbox" value="${esc(c.id)}" ${item.collections.includes(c.id)?"checked":""}>
   <span>${esc(c.name)}</span>
  </label>
 `).join("");

 $("collection-assignment-save").addEventListener("click",()=>{
  item.collections=[...$("collection-check-list").querySelectorAll("input:checked")].map(x=>x.value);
  saveCollections();
  save();
  closeCollectionUI();
  toast("مجموعه‌های لینک به‌روزرسانی شد");
 });

 $("collection-assignment-cancel").addEventListener("click",closeCollectionUI);
 $("collection-overlay").classList.add("open");
}

function removeFromCollection(itemId,collectionId){
 const item=items.find(x=>x.id===itemId);
 if(!item)return;

 item.collections=(item.collections||[]).filter(id=>id!==collectionId);
 saveCollections();
 openCollectionDetails(collectionId);
 toast("لینک از مجموعه برداشته شد");
}

/* Link history */

function loadHistory(){
 try{
  const saved=JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]");
  historyItems=Array.isArray(saved)?saved
   .filter(x=>x&&x.url)
   .map(x=>({
    id:String(x.id||("hist_"+Date.now()+"_"+Math.random().toString(36).slice(2,7))),
    title:String(x.title||"لینک بدون عنوان"),
    url:String(x.url),
    openedAt:Number(x.openedAt)||Date.now()
   }))
   .sort((a,b)=>b.openedAt-a.openedAt)
   .slice(0,200):[];
 }catch{historyItems=[];}
}

function saveHistory(){
 try{
  localStorage.setItem(HISTORY_KEY,JSON.stringify(historyItems));
 }catch{
  toast("ذخیره تاریخچه ممکن نشد");
 }
}

function recordHistory(item){
 if(!item||!item.url)return;

 historyItems.unshift({
  id:"hist_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),
  title:item.title||"لینک بدون عنوان",
  url:item.url,
  openedAt:Date.now()
 });

 historyItems=historyItems.slice(0,200);
 saveHistory();
}

function initHistoryUI(){
 if($("history-overlay"))return;

 const overlay=document.createElement("div");
 overlay.id="history-overlay";
 overlay.className="history-overlay";
 overlay.innerHTML=`
  <div class="history-box" role="dialog" aria-modal="true" aria-labelledby="history-title">
   <div class="history-top">
    <h3 id="history-title">◷ تاریخچه لینک‌ها</h3>
    <button type="button" id="history-close">بستن ✕</button>
   </div>
   <p>آخرین لینک‌هایی که از داخل GhostTab باز کرده‌ای.</p>
   <div class="history-actions">
    <button type="button" class="history-danger" id="history-clear">پاک‌کردن همه تاریخچه</button>
   </div>
   <div id="history-list"></div>
  </div>
 `;
 document.body.appendChild(overlay);

 $("history-close").addEventListener("click",closeHistoryUI);
 overlay.addEventListener("click",e=>{
  if(e.target===overlay)closeHistoryUI();
 });

 $("history-clear").addEventListener("click",clearHistory);
}

function openHistoryUI(){
 initHistoryUI();
 renderHistory();
 $("history-overlay").classList.add("open");
}

function closeHistoryUI(){
 $("history-overlay")?.classList.remove("open");
}

function renderHistory(){
 const list=$("history-list");
 if(!list)return;

 if(!historyItems.length){
  list.innerHTML='<div class="history-empty">هنوز لینکی از داخل GhostTab باز نکرده‌ای.</div>';
  return;
 }

 list.innerHTML=historyItems.map(item=>`
  <div class="history-entry">
   <div>
    <strong>${esc(item.title)}</strong>
    <small class="history-url">${esc(item.url)}</small>
    <small>◷ ${esc(new Date(item.openedAt).toLocaleString("fa-IR"))}</small>
   </div>
   <div class="history-entry-actions">
    <button type="button" class="history-primary" data-history-open="${esc(item.id)}">بازکردن</button>
    <button type="button" class="history-danger" data-history-remove="${esc(item.id)}">حذف</button>
   </div>
  </div>
 `).join("");
}

function removeHistoryEntry(id){
 historyItems=historyItems.filter(x=>x.id!==id);
 saveHistory();
 renderHistory();
 toast("مورد از تاریخچه حذف شد");
}

function clearHistory(){
 if(!historyItems.length){
  toast("تاریخچه خالی است");
  return;
 }

 if(!confirm("تمام تاریخچه لینک‌ها پاک شود؟ این کار قابل بازگشت نیست."))return;

 historyItems=[];
 saveHistory();
 renderHistory();
 toast("تاریخچه پاک شد");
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
   createdAt:x.createdAt||Date.now(),
   collections:Array.isArray(x.collections)?x.collections:[]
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
 const collectionCount=(x.collections||[]).length;

 return `<article class="card ${x.pinned?"is-pinned":""}">
  ${x.pinned?'<span class="pinned-label">📌 سنجاق‌شده</span>':""}
  ${reminderLabel?`<span class="reminder-label">${esc(reminderLabel)}</span>`:""}
  ${collectionCount?`<span class="collection-label">▣ ${fa(collectionCount)} مجموعه</span>`:""}
  <button class="star ${x.favorite?"is-favorite":""}" data-fav="${esc(x.id)}" aria-label="علاقه‌مندی">${x.favorite?"★":"☆"}</button>
  <div class="card-title-row"><span class="link-mark">↗</span><b>${esc(x.title)}</b></div>
  <small class="host" dir="ltr">${esc(hostOf(x.url))}</small>
  <p>${esc(x.note||"بدون یادداشت")}</p>
  ${x.tags?`<div class="card-tags">${String(x.tags).split(",").map(t=>t.trim()).filter(Boolean).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>`:""}
  <span class="tag">${esc(x.category)}</span>
  <div class="card-actions">
   <button class="pin-button ${x.pinned?"is-pinned":""}" data-pin="${esc(x.id)}">${x.pinned?"📌 برداشتن سنجاق":"📍 پین کردن"}</button>
   <button class="reminder-button" data-reminder="${esc(x.id)}">${x.reminderAt?"⏰ تغییر یادآور":"⏰ یادآوری"}</button>
   <button class="collection-button" data-collection-assign="${esc(x.id)}">▣ مجموعه‌ها</button>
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

 b=e.target.closest("[data-collection-assign]");
 if(b){
  openCollectionAssignment(b.dataset.collectionAssign);
  return;
 }

 b=e.target.closest("[data-collection-open]");
 if(b){openCollectionDetails(b.dataset.collectionOpen);return;}

 b=e.target.closest("[data-collection-rename]");
 if(b){renameCollection(b.dataset.collectionRename);return;}

 b=e.target.closest("[data-collection-delete]");
 if(b){deleteCollection(b.dataset.collectionDelete);return;}

 b=e.target.closest("[data-collection-remove]");
 if(b){
  removeFromCollection(b.dataset.collectionRemove,b.dataset.fromCollection);
  return;
 }

 b=e.target.closest("[data-history-remove]");
 if(b){
  removeHistoryEntry(b.dataset.historyRemove);
  return;
 }

 b=e.target.closest("[data-history-open]");
 if(b){
  const entry=historyItems.find(x=>x.id===b.dataset.historyOpen);
  if(entry){
   recordHistory(entry);
   window.open(/^https?:\/\//i.test(entry.url)?entry.url:"https://"+entry.url,"_blank","noopener");
   renderHistory();
  }
  return;
 }

 b=e.target.closest("[data-fav]");
 if(b){
  const x=items.find(a=>a.id==b.dataset.fav);
  if(x){x.favorite=!x.favorite;save();}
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
 if(b){modal(items.find(a=>a.id==b.dataset.edit));return;}

 b=e.target.closest("[data-open]");
 if(b){
  const x=items.find(a=>a.id==b.dataset.open);
  if(x){
   recordHistory(x);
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

/* Collection and history shortcuts */

function addCollectionShortcut(){
 if($("ghost-collections-shortcut"))return;

 const button=document.createElement("button");
 button.id="ghost-collections-shortcut";
 button.type="button";
 button.textContent="▣ مجموعه‌های من";
 button.style.cssText=`
  position:fixed;bottom:22px;right:18px;z-index:900;
  border:1px solid #a984ff;background:#211a35;color:#fff;
  border-radius:14px;padding:12px 16px;font:inherit;
  font-size:13px;cursor:pointer;box-shadow:0 6px 24px #0004;
 `;
 button.addEventListener("click",openCollectionUI);
 document.body.appendChild(button);
}

function addHistoryShortcut(){
 if($("ghost-history-shortcut"))return;

 const button=document.createElement("button");
 button.id="ghost-history-shortcut";
 button.type="button";
 button.textContent="◷ تاریخچه";
 button.style.cssText=`
  position:fixed;bottom:76px;right:18px;z-index:900;
  border:1px solid #a984ff;background:#211a35;color:#fff;
  border-radius:14px;padding:12px 16px;font:inherit;
  font-size:13px;cursor:pointer;box-shadow:0 6px 24px #0004;
 `;
 button.addEventListener("click",openHistoryUI);
 document.body.appendChild(button);
}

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
 if(e.key==="Escape"){
  if($("modal").classList.contains("open"))closeModal();
  if($("collection-overlay")?.classList.contains("open"))closeCollectionUI();
  if($("history-overlay")?.classList.contains("open"))closeHistoryUI();
 }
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
  items.unshift({...data,id:String(Date.now()),createdAt:Date.now(),pinned:false,collections:[]});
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
  version:5,
  exportedAt:new Date().toISOString(),
  items,
  categories:cats,
  collections,
  history:historyItems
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
   collections=Array.isArray(d.collections)?d.collections.filter(x=>x&&x.id&&x.name).map(x=>({
    id:String(x.id),name:String(x.name),createdAt:Number(x.createdAt)||Date.now()
   })):[ ];

   items=d.items.map((x,i)=>({
    ...x,
    id:x.id||String(Date.now()+i),
    favorite:!!(x.favorite||x.fav),
    pinned:!!x.pinned,
    collections:Array.isArray(x.collections)?x.collections.map(String):[]
   }));

   items.forEach(x=>{
    x.collections=x.collections.filter(id=>collections.some(c=>c.id===id));
   });

   cats=[...new Set([
    ...defaults,
    ...(Array.isArray(d.categories)?d.categories.filter(x=>typeof x==="string"):[ ])
   ])];

   items.forEach(x=>{
    if(x.category&&!cats.includes(x.category))cats.push(x.category);
   });

   historyItems=Array.isArray(d.history)?d.history
    .filter(x=>x&&x.url)
    .map(x=>({
     id:String(x.id||("hist_"+Date.now()+"_"+Math.random().toString(36).slice(2,7))),
     title:String(x.title||"لینک بدون عنوان"),
     url:String(x.url),
     openedAt:Number(x.openedAt)||Date.now()
    }))
    .sort((a,b)=>b.openedAt-a.openedAt)
    .slice(0,200):[];

   persistCats();
   saveCollections();
   saveHistory();
   save();
   toast("بازیابی اطلاعات، مجموعه‌ها و تاریخچه انجام شد");
  }
 }catch{
  toast("فایل پشتیبان معتبر نیست");
 }
 e.target.value="";
});

/* ================================
   GhostTab Video Library
   With Resume Playback
================================ */

const VIDEO_DB_NAME="ghosttab_video_db_v1";
const VIDEO_STORE="videos";
let videoDB=null;
let activeVideoURL=null;
let activeVideoRecord=null;
let activeVideoMedia=null;
let lastProgressSave=0;

function openVideoDB(){
 return new Promise((resolve,reject)=>{
  if(videoDB){resolve(videoDB);return;}

  if(!("indexedDB"in window)){
   reject(new Error("IndexedDB پشتیبانی نمی‌شود"));
   return;
  }

  const request=indexedDB.open(VIDEO_DB_NAME,1);

  request.onupgradeneeded=()=>{
   const db=request.result;
   if(!db.objectStoreNames.contains(VIDEO_STORE)){
    db.createObjectStore(VIDEO_STORE,{keyPath:"id"});
   }
  };

  request.onsuccess=()=>{
   videoDB=request.result;
   videoDB.onversionchange=()=>videoDB.close();
   resolve(videoDB);
  };

  request.onerror=()=>reject(request.error);
 });
}

function videoTransaction(mode,action){
 return openVideoDB().then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction(VIDEO_STORE,mode);
  const store=tx.objectStore(VIDEO_STORE);
  let request;

  try{request=action(store);}
  catch(error){reject(error);return;}

  if(request){
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
  }else{
   tx.oncomplete=()=>resolve(true);
   tx.onerror=()=>reject(tx.error);
  }
 }));
}

function getAllVideos(){
 return videoTransaction("readonly",store=>store.getAll())
  .then(list=>(list||[]).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)));
}

function saveVideoRecord(record){
 return videoTransaction("readwrite",store=>store.put(record));
}

function deleteVideoRecord(id){
 return videoTransaction("readwrite",store=>store.delete(id));
}

function getVideoProvider(url){
 try{
  const u=new URL(url);
  const host=u.hostname.replace(/^www\./,"");

  if(host==="youtu.be"){
   return {type:"youtube",id:u.pathname.split("/").filter(Boolean)[0]};
  }

  if(host==="youtube.com"||host==="m.youtube.com"){
   const id=u.searchParams.get("v")||
    u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];
   if(id)return {type:"youtube",id};
  }

  if(host==="vimeo.com"||host==="player.vimeo.com"){
   const id=u.pathname.match(/\/(?:video\/)?(\d+)/)?.[1];
   if(id)return {type:"vimeo",id};
  }

  return {type:"direct"};
 }catch{
  return {type:"invalid"};
 }
}

function formatVideoTime(seconds){
 const value=Math.max(0,Math.floor(Number(seconds)||0));
 const hours=Math.floor(value/3600);
 const minutes=Math.floor((value%3600)/60);
 const secs=value%60;

 if(hours>0){
  return [hours,minutes,secs].map(n=>String(n).padStart(2,"0")).join(":");
 }
 return [minutes,secs].map(n=>String(n).padStart(2,"0")).join(":");
}

async function saveCurrentVideoProgress(force=false){
 if(!activeVideoRecord||!activeVideoMedia)return;

 const now=Date.now();
 if(!force&&now-lastProgressSave<5000)return;

 lastProgressSave=now;

 const currentTime=Number(activeVideoMedia.currentTime)||0;
 const duration=Number(activeVideoMedia.duration)||0;

 const updated={
  ...activeVideoRecord,
  progress:duration>0&&currentTime>=duration-2?0:currentTime,
  duration:Number.isFinite(duration)?duration:0
 };

 activeVideoRecord=updated;

 try{
  await saveVideoRecord(updated);
 }catch{
  // خطای ذخیره زمان پخش نباید پخش ویدیو را متوقف کند.
 }
}

function createVideoStyles(){
 if($("ghost-video-styles"))return;

 const style=document.createElement("style");
 style.id="ghost-video-styles";
 style.textContent=`
  .video-overlay{
   position:fixed;inset:0;z-index:12000;display:none;
   align-items:center;justify-content:center;padding:14px;
   background:rgba(0,0,0,.78);
  }
  .video-overlay.open{display:flex}
  .video-box{
   width:min(100%,760px);max-height:92vh;overflow:auto;
   background:#171525;color:#fff;border:1px solid #ffffff24;
   border-radius:20px;padding:20px;box-shadow:0 20px 70px #0009;
   font-family:inherit;
  }
  .video-top{
   display:flex;align-items:center;justify-content:space-between;
   gap:10px;margin-bottom:16px
  }
  .video-top h3{margin:0;font-size:19px}
  .video-close{
   background:#ffffff18;color:inherit;border:0;border-radius:9px;
   padding:8px 12px;font:inherit;cursor:pointer
  }
  .video-form{
   display:grid;grid-template-columns:1fr;gap:10px;
   padding:14px;border:1px solid #ffffff20;border-radius:14px;
   margin-bottom:16px
  }
  .video-form input{
   width:100%;box-sizing:border-box;padding:12px;
   border-radius:10px;border:1px solid #ffffff30;
   background:#24203a;color:#fff;font:inherit
  }
  .video-form button,.video-entry button,.video-resume button{
   border:0;border-radius:10px;padding:10px 12px;
   font:inherit;cursor:pointer
  }
  .video-primary{background:#a984ff;color:#160f25}
  .video-secondary{background:#ffffff18;color:#fff}
  .video-danger{background:#6e283d;color:#fff}
  .video-file-label{
   display:block;text-align:center;padding:12px;
   border:1px dashed #a984ff;border-radius:10px;cursor:pointer
  }
  .video-file-label input{display:none}
  .video-list{display:grid;grid-template-columns:1fr;gap:10px}
  .video-entry{
   display:flex;align-items:center;justify-content:space-between;
   gap:12px;padding:12px;border:1px solid #ffffff20;border-radius:13px
  }
  .video-entry>div:first-child{min-width:0;flex:1}
  .video-entry strong{display:block;overflow-wrap:anywhere;font-size:13px}
  .video-entry small{display:block;color:#c5bfd7;margin-top:5px;font-size:11px}
  .video-entry-actions{display:flex;gap:6px;flex-wrap:wrap}
  .video-player{
   width:100%;aspect-ratio:16/9;background:#050505;
   border-radius:14px;margin:12px 0;overflow:hidden
  }
  .video-player video,.video-player iframe{
   width:100%;height:100%;border:0;display:block
  }
  .video-empty{text-align:center;padding:22px;color:#c5bfd7;font-size:13px}
  .video-hint{font-size:12px;line-height:1.8;color:#c5bfd7}
  .video-resume{
   padding:13px;margin:10px 0 16px;
   border:1px solid #a984ff66;border-radius:13px;
   background:rgba(169,132,255,.09)
  }
  .video-resume p{font-size:12px;line-height:1.8;margin:0 0 10px}
  .video-resume-actions{display:flex;gap:8px;flex-wrap:wrap}
  .video-resume-actions button{flex:1}
  body[data-theme="light"] .video-box{
   background:#fff;color:#29223c;border-color:#ded5fb
  }
  body[data-theme="light"] .video-form input{
   background:#f1edff;color:#29223c;border-color:#ded5fb
  }
  body[data-theme="light"] .video-entry{border-color:#ded5fb}
  body[data-theme="light"] .video-entry small,
  body[data-theme="light"] .video-hint{color:#665d79}
  body[data-theme="light"] .video-resume{background:#f5f0ff}
  @media(max-width:520px){
   .video-box{padding:14px}
   .video-entry{align-items:flex-start;flex-direction:column}
   .video-entry-actions{width:100%}
   .video-entry-actions button{flex:1}
  }
 `;
 document.head.appendChild(style);
}

function initVideoUI(){
 if($("video-overlay"))return;

 createVideoStyles();

 const overlay=document.createElement("div");
 overlay.id="video-overlay";
 overlay.className="video-overlay";

 overlay.innerHTML=`
  <section class="video-box" role="dialog" aria-modal="true" aria-labelledby="video-title">
   <div class="video-top">
    <h3 id="video-title">▶ کتابخانه ویدیوهای من</h3>
    <button type="button" class="video-close" id="video-close">بستن ✕</button>
   </div>

   <div class="video-form">
    <strong>افزودن ویدیو با لینک</strong>
    <input id="video-title-input" maxlength="100" placeholder="نام ویدیو">
    <input id="video-url-input" type="url" placeholder="آدرس ویدیو یا لینک YouTube / Vimeo" dir="ltr">
    <button type="button" class="video-primary" id="video-add-link">＋ ذخیره لینک ویدیو</button>

    <strong>یا آپلود ویدیو از گوشی</strong>
    <label class="video-file-label" for="video-file-input">
     انتخاب فایل ویدیویی از دستگاه
     <input id="video-file-input" type="file" accept="video/*">
    </label>
    <p class="video-hint">فایل‌های آپلودشده در حافظه مرورگر همین دستگاه ذخیره می‌شوند. پاک‌کردن داده‌های سایت یا مرورگر ممکن است آن‌ها را حذف کند.</p>
   </div>

   <div id="video-player-area"></div>
   <h4>ویدیوهای ذخیره‌شده</h4>
   <div id="video-list" class="video-list">
    <div class="video-empty">در حال بارگذاری...</div>
   </div>
  </section>
 `;

 document.body.appendChild(overlay);

 $("video-close").addEventListener("click",closeVideoUI);
 overlay.addEventListener("click",e=>{
  if(e.target===overlay)closeVideoUI();
 });

 $("video-add-link").addEventListener("click",addVideoLink);
 $("video-file-input").addEventListener("change",handleVideoUpload);

 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&overlay.classList.contains("open"))closeVideoUI();
 });
}

function openVideoUI(){
 initVideoUI();
 $("video-overlay").classList.add("open");
 loadVideoList();
}

function closeVideoUI(){
 stopActiveVideo();
 $("video-overlay")?.classList.remove("open");
}

function stopActiveVideo(){
 if(activeVideoMedia){
  saveCurrentVideoProgress(true);
  activeVideoMedia.pause();
  activeVideoMedia.removeAttribute("src");
  activeVideoMedia.load();
 }

 activeVideoMedia=null;
 activeVideoRecord=null;

 const area=$("video-player-area");
 if(area)area.replaceChildren();

 if(activeVideoURL){
  URL.revokeObjectURL(activeVideoURL);
  activeVideoURL=null;
 }
}

function showVideoResumePanel(video,media,area){
 const savedProgress=Math.max(0,Number(video.progress)||0);
 const duration=Number(media.duration)||0;
 const canResume=savedProgress>5&&(!duration||duration-savedProgress>3);

 const panel=document.createElement("div");
 panel.className="video-resume";

 if(canResume){
  panel.innerHTML=`
   <p>آخرین بار تا <strong>${formatVideoTime(savedProgress)}</strong> تماشا کرده‌ای.</p>
   <div class="video-resume-actions">
    <button type="button" class="video-primary" id="video-resume-button">ادامه از همین‌جا</button>
    <button type="button" class="video-secondary" id="video-restart-button">شروع از ابتدا</button>
   </div>
  `;

  panel.querySelector("#video-resume-button").addEventListener("click",()=>{
   media.currentTime=savedProgress;
   media.play().catch(()=>toast("برای شروع پخش، دکمه پخش ویدیو را بزن"));
   panel.remove();
  });

  panel.querySelector("#video-restart-button").addEventListener("click",()=>{
   media.currentTime=0;
   media.play().catch(()=>toast("برای شروع پخش، دکمه پخش ویدیو را بزن"));
   panel.remove();
  });
 }else{
  panel.innerHTML=`
   <p>برای این ویدیو هنوز زمان تماشای قبلی ذخیره نشده است.</p>
   <div class="video-resume-actions">
    <button type="button" class="video-primary" id="video-start-button">شروع پخش</button>
   </div>
  `;

  panel.querySelector("#video-start-button").addEventListener("click",()=>{
   media.play().catch(()=>toast("برای شروع پخش، دکمه پخش ویدیو را بزن"));
   panel.remove();
  });
 }

 area.appendChild(panel);
}

function startVideoPlayback(video,media,area){
 activeVideoRecord=video;
 activeVideoMedia=media;
 lastProgressSave=0;

 media.addEventListener("timeupdate",()=>{
  saveCurrentVideoProgress(false);
 });

 media.addEventListener("pause",()=>{
  saveCurrentVideoProgress(true);
 });

 media.addEventListener("ended",()=>{
  if(!activeVideoRecord)return;
  const updated={...activeVideoRecord,progress:0};
  activeVideoRecord=updated;
  saveVideoRecord(updated).catch(()=>{});
 });

 showVideoResumePanel(video,media,area);
}

async function addVideoLink(){
 const title=$("video-title-input").value.trim();
 let url=$("video-url-input").value.trim();

 if(!url){
  toast("آدرس ویدیو را وارد کن");
  return;
 }

 if(!/^https?:\/\//i.test(url))url="https://"+url;

 let parsed;
 try{
  parsed=new URL(url);
  if(!["http:","https:"].includes(parsed.protocol))throw new Error();
 }catch{
  toast("آدرس ویدیو معتبر نیست");
  return;
 }

 const provider=getVideoProvider(parsed.href);
 if(provider.type==="invalid"){
  toast("لینک ویدیو معتبر نیست");
  return;
 }

 const record={
  id:"video_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),
  title:title||"ویدیوی بدون عنوان",
  url:parsed.href,
  kind:"link",
  progress:0,
  duration:0,
  createdAt:Date.now()
 };

 try{
  await saveVideoRecord(record);
  $("video-title-input").value="";
  $("video-url-input").value="";
  await loadVideoList();
  toast("لینک ویدیو ذخیره شد");
 }catch{
  toast("ذخیره ویدیو ممکن نشد");
 }
}

async function handleVideoUpload(e){
 const file=e.target.files?.[0];
 if(!file)return;

 if(!file.type.startsWith("video/")){
  toast("فقط فایل ویدیویی انتخاب کن");
  e.target.value="";
  return;
 }

 const record={
  id:"video_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),
  title:file.name,
  kind:"file",
  blob:file,
  mime:file.type,
  size:file.size,
  progress:0,
  duration:0,
  createdAt:Date.now()
 };

 try{
  await saveVideoRecord(record);
  await loadVideoList();
  toast("ویدیو در کتابخانه ذخیره شد");
 }catch{
  toast("ذخیره فایل ممکن نشد؛ شاید فضای دستگاه کافی نیست");
 }

 e.target.value="";
}

async function loadVideoList(){
 const list=$("video-list");
 if(!list)return;

 try{
  const videos=await getAllVideos();

  if(!videos.length){
   list.innerHTML='<div class="video-empty">هنوز ویدیویی ذخیره نکرده‌ای.</div>';
   return;
  }

  list.innerHTML=videos.map(v=>{
   const progress=Math.max(0,Number(v.progress)||0);
   const duration=Number(v.duration)||0;
   const hasProgress=progress>5&&(!duration||duration-progress>3);

   return `
    <article class="video-entry">
     <div>
      <strong>${esc(v.title)}</strong>
      <small>${v.kind==="file"?"فایل آپلودشده":esc(hostOf(v.url||""))}</small>
      <small>${new Date(v.createdAt).toLocaleDateString("fa-IR")}</small>
      ${hasProgress?`<small>ادامه از ${formatVideoTime(progress)}${duration?` از ${formatVideoTime(duration)}`:""}</small>`:""}
     </div>
     <div class="video-entry-actions">
      <button type="button" class="video-primary" data-video-play="${esc(v.id)}">▶ پخش</button>
      <button type="button" class="video-danger" data-video-delete="${esc(v.id)}">حذف</button>
     </div>
    </article>
   `;
  }).join("");
 }catch{
  list.innerHTML='<div class="video-empty">خواندن کتابخانه ویدیو ممکن نشد.</div>';
 }
}

async function playVideo(id){
 const videos=await getAllVideos();
 const video=videos.find(v=>v.id===id);
 if(!video)return;

 stopActiveVideo();

 const area=$("video-player-area");
 if(!area)return;

 const heading=document.createElement("p");
 heading.textContent="در حال پخش: "+video.title;
 heading.style.cssText="font-size:13px;margin:10px 0";

 const player=document.createElement("div");
 player.className="video-player";

 if(video.kind==="file"&&video.blob){
  activeVideoURL=URL.createObjectURL(video.blob);

  const media=document.createElement("video");
  media.src=activeVideoURL;
  media.controls=true;
  media.playsInline=true;
  media.preload="metadata";
  player.appendChild(media);
  area.replaceChildren(heading,player);

  media.addEventListener("loadedmetadata",()=>{
   startVideoPlayback(video,media,area);
  },{once:true});

  media.addEventListener("error",()=>{
   toast("این فایل ویدیویی قابل پخش نیست");
  },{once:true});

 }else{
  const provider=getVideoProvider(video.url);

  if(provider.type==="youtube"&&provider.id){
   const frame=document.createElement("iframe");
   frame.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(provider.id);
   frame.title=video.title;
   frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
   frame.allowFullscreen=true;
   player.appendChild(frame);
   area.replaceChildren(heading,player);
   const note=document.createElement("p");
   note.className="video-hint";
   note.textContent="برای ویدیوهای YouTube امکان ذخیره زمان پخش از داخل GhostTab وجود ندارد.";
   area.appendChild(note);

  }else if(provider.type==="vimeo"&&provider.id){
   const frame=document.createElement("iframe");
   frame.src="https://player.vimeo.com/video/"+encodeURIComponent(provider.id);
   frame.title=video.title;
   frame.allow="autoplay; fullscreen; picture-in-picture";
   frame.allowFullscreen=true;
   player.appendChild(frame);
   area.replaceChildren(heading,player);
   const note=document.createElement("p");
   note.className="video-hint";
   note.textContent="برای ویدیوهای Vimeo امکان ذخیره زمان پخش از داخل GhostTab وجود ندارد.";
   area.appendChild(note);

  }else{
   const media=document.createElement("video");
   media.src=video.url;
   media.controls=true;
   media.playsInline=true;
   media.preload="metadata";
   player.appendChild(media);
   area.replaceChildren(heading,player);

   media.addEventListener("loadedmetadata",()=>{
    startVideoPlayback(video,media,area);
   },{once:true});

   media.addEventListener("error",()=>{
    toast("این لینک ویدیویی مستقیماً قابل پخش نیست");
   },{once:true});
  }
 }

 area.scrollIntoView({behavior:"smooth",block:"nearest"});
}

async function removeVideo(id){
 if(!confirm("این ویدیو از کتابخانه حذف شود؟"))return;

 try{
  if(activeVideoRecord?.id===id)stopActiveVideo();
  await deleteVideoRecord(id);
  await loadVideoList();
  toast("ویدیو حذف شد");
 }catch{
  toast("حذف ویدیو ممکن نشد");
 }
}

function addVideoShortcut(){
 if($("ghost-video-shortcut"))return;

 const button=document.createElement("button");
 button.id="ghost-video-shortcut";
 button.type="button";
 button.textContent="▶ ویدیوهای من";
 button.style.cssText=`
  position:fixed;bottom:130px;right:18px;z-index:900;
  border:1px solid #a984ff;background:#211a35;color:#fff;
  border-radius:14px;padding:12px 16px;font:inherit;
  font-size:13px;cursor:pointer;box-shadow:0 6px 24px #0004;
 `;
 button.addEventListener("click",openVideoUI);
 document.body.appendChild(button);
}

/* Video event delegation */

document.addEventListener("click",e=>{
 const play=e.target.closest("[data-video-play]");
 if(play){
  playVideo(play.dataset.videoPlay).catch(()=>toast("پخش ویدیو ممکن نشد"));
  return;
 }

 const del=e.target.closest("[data-video-delete]");
 if(del){
  removeVideo(del.dataset.videoDelete);
 }
});


/* ================= GHOSTTAB SUBTITLE SYSTEM ================= */

let ghostSubtitleCleanup = null;

(()=>{
"use strict";

const subtitleStyle = document.createElement("style");
subtitleStyle.textContent = `
.video-player{position:relative}
.ghost-subtitle-overlay{
 position:absolute;left:4%;right:4%;bottom:55px;
 z-index:20;display:flex;flex-direction:column;
 align-items:center;gap:5px;pointer-events:none;
 text-align:center;
}
.ghost-subtitle-line{
 color:white;background:rgba(0,0,0,.72);
 padding:5px 12px;border-radius:6px;
 font-size:22px;line-height:1.5;
 white-space:pre-wrap;overflow-wrap:anywhere;
 text-shadow:0 1px 3px #000;
}
.ghost-subtitle-panel{
 margin:12px 0;padding:14px;
 border:1px solid var(--border-color,#8885);
 border-radius:12px;background:var(--card-bg,#8881);
 display:grid;gap:10px;font-size:13px;
}
.ghost-subtitle-panel input,
.ghost-subtitle-panel select{
 max-width:100%;padding:9px;border-radius:8px;
 border:1px solid #8888;background:var(--input-bg,#8881);
 color:inherit;font:inherit;
}
.ghost-subtitle-panel button{
 padding:9px 13px;border:0;border-radius:8px;
 cursor:pointer;font:inherit;
}
.ghost-subtitle-row{
 display:flex;flex-wrap:wrap;gap:8px;align-items:center;
}
.ghost-subtitle-panel label{display:grid;gap:5px}
`;

document.head.appendChild(subtitleStyle);

function parseSubtitleTime(value){
 const p=value.trim().replace(",",".").split(":");
 if(p.length!==3)return 0;
 return Number(p[0])*3600+Number(p[1])*60+Number(p[2]);
}

function parseSubtitleFile(source){
 source=source.replace(/^\uFEFF/,"").replace(/\r/g,"");
 const blocks=source.split(/\n\s*\n/);
 const result=[];

 for(const block of blocks){
  const lines=block.split("\n").map(x=>x.trim()).filter(Boolean);
  const index=lines.findIndex(x=>x.includes("-->"));
  if(index<0)continue;

  const times=lines[index].split("-->");
  if(times.length<2)continue;

  const start=parseSubtitleTime(times[0].split(/\s+/)[0]);
  const end=parseSubtitleTime(times[1].split(/\s+/)[0]);
  const text=lines.slice(index+1).join("\n")
   .replace(/<[^>]*>/g,"")
   .replace(/&nbsp;/g," ");

  if(end>start&&text){
   result.push({start,end,text});
  }
 }
 return result.sort((a,b)=>a.start-b.start);
}

function getSubtitleAt(track,time,offset){
 if(!Array.isArray(track))return "";
 const t=time+offset;
 const item=track.find(x=>t>=x.start&&t<=x.end);
 return item?.text||"";
}

function saveSubtitleData(){
 if(!activeVideoRecord)return;

 const updated={
  ...activeVideoRecord,
  subtitles:ghostSubtitleTracks,
  subtitleSettings:ghostSubtitleSettings
 };

 activeVideoRecord=updated;
 saveVideoRecord(updated).catch(()=>toast("ذخیره تنظیمات زیرنویس انجام نشد"));
}

let ghostSubtitleTracks=[null,null];
let ghostSubtitleSettings={
 size:22,
 color:"#ffffff",
 offset:0,
 enabled:true
};

function renderSubtitleLines(){
 if(!activeVideoMedia||!ghostSubtitleOverlay)return;

 if(!ghostSubtitleSettings.enabled){
  ghostSubtitleOverlay.replaceChildren();
  return;
 }

 const time=activeVideoMedia.currentTime;
 ghostSubtitleOverlay.replaceChildren();

 ghostSubtitleTracks.forEach(track=>{
  if(!track)return;

  const text=getSubtitleAt(track.cues,time,ghostSubtitleSettings.offset);
  if(!text)return;

  const line=document.createElement("div");
  line.className="ghost-subtitle-line";
  line.textContent=text;
  line.style.fontSize=ghostSubtitleSettings.size+"px";
  line.style.color=ghostSubtitleSettings.color;
  ghostSubtitleOverlay.appendChild(line);
 });
}

let ghostSubtitleOverlay=null;
let ghostSubtitlePanel=null;

function setupGhostSubtitles(video,media,area){
 if(ghostSubtitleCleanup)ghostSubtitleCleanup();

 ghostSubtitleTracks=Array.isArray(video.subtitles)
  ?video.subtitles:[null,null];

 ghostSubtitleSettings={
  size:22,
  color:"#ffffff",
  offset:0,
  enabled:true,
  ...(video.subtitleSettings||{})
 };

 const player=media.parentElement;
 if(!player)return;

 ghostSubtitleOverlay=document.createElement("div");
 ghostSubtitleOverlay.className="ghost-subtitle-overlay";
 player.appendChild(ghostSubtitleOverlay);

 ghostSubtitlePanel=document.createElement("div");
 ghostSubtitlePanel.className="ghost-subtitle-panel";

 ghostSubtitlePanel.innerHTML=`
  <strong>تنظیمات زیرنویس GhostTab</strong>

  <label>
   زیرنویس اول
   <input type="file" id="ghost-sub-file-1" accept=".srt,.vtt">
  </label>

  <label>
   زیرنویس دوم
   <input type="file" id="ghost-sub-file-2" accept=".srt,.vtt">
  </label>

  <div class="ghost-subtitle-row">
   <label>
    اندازه نوشته
    <input id="ghost-sub-size" type="number" min="12" max="48">
   </label>

   <label>
    رنگ نوشته
    <input id="ghost-sub-color" type="color">
   </label>
  </div>

  <label>
   هماهنگی زمانی (ثانیه)
   <input id="ghost-sub-offset" type="number" step="0.1">
  </label>

  <label>
   نمایش زیرنویس
   <select id="ghost-sub-enabled">
    <option value="yes">روشن</option>
    <option value="no">خاموش</option>
   </select>
  </label>

  <div class="ghost-subtitle-row">
   <button type="button" id="ghost-sub-clear">حذف زیرنویس‌ها</button>
   <span id="ghost-sub-status"></span>
  </div>
 `;

 area.appendChild(ghostSubtitlePanel);

 const $sub=id=>ghostSubtitlePanel.querySelector("#"+id);

 $sub("ghost-sub-size").value=ghostSubtitleSettings.size;
 $sub("ghost-sub-color").value=ghostSubtitleSettings.color;
 $sub("ghost-sub-offset").value=ghostSubtitleSettings.offset;
 $sub("ghost-sub-enabled").value=ghostSubtitleSettings.enabled?"yes":"no";

 function updateSettings(){
  ghostSubtitleSettings.size=Math.max(12,Math.min(48,
   Number($sub("ghost-sub-size").value)||22));

  ghostSubtitleSettings.color=$sub("ghost-sub-color").value;
  ghostSubtitleSettings.offset=Number($sub("ghost-sub-offset").value)||0;
  ghostSubtitleSettings.enabled=$sub("ghost-sub-enabled").value==="yes";

  saveSubtitleData();
  renderSubtitleLines();
 }

 ["ghost-sub-size","ghost-sub-color","ghost-sub-offset","ghost-sub-enabled"]
 .forEach(id=>{
  $sub(id).addEventListener("change",updateSettings);
 });

 async function loadTrack(input,index){
  const file=input.files?.[0];
  if(!file)return;

  if(file.size>5*1024*1024){
   toast("حجم فایل زیرنویس باید کمتر از ۵ مگابایت باشد");
   input.value="";
   return;
  }

  try{
   const source=await file.text();
   const cues=parseSubtitleFile(source);

   if(!cues.length){
    toast("فایل زیرنویس معتبر نیست");
    return;
   }

   ghostSubtitleTracks[index]={
    name:file.name,
    language:index===0?"اول":"دوم",
    cues
   };

   saveSubtitleData();
   renderSubtitleLines();

   $sub("ghost-sub-status").textContent=
    "زیرنویس "+(index+1)+" بارگذاری شد";

  }catch{
   toast("خواندن فایل زیرنویس ممکن نشد");
  }
 }

 $sub("ghost-sub-file-1").addEventListener("change",e=>loadTrack(e.target,0));
 $sub("ghost-sub-file-2").addEventListener("change",e=>loadTrack(e.target,1));

 $sub("ghost-sub-clear").addEventListener("click",()=>{
  ghostSubtitleTracks=[null,null];
  saveSubtitleData();
  renderSubtitleLines();
  $sub("ghost-sub-status").textContent="زیرنویس‌ها حذف شدند";
  $sub("ghost-sub-file-1").value="";
  $sub("ghost-sub-file-2").value="";
 });

 const update=()=>renderSubtitleLines();
 media.addEventListener("timeupdate",update);
 media.addEventListener("seeked",update);

 ghostSubtitleCleanup=()=>{
  media.removeEventListener("timeupdate",update);
  media.removeEventListener("seeked",update);
  ghostSubtitleOverlay?.remove();
  ghostSubtitlePanel?.remove();
  ghostSubtitleOverlay=null;
  ghostSubtitlePanel=null;
  ghostSubtitleCleanup=null;
 };
 renderSubtitleLines();
}

/* اتصال به پخش‌کننده فعلی GhostTab */

const originalStartVideoPlayback=startVideoPlayback;
startVideoPlayback=function(video,media,area){
 originalStartVideoPlayback(video,media,area);
 setupGhostSubtitles(video,media,area);
};

const originalStopActiveVideo=stopActiveVideo;
stopActiveVideo=function(){
 if(ghostSubtitleCleanup)ghostSubtitleCleanup();
 originalStopActiveVideo();
};

})();
 
/* ================= END GHOSTTAB SUBTITLE SYSTEM ================= */
/* Start GhostTab */

load();
loadCollections();
loadHistory();
initPinStyles();
initReminderSystem();
initCollectionUI();
initHistoryUI();
addCollectionShortcut();
addHistoryShortcut();
render();
initGhostSettings();
refreshGhostMood();
initVideoUI();
addVideoShortcut();

openVideoDB().catch(()=>{
 toast("حافظه ویدیو در این مرورگر در دسترس نیست");
});

if("serviceWorker"in navigator&&location.protocol.startsWith("http")){
 navigator.serviceWorker.register("./sw.js").catch(()=>{});
}

/* ================================
   GhostTab Dashboard API
================================ */

window.GhostTabAPI = {
  page,

  openCollectionUI,
  openHistoryUI,
  openVideoUI,

  getStats() {
    return {
      total: items.length,
      favorites: items.filter(item => item.favorite).length,
      categories: cats.length
    };
  }
};

/* ================================
   END GhostTab Dashboard API
================================ */
})();
