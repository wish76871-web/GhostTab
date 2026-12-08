(() => {
  "use strict";

  function startSplash() {
    const splash = document.getElementById("ghost-splash");
    if (!splash) return;

    const hideSplash = () => {
      splash.classList.add("is-leaving");
      setTimeout(() => splash.remove(), 700);
    };

    setTimeout(hideSplash, 2200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startSplash, { once: true });
  } else {
    startSplash();
  }
})();
