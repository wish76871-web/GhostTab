
(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  function updateDashboard() {
    const api = window.GhostTabAPI;
    if (!api) return;

    const stats = api.getStats();

    if ($("dash-total")) {
      $("dash-total").textContent = stats.total;
    }

    if ($("dash-favorites")) {
      $("dash-favorites").textContent = stats.favorites;
    }

    if ($("dash-categories")) {
      $("dash-categories").textContent = stats.categories;
    }
  }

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

    if (recent && recent.parentElement) {
      recent.parentElement.insertBefore(section, recent);
    } else {
      home.appendChild(section);
    }

    section.addEventListener("click", event => {
      const card = event.target.closest("[data-dashboard]");
      if (!card) return;

      const api = window.GhostTabAPI;
      if (!api) return;

      const action = card.dataset.dashboard;

      if (
        action === "links" ||
        action === "favorites" ||
        action === "categories"
      ) {
        api.page(action);
      }

      if (action === "collections") {
        api.openCollectionUI();
      }

      if (action === "history") {
        api.openHistoryUI();
      }

      if (action === "videos") {
        api.openVideoUI();
      }
    });

    updateDashboard();
  }

  function start() {
    if (!window.GhostTabAPI) {
      console.error("GhostTab API not found");
      return;
    }

    createDashboard();

    /* Automatic dashboard statistics update */

    const statsObserver = new MutationObserver(() => {
      updateDashboard();
    });

    ["total", "favs", "cats"].forEach(id => {
      const element = $(id);

      if (element) {
        statsObserver.observe(element, {
          childList: true,
          characterData: true,
          subtree: true
        });
      }
    });

    window.GhostTabDashboardUpdate = updateDashboard;

    updateDashboard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {
      once: true
    });
  } else {
    start();
  }

})();
