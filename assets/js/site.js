/* Интерактив демонстрационных макетов */

(function () {
  const params = new URLSearchParams(location.search);
  const cityKey = params.get("city") && window.CITIES[params.get("city")] ? params.get("city") : "nov";
  const vars = params.get("vars") === "1";

  window.applyCity(cityKey);
  if (vars) document.body.classList.add("vars");

  /* --- Переключатель города ---------------------------------- */
  const switchWrap = document.querySelector("[data-city-switch]");
  if (switchWrap) {
    const btn = switchWrap.querySelector(".city-switch__btn");
    const menu = switchWrap.querySelector(".city-switch__menu");
    btn.addEventListener("click", function () {
      menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", menu.classList.contains("open") ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!switchWrap.contains(e.target)) {
        menu.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    menu.querySelectorAll("[data-city-key]").forEach(function (item) {
      item.addEventListener("click", function () {
        const key = item.getAttribute("data-city-key");
        window.applyCity(key);
        menu.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        try {
          const url = new URL(location.href);
          url.searchParams.set("city", key);
          history.replaceState(null, "", url);
        } catch (e) {}
      });
    });
  }

  /* --- Сценарии «Что делать» --------------------------------- */
  const SCENARIOS = {
    home: {
      label: "Дома",
      steps: [
        {
          title: "Вызовите скорую и полицию",
          text: "Врач констатирует смерть. Сотрудник полиции составит протокол осмотра и выдаст направление на перевозку в морг.",
          phones: true,
          note: "Смерть может констатировать только медицинский работник. Если человек умер во сне и вы не уверены, что делать, — звоните 103 первым делом."
        },
        {
          title: "Позвоните в «Март»",
          text: "Пока вы ждёте скорую и полицию, дежурный диспетчер подскажет, что делать дальше, и направит к вам сотрудника. Запишите его имя и номер удостоверения.",
          phone: true
        },
        {
          title: "Приготовьте документы",
          text: "Пока едет специалист, соберите паспорт умершего, медицинский полис и ваш паспорт. Остальные документы поможем оформить.",
          docs: true
        },
        {
          title: "Согласуйте организацию похорон",
          text: "Сотрудник организует перевозку в морг, оформит документы и согласует с вами дату, место и стоимость. Все условия обсуждаем до подписания договора.",
          cta: true
        }
      ]
    },
    hospital: {
      label: "В больнице",
      steps: [
        {
          title: "Уточните, где находится тело",
          text: "Сотрудники больницы сообщат, в каком морге находится умерший, и как получить медицинское свидетельство о смерти. Вызывать скорую и полицию не нужно.",
          note: "Дополнительные платные услуги морга — только по вашему желанию. Отказаться от них можно без последствий для выдачи тела."
        },
        {
          title: "Позвоните в «Март»",
          text: "Диспетчер запишет данные, объяснит порядок выдачи тела и согласует время. Сотрудник приедет в отделение или в морг — как вам удобнее.",
          phone: true
        },
        {
          title: "Возьмите вещи и документы",
          text: "Паспорт умершего, полис, ваш паспорт. Если тело выдают в морге, пригодится комплект одежды — его можно привезти позже.",
          docs: true
        },
        {
          title: "Согласуйте дату и место",
          text: "Определим день похорон или кремации, кладбище и состав услуг. Стоимость зафиксируем в договоре — без доплат в процессе.",
          cta: true
        }
      ]
    },
    outside: {
      label: "На улице, в общественном месте",
      steps: [
        {
          title: "Позвоните 112 или 102",
          text: "Полиция и скорая приедут на место. Тело направят в судебно-медицинский морг — это обязательный порядок при смерти вне дома.",
          phones: true,
          note: "Не перемещайте тело и ничего не убирайте на месте до приезда сотрудников."
        },
        {
          title: "Сообщите нам, что случилось",
          text: "Подскажем, куда обращаться за документами, когда можно получить тело и какие справки понадобятся. Держим связь с вами, пока идёт разбирательство.",
          phone: true
        },
        {
          title: "Подготовьте документы",
          text: "Паспорт умершего, полис, ваш паспорт. Если документов при себе не было — поможем восстановить порядок обращения.",
          docs: true
        },
        {
          title: "Согласуйте организацию",
          text: "Как только тело можно будет забрать, организуем перевозку, документы и похороны. Стоимость и дату обсудим заранее.",
          cta: true
        }
      ]
    },
    region: {
      label: "В другом городе или области",
      steps: [
        {
          title: "Позвоните в «Март»",
          text: "Организуем перевозку из района области или из другого города. Диспетчер рассчитает маршрут и стоимость по телефону — до выезда.",
          phone: true
        },
        {
          title: "Оформите документы по месту",
          text: "Медицинское свидетельство и направление на перевозку выдают там, где умер человек. Подскажем точный список — он зависит от региона.",
          docs: true
        },
        {
          title: "Согласуйте перевозку",
          text: "Специализированный транспорт, сопровождающий, время в пути. Всё фиксируем в договоре, вы не платите «на месте».",
          note: "Если близкий умер в Санкт-Петербурге и вы хотите похоронить его в Великом Новгороде — организуем перевозку в обе стороны."
        },
        {
          title: "Встретьте и согласуйте похороны",
          text: "Дальше всё как обычно: документы, дата, кладбище, церемония. Вам не придётся ехать за телом — мы привезём его сами.",
          cta: true
        }
      ]
    }
  };

  const stepsBox = document.querySelector("[data-steps]");
  const tabs = document.querySelectorAll("[data-scenario]");

  function renderScenario(key) {
    const data = SCENARIOS[key];
    if (!data || !stepsBox) return;
    const city = window.CITIES[document.documentElement.dataset.city || "nov"];

    stepsBox.innerHTML = data.steps
      .map(function (s, i) {
        let extra = "";
        if (s.phones) {
          extra +=
            '<div class="step__actions">' +
            '<span class="chip-phone chip-phone--urgent"><b>112</b> <span>единый номер</span></span>' +
            '<span class="chip-phone"><b>103</b> <span>скорая</span></span>' +
            '<span class="chip-phone"><b>102</b> <span>полиция</span></span>' +
            "</div>";
        }
        if (s.phone) {
          extra +=
            '<div class="step__actions">' +
            '<a class="chip-phone" href="tel:' + city.phoneHref + '"><b data-city-phone>' + city.phone + "</b><span>круглосуточно</span></a>" +
            "</div>";
        }
        if (s.docs) {
          extra +=
            '<div class="step__actions">' +
            '<span class="chip-phone">Паспорт умершего</span>' +
            '<span class="chip-phone">Полис</span>' +
            '<span class="chip-phone">Ваш паспорт</span>' +
            "</div>";
        }
        if (s.cta) {
          extra +=
            '<div class="step__actions">' +
            '<a class="link-arrow" href="service.html?city=' + city.key + '">Как проходит организация похорон' +
            '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
            "</div>";
        }
        if (s.note) extra += '<p class="step__note">' + s.note + "</p>";

        return (
          '<div class="step">' +
          '<div class="step__num">0' + (i + 1) + "</div>" +
          "<div><h3>" + s.title + "</h3><p>" + s.text + "</p>" + extra + "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderScenario(tab.getAttribute("data-scenario"));
    });
  });
  if (stepsBox) renderScenario("home");

  /* --- Проверка удостоверения -------------------------------- */
  const verifyBtn = document.querySelector("[data-verify-btn]");
  if (verifyBtn) {
    verifyBtn.addEventListener("click", function () {
      const input = document.querySelector("[data-verify-input]");
      const out = document.querySelector("[data-verify-out]");
      const city = window.CITIES[document.documentElement.dataset.city || "nov"];
      const value = (input.value || "").trim();
      out.classList.add("show");
      if (value === "214" || value === "217") {
        out.classList.remove("err");
        out.innerHTML =
          "<b>Совпадает.</b> Удостоверение № " + value + " — сотрудник дежурной смены, " +
          city.city + ". Спросите фамилию и сверьте с удостоверением.";
      } else if (!value) {
        out.classList.add("err");
        out.textContent = "Введите номер удостоверения из СМС или от диспетчера.";
      } else {
        out.classList.add("err");
        out.textContent =
          "Такого номера нет в дежурной смене. Не открывайте дверь и позвоните нам: " +
          city.phone + ".";
      }
    });
  }

  /* --- Формы -------------------------------------------------- */
  document.querySelectorAll("form[data-demo-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const ok = form.querySelector(".form__ok, [data-form-ok]");
      if (ok) ok.classList.add("show");
      form.querySelectorAll("input, button[type=submit]").forEach(function (el) {
        if (el.tagName === "INPUT") el.value = el.type === "tel" ? "+7 " : "";
      });
    });
  });

  /* --- Фильтры каталога памятников --------------------------- */
  const filters = document.querySelectorAll("[data-filter]");
  if (filters.length) {
    filters.forEach(function (f) {
      f.addEventListener("click", function () {
        filters.forEach(function (x) {
          x.setAttribute("aria-pressed", x === f ? "true" : "false");
        });
        const val = f.getAttribute("data-filter");
        let shown = 0;
        document.querySelectorAll("[data-product]").forEach(function (card) {
          const match = val === "all" || card.getAttribute("data-form") === val;
          card.style.display = match ? "" : "none";
          if (match) shown++;
        });
        const count = document.querySelector("[data-count]");
        if (count) count.textContent = shown + " моделей";
      });
    });
  }

  /* --- Конфигуратор памятника -------------------------------- */
  const config = document.querySelector("[data-config]");
  if (config) {
    const stone = config.querySelector("[data-config-stone]");
    const priceEl = config.querySelector("[data-config-price]");
    const sizes = config.querySelectorAll("[data-size]");
    const swatches = config.querySelectorAll("[data-granite]");
    let base = 44900;
    let granite = 1;

    function update() {
      const city = window.CITIES[document.documentElement.dataset.city || "nov"];
      priceEl.textContent = window.priceFormat(base * granite * city.k) + " ₽";
    }

    sizes.forEach(function (s) {
      s.addEventListener("click", function () {
        sizes.forEach(function (x) {
          x.setAttribute("aria-pressed", x === s ? "true" : "false");
        });
        base = parseFloat(s.getAttribute("data-size"));
        update();
      });
    });
    swatches.forEach(function (s) {
      s.addEventListener("click", function () {
        swatches.forEach(function (x) {
          x.setAttribute("aria-pressed", x === s ? "true" : "false");
        });
        granite = parseFloat(s.getAttribute("data-granite"));
        const img = s.style.backgroundImage;
        if (stone && img) stone.style.backgroundImage = img;
        update();
      });
    });
    update();
  }

  /* --- Связь с презентацией: смена города без перезагрузки ---- */
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || d.mart !== 1) return;
    if (d.city && window.CITIES[d.city]) window.applyCity(d.city);
    if (typeof d.vars === "boolean") document.body.classList.toggle("vars", d.vars);
    if (d.anchor) {
      applyAnchor(d.anchor);
      // Шрифты и картинки меняют высоту блоков уже после прокрутки — доводим позицию.
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { applyAnchor(d.anchor); });
      }
      setTimeout(function () { applyAnchor(d.anchor); }, 450);
    }
  });

  function applyAnchor(sel) {
    var el = document.querySelector(sel);
    // scrollTo, а не scrollIntoView: иначе прокручивается ещё и родительская
    // страница презентации (scrollIntoView проходит через все фреймы).
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset - 12);
  }

  /* --- Год в подвале ----------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
