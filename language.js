
(()=>{
"use strict";

const KEY = "ghosttab_language_v1";

const translations = {
"فضای کاری":"Workspace",
"خانه":"Home",
"همه لینک‌ها":"All links",
"علاقه‌مندی‌ها":"Favorites",
"دسته‌بندی‌ها":"Categories",
"تنظیمات":"Settings",

"یادگیری":"Learning",
"طراحی":"Design",
"سرگرمی":"Entertainment",
"ابزارها":"Tools",
"مطالعه":"Study",
"شخصی":"Personal",

"فضای شخصی لینک‌های تو":"Your personal link space",
"فضای شخصی / خانه":"Workspace / Home",
"فضای شخصی / همه لینک‌ها":"Workspace / All links",
"فضای شخصی / علاقه‌مندی‌ها":"Workspace / Favorites",
"فضای شخصی / دسته‌بندی‌ها":"Workspace / Categories",
"فضای شخصی / تنظیمات":"Workspace / Settings",
"فضای شخصی تو، همیشه در دسترس":"Your personal space, always available",
"هر چیزی که ارزش":"Everything worth",
"نگه‌داشتن":"keeping",
"دارد، اینجاست.":"belongs here.",
"لینک‌ها، ایده‌ها و چیزهایی را که در اینترنت پیدا می‌کنی ذخیره کن؛ بعداً راحت پیدایشان کن.":"Save links, ideas, and things you find online. Find them easily later.",
"ذخیره لینک جدید":"Save a new link",
"تازه‌های مجموعه تو":"Recently added",
"مشاهده همه ←":"View all ←",
"عنوان":"Title",
"آدرس لینک":"Link URL",
"دسته‌بندی":"Category",
"برچسب‌ها":"Tags",
"یادداشت":"Note",
"افزودن به علاقه‌مندی‌ها":"Add to favorites",
"ذخیره در GhostTab":"Save to GhostTab",
"مثلاً آموزش طراحی":"e.g. Design tutorial",
"مثلاً طراحی، آموزش":"e.g. design, tutorial",
"چیزی که لازم است یادت بماند...":"A note to remember...",
"جست‌وجو در عنوان، آدرس یا یادداشت...":"Search title, URL, or note...",
"جدیدترین":"Newest",
"قدیمی‌ترین":"Oldest",
"عنوان، الف تا ی":"Title, A to Z",
"هنوز لینکی ذخیره نکرده‌ای. اولین لینک را اضافه کن.":"No links saved yet. Add your first link.",
"هنوز لینکی به علاقه‌مندی‌ها اضافه نشده.":"No favorite links yet.",
"دسته جدید":"New category",
"ظاهر برنامه":"Appearance",
"تم مورد علاقه‌ات را انتخاب کن. انتخابت ذخیره می‌شود.":"Choose a theme. Your choice will be saved.",
"بنفش نئونی":"Neon purple",
"مشکی":"Midnight",
"آبی":"Blue",
"سبز":"Green",
"روشن":"Light",
"پشتیبان‌گیری":"Backup",
"یک نسخه از لینک‌ها و دسته‌بندی‌ها دریافت کن.":"Download a copy of your links and categories.",
"دریافت فایل پشتیبان":"Download backup",
"بازیابی اطلاعات":"Restore data",
"فایل پشتیبان قبلی GhostTab را وارد کن.":"Import a previous GhostTab backup.",
"انتخاب فایل پشتیبان":"Choose backup file",
"درباره GhostTab":"About GhostTab",
"فضای شخصی ذخیره و مدیریت لینک‌ها.":"A personal space to save and manage links.",
"نسخه ۳.۰ · ساخته‌شده برای نظم بیشتر":"Version 3.0 · Built for better organization",
"اطلاعات این نسخه روی همین دستگاه ذخیره می‌شود. برای انتقال به دستگاه دیگر از پشتیبان‌گیری استفاده کن.":"Your data is stored on this device. Use Backup to transfer it to another device.",
"تمام حقوق این سایت متعلق به Wish است.":"All rights reserved to Wish.",
"باز کردن ↗":"Open ↗",
"ویرایش":"Edit",
"حذف":"Delete",
"بدون یادداشت":"No note",
"لینک":"Link",
"لینک‌ها":"Links",
"دسته‌ها":"Categories",
"منتخب":"Saved",
"زبان سایت":"Website language",
"زبان نمایش GhostTab را انتخاب کن.":"Choose the language used across GhostTab.",
"پوسته تغییر کرد":"Theme changed",
"عنوان، آدرس و دسته‌بندی را کامل کن":"Please complete the title, URL, and category",
"آدرس لینک معتبر نیست":"Please enter a valid URL",
"در GhostTab ذخیره شد":"Saved to GhostTab",
"تغییرات ذخیره شد":"Changes saved",
"لینک حذف شد":"Link deleted",
"این لینک حذف شود؟":"Delete this link?",
"نام دسته‌بندی جدید:":"New category name:",
"دسته‌بندی اضافه شد":"Category added",
"فضای ذخیره‌سازی دستگاه کافی نیست":"Not enough storage space on this device",
"ذخیره دسته‌ها ممکن نشد":"Could not save categories",
"خواندن اطلاعات قبلی ممکن نشد":"Could not read previous data",
"فایل پشتیبان معتبر نیست":"Invalid backup file",
"اطلاعات فعلی با اطلاعات فایل پشتیبان جایگزین شود؟":"Replace current data with the backup file?",
"بازیابی اطلاعات انجام شد":"Data restored",
"فایل پشتیبان آماده شد":"Backup file is ready"
};

const reverseTranslations = Object.fromEntries(
  Object.entries(translations).map(([fa,en]) => [en,fa])
);

function getLanguage(){
  try {
    return localStorage.getItem(KEY) === "en" ? "en" : "fa";
  } catch {
    return "fa";
  }
}

function translateNode(node, language){
  if(node.nodeType !== Node.TEXT_NODE) return;

  const original = node.nodeValue;
  const trimmed = original.trim();

  if(!trimmed) return;

  const dictionary = language === "en"
    ? translations
    : reverseTranslations;

  if(dictionary[trimmed]){
    node.nodeValue = original.replace(trimmed,dictionary[trimmed]);
  }
}

function translateElement(element, language){
  const dictionary = language === "en"
    ? translations
    : reverseTranslations;

  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT
  );

  let node;
  while((node = walker.nextNode())){
    translateNode(node,language);
  }

  element.querySelectorAll?.(
    "[placeholder],[aria-label],[title]"
  ).forEach(item => {
    ["placeholder","aria-label","title"].forEach(attribute => {
      const value = item.getAttribute(attribute);
      if(value && dictionary[value]){
        item.setAttribute(attribute,dictionary[value]);
      }
    });
  });
}

function applyLanguage(language,save = true){
  language = language === "en" ? "en" : "fa";

  document.documentElement.lang = language;
  document.documentElement.dir = language === "en" ? "ltr" : "rtl";
  document.body.dataset.lang = language;

  translateElement(document.body,language);

  const selector = document.getElementById("language-select");
  if(selector) selector.value = language;

  if(save){
    try {
      localStorage.setItem(KEY,language);
    } catch {}
  }
}

const selector = document.getElementById("language-select");

if(selector){
  selector.addEventListener("change",() => {
    applyLanguage(selector.value);
  });
}

const observer = new MutationObserver(records => {
  const language = getLanguage();

  records.forEach(record => {
    record.addedNodes.forEach(node => {
      if(node.nodeType === Node.ELEMENT_NODE){
        translateElement(node,language);
      } else {
        translateNode(node,language);
      }
    });
  });
});

observer.observe(document.body,{
  childList:true,
  subtree:true
});

applyLanguage(getLanguage(),false);

})();
