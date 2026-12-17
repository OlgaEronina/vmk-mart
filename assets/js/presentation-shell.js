/* Оболочка клиентской презентации «Март»: каталог, режим просмотра,
   загрузка iframe, пояснения к блокам страниц */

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

  /* --- Пояснения: исходные данные и сохранённые правки ------ */
  var NOTES_KEY = "presentation:" + (cfg.title || "project") + ":annotations";
  var originNotes = {};
  var storedNotes = {};
  try {
    storedNotes = JSON.parse(localStorage.getItem(NOTES_KEY) || "{}") || {};
  } catch (e) {
    storedNotes = {};
  }

  function noteValid(note) {
    return !!(note && note.id && note.selector && note.title && note.text);
  }

  function cloneNote(note) {
    return {
      id: String(note.id),
      selector: String(note.selector),
      title: String(note.title),
      text: String(note.text),
      custom: !!note.custom
    };
  }

  pages.forEach(function (page) {
    var base = (Array.isArray(page.annotations) ? page.annotations : []).filter(noteValid).map(cloneNote);
    originNotes[page.id] = base.map(function (note) {
      return { id: note.id, selector: note.selector, title: note.title, text: note.text };
    });

    var data = storedNotes[page.id] || {};
    var removed = Array.isArray(data.removed) ? data.removed : [];
    var overrides = data.overrides && typeof data.overrides === "object" ? data.overrides : {};
    var custom = Array.isArray(data.custom) ? data.custom : [];

    var list = base.filter(function (note) { return removed.indexOf(note.id) < 0; });
    list.forEach(function (note) {
      var o = overrides[note.id];
      if (!o) return;
      if (typeof o.title === "string" && o.title) note.title = o.title;
      if (typeof o.text === "string" && o.text) note.text = o.text;
    });
    custom.forEach(function (note) {
      if (!noteValid(note)) return;
      var id = String(note.id);
      if (id.indexOf("custom-") !== 0 || removed.indexOf(id) >= 0) return;
      if (list.some(function (item) { return item.id === id; })) return;
      list.push({ id: id, selector: String(note.selector), title: String(note.title), text: String(note.text), custom: true });
    });
    page.annotations = list;
  });

  function persistAnnotations() {
    var out = {};
    pages.forEach(function (page) {
      var base = originNotes[page.id] || [];
      var baseById = {};
      base.forEach(function (note) { baseById[note.id] = note; });
      var notes = (page.annotations || []).filter(noteValid);
      var overrides = {};
      var removed = [];
      var custom = [];
      var present = {};

      notes.forEach(function (note) {
        if (note.custom) {
          custom.push({ id: note.id, selector: note.selector, title: note.title, text: note.text });
          return;
        }
        var orig = baseById[note.id];
        if (!orig) return;
        present[note.id] = true;
        var o = {};
        if (note.title !== orig.title) o.title = note.title;
        if (note.text !== orig.text) o.text = note.text;
        if (o.title !== undefined || o.text !== undefined) overrides[note.id] = o;
      });
      base.forEach(function (note) {
        if (!present[note.id]) removed.push(note.id);
      });

      if (removed.length || Object.keys(overrides).length || custom.length) {
        out[page.id] = { overrides: overrides, removed: removed, custom: custom };
      }
    });

    try {
      if (Object.keys(out).length) localStorage.setItem(NOTES_KEY, JSON.stringify(out));
      else localStorage.removeItem(NOTES_KEY);
    } catch (e) { /* localStorage может быть недоступен */ }
  }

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
  var notesBtn = document.getElementById("notes-btn");
  var notesCount = document.getElementById("notes-count");
  var notesPanel = document.getElementById("notes-panel");
  var notesClose = document.getElementById("notes-close");
  var notesSub = document.getElementById("notes-sub");
  var notesList = document.getElementById("notes-list");
  var notesHint = document.getElementById("notes-hint");
  var notesFoot = document.getElementById("notes-foot");
  var notesAddBtn = document.getElementById("notes-add-btn");
  var notesPicker = document.getElementById("notes-picker");
  var notesPickerError = document.getElementById("notes-picker-error");
  var notesPickerCancel = document.getElementById("notes-picker-cancel");
  var notesEditor = document.getElementById("note-editor");
  var noteEditorHeading = document.getElementById("note-editor-heading");
  var noteEditorTitle = document.getElementById("note-editor-title");
  var noteEditorText = document.getElementById("note-editor-text");
  var noteEditorError = document.getElementById("note-editor-error");
  var noteEditorCancel = document.getElementById("note-editor-cancel");
  var noteEditorDelete = document.getElementById("note-editor-delete");
  var segBtns = Array.prototype.slice.call(document.querySelectorAll(".seg [data-mode]"));
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll("[data-mode]"));
  var menuToggle = document.getElementById("menu-toggle");
  var backdrop = document.getElementById("backdrop");

  /* --- Состояние: страница + режим + пояснения ---------------- */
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
    mode: saved.mode === "mobile" ? "mobile" : "desktop",
    notes: saved.notes === true
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        page: state.page,
        mode: state.mode,
        notes: !!state.notes
      }));
    } catch (e) { /* localStorage может быть недоступен */ }
  }

  function plural(n, forms) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
    return forms[2];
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
    syncNotesUI();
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
      syncNotesUI();
      scheduleLayerRender();
      window.setTimeout(scheduleLayerRender, 260);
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
    try {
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
    } finally {
      if (state.notes) scheduleLayerRender();
    }
  }

  /* --- Отрисовка состояния ----------------------------------- */
  function renderPage() {
    var page = pageById[state.page];
    if (!page) return;

    var src = resolveSrc(page, state.mode);

    resetActiveNote();
    closeNotesDrafts();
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
      syncNotesUI();
      return;
    }

    placeholder.hidden = true;
    viewport.hidden = false;
    applyFit();
    syncNotesUI();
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

  /* =========================================================
     Пояснения: панель справа + подсветка блоков в iframe
     ========================================================= */
  var activeNoteId = null;
  var scrollAnim = 0;
  var scrollWin = null;
  var renderRaf = 0;
  var watchedDoc = null;
  var layerDoc = null;
  var notesListKey = "";
  var notesCss = buildNotesCss();
  var editorState = null;
  var picking = false;
  var pickBoxEl = null;
  var deleteConfirmTimer = 0;

  function annotationsFor(page) {
    if (!page || !page.annotations || !page.annotations.length) return [];
    return page.annotations.filter(noteValid);
  }

  function buildNotesCss() {
    var fontRules = "";
    try {
      var base = document.baseURI || location.href;
      var cyr = new URL("assets/fonts/onest/onest-cyrillic.woff2", base).href;
      var lat = new URL("assets/fonts/onest/onest-latin.woff2", base).href;
      fontRules =
        "@font-face{font-family:'PV Onest';font-style:normal;font-weight:100 900;font-display:swap;" +
        "src:url('" + cyr + "') format('woff2');unicode-range:U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116;}" +
        "@font-face{font-family:'PV Onest';font-style:normal;font-weight:100 900;font-display:swap;" +
        "src:url('" + lat + "') format('woff2');unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;}" ;
    } catch (e) { fontRules = ""; }
    var ff = "'PV Onest', 'Onest', 'Segoe UI', system-ui, -apple-system, Roboto, Arial, sans-serif";
    return [
      fontRules,
      "html.pv-notes-on, html.pv-notes-on body { overflow-x: clip; }",
      "html.pv-notes-picking, html.pv-notes-picking * { cursor: crosshair !important; }",
      "#pv-notes-layer { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 2147481000; pointer-events: none; }",
      "#pv-notes-layer .pv-note-box { position: absolute; box-sizing: border-box; border: 1.5px dashed #5655ec; border-radius: 12px; pointer-events: none; }",
      "#pv-notes-layer .pv-note-box.is-active { border: 2px solid #5655ec; box-shadow: 0 0 0 9999px rgba(39, 36, 45, 0.5); }",
      "#pv-notes-layer .pv-note-pick { position: absolute; box-sizing: border-box; border: 2px solid #5655ec; border-radius: 8px; background: rgba(105, 111, 229, 0.14); pointer-events: none; }",
      "#pv-notes-layer .pv-note-marker { position: absolute; display: grid; place-items: center; width: 26px; height: 26px; margin: 0; padding: 0; border: 2px solid #fff; border-radius: 50%; background: #5655ec; color: #fff; font-family: " + ff + "; font-size: 12px; font-weight: 600; line-height: 1; box-shadow: 0 4px 12px rgba(39, 36, 45, 0.3); pointer-events: auto; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease; }",
      "#pv-notes-layer .pv-note-marker:hover { transform: scale(1.08); }",
      "#pv-notes-layer .pv-note-marker.is-active { box-shadow: 0 0 0 5px rgba(105, 111, 229, 0.3), 0 4px 12px rgba(39, 36, 45, 0.3); }",
      "#pv-notes-layer .pv-note-pop { position: absolute; box-sizing: border-box; width: 310px; max-width: calc(100vw - 24px); padding: 14px 15px 13px; border: 1px solid #e7e7e7; border-radius: 14px; background: #fff; color: #27242d; font-family: " + ff + "; font-size: 12.5px; line-height: 1.5; text-align: left; box-shadow: 0 20px 46px -18px rgba(39, 36, 45, 0.4), 0 2px 6px rgba(39, 36, 45, 0.08); pointer-events: auto; }",
      "#pv-notes-layer .pv-note-pop__head { display: flex; align-items: center; gap: 8px; margin-bottom: 9px; }",
      "#pv-notes-layer .pv-note-pop__num { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: #5655ec; color: #fff; font-size: 11.5px; font-weight: 600; line-height: 1; }",
      "#pv-notes-layer .pv-note-pop__of { font-size: 11.5px; font-weight: 500; color: #6f7684; }",
      "#pv-notes-layer .pv-note-pop__tools { margin-left: auto; display: flex; align-items: center; gap: 2px; }",
      "#pv-notes-layer .pv-note-pop__icon { display: grid; place-items: center; width: 26px; height: 26px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: #6f7684; cursor: pointer; }",
      "#pv-notes-layer .pv-note-pop__icon:hover { background: #f2f2f2; color: #27242d; }",
      "#pv-notes-layer .pv-note-pop__close { display: grid; place-items: center; width: 26px; height: 26px; margin-right: -3px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: #6f7684; font-family: " + ff + "; font-size: 18px; line-height: 1; cursor: pointer; }",
      "#pv-notes-layer .pv-note-pop__close:hover { background: #f2f2f2; color: #27242d; }",
      "#pv-notes-layer .pv-note-pop__title { display: block; margin-bottom: 5px; font-size: 14.5px; font-weight: 600; line-height: 1.3; color: #27242d; }",
      "#pv-notes-layer .pv-note-pop__text { margin: 0; font-size: 12.5px; line-height: 1.55; color: #424c5c; white-space: pre-line; }",
      "#pv-notes-layer .pv-note-pop__nav { display: flex; justify-content: space-between; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid #f2f2f2; }",
      "#pv-notes-layer .pv-note-pop__nav button { display: inline-flex; align-items: center; padding: 5px 10px; border: 1px solid #e7e7e7; border-radius: 8px; background: #fff; color: #424c5c; font-family: " + ff + "; font-size: 11.5px; font-weight: 500; line-height: 1.3; cursor: pointer; }",
      "#pv-notes-layer .pv-note-pop__nav button:hover { border-color: #696fe5; background: #eeeefc; color: #5655ec; }",
      "#pv-notes-layer .pv-note-pop__nav button + button { margin-left: auto; }"
    ].join("\n");
  }

  function getFrameDoc() {
    try {
      var doc = frame.contentDocument;
      if (!doc || !doc.documentElement) return null;
      return doc;
    } catch (e) {
      return null;
    }
  }

  function notesAvailable() {
    var page = pageById[state.page];
    return !!page && !!resolveSrc(page, state.mode);
  }

  function updateNotesHint() {
    if (!notesHint) return;
    var doc = state.notes && notesAvailable() ? getFrameDoc() : null;
    var show = !!state.notes && notesAvailable() && !doc && loader.hidden && errorBox.hidden && !editorState && !picking;
    notesHint.hidden = !show;
  }

  function syncNoteCards() {
    var cards = notesList.querySelectorAll(".note-card");
    Array.prototype.forEach.call(cards, function (card) {
      if (card.getAttribute("data-note-id") === activeNoteId) {
        card.setAttribute("aria-current", "true");
      } else {
        card.removeAttribute("aria-current");
      }
    });
  }

  function renderNotesList(notes) {
    notesList.innerHTML = "";
    if (!notes.length) {
      var empty = document.createElement("li");
      empty.className = "notes-empty";
      var emptyTitle = document.createElement("b");
      emptyTitle.textContent = "Пока нет пояснений";
      var emptyText = document.createElement("span");
      emptyText.textContent = "Нажмите «Добавить пояснение», выберите блок на странице и опишите, что в нём важно.";
      empty.appendChild(emptyTitle);
      empty.appendChild(emptyText);
      notesList.appendChild(empty);
      syncNoteCards();
      return;
    }
    notes.forEach(function (note, index) {
      var item = document.createElement("li");
      var card = document.createElement("div");
      card.className = "note-card";
      card.setAttribute("data-note-id", note.id);

      var select = document.createElement("button");
      select.type = "button";
      select.className = "note-card__select";
      select.setAttribute("aria-label", "Пояснение " + (index + 1) + ": " + note.title);

      var num = document.createElement("span");
      num.className = "note-card__num";
      num.setAttribute("aria-hidden", "true");
      num.textContent = String(index + 1);
      select.appendChild(num);

      var body = document.createElement("span");
      body.className = "note-card__body";
      var title = document.createElement("b");
      title.className = "note-card__title";
      title.textContent = note.title;
      var text = document.createElement("span");
      text.className = "note-card__text";
      text.textContent = note.text;
      body.appendChild(title);
      body.appendChild(text);
      select.appendChild(body);

      select.addEventListener("click", function () {
        if (editorState || picking) return;
        activateNote(note.id, { scroll: true });
      });

      var edit = document.createElement("button");
      edit.type = "button";
      edit.className = "note-card__edit";
      edit.setAttribute("aria-label", "Редактировать пояснение " + (index + 1));
      edit.title = "Редактировать";
      edit.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
      edit.addEventListener("click", function (event) {
        event.stopPropagation();
        openEditor({ mode: "edit", id: note.id });
      });

      card.appendChild(select);
      card.appendChild(edit);
      item.appendChild(card);
      notesList.appendChild(item);
    });
    syncNoteCards();
  }

  function findNote(page, id) {
    var notes = (page && page.annotations) || [];
    for (var i = 0; i < notes.length; i++) {
      if (notes[i].id === id) return notes[i];
    }
    return null;
  }

  function resetDeleteConfirm() {
    if (deleteConfirmTimer) {
      clearTimeout(deleteConfirmTimer);
      deleteConfirmTimer = 0;
    }
    if (noteEditorDelete) {
      noteEditorDelete.classList.remove("is-confirming");
      noteEditorDelete.textContent = "Удалить пояснение";
    }
  }

  function showEditorError(message) {
    if (!noteEditorError) return;
    noteEditorError.textContent = message || "";
    noteEditorError.hidden = !message;
  }

  function removePickingClass() {
    var doc = layerDoc || getFrameDoc();
    if (!doc) return;
    try { doc.documentElement.classList.remove("pv-notes-picking"); } catch (e) { /* документ недоступен */ }
  }

  function closeNotesDrafts() {
    editorState = null;
    picking = false;
    pickBoxEl = null;
    resetDeleteConfirm();
    removePickingClass();
  }

  function syncNotesChrome() {
    var editing = !!editorState;
    var pick = picking;
    if (notesEditor) notesEditor.hidden = !editing;
    if (notesPicker) notesPicker.hidden = !pick;
    if (notesList) notesList.hidden = editing || pick;
    if (notesFoot) notesFoot.hidden = editing || pick;
    if (notesAddBtn) notesAddBtn.disabled = !getFrameDoc();
  }

  function openEditor(opts) {
    var page = pageById[state.page];
    if (!page) return;
    if (!state.notes) {
      state.notes = true;
      persist();
    }
    picking = false;
    pickBoxEl = null;
    removePickingClass();
    cancelFrameScroll();
    resetDeleteConfirm();
    showEditorError("");
    if (opts && opts.mode === "edit") {
      var note = findNote(page, opts.id);
      if (!note) return;
      editorState = { mode: "edit", id: note.id, selector: note.selector };
      if (noteEditorHeading) noteEditorHeading.textContent = "Редактировать пояснение";
      if (noteEditorTitle) noteEditorTitle.value = note.title;
      if (noteEditorText) noteEditorText.value = note.text;
      if (noteEditorDelete) noteEditorDelete.hidden = false;
    } else {
      editorState = { mode: "new", id: null, selector: opts && opts.selector ? opts.selector : "" };
      if (noteEditorHeading) noteEditorHeading.textContent = "Новое пояснение";
      if (noteEditorTitle) noteEditorTitle.value = "";
      if (noteEditorText) noteEditorText.value = "";
      if (noteEditorDelete) noteEditorDelete.hidden = true;
    }
    activeNoteId = null;
    syncNotesUI();
    if (editorState && editorState.mode === "edit") scrollNoteIntoView(editorState.id);
    window.setTimeout(function () {
      if (editorState && noteEditorTitle) noteEditorTitle.focus();
    }, 30);
  }

  function closeEditor(focus) {
    if (!editorState) return;
    var wasMode = editorState.mode;
    var wasId = editorState.id;
    editorState = null;
    resetDeleteConfirm();
    showEditorError("");
    syncNotesUI();
    if (focus) {
      var target = null;
      if (wasMode === "edit" && wasId) {
        target = notesList.querySelector('.note-card[data-note-id="' + wasId + '"] .note-card__edit');
      }
      if (!target && notesAddBtn) target = notesAddBtn;
      if (target) target.focus();
    }
  }

  function startPick() {
    var doc = getFrameDoc();
    if (!state.notes || editorState || !doc) return;
    activeNoteId = null;
    cancelFrameScroll();
    picking = true;
    pickBoxEl = null;
    if (notesPickerError) notesPickerError.hidden = true;
    syncNotesUI();
    if (notesPickerCancel) notesPickerCancel.focus();
  }

  function cancelPick(focus) {
    if (!picking) return;
    picking = false;
    pickBoxEl = null;
    removePickingClass();
    syncNotesUI();
    if (focus && notesAddBtn) notesAddBtn.focus();
  }

  function pickableElement(doc, target) {
    var el = target;
    while (el && el.nodeType !== 1) el = el.parentNode;
    if (!el || el === doc.documentElement || el === doc.body) return null;
    var tag = el.tagName ? el.tagName.toUpperCase() : "";
    if (tag === "HTML" || tag === "BODY" || tag === "HEAD" || tag === "META" || tag === "LINK" ||
        tag === "STYLE" || tag === "SCRIPT" || tag === "NOSCRIPT") return null;
    if (el.id === "pv-notes-layer" || el.id === "pv-notes-style") return null;
    var layer = doc.getElementById("pv-notes-layer");
    if (layer && layer.contains(el)) return null;
    return el;
  }

  function cssPath(el, doc) {
    if (el.id && /^[A-Za-z][A-Za-z0-9_-]*$/.test(el.id)) {
      try {
        if (doc.querySelectorAll("#" + el.id).length === 1) return "#" + el.id;
      } catch (e) { /* некорректный id */ }
    }
    var parts = [];
    var node = el;
    while (node && node.nodeType === 1 && node !== doc.documentElement) {
      if (node.id && /^[A-Za-z][A-Za-z0-9_-]*$/.test(node.id)) {
        try {
          if (doc.querySelectorAll("#" + node.id).length === 1) {
            parts.unshift("#" + node.id);
            break;
          }
        } catch (e2) { /* некорректный id */ }
      }
      var tag = node.tagName.toLowerCase();
      var parent = node.parentNode;
      if (!parent || !parent.children) {
        parts.unshift(tag);
        break;
      }
      var index = 1;
      var count = 0;
      for (var i = 0; i < parent.children.length; i++) {
        if (parent.children[i].tagName === node.tagName) {
          count++;
          if (parent.children[i] === node) index = count;
        }
      }
      parts.unshift(count > 1 ? tag + ":nth-of-type(" + index + ")" : tag);
      node = parent;
    }
    return parts.join(" > ");
  }

  function finishPick(doc, el) {
    var selector = cssPath(el, doc);
    var ok = false;
    try { ok = !!selector && doc.querySelector(selector) === el; } catch (e) { ok = false; }
    if (!ok) {
      if (notesPickerError) notesPickerError.hidden = false;
      return;
    }
    picking = false;
    pickBoxEl = null;
    removePickingClass();
    openEditor({ mode: "new", selector: selector });
  }

  function syncNotesUI() {
    var page = pageById[state.page];
    var notes = annotationsFor(page);
    var available = notesAvailable();

    notesBtn.hidden = !available;
    notesBtn.setAttribute("aria-pressed", available && state.notes ? "true" : "false");
    notesCount.textContent = String(notes.length);

    var open = available && state.notes;
    app.classList.toggle("is-notes-open", open);
    notesPanel.hidden = !open;

    if (!open) {
      activeNoteId = null;
      cancelFrameScroll();
      removeLayer();
      return;
    }

    notesSub.textContent = (page.title || "") + " · " + notes.length + " " +
      plural(notes.length, ["пояснение", "пояснения", "пояснений"]);

    syncNotesChrome();

    /* Список пересобираем только при смене страницы или набора/текста пояснений —
       так клик по карточке не теряет фокус клавиатуры. */
    var listKey = state.page + "|" + notes.map(function (note) {
      return note.id + "\u0001" + note.title + "\u0001" + note.text;
    }).join("\u0002");
    if (!editorState && !picking) {
      if (listKey !== notesListKey) {
        notesListKey = listKey;
        renderNotesList(notes);
      } else {
        syncNoteCards();
      }
    }
    renderLayer();
  }

  function ensureLayer(win, doc) {
    var style = doc.getElementById("pv-notes-style");
    if (!style) {
      style = doc.createElement("style");
      style.id = "pv-notes-style";
      style.textContent = notesCss;
      (doc.head || doc.documentElement).appendChild(style);
    }
    var layer = doc.getElementById("pv-notes-layer");
    if (!layer) {
      layer = doc.createElement("div");
      layer.id = "pv-notes-layer";
      layer.addEventListener("click", onLayerClick);
      doc.documentElement.appendChild(layer);
    }
    if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) {
      doc.fonts.ready.then(scheduleLayerRender);
    }
    doc.documentElement.classList.add("pv-notes-on");
    if (watchedDoc !== doc) {
      watchedDoc = doc;
      watchNotesFrame(win, doc);
    }
    layerDoc = doc;
    return layer;
  }

  function removeLayer() {
    var doc = layerDoc || getFrameDoc();
    if (!doc) return;
    try {
      doc.documentElement.classList.remove("pv-notes-on");
      doc.documentElement.classList.remove("pv-notes-picking");
      var layer = doc.getElementById("pv-notes-layer");
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    } catch (e) { /* документ уже заменён */ }
    layerDoc = null;
    pickBoxEl = null;
  }

  function watchNotesFrame(win, doc) {
    doc.addEventListener("mousemove", function (event) {
      if (!picking) return;
      var layer = doc.getElementById("pv-notes-layer");
      if (!layer) return;
      var el = pickableElement(doc, event.target);
      if (!el) {
        if (pickBoxEl) pickBoxEl.style.display = "none";
        return;
      }
      var rect = el.getBoundingClientRect();
      var sx = win.scrollX || doc.documentElement.scrollLeft || 0;
      var sy = win.scrollY || doc.documentElement.scrollTop || 0;
      if (!pickBoxEl || pickBoxEl.parentNode !== layer) {
        pickBoxEl = doc.createElement("div");
        pickBoxEl.className = "pv-note-pick";
        layer.appendChild(pickBoxEl);
      }
      pickBoxEl.style.display = "block";
      pickBoxEl.style.left = Math.round(rect.left + sx - 2) + "px";
      pickBoxEl.style.top = Math.round(rect.top + sy - 2) + "px";
      pickBoxEl.style.width = Math.round(rect.width + 4) + "px";
      pickBoxEl.style.height = Math.round(rect.height + 4) + "px";
    });
    doc.addEventListener("click", function (event) {
      if (!picking) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      var el = pickableElement(doc, event.target);
      if (el) finishPick(doc, el);
    }, true);
    doc.addEventListener("click", function (event) {
      if (picking || editorState || !activeNoteId) return;
      var layer = doc.getElementById("pv-notes-layer");
      var target = event.target;
      if (layer && target && (target === layer || layer.contains(target))) return;
      clearActiveNote();
    });
    doc.addEventListener("load", scheduleLayerRender, true);
    win.addEventListener("resize", scheduleLayerRender);
    win.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (editorState) {
        event.preventDefault();
        closeEditor(true);
        return;
      }
      if (picking) {
        event.preventDefault();
        cancelPick(true);
        return;
      }
      if (activeNoteId) {
        event.preventDefault();
        clearActiveNote();
      }
    });
    win.addEventListener("wheel", function () {
      if (picking) return;
      cancelFrameScroll();
    }, { passive: true });
    win.addEventListener("touchstart", function () {
      if (picking) return;
      cancelFrameScroll();
    }, { passive: true });
  }

  function clearActiveNote() {
    if (!activeNoteId) return;
    activeNoteId = null;
    cancelFrameScroll();
    renderLayer();
    syncNoteCards();
  }

  function resetActiveNote() {
    activeNoteId = null;
    cancelFrameScroll();
  }

  function activateNote(id, opts) {
    var notes = annotationsFor(pageById[state.page]);
    var exists = notes.some(function (note) { return note.id === id; });
    if (!exists) return;
    if (!state.notes) {
      state.notes = true;
      persist();
    }
    activeNoteId = id;
    syncNotesUI();
    if (!opts || opts.scroll !== false) scrollNoteIntoView(id);
  }

  function visibleFrameHeight(win) {
    var vh = win.innerHeight || win.document.documentElement.clientHeight || 800;
    if (app.classList.contains("is-notes-open") && window.innerWidth <= 1200 && !notesPanel.hidden) {
      var fr = frame.getBoundingClientRect();
      var sheetTop = window.innerHeight - notesPanel.offsetHeight;
      var layoutW = frame.clientWidth || 1;
      var scaleK = fr.width / layoutW || 1;
      var visibleShell = sheetTop - fr.top - 10;
      if (visibleShell > 0) {
        return Math.max(130, Math.min(vh, visibleShell / scaleK));
      }
    }
    return vh;
  }

  function positionPopover(doc, pop, x, y, w, h) {
    var win = doc.defaultView || window;
    var vw = win.innerWidth || doc.documentElement.clientWidth || 1280;
    var vh = visibleFrameHeight(win);
    var sx = win.scrollX || doc.documentElement.scrollLeft || 0;
    var sy = win.scrollY || doc.documentElement.scrollTop || 0;
    var gap = 14, pad = 12;
    var pw = pop.offsetWidth || 310;
    var ph = pop.offsetHeight || 170;
    var leftView = x - sx;
    var topView = y - sy;

    if (leftView + w + gap + pw <= vw - pad) {
      /* справа от блока */
      leftView = leftView + w + gap;
    } else if (leftView - gap - pw >= pad) {
      /* слева от блока */
      leftView = leftView - gap - pw;
    } else {
      /* под блоком или над ним */
      leftView = leftView + w / 2 - pw / 2;
      if (topView + h + gap + ph <= vh - pad) topView = topView + h + gap;
      else if (topView - gap - ph >= pad) topView = topView - gap - ph;
      else topView = pad;
    }

    topView = Math.min(Math.max(pad, topView), Math.max(pad, vh - pad - ph));
    leftView = Math.min(Math.max(pad, leftView), Math.max(pad, vw - pad - pw));

    pop.style.left = Math.round(leftView + sx) + "px";
    pop.style.top = Math.round(topView + sy) + "px";
  }

  function buildPopover(doc, notes, index) {
    var note = notes[index];
    var pop = doc.createElement("div");
    pop.className = "pv-note-pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "Пояснение " + (index + 1) + " из " + notes.length);

    var head = doc.createElement("div");
    head.className = "pv-note-pop__head";

    var num = doc.createElement("span");
    num.className = "pv-note-pop__num";
    num.setAttribute("aria-hidden", "true");
    num.textContent = String(index + 1);
    head.appendChild(num);

    var of = doc.createElement("span");
    of.className = "pv-note-pop__of";
    of.textContent = "Пояснение " + (index + 1) + " из " + notes.length;
    head.appendChild(of);

    var tools = doc.createElement("div");
    tools.className = "pv-note-pop__tools";

    var editBtn = doc.createElement("button");
    editBtn.type = "button";
    editBtn.className = "pv-note-pop__icon";
    editBtn.setAttribute("data-pop-act", "edit");
    editBtn.setAttribute("aria-label", "Редактировать пояснение");
    editBtn.title = "Редактировать";
    editBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    tools.appendChild(editBtn);

    var close = doc.createElement("button");
    close.type = "button";
    close.className = "pv-note-pop__close";
    close.setAttribute("data-pop-act", "close");
    close.setAttribute("aria-label", "Закрыть пояснение");
    close.textContent = "×";
    tools.appendChild(close);
    head.appendChild(tools);

    pop.appendChild(head);

    var title = doc.createElement("b");
    title.className = "pv-note-pop__title";
    title.textContent = note.title;
    pop.appendChild(title);

    var text = doc.createElement("p");
    text.className = "pv-note-pop__text";
    text.textContent = note.text;
    pop.appendChild(text);

    if (notes.length > 1) {
      var nav = doc.createElement("div");
      nav.className = "pv-note-pop__nav";
      if (index > 0) {
        var prev = doc.createElement("button");
        prev.type = "button";
        prev.setAttribute("data-pop-act", "prev");
        prev.textContent = "← Назад";
        nav.appendChild(prev);
      }
      if (index < notes.length - 1) {
        var next = doc.createElement("button");
        next.type = "button";
        next.setAttribute("data-pop-act", "next");
        next.textContent = "Далее →";
        nav.appendChild(next);
      }
      if (nav.childNodes.length) pop.appendChild(nav);
    }
    return pop;
  }

  function frameShowsCurrentPage(doc) {
    var page = pageById[state.page];
    var src = page && resolveSrc(page, state.mode);
    if (!src) return false;
    var actual = "";
    try { actual = doc.location ? doc.location.href.split("#")[0] : ""; } catch (e) { actual = ""; }
    if (!actual || /^about:/i.test(actual)) return false;
    var expected = "";
    try { expected = new URL(src, document.baseURI).href.split("#")[0]; } catch (e) { expected = ""; }
    if (!expected) return true;
    try {
      return decodeURI(actual) === decodeURI(expected);
    } catch (e2) {
      return actual === expected;
    }
  }

  function renderLayer() {
    var doc = getFrameDoc();
    var open = state.notes && notesAvailable();
    if (!doc || !open || !currentSrc || !errorBox.hidden || !frameShowsCurrentPage(doc)) {
      if (doc) removeLayer();
      updateNotesHint();
      return;
    }

    var win = doc.defaultView || window;
    var layer = ensureLayer(win, doc);
    layer.innerHTML = "";
    pickBoxEl = null;

    if (picking) {
      doc.documentElement.classList.add("pv-notes-picking");
      return;
    }
    doc.documentElement.classList.remove("pv-notes-picking");

    var notes = annotationsFor(pageById[state.page]);
    var editing = !!editorState;
    var sx = win.scrollX || doc.documentElement.scrollLeft || 0;
    var sy = win.scrollY || doc.documentElement.scrollTop || 0;

    notes.forEach(function (note, index) {
      var el = null;
      try { el = doc.querySelector(note.selector); } catch (e) { el = null; }
      if (!el) return;
      var rect = el.getBoundingClientRect();
      if (!rect.width && !rect.height) return;

      var x = rect.left + sx;
      var y = rect.top + sy;
      var w = rect.width;
      var h = rect.height;
      var isActive = note.id === activeNoteId || (editing && note.id === editorState.id);

      var box = doc.createElement("div");
      box.className = "pv-note-box" + (isActive ? " is-active" : "");
      box.style.left = Math.round(x - 3) + "px";
      box.style.top = Math.round(y - 3) + "px";
      box.style.width = Math.round(w + 6) + "px";
      box.style.height = Math.round(h + 6) + "px";
      layer.appendChild(box);

      if (editing) return;

      var marker = doc.createElement("button");
      marker.type = "button";
      marker.className = "pv-note-marker" + (isActive ? " is-active" : "");
      marker.setAttribute("data-note-id", note.id);
      marker.setAttribute("aria-label", "Пояснение " + (index + 1) + ": " + note.title);
      marker.textContent = String(index + 1);
      marker.style.left = Math.round(Math.max(sx + 4, Math.min(x + w - 13, sx + (win.innerWidth || 1280) - 30))) + "px";
      marker.style.top = Math.round(y + 13) + "px";
      layer.appendChild(marker);

      if (isActive) {
        var pop = buildPopover(doc, notes, index);
        layer.appendChild(pop);
        positionPopover(doc, pop, x, y, w, h);
      }
    });

    if (editing && editorState.mode === "new" && editorState.selector) {
      var draftEl = null;
      try { draftEl = doc.querySelector(editorState.selector); } catch (e) { draftEl = null; }
      if (draftEl) {
        var dr = draftEl.getBoundingClientRect();
        if (dr.width || dr.height) {
          var dbox = doc.createElement("div");
          dbox.className = "pv-note-box is-active";
          dbox.style.left = Math.round(dr.left + sx - 3) + "px";
          dbox.style.top = Math.round(dr.top + sy - 3) + "px";
          dbox.style.width = Math.round(dr.width + 6) + "px";
          dbox.style.height = Math.round(dr.height + 6) + "px";
          layer.appendChild(dbox);
        }
      }
    }

    updateNotesHint();
  }

  function scheduleLayerRender() {
    if (!state.notes || renderRaf) return;
    renderRaf = window.requestAnimationFrame(function () {
      renderRaf = 0;
      if (state.notes) renderLayer();
    });
  }

  function onLayerClick(event) {
    event.stopPropagation();
    event.preventDefault();
    var target = event.target;
    while (target && target.id !== "pv-notes-layer") {
      if (target.getAttribute) {
        var noteId = target.getAttribute("data-note-id");
        if (noteId) {
          activateNote(noteId, { scroll: true });
          return;
        }
        var act = target.getAttribute("data-pop-act");
        if (act === "close") {
          clearActiveNote();
          return;
        }
        if (act === "edit") {
          if (activeNoteId) openEditor({ mode: "edit", id: activeNoteId });
          return;
        }
        if (act === "prev" || act === "next") {
          var notes = annotationsFor(pageById[state.page]);
          var idx = -1;
          for (var i = 0; i < notes.length; i++) {
            if (notes[i].id === activeNoteId) { idx = i; break; }
          }
          var nextIdx = idx + (act === "next" ? 1 : -1);
          if (nextIdx >= 0 && nextIdx < notes.length) {
            activateNote(notes[nextIdx].id, { scroll: true });
          }
          return;
        }
      }
      target = target.parentNode;
    }
  }

  function cancelFrameScroll() {
    if (scrollAnim && scrollWin) {
      scrollWin.clearTimeout(scrollAnim);
      scrollWin = null;
      scrollAnim = 0;
    }
  }

  function scrollNoteIntoView(id) {
    var doc = getFrameDoc();
    if (!doc) return;
    var notes = annotationsFor(pageById[state.page]);
    var note = null;
    for (var i = 0; i < notes.length; i++) {
      if (notes[i].id === id) { note = notes[i]; break; }
    }
    if (!note) return;
    var el = null;
    try { el = doc.querySelector(note.selector); } catch (e) { el = null; }
    if (!el) return;

    var win = doc.defaultView || window;
    var rect = el.getBoundingClientRect();
    var cur = win.scrollY || doc.documentElement.scrollTop || 0;
    var max = Math.max(0, (doc.documentElement.scrollHeight || doc.body.scrollHeight) - win.innerHeight);
    var target = Math.max(0, Math.min(rect.top + cur - 110, max));

    cancelFrameScroll();

    var reduced = false;
    try {
      reduced = !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) { reduced = false; }

    if (reduced || Math.abs(target - cur) < 2) {
      win.scrollTo(0, target);
      scheduleLayerRender();
      return;
    }

    var start = cur;
    var delta = target - cur;
    var duration = Math.min(520, Math.max(240, Math.abs(delta) * 0.35));
    var t0 = Date.now();
    scrollWin = win;
    (function step() {
      var p = Math.min(1, (Date.now() - t0) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      win.scrollTo(0, Math.round(start + delta * eased));
      if (p < 1) {
        scrollAnim = win.setTimeout(step, 16);
      } else {
        scrollAnim = 0;
        scrollWin = null;
        scheduleLayerRender();
      }
    })();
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
    if (src) {
      resetActiveNote();
      closeNotesDrafts();
      loadFrame(src, true);
    }
  });

  retryBtn.addEventListener("click", function () {
    var page = pageById[state.page];
    var src = resolveSrc(page, state.mode);
    if (src) loadFrame(src, true);
  });

  if (notesBtn) {
    notesBtn.addEventListener("click", function () {
      state.notes = !state.notes;
      activeNoteId = null;
      cancelFrameScroll();
      closeNotesDrafts();
      persist();
      syncNotesUI();
      if (state.notes) notesClose.focus();
    });
  }

  if (notesClose) {
    notesClose.addEventListener("click", function () {
      state.notes = false;
      activeNoteId = null;
      cancelFrameScroll();
      closeNotesDrafts();
      persist();
      syncNotesUI();
      if (!notesBtn.hidden) notesBtn.focus();
    });
  }

  if (notesAddBtn) {
    notesAddBtn.addEventListener("click", startPick);
  }

  if (notesPickerCancel) {
    notesPickerCancel.addEventListener("click", function () { cancelPick(true); });
  }

  if (notesEditor) {
    notesEditor.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!editorState) return;
      var page = pageById[state.page];
      if (!page) return;
      var title = noteEditorTitle ? noteEditorTitle.value.trim() : "";
      var text = noteEditorText ? noteEditorText.value.trim() : "";
      if (!title) {
        showEditorError("Введите заголовок пояснения.");
        if (noteEditorTitle) noteEditorTitle.focus();
        return;
      }
      if (!text) {
        showEditorError("Введите текст пояснения.");
        if (noteEditorText) noteEditorText.focus();
        return;
      }

      var savedId = editorState.id;
      if (editorState.mode === "edit") {
        var note = findNote(page, editorState.id);
        if (note) {
          note.title = title;
          note.text = text;
        }
      } else {
        savedId = "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
        page.annotations.push({
          id: savedId,
          selector: editorState.selector,
          title: title,
          text: text,
          custom: true
        });
      }

      editorState = null;
      resetDeleteConfirm();
      showEditorError("");
      persistAnnotations();
      activeNoteId = savedId;
      syncNotesUI();
      scrollNoteIntoView(savedId);
      window.setTimeout(function () {
        var editBtn = notesList.querySelector('.note-card[data-note-id="' + savedId + '"] .note-card__edit');
        if (editBtn) editBtn.focus();
      }, 80);
    });
  }

  if (noteEditorCancel) {
    noteEditorCancel.addEventListener("click", function () { closeEditor(true); });
  }

  if (noteEditorTitle) {
    noteEditorTitle.addEventListener("input", function () { showEditorError(""); });
  }
  if (noteEditorText) {
    noteEditorText.addEventListener("input", function () { showEditorError(""); });
  }

  if (noteEditorDelete) {
    noteEditorDelete.addEventListener("click", function () {
      if (!editorState || editorState.mode !== "edit") return;
      if (!noteEditorDelete.classList.contains("is-confirming")) {
        noteEditorDelete.classList.add("is-confirming");
        noteEditorDelete.textContent = "Нажмите ещё раз, чтобы удалить";
        if (deleteConfirmTimer) clearTimeout(deleteConfirmTimer);
        deleteConfirmTimer = window.setTimeout(resetDeleteConfirm, 3000);
        return;
      }
      var page = pageById[state.page];
      var id = editorState.id;
      if (page && page.annotations) {
        page.annotations = page.annotations.filter(function (note) { return note.id !== id; });
      }
      if (activeNoteId === id) activeNoteId = null;
      closeNotesDrafts();
      showEditorError("");
      persistAnnotations();
      syncNotesUI();
      if (notesAddBtn) notesAddBtn.focus();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !state.notes) return;
    if (editorState) {
      event.preventDefault();
      closeEditor(true);
      return;
    }
    if (picking) {
      event.preventDefault();
      cancelPick(true);
      return;
    }
    var tag = event.target && event.target.tagName ? event.target.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (activeNoteId) {
      clearActiveNote();
    } else if (!notesPanel.hidden) {
      closeNotesDrafts();
      state.notes = false;
      persist();
      syncNotesUI();
      if (!notesBtn.hidden) notesBtn.focus();
    }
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
