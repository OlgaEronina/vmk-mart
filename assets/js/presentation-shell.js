/* Оболочка клиентской презентации «Март»: каталог, режим просмотра, загрузка iframe */

(function () {
  "use strict";

  var cfg = window.PRESENTATION_CONFIG;
  if (!cfg || !cfg.sections) return;

  var STORAGE_KEY = "presentation:" + (cfg.title || "project") + ":state";
  var LOAD_TIMEOUT = 15000;
  var PAGE_DESIGN_WIDTH = 1280;

  /* --- Собираем включённые разделы и страницы ---------------- */
  var sections = cfg.sections.filter(function (section) {
    return section && section.enabled !== false;
  });
  var pages = [];
  sections.forEach(function (section) {
    (section.pages || []).forEach(function (page) {
      if (page && page.enabled !== false && page.id) {
        page._section = section;
        pages.push(page);
      }
    });
  });
  if (!pages.length) return;

  var pageById = {};
  pages.forEach(function (page) { pageById[page.id] = page; });

  /* --- DOM --------------------------------------------------- */
  var app = document.querySelector(".app");
  var catalog = document.getElementById("catalog");
  var titleEl = document.getElementById("page-title");
  var subEl = document.getElementById("page-sub");
  var frame = document.getElementById("frame");
  var frameScroll = document.getElementById("frame-scroll");
  var viewport = document.getElementById("viewport");
  var loader = document.getElementById("loader");
  var errorBox = document.getElementById("error");
  var errorText = document.getElementById("error-text");
  var errorOpen = document.getElementById("error-open");
  var retryBtn = document.getElementById("retry-btn");
  var placeholder = document.getElementById("mobile-placeholder");
  var placeholderTitle = document.getElementById("placeholder-title");
  var placeholderText = document.getElementById("placeholder-text");
  var openLink = document.getElementById("open-standalone");
  var reloadBtn = document.getElementById("reload-btn");
  var segBtns = Array.prototype.slice.call(document.querySelectorAll(".seg [data-mode]"));
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll("[data-mode]"));
  var menuToggle = document.getElementById("menu-toggle");
  var backdrop = document.getElementById("backdrop");

  /* --- Состояние: страница + режим --------------------------- */
  function readSaved() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  var saved = readSaved();
  var state = {
    page: pageById[saved.page] ? saved.page : (pageById[cfg.defaultPage] ? cfg.defaultPage : pages[0].id),
    mode: saved.mode === "mobile" ? "mobile" : "desktop"
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ page: state.page, mode: state.mode }));
    } catch (e) { /* localStorage может быть недоступен */ }
  }

  function parseHash() {
    var raw = (location.hash || "").replace(/^#/, "");
    if (!raw) return null;
    var parts = raw.split("/");
    var id = parts[0].split("?")[0];
    if (!pageById[id]) return null;
    var mode = null;
    if (parts[1] === "mobile" || parts[1] === "desktop") mode = parts[1];
    return { page: id, mode: mode };
  }

  function setHash(id, mode) {
    var hash = "#" + id + (mode === "mobile" ? "/mobile" : "");
    if (location.hash === hash) return;
    try {
      history.replaceState(null, "", hash);
    } catch (e) { /* на file:// history.replaceState может быть запрещён */ }
  }

  /* --- Каталог ----------------------------------------------- */
  function buildCatalog() {
    catalog.innerHTML = "";

    var heading = document.createElement("div");
    heading.className = "catalog__title";
    heading.textContent = "Каталог";
    catalog.appendChild(heading);

    sections.forEach(function (section) {
      var sectionPages = (section.pages || []).filter(function (page) {
        return page && page.enabled !== false && page.id;
      });
      if (!sectionPages.length) return;

      var wrap = document.createElement("div");
      wrap.className = "catalog__section";

      var sectionTitle = document.createElement("div");
      sectionTitle.className = "catalog__section-title";
      sectionTitle.textContent = section.title || "";
      wrap.appendChild(sectionTitle);

      sectionPages.forEach(function (page) {
        var link = document.createElement("a");
        link.className = "catalog__item";
        link.href = "#" + page.id;
        link.setAttribute("data-page", page.id);

        if (page.thumb) {
          var img = document.createElement("img");
          img.className = "catalog__thumb";
          img.src = page.thumb;
          img.alt = "";
          img.loading = "lazy";
          link.appendChild(img);
        } else {
          var stub = document.createElement("span");
          stub.className = "catalog__thumb catalog__thumb--empty";
          stub.textContent = (page.title || page.id).charAt(0);
          link.appendChild(stub);
        }

        var text = document.createElement("span");
        text.className = "catalog__text";

        var name = document.createElement("b");
        name.textContent = page.title || page.id;
        text.appendChild(name);

        if (page.label) {
          var label = document.createElement("span");
          label.textContent = page.label;
          text.appendChild(label);
        }

        link.appendChild(text);
        link.addEventListener("click", function (event) {
          event.preventDefault();
          selectPage(page.id);
          closeMenu();
        });
        wrap.appendChild(link);
      });

      catalog.appendChild(wrap);
    });
  }

  function syncCatalog() {
    var items = catalog.querySelectorAll(".catalog__item");
    Array.prototype.forEach.call(items, function (item) {
      if (item.getAttribute("data-page") === state.page) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  /* --- Загрузка страницы в iframe ---------------------------- */
  function resolveSrc(page, mode) {
    if (mode === "mobile") {
      var mobileMode = page.mobileMode || "responsive";
      if (mobileMode === "unavailable") return null;
      if (mobileMode === "separate" && page.mobilePath) return page.mobilePath;
      return page.desktopPath;
    }
    return page.desktopPath;
  }

  var currentSrc = null;
  var loadToken = 0;
  var loadTimer = null;

  function showError(message) {
    clearTimeout(loadTimer);
    loader.hidden = true;
    errorBox.hidden = false;
    errorBox.querySelector(".viewport__state-title").textContent = "Не удалось загрузить страницу";
    errorText.textContent = message || "Проверьте, что файл страницы доступен, и попробуйте ещё раз.";
  }

  function loadFrame(src, force) {
    if (!src) return;
    if (!force && currentSrc === src) return;

    currentSrc = src;
    loadToken++;
    var token = loadToken;

    errorBox.hidden = true;
    loader.hidden = false;
    clearTimeout(loadTimer);

    loadTimer = setTimeout(function () {
      if (token === loadToken) {
        showError("Страница загружается слишком долго. Попробуйте обновить её или откройте отдельно в новой вкладке.");
      }
    }, LOAD_TIMEOUT);

    frame.onload = function () {
      if (token !== loadToken) return;
      clearTimeout(loadTimer);
      if (frameFailed()) {
        showError("Не удалось открыть файл «" + src + "». Проверьте, что он лежит рядом с презентацией, и попробуйте ещё раз.");
        return;
      }
      loader.hidden = true;
      errorBox.hidden = true;
    };

    frame.src = src;
  }

  /* Если iframe показал встроенную страницу ошибки браузера, её документ
     недоступен (contentDocument === null). В обычном file:// без доступа
     к локальным файлам документ недоступен и у успешно загруженной
     страницы (window.origin === "null"), поэтому там не считаем это ошибкой. */
  function frameFailed() {
    var doc = null;
    try { doc = frame.contentDocument; } catch (e) { doc = null; }
    if (doc) {
      try {
        if (doc.location && doc.location.href === "about:blank") return true;
      } catch (e) { /* доступ к location закрыт — документ всё равно есть */ }
      return false;
    }
    return window.origin !== "null";
  }

  /* Рабочая ширина макета — 1280 px. Если область уже, показываем
     страницу целиком в масштабе: так desktop-макет не обрезается
     и сохраняет задуманные переносы строк. */
  function applyFit() {
    if (viewport.hidden) return;
    var availW = frameScroll.clientWidth;
    var availH = frameScroll.clientHeight;
    if (!availW || !availH) return;

    if (availW >= PAGE_DESIGN_WIDTH) {
      frameScroll.classList.remove("is-fit");
      frame.style.width = "";
      frame.style.height = "";
      frame.style.transform = "";
      return;
    }

    var scale = availW / PAGE_DESIGN_WIDTH;
    frameScroll.classList.add("is-fit");
    frame.style.width = PAGE_DESIGN_WIDTH + "px";
    frame.style.height = Math.ceil(availH / scale) + "px";
    frame.style.transform = "scale(" + scale + ")";
  }

  /* --- Отрисовка состояния ----------------------------------- */
  function renderPage() {
    var page = pageById[state.page];
    if (!page) return;

    var src = resolveSrc(page, state.mode);

    syncCatalog();

    titleEl.textContent = page.title || page.id;
    subEl.textContent = page.label || "";
    frame.title = (page.title || page.id) + (page.label ? " — " + page.label : "");
    openLink.href = page.desktopPath;
    openLink.setAttribute("aria-label", "Открыть «" + (page.title || page.id) + "» отдельно в новой вкладке");
    errorOpen.href = page.desktopPath;
    reloadBtn.disabled = !src;

    segBtns.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-mode") === state.mode ? "true" : "false");
    });

    if (!src) {
      /* Мобильная версия не подготовлена */
      loadToken++;
      clearTimeout(loadTimer);
      currentSrc = null;
      loader.hidden = true;
      errorBox.hidden = true;
      viewport.hidden = true;
      placeholder.hidden = false;
      placeholderTitle.textContent = page.mobileTitle || "Мобильная версия в подготовке";
      placeholderText.textContent = page.mobileNote || "Для этой страницы пока подготовлена только компьютерная версия.";
      return;
    }

    placeholder.hidden = true;
    viewport.hidden = false;
    applyFit();
    loadFrame(src, false);
  }

  function selectPage(id, opts) {
    if (!pageById[id]) return;
    opts = opts || {};
    state.page = id;
    persist();
    if (opts.updateHash !== false) setHash(id, state.mode);
    renderPage();
  }

  function setMode(mode) {
    if (mode !== "desktop" && mode !== "mobile") return;
    if (state.mode === mode) return;
    state.mode = mode;
    persist();
    setHash(state.page, state.mode);
    renderPage();
  }

  /* --- События ----------------------------------------------- */
  modeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setMode(btn.getAttribute("data-mode"));
    });
  });

  reloadBtn.addEventListener("click", function () {
    var page = pageById[state.page];
    var src = resolveSrc(page, state.mode);
    if (src) loadFrame(src, true);
  });

  retryBtn.addEventListener("click", function () {
    var page = pageById[state.page];
    var src = resolveSrc(page, state.mode);
    if (src) loadFrame(src, true);
  });

  window.addEventListener("hashchange", function () {
    var fromHash = parseHash();
    if (!fromHash) return;
    var mode = fromHash.mode || "desktop";
    if (fromHash.page === state.page && mode === state.mode) return;
    state.page = fromHash.page;
    state.mode = mode;
    persist();
    renderPage();
  });

  window.addEventListener("resize", applyFit);
  if (window.ResizeObserver) {
    new ResizeObserver(applyFit).observe(frameScroll);
  }

  /* --- Меню на узких экранах --------------------------------- */
  function openMenu() {
    app.classList.add("is-menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    backdrop.hidden = false;
  }

  function closeMenu() {
    app.classList.remove("is-menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    backdrop.hidden = true;
  }

  if (menuToggle && backdrop) {
    menuToggle.addEventListener("click", function () {
      if (app.classList.contains("is-menu-open")) closeMenu();
      else openMenu();
    });
    backdrop.addEventListener("click", closeMenu);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && app.classList.contains("is-menu-open")) closeMenu();
    });
  }

  /* --- Старт ------------------------------------------------- */
  buildCatalog();

  var skipLink = document.querySelector(".skip-link");
  var stage = document.getElementById("stage");
  if (skipLink && stage) {
    skipLink.addEventListener("click", function (event) {
      event.preventDefault();
      stage.focus();
    });
  }

  var fromHash = parseHash();
  if (fromHash) {
    state.page = fromHash.page;
    state.mode = fromHash.mode || "desktop";
    persist();
  }

  renderPage();
})();
