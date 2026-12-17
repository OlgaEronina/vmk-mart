/* Монохромная концепция главной: год, город, заявка, выбор услуги */
(function () {
  /* --- Год --------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* --- Шапка: линия и тень появляются при прокрутке ---------- */
  var topBar = document.querySelector(".top");
  if (topBar) {
    var syncTop = function () {
      topBar.classList.toggle("is-stuck", window.scrollY > 4);
    };
    window.addEventListener("scroll", syncTop, { passive: true });
    syncTop();
  }

  /* --- Меню «Каталог» в шапке: наведение, клик, клавиатура ---- */
  var catalogDrop = document.querySelector("[data-catalog-menu]");
  if (catalogDrop) {
    var catalogBtn = catalogDrop.querySelector("[data-catalog-btn]");
    var catalogMenu = catalogDrop.querySelector(".nav-drop__menu");
    var catalogLinks = catalogMenu
      ? Array.prototype.slice.call(catalogMenu.querySelectorAll("a"))
      : [];
    var catalogCloseTimer = 0;
    var catalogHoverOpened = false;
    var canHover = window.matchMedia
      ? window.matchMedia("(hover: hover) and (pointer: fine)").matches
      : true;

    var openCatalogMenu = function (byHover) {
      if (!catalogMenu || !catalogBtn) return;
      window.clearTimeout(catalogCloseTimer);
      catalogMenu.hidden = false;
      catalogDrop.classList.add("is-open");
      catalogBtn.setAttribute("aria-expanded", "true");
      if (byHover) catalogHoverOpened = true;
    };

    var closeCatalogMenu = function (focusBtn) {
      if (!catalogMenu || !catalogBtn) return;
      window.clearTimeout(catalogCloseTimer);
      catalogMenu.hidden = true;
      catalogDrop.classList.remove("is-open");
      catalogBtn.setAttribute("aria-expanded", "false");
      catalogHoverOpened = false;
      if (focusBtn) catalogBtn.focus();
    };

    if (canHover) {
      catalogDrop.addEventListener("mouseenter", function () {
        if (catalogMenu.hidden) openCatalogMenu(true);
      });
      catalogDrop.addEventListener("mouseleave", function () {
        window.clearTimeout(catalogCloseTimer);
        catalogCloseTimer = window.setTimeout(function () {
          closeCatalogMenu(false);
        }, 160);
      });
    }

    catalogBtn.addEventListener("click", function () {
      if (catalogMenu.hidden) {
        openCatalogMenu(false);
      } else if (catalogHoverOpened) {
        catalogHoverOpened = false;
        catalogBtn.focus();
      } else {
        closeCatalogMenu(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (!catalogDrop.contains(event.target)) closeCatalogMenu(false);
    });

    catalogDrop.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !catalogMenu.hidden) {
        event.preventDefault();
        closeCatalogMenu(true);
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!catalogLinks.length) return;
        event.preventDefault();
        if (catalogMenu.hidden) openCatalogMenu(false);
        var idx = catalogLinks.indexOf(document.activeElement);
        var next;
        if (idx < 0) {
          next = event.key === "ArrowDown" ? 0 : catalogLinks.length - 1;
        } else {
          next = (idx + (event.key === "ArrowDown" ? 1 : -1) + catalogLinks.length) % catalogLinks.length;
        }
        catalogLinks[next].focus();
      }
    });

    catalogDrop.addEventListener("focusout", function () {
      window.setTimeout(function () {
        if (!catalogDrop.contains(document.activeElement)) closeCatalogMenu(false);
      }, 0);
    });
  }

  /* --- Город: переключатель и подстановка данных ------------- */
  var cityWrap = document.querySelector("[data-city-switch]");
  var cityBtn = document.querySelector("[data-city-btn]");
  var cityMenu = document.getElementById("city-menu");
  var cityOptions = cityWrap
    ? Array.prototype.slice.call(cityWrap.querySelectorAll("[data-city-key]"))
    : [];
  var currentCity = "nov";

  function syncCity(key) {
    var cities = window.CITIES || {};
    var city = cities[key];
    if (!city || !window.applyCity) return;
    currentCity = key;
    window.applyCity(key);
    syncMap(city.key);

    // Ссылки-телефоны с иконкой: applyCity меняет только текст в [data-city-phone],
    // поэтому href у обёрток-кнопок обновляем здесь.
    document.querySelectorAll("a[data-city-tel]").forEach(function (a) {
      a.setAttribute("href", "tel:" + city.phoneHref);
    });

    cityOptions.forEach(function (opt) {
      opt.setAttribute("aria-selected", opt.getAttribute("data-city-key") === key ? "true" : "false");
    });
  }

  /* --- Карта в контактах: адрес выбранного города ------------- */
  var mapFrame = document.querySelector(".contacts__map iframe");
  var mapPoints = {
    nov: "31.230017,58.548136",
    psk: "28.362028,57.824771",
    chr: "37.960281,59.117911",
    vlg: "39.881762,59.216616"
  };
  var mapKey = null;

  function syncMap(key) {
    if (!mapFrame || mapKey === key) return;
    var initial = mapKey === null;
    mapKey = key;
    if (initial && key === "nov") return; // в разметке уже указан Великий Новгород
    var city = (window.CITIES && window.CITIES[key]) || { city: "", address: "" };
    var point = mapPoints[key] || mapPoints.nov;
    mapFrame.src = "https://yandex.ru/map-widget/v1/?ll=" + encodeURIComponent(point) +
      "&z=16&pt=" + encodeURIComponent(point + ",pm2blm") + "&lang=ru_RU";
    mapFrame.title = "Яндекс Карта — " + city.city + ", " + city.address;
  }

  function preloadHeroes() {
    if (!window.CITIES) return;
    Object.keys(window.CITIES).forEach(function (key) {
      var src = window.CITIES[key].hero;
      if (src) {
        var img = new Image();
        img.src = src;
      }
    });
  }

  function setCityMenu(open) {
    if (!cityMenu || !cityBtn) return;
    cityMenu.hidden = !open;
    cityBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (cityWrap) cityWrap.classList.toggle("is-open", open);
    if (open) {
      var selected = cityOptions.filter(function (o) { return o.getAttribute("aria-selected") === "true"; })[0];
      if (selected) selected.focus();
    }
  }

  if (cityBtn && cityMenu) {
    cityBtn.addEventListener("click", function () {
      setCityMenu(cityMenu.hidden);
    });

    cityOptions.forEach(function (opt) {
      opt.addEventListener("click", function () {
        syncCity(opt.getAttribute("data-city-key"));
        setCityMenu(false);
        cityBtn.focus();
      });
    });

    cityMenu.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      var idx = cityOptions.indexOf(document.activeElement);
      var next = (idx + (e.key === "ArrowDown" ? 1 : -1) + cityOptions.length) % cityOptions.length;
      cityOptions[next].focus();
    });

    document.addEventListener("click", function (e) {
      if (cityWrap && !cityWrap.contains(e.target)) setCityMenu(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !cityMenu.hidden) {
        setCityMenu(false);
        cityBtn.focus();
      }
    });
  }

  if (window.CITIES && window.applyCity) syncCity(currentCity);
  preloadHeroes();

  /* --- Форма обратного звонка -------------------------------- */
  var form = document.querySelector("[data-callback]");
  var subject = document.querySelector("[data-subject]");
  var subjectName = document.querySelector("[data-subject-name]");
  var subjectClear = document.querySelector("[data-subject-clear]");
  var ok = document.querySelector("[data-callback-ok]");

  function setSubject(name) {
    if (!subject || !subjectName) return;
    subjectName.textContent = name;
    subject.hidden = !name;
  }

  document.querySelectorAll("[data-order]").forEach(function (link) {
    link.addEventListener("click", function () {
      setSubject(link.getAttribute("data-order"));
      if (form) {
        var nameField = form.querySelector('input[name="name"]');
        if (nameField) {
          setTimeout(function () { nameField.focus({ preventScroll: true }); }, 450);
        }
      }
    });
  });

  if (subjectClear) {
    subjectClear.addEventListener("click", function () {
      setSubject("");
      if (ok) ok.hidden = true;
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector('input[name="name"]');
      var phone = form.querySelector('input[name="phone"]');
      if (!name.value.trim()) {
        name.focus();
        return;
      }
      if (phone.value.replace(/\D/g, "").length < 10) {
        phone.focus();
        return;
      }
      if (ok) ok.hidden = false;
      form.reset();
      setSubject("");
    });
  }

  /* --- Поп-ап «Бесплатная консультация» ---------------------- */
  var modal = document.getElementById("consult");
  if (modal) {
    var modalForm = modal.querySelector("[data-consult-form]");
    var modalSubject = modal.querySelector("[data-consult-subject]");
    var modalSubjectName = modal.querySelector("[data-consult-subject-name]");
    var modalSubjectClear = modal.querySelector("[data-consult-subject-clear]");
    var modalOk = modal.querySelector("[data-consult-ok]");
    var lastFocus = null;

    function setModalSubject(name) {
      if (!modalSubject || !modalSubjectName) return;
      modalSubjectName.textContent = name;
      modalSubject.hidden = !name;
    }

    // Блокировка прокрутки фона без сдвига макета: компенсируем ширину полосы прокрутки
    function lockScroll(on) {
      var root = document.documentElement;
      if (on) {
        var sb = window.innerWidth - root.clientWidth;
        root.style.overflow = "hidden";
        if (sb > 0) root.style.paddingRight = sb + "px";
      } else {
        root.style.overflow = "";
        root.style.paddingRight = "";
      }
    }

    function openModal(subjectName, trigger) {
      lastFocus = trigger || document.activeElement;
      setModalSubject(subjectName || "");
      if (modalOk) modalOk.hidden = true;
      modal.hidden = false;
      lockScroll(true);
      var nameField = modalForm && modalForm.querySelector('input[name="name"]');
      if (nameField) setTimeout(function () { nameField.focus({ preventScroll: true }); }, 60);
    }

    function closeModal() {
      modal.hidden = true;
      lockScroll(false);
      if (modalOk) modalOk.hidden = true;
      setModalSubject("");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    document.querySelectorAll("[data-consult]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openModal(btn.getAttribute("data-consult"), btn);
      });
    });

    modal.querySelectorAll("[data-modal-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });

    if (modalSubjectClear) {
      modalSubjectClear.addEventListener("click", function () {
        setModalSubject("");
      });
    }

    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key !== "Tab") return;
      var nodes = Array.prototype.slice
        .call(modal.querySelectorAll('button, a[href], input'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!nodes.length) return;
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    if (modalForm) {
      modalForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = modalForm.querySelector('input[name="name"]');
        var phone = modalForm.querySelector('input[name="phone"]');
        if (!name.value.trim()) {
          name.focus();
          return;
        }
        if (phone.value.replace(/\D/g, "").length < 10) {
          phone.focus();
          return;
        }
        if (modalOk) modalOk.hidden = false;
        modalForm.reset();
        setModalSubject("");
      });
    }
  }
})();
