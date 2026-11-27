import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Add the public Supabase project URL and anon key after creating a project.
// Never put a service_role key or an AI provider secret in this browser file.
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const KEY = "ghosttab_cloud_mvp_v2";
const starter = [
 {id:"sample1",title:"ترفندهای ادیت ویدئو با موبایل",url:"https://www.youtube.com/",description:"چند ایده برای ساخت ویدئوهای کوتاه و جذاب؛ بعداً تمرینشون کن.",category:"یادگیری",tags:["ادیت","محتوا"],favorite:true,created:Date.now()-86400000},
 {id:"sample2",title:"پلی‌لیست برای تمرکز و درس",url:"https://open.spotify.com/",description:"موسیقی بی‌کلام برای وقتی که می‌خوای روی یک کار تمرکز کنی.",category:"سرگرمی",tags:["موسیقی","تمرکز"],favorite:false,created:Date.now()-3600000},
 {id:"sample3",title:"ایده‌های استایل مینیمال",url:"https://www.pinterest.com/",description:"ترکیب‌های ساده‌ای که می‌شه با لباس‌های موجود ساخت.",category:"استایل",tags:["استایل","الهام"],favorite:false,created:Date.now()-7200000}
];
let items = JSON.parse(localStorage.getItem(KEY) || "null") || starter;
let user = null, categoryFilter = "همه", favoritesOnly = false;
const $ = id => document.getElementById(id);
const fa = n => new Intl.NumberFormat("fa-IR").format(n);
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2400)}
function safeUrl(v){try{const u=new URL(v);return ["http:","https:"].includes(u.protocol)?u.href:""}catch{return ""}}
function persistLocal(){localStorage.setItem(KEY,JSON.stringify(items))}
function categoryGuess(text){
 const s=(text||"").toLowerCase();
 const rules=[
  ["گیم",["game","gaming","گیم","بازی","minecraft","roblox","steam"]],
  ["استایل",["fashion","style","outfit","لباس","استایل","کفش"]],
  ["یادگیری",["learn","course","tutorial","آموزش","درس","زبان","برنامه‌نویسی","کلاس"]],
  ["سرگرمی",["music","song","video","موزیک","آهنگ","فیلم","سریال","میم","meme"]],
  ["ایده‌ها",["idea","startup","design","ایده","استارتاپ","طراحی","پروژه"]],
  ["خواندنی",["article","news","blog","مقاله","خبر","کتاب","مطلب"]]
 ];
 for(const [cat,words] of rules) if(words.some(w=>s.includes(w))) return cat;
 return "سایر";
}
async function aiSuggest(title,url,description){
 if(!supabase || !user) return categoryGuess([title,url,description].join(" "));
 try{
  const {data,error}=await supabase.functions.invoke("categorize",{body:{title,url,description}});
  if(error) throw error;
  const allowed=["یادگیری","سرگرمی","استایل","ایده‌ها","گیم","خواندنی","سایر"];
  return allowed.includes(data?.category)?data.category:categoryGuess(title+" "+url+" "+description);
 }catch(e){console.warn("AI categorize fallback:",e);return categoryGuess(title+" "+url+" "+description)}
}
async function loadCloud(){
 if(!supabase||!user)return;
 const {data,error}=await supabase.from("saved_items").select("*").order("created_at",{ascending:false});
 if(error){toast("همگام‌سازی انجام نشد؛ حالت محلی فعال است.");console.error(error);return}
 items=(data||[]).map(x=>({id:x.id,title:x.title,url:x.url||"",description:x.description||"",category:x.category||"سایر",tags:x.tags||[],favorite:!!x.favorite,created:new Date(x.created_at).getTime()}));
 persistLocal();render();
}
async function saveCloud(item){
 if(!supabase||!user)return;
 const row={user_id:user.id,title:item.title,url:item.url,description:item.description,category:item.category,tags:item.tags,favorite:item.favorite,created_at:new Date(item.created).toISOString()};
 const {error}=item.id?.length>20
  ? await supabase.from("saved_items").upsert({...row,id:item.id})
  : await supabase.from("saved_items").insert(row);
 if(error) throw error;
}
async function deleteCloud(id){if(supabase&&user&&id.length>20){const {error}=await supabase.from("saved_items").delete().eq("id",id);if(error)throw error}}
function render(){
 const q=$("search").value.trim().toLowerCase();
 const shown=items.filter(x=>(categoryFilter==="همه"||x.category===categoryFilter)&&(!favoritesOnly||x.favorite)&&[x.title,x.description,x.url,...x.tags].join(" ").toLowerCase().includes(q)).sort((a,b)=>b.created-a.created);
 $("total").textContent=fa(items.length);$("favs").textContent=fa(items.filter(x=>x.favorite).length);$("week").textContent=fa(items.filter(x=>Date.now()-x.created<7*86400000).length);
 $("count").textContent=fa(shown.length)+" مورد";$("listtitle").textContent=favoritesOnly?"علاقه‌مندی‌های تو":categoryFilter==="همه"?"آخرین ذخیره‌ها":categoryFilter;
 const icons={"یادگیری":"📚","سرگرمی":"🎧","استایل":"👟","ایده‌ها":"💡","گیم":"🎮","خواندنی":"📰","سایر":"✦"};
 $("items").innerHTML=shown.length?shown.map(x=>`<article class="card"><div class="cardtop"><span class="type">${icons[x.category]||"✦"} ${esc(x.category)}</span><button class="fav ${x.favorite?"on":""}" data-fav="${esc(x.id)}">${x.favorite?"♥":"♡"}</button></div><h4>${esc(x.title)}</h4><p class="desc">${esc(x.description||"بدون توضیح")}</p>${x.url?`<div class="url">${esc(x.url)}</div>`:""}<div class="foot"><div class="tags">${(x.tags||[]).slice(0,3).map(t=>`<span class="tag">#${esc(t)}</span>`).join("")}</div><div>${x.url?`<button class="mini" data-open="${esc(x.id)}">بازکردن ↗</button>`:""}<button class="mini" data-edit="${esc(x.id)}">ویرایش</button><button class="mini" data-del="${esc(x.id)}">حذف</button></div></div></article>`).join(""):'<div class="empty"><b>هنوز چیزی اینجا نیست</b>یک لینک، ایده یا مطلب جالب ذخیره کن تا بعداً راحت پیدایش کنی.</div>';
}
function show(id){$(id).classList.add("show")}function hide(id){$(id).classList.remove("show")}
function openItem(x){$("itemform").reset();$("itemid").value=x?.id||"";$("itemheading").textContent=x?"ویرایش ذخیره":"ذخیره یک چیز جدید";if(x){$("title").value=x.title;$("url").value=x.url;$("description").value=x.description;$("category").value=x.category;$("tags").value=(x.tags||[]).join(", ")}show("itemmodal");$("title").focus()}
$("add").onclick=()=>openItem();document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>hide(b.dataset.close));
$("itemmodal").onclick=e=>{if(e.target===$("itemmodal"))hide("itemmodal")};$("authmodal").onclick=e=>{if(e.target===$("authmodal"))hide("authmodal")};
$("itemform").onsubmit=async e=>{
 e.preventDefault();const oldId=$("itemid").value;const old=items.find(x=>x.id===oldId);
 const title=$("title").value.trim(),url=safeUrl($("url").value.trim()),description=$("description").value.trim();
 const category=$("category").value==="سایر"?await aiSuggest(title,url,description):$("category").value;
 const item={id:oldId||crypto.randomUUID(),title,url,description,category,tags:$("tags").value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,8),favorite:old?.favorite||false,created:old?.created||Date.now()};
 if(!oldId&&$("category").value==="سایر"){item.category=await aiSuggest(title,url,description)}
 if(oldId)items=items.map(x=>x.id===oldId?item:x);else items.unshift(item);
 persistLocal();render();hide("itemmodal");
 if(supabase&&user){try{await saveCloud(item);toast("ذخیره شد و با حساب ابری همگام شد.")}catch(err){console.error(err);toast("محلی ذخیره شد؛ همگام‌سازی ناموفق بود.")}}else toast("در این مرورگر ذخیره شد.");
};
$("items").onclick=async e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.fav){items=items.map(x=>x.id===b.dataset.fav?{...x,favorite:!x.favorite}:x);persistLocal();render();const changed=items.find(x=>x.id===b.dataset.fav);if(supabase&&user)try{await saveCloud(changed)}catch(err){toast("تغییر محلی ذخیره شد؛ همگام‌سازی ناموفق بود.")}}
 if(b.dataset.del){if(confirm("این مورد حذف شود؟")){const id=b.dataset.del;items=items.filter(x=>x.id!==id);persistLocal();render();try{await deleteCloud(id);toast("حذف شد")}catch{toast("محلی حذف شد؛ همگام‌سازی ناموفق بود.")}}}
 if(b.dataset.edit)openItem(items.find(x=>x.id===b.dataset.edit));
 if(b.dataset.open){const x=items.find(x=>x.id===b.dataset.open);if(x?.url)window.open(x.url,"_blank","noopener,noreferrer")}
};
$("filters").onclick=e=>{const b=e.target.closest("[data-cat]");if(!b)return;categoryFilter=b.dataset.cat;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x===b));favoritesOnly=false;$("favfilter").textContent="♡ فقط منتخب‌ها";render()};
$("search").oninput=render;$("favfilter").onclick=()=>{favoritesOnly=!favoritesOnly;$("favfilter").textContent=favoritesOnly?"♥ نمایش همه":"♡ فقط منتخب‌ها";render()};
$("export").onclick=()=>{const blob=new Blob([JSON.stringify(items,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ghosttab-backup.json";a.click();URL.revokeObjectURL(a.href);toast("فایل پشتیبان آماده شد")};
$("account").onclick=()=>{if(!supabase){$("authmsg").textContent="ورود ابری هنوز پیکربندی نشده است. برای فعال‌سازی، راهنمای SETUP را دنبال کن."}else $("authmsg").textContent="";show("authmodal")};
$("authform").onsubmit=async e=>{e.preventDefault();if(!supabase)return;const {error}=await supabase.auth.signInWithPassword({email:$("email").value,password:$("password").value});$("authmsg").textContent=error?.message||"ورود انجام شد.";};
$("signup").onclick=async()=>{if(!supabase){$("authmsg").textContent="ورود ابری هنوز پیکربندی نشده است.";return}const {data,error}=await supabase.auth.signUp({email:$("email").value,password:$("password").value});$("authmsg").textContent=error?.message||(data.user?.identities?.length===0?"این ایمیل قبلاً ثبت شده است.":"ایمیل تأیید را بررسی کن.")};
async function init(){
 if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(()=>{});
 if(supabase){const {data}=await supabase.auth.getSession();user=data.session?.user||null;supabase.auth.onAuthStateChange(async(_event,session)=>{user=session?.user||null;updateMode();if(user)await loadCloud()});if(user)await loadCloud()}
 updateMode();render();
}
function updateMode(){$("mode").textContent=user?"حساب ابری متصل":"حالت محلی"}
init();
