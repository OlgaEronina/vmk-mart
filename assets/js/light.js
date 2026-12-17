/* Концепция №2: табы памятки «Дома / В общественном месте / В больнице»
   и плавно перемещающийся активный индикатор */
(function () {
  var list = document.querySelector(".scenarios");
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-scenario]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-panel]"));
  var ind = document.querySelector(".scenarios__ind");
  if (!tabs.length || !panels.length) return;

  function activeTab() {
    return tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
  }

  function place(tab, animate) {
    if (!ind || !tab) return;
    if (!animate) ind.style.transition = "none";
    ind.style.width = tab.offsetWidth + "px";
    ind.style.transform = "translateX(" + tab.offsetLeft + "px)";
    if (!animate) {
      // вернуть переход после того, как браузер применит стартовое положение
      void ind.offsetWidth;
      ind.style.transition = "";
    }
  }

  function select(key, animate) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute("data-scenario") === key;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-panel") !== key;
    });
    place(activeTab(), animate);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      select(tab.getAttribute("data-scenario"), true);
    });
    tab.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var next = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      select(tabs[next].getAttribute("data-scenario"), true);
    });
  });

  // первичная установка без анимации и пересчёт после загрузки шрифтов/ресайза
  place(activeTab(), false);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { place(activeTab(), false); });
  }
  window.addEventListener("resize", function () { place(activeTab(), false); });
})();

/* Плавное появление видео облаков в герое; если ролик не загрузился — остаётся градиент */
(function () {
  var sky = document.querySelector(".hero__sky");
  if (!sky) return;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    sky.removeAttribute("autoplay");
    sky.preload = "none";
    return;
  }
  function ready() { sky.classList.add("is-ready"); }
  if (sky.readyState >= 2) ready();
  else sky.addEventListener("loadeddata", ready, { once: true });
  sky.addEventListener("error", function () { sky.classList.remove("is-ready"); }, { once: true });
})();

/* Плавное раскрытие/закрытие аккордеона FAQ (нативные details/summary) */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll(".faq__item"));
  if (!items.length) return;
  var DURATION = 340;
  var EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  items.forEach(function (item) {
    var summary = item.querySelector("summary");
    var body = item.querySelector(".faq__a");
    if (!summary || !body) return;
    var state = item.open ? "open" : "closed";
    var timer = null;

    function clearInline() {
      body.style.transition = "";
      body.style.height = "";
      body.style.opacity = "";
    }

    function finish() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (state === "opening") {
        clearInline();
        state = "open";
      } else if (state === "closing") {
        clearInline();
        item.open = false;
        state = "closed";
      }
    }

    function settle() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (state === "closing") item.open = false;
      clearInline();
      state = item.open ? "open" : "closed";
      void body.offsetHeight;
    }

    function start(open) {
      if (open) {
        item.open = true;
        state = "opening";
        var to = body.scrollHeight;
        body.style.transition = "none";
        body.style.height = "0px";
        body.style.opacity = "0";
        void body.offsetHeight;
        body.style.transition = "height " + DURATION + "ms " + EASE + ", opacity " + (DURATION - 40) + "ms ease";
        body.style.height = to + "px";
        body.style.opacity = "1";
      } else {
        state = "closing";
        var from = body.offsetHeight;
        body.style.transition = "none";
        body.style.height = from + "px";
        body.style.opacity = "1";
        void body.offsetHeight;
        body.style.transition = "height " + DURATION + "ms " + EASE + ", opacity " + (DURATION - 70) + "ms ease";
        body.style.height = "0px";
        body.style.opacity = "0";
      }
      timer = setTimeout(finish, DURATION + 60);
    }

    body.addEventListener("transitionend", function (e) {
      if (e.target !== body || e.propertyName !== "height") return;
      finish();
    });

    summary.addEventListener("click", function (e) {
      e.preventDefault();
      if (reducedMotion()) {
        if (timer) { clearTimeout(timer); timer = null; }
        clearInline();
        item.open = !item.open;
        state = item.open ? "open" : "closed";
        return;
      }
      settle();
      start(!item.open);
    });
  });
})();

/* Яндекс Карта в контактах: подставляем адрес выбранного города */
(function () {
  var frame = document.querySelector(".contacts__map iframe");
  if (!frame) return;
  var points = {
    nov: "31.231374,58.549296",
    psk: "28.362028,57.824771",
    chr: "37.960281,59.117911",
    vlg: "39.881762,59.216616"
  };
  var lastKey = null;

  function syncMap() {
    var key = document.documentElement.getAttribute("data-city") || "nov";
    if (key === lastKey) return;
    var initial = lastKey === null;
    lastKey = key;
    if (initial && key === "nov") return; // начальный src в разметке уже указывает на Великий Новгород
    var city = (window.CITIES && window.CITIES[key]) || { city: "", address: "" };
    var point = points[key] || points.nov;
    frame.src = "https://yandex.ru/map-widget/v1/?ll=" + encodeURIComponent(point) +
      "&z=16&pt=" + encodeURIComponent(point + ",pm2blm") + "&lang=ru_RU";
    frame.title = "Яндекс Карта — " + city.city + ", " + city.address;
  }

  syncMap();
  if (window.MutationObserver) {
    new MutationObserver(syncMap).observe(document.documentElement, { attributes: true, attributeFilter: ["data-city"] });
  }
})();
