/* Интерактив презентации концепции */

(function () {
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-sec]"));
  var links = Array.prototype.slice.call(document.querySelectorAll(".rail__link"));
  var progress = document.querySelector(".progress");

  /* --- Прогресс и активный раздел ---------------------------- */
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";

    var current = sections[0];
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= 140) current = s;
    });
    if (current) {
      links.forEach(function (l) {
        l.classList.toggle("active", l.getAttribute("href") === "#" + current.id);
      });
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // Прямая ссылка на раздел (index.html#audit) при загрузке: шрифты и iframe
  // успевают сдвинуть вёрстку, поэтому доводим позицию после загрузки.
  function jumpToHash() {
    if (!location.hash) return;
    var target = document.getElementById(location.hash.slice(1));
    if (target) window.scrollTo(0, target.offsetTop);
    onScroll();
  }
  window.addEventListener("load", function () {
    jumpToHash();
    setTimeout(jumpToHash, 400);
  });

  /* --- Мобильное меню ---------------------------------------- */
  var railToggle = document.querySelector(".rail-toggle");
  var rail = document.querySelector(".rail");
  if (railToggle && rail) {
    railToggle.addEventListener("click", function () {
      rail.classList.toggle("open");
      railToggle.setAttribute("aria-expanded", rail.classList.contains("open") ? "true" : "false");
    });
    document.querySelectorAll(".rail__link").forEach(function (l) {
      l.addEventListener("click", function () {
        rail.classList.remove("open");
      });
    });
  }

  /* --- Макеты ------------------------------------------------ */
  function buildSrc(base, city, vars) {
    var params = [];
    if (city) params.push("city=" + encodeURIComponent(city));
    if (vars) params.push("vars=1");
    return base + (params.length ? "?" + params.join("&") : "");
  }

  var mocks = Array.prototype.slice.call(document.querySelectorAll("[data-mock]"));
  var cityNames = window.CITIES || {};

  mocks.forEach(function (mock) {
    var frame = mock.querySelector(".mock__frame");
    var base = mock.getAttribute("data-src");
    var anchor = mock.getAttribute("data-anchor") || "";
    var select = mock.querySelector("[data-mock-city]");
    var varsBox = mock.querySelector("[data-mock-vars]");
    var openBtn = mock.querySelector("[data-mock-open]");
    var urlLabel = mock.querySelector("[data-mock-url]");
    var viewBtns = mock.querySelectorAll("[data-view]");

    // Макет загружается без параметров, состояние передаётся сообщением:
    // так демонстрация работает и в превью, где query-строка не сохраняется.
    if (frame && !frame.getAttribute("src")) frame.src = base;

    function send() {
      if (!frame || !frame.contentWindow) return;
      // Без селектора города макет живёт своей жизнью (например, памятники):
      // не перетираем выбранный внутри город.
      var city = select ? select.value : null;
      var vars = varsBox ? varsBox.checked : false;
      frame.contentWindow.postMessage(
        { mart: 1, city: city, vars: vars, anchor: anchor },
        "*"
      );
    }

    function refresh() {
      var city = select ? select.value : "nov";
      var vars = varsBox ? varsBox.checked : false;
      if (openBtn) openBtn.setAttribute("href", buildSrc(base, city, vars) + anchor);
      if (urlLabel) urlLabel.textContent = base + (vars ? " · режим зон" : "");
      mock.setAttribute("data-city-now", city);
      send();
    }

    if (frame) frame.addEventListener("load", send);
    if (select) select.addEventListener("change", refresh);
    if (varsBox) varsBox.addEventListener("change", refresh);

    viewBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        viewBtns.forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        mock.classList.toggle("is-mobile", btn.getAttribute("data-view") === "mobile");
      });
    });

    refresh();
  });

  /* --- Общий переключатель города ---------------------------- */
  document.querySelectorAll("[data-city-set]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-city-set");
      document.querySelectorAll("[data-city-set]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      document.querySelectorAll("[data-mock-city]").forEach(function (sel) {
        sel.value = key;
        sel.dispatchEvent(new Event("change"));
      });
      var label = document.querySelector("[data-city-now-label]");
      if (label && cityNames[key]) label.textContent = cityNames[key].city;
    });
  });

  /* --- Лайтбокс ---------------------------------------------- */
  var lb = document.createElement("div");
  lb.className = "lightbox";
  lb.innerHTML = '<button class="lightbox__x" type="button" aria-label="Закрыть">×</button>' +
    '<img alt=""><span class="lightbox__cap"></span>';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector("img");
  var lbCap = lb.querySelector(".lightbox__cap");

  function openLb(src, cap) {
    lbImg.src = src;
    lbCap.textContent = cap || "";
    lb.classList.add("open");
  }
  document.querySelectorAll("[data-zoom]").forEach(function (img) {
    img.addEventListener("click", function () {
      openLb(img.getAttribute("data-zoom") || img.src, img.getAttribute("alt") || "");
    });
  });
  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target.classList.contains("lightbox__x")) lb.classList.remove("open");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") lb.classList.remove("open");
  });

  /* --- Год --------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
