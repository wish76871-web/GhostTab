(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  function createDashboard() {
    const home = $("home");
    if (!home || $("dashboard-quick")) return;

    const section = document.createElement("section");
    section.id = "dashboard-quick";
    section.className = "dashboard-quick";

    section.innerHTML = `
      <div class="dashboard-quick-head">
        <div>
          <small>YOUR PERSONAL SPACE</small>
          <h2>دسترسی سریع</h2>
        </div>
      </div>

      <div class="dashboard-grid">

        <button class="dashboard-card" data-dashboard="links">
          <span class="dashboard-card-icon">▤</span>
          <span class="dashboard-card-count" id="dash-total">۰</span>
          <b>همه لینک‌ها</b>
          <small>مدیریت لینک‌های ذخیره‌شده</small>
        </button>

        <button class="dashboard-card" data-dashboard="favorites">
          <span class="dashboard-card-icon">☆</span>
          <span class="dashboard-card-count" id="dash-favorites">۰</span>
          <b>علاقه‌مندی‌ها</b>
          <small>لینک‌های منتخب تو</small>
        </button>

        <button class="dashboard-card" data-dashboard="categories">
          <span class="dashboard-card-icon">▦</span>
          <span class="dashboard-card-count" id="dash-categories">۰</span>
          <b>دسته‌بندی‌ها</b>
          <small>مرتب‌سازی محتوا</small>
        </button>

        <button class="dashboard-card" data-dashboard="collections">
          <span class="dashboard-card-icon">▣</span>
          <b>مجموعه‌های من</b>
          <small>گروه‌بندی لینک‌ها</small>
        </button>

        <button class="dashboard-card" data-dashboard="history">
          <span class="dashboard-card-icon">◷</span>
          <b>تاریخچه</b>
          <small>لینک‌های بازشده</small>
        </button>

        <button class="dashboard-card" data-dashboard="videos">
          <span class="dashboard-card-icon">▶</span>
          <b>کتابخانه ویدئو</b>
          <small>ویدئوها و زیرنویس‌ها</small>
        </button>

      </div>
    `;

    const recent = $("recent");
    const heading = recent?.parentElement;

    if (heading) {
      heading.insertAdjacentElement("beforebegin", section);
    } else {
      home.appendChild(section);
    }

    section.addEventListener("click", event => {
      const card = event.target.closest("[data-dashboard]");
      if (!card) return;

      const action = card.dataset.dashboard;

      if (action === "links" || action === "favorites" ||
          action === "categories") {
        if (typeof page === "function") page(action);
        return;
      }

      if (action === "collections" &&
          typeof openCollectionUI === "function") {
        openCollectionUI();
        return;
      }

      if (action === "history" &&
          typeof openHistoryUI === "function") {
        openHistoryUI();
        return;
      }

      if (action === "videos" &&
          typeof openVideoUI === "function") {
        openVideoUI();
      }
    });

    updateDashboard();
  }

  function updateDashboard() {
    const total = $("total");
    const favorites = $("favs");
    const categories = $("cats");

    if ($("dash-total") && total) {
      $("dash-total").textContent = total.textContent;
    }

    if ($("dash-favorites") && favorites) {
      $("dash-favorites").textContent = favorites.textContent;
    }

    if ($("dash-categories") && categories) {
      $("dash-categories").textContent = categories.textContent;
    }
  }

  function start() {
    createDashboard();

    const originalRender = window.render;

    if (typeof originalRender === "function" &&
        !originalRender.__dashboardWrapped) {
      const wrapped = function(...args) {
        const result = originalRender.apply(this, args);
        updateDashboard();
        return result;
      };

      wrapped.__dashboardWrapped = true;
      window.render = wrapped;
    }

    updateDashboard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }

})();
