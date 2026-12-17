/* Демонстрация тиражирования: данные городов группы.
   В реальном проекте это контент-модель мультисайта (CMS). */

window.CITIES = {
  nov: {
    key: "nov",
    city: "Великий Новгород",
    cityGen: "Великого Новгорода",
    cityIn: "Великом Новгороде",
    region: "Новгородская область",
    regionIn: "Новгородской области",
    addressShort: "пр.\u00A0А.\u00A0Корсунова, 38",
    brand: "МАРТ",
    legal: "ООО\u00A0«Март»",
    phone: "8\u00A0(8162)\u00A070-00-08",
    phoneHref: "+78162700008",
    mobile: "+7\u00A0911\u00A0600\u00A065\u00A035",
    address: "пр.\u00A0А.\u00A0Корсунова, 38, корп.\u00A04",
    hero: "assets/img/city/hero2.jpg",
    heroAlt: "Великий Новгород: пешеходный мост через Волхов и Кремль",
    hours: "круглосуточно, без\u00A0выходных",
    accent: "#2e5040",
    accentInk: "#1f3a2d",
    accentSoft: "#e7ece5",
    k: 1,
    bonus: "Памятники\u00A0— собственное производство",
    cremation: "Кремация с\u00A0перевозкой в\u00A0Санкт-Петербург",
    cemeteries: ["Западное", "Рождественское", "Кречевицкое", "Слутка"],
    morgues: ["Областная больница", "Городской морг", "Судебно-медицинское отделение"],
    area: ["Великий Новгород", "Новгородский район", "Чудово", "Малая Вишера", "Валдай", "Сольцы"]
  },
  psk: {
    key: "psk",
    city: "Псков",
    cityGen: "Пскова",
    cityIn: "Пскове",
    region: "Псковская область",
    regionIn: "Псковской области",
    addressShort: "ул.\u00A0Инженерная, 12",
    brand: "ВМК",
    legal: "ООО\u00A0«ВМК»",
    phone: "8\u00A0(8112)\u00A060-00-08",
    phoneHref: "+78112600008",
    mobile: "+7\u00A0911\u00A0600\u00A065\u00A035",
    address: "ул.\u00A0Инженерная, 12",
    hero: "assets/img/city/hero-psk.jpg",
    heroAlt: "Псков: Псковский кремль (Кром) и Троицкий собор",
    hours: "круглосуточно, без\u00A0выходных",
    accent: "#2f4858",
    accentInk: "#22343f",
    accentSoft: "#e6eaec",
    k: 1.07,
    bonus: "Памятники\u00A0— производство в\u00A0Великом Новгороде",
    cremation: "Кремация с\u00A0перевозкой в\u00A0Санкт-Петербург",
    cemeteries: ["Мироносицкое", "Орлецы", "Завеличье"],
    morgues: ["Областная больница", "Городской морг", "Судебно-медицинское отделение"],
    area: ["Псков", "Псковский район", "Остров", "Печоры", "Порхов", "Гдов"]
  },
  chr: {
    key: "chr",
    city: "Череповец",
    cityGen: "Череповца",
    cityIn: "Череповце",
    region: "Вологодская область",
    regionIn: "Вологодской области",
    addressShort: "ул.\u00A0Красная, 5",
    brand: "МАРТ",
    legal: "ООО\u00A0«Фикус»",
    phone: "8\u00A0(8202)\u00A050-00-08",
    phoneHref: "+78202500008",
    mobile: "+7\u00A0911\u00A0600\u00A065\u00A035",
    address: "ул.\u00A0Красная, 5",
    hero: "assets/img/city/hero-chr.jpg",
    heroAlt: "Череповец: купола Воскресенского собора",
    hours: "круглосуточно, без\u00A0выходных",
    accent: "#4a4038",
    accentInk: "#342d27",
    accentSoft: "#ece7e1",
    k: 1.12,
    bonus: "Памятники\u00A0— партнёрское производство",
    cremation: "Кремация с\u00A0перевозкой в\u00A0другой город",
    cemeteries: ["Кладбище №\u00A01", "Кладбище №\u00A02", "Архангельское"],
    morgues: ["Городская больница", "Морг бюро СМЭ"],
    area: ["Череповец", "Череповецкий район", "Шексна", "Устюжна", "Кадуй"]
  },
  vlg: {
    key: "vlg",
    city: "Вологда",
    cityGen: "Вологды",
    cityIn: "Вологде",
    region: "Вологодская область",
    regionIn: "Вологодской области",
    addressShort: "ул.\u00A0Мира, 40",
    brand: "ВМК",
    legal: "ООО\u00A0«ВМК»",
    phone: "8\u00A0(8172)\u00A050-00-08",
    phoneHref: "+78172500008",
    mobile: "+7\u00A0911\u00A0600\u00A065\u00A035",
    address: "ул.\u00A0Мира, 40",
    hero: "assets/img/city/hero-vlg.jpg",
    heroAlt: "Вологда: Софийский собор и колокольня Вологодского кремля",
    hours: "круглосуточно, без\u00A0выходных",
    accent: "#3f4a36",
    accentInk: "#2d3626",
    accentSoft: "#eaece4",
    k: 1.04,
    bonus: "Памятники\u00A0— производство в\u00A0Великом Новгороде",
    cremation: "Кремация с\u00A0перевозкой в\u00A0другой город",
    cemeteries: ["Пошехонское", "Козицыно", "Прилуцкое"],
    morgues: ["Областная больница", "Городской морг"],
    area: ["Вологда", "Вологодский район", "Сокол", "Грязовец", "Кириллов"]
  }
};

window.priceFormat = function (value) {
  return (Math.round(value / 50) * 50)
    .toLocaleString("ru-RU")
    .replace(/\u00A0/g, "\u00A0");
};

window.applyCity = function (key, root) {
  const city = window.CITIES[key] || window.CITIES.nov;
  root = root || document;
  const doc = root.documentElement ? root.documentElement : document.documentElement;

  doc.style.setProperty("--accent", city.accent);
  doc.style.setProperty("--accent-ink", city.accentInk);
  doc.style.setProperty("--accent-soft", city.accentSoft);
  doc.dataset.city = city.key;

  root.querySelectorAll("[data-city-name]").forEach(function (el) {
    el.textContent = city.city;
  });
  root.querySelectorAll("[data-city-gen]").forEach(function (el) {
    el.textContent = city.cityGen;
  });
  root.querySelectorAll("[data-city-in]").forEach(function (el) {
    el.textContent = city.cityIn;
  });
  root.querySelectorAll("[data-city-region]").forEach(function (el) {
    el.textContent = city.region;
  });
  root.querySelectorAll("[data-city-region-in]").forEach(function (el) {
    el.textContent = city.regionIn;
  });
  root.querySelectorAll("[data-city-address-short]").forEach(function (el) {
    el.textContent = city.addressShort;
  });
  root.querySelectorAll("[data-city-brand]").forEach(function (el) {
    el.textContent = city.brand;
  });
  root.querySelectorAll("[data-city-legal]").forEach(function (el) {
    el.textContent = city.legal;
  });
  root.querySelectorAll("[data-city-address]").forEach(function (el) {
    el.textContent = city.address;
  });
  root.querySelectorAll("[data-city-hero]").forEach(function (img) {
    if (city.hero) img.setAttribute("src", city.hero);
    if (city.heroAlt) img.setAttribute("alt", city.heroAlt);
  });
  root.querySelectorAll("[data-city-hours]").forEach(function (el) {
    el.textContent = city.hours;
  });
  root.querySelectorAll("[data-city-bonus]").forEach(function (el) {
    el.textContent = city.bonus;
  });
  root.querySelectorAll("[data-city-cremation]").forEach(function (el) {
    el.textContent = city.cremation;
  });

  root.querySelectorAll("[data-city-phone]").forEach(function (el) {
    el.textContent = city.phone;
    if (el.tagName === "A") el.setAttribute("href", "tel:" + city.phoneHref);
  });

  root.querySelectorAll("[data-price]").forEach(function (el) {
    const base = parseFloat(el.getAttribute("data-price"));
    if (!isNaN(base)) el.textContent = window.priceFormat(base * city.k);
  });

  root.querySelectorAll("[data-cities]").forEach(function (el) {
    const list = el.getAttribute("data-cities").split(",");
    el.hidden = !list.includes(city.key);
  });

  root.querySelectorAll("[data-city-cemeteries]").forEach(function (el) {
    el.innerHTML = city.cemeteries
      .map(function (name) {
        return '<a href="#" onclick="return false">' + name + "</a>";
      })
      .join("");
  });
  root.querySelectorAll("[data-city-area]").forEach(function (el) {
    el.innerHTML = city.area
      .map(function (name) {
        return '<a href="#" onclick="return false">' + name + "</a>";
      })
      .join("");
  });
  root.querySelectorAll("[data-city-morgues]").forEach(function (el) {
    el.innerHTML = city.morgues
      .map(function (name) {
        return '<a href="#" onclick="return false">' + name + "</a>";
      })
      .join("");
  });

  root.querySelectorAll("[data-city-switch] [data-city-key]").forEach(function (btn) {
    btn.setAttribute("aria-current", btn.getAttribute("data-city-key") === city.key ? "true" : "false");
  });

  const label = root.querySelector("[data-city-select-label]");
  if (label) label.textContent = city.city;

  const tpl = document.body && document.body.getAttribute("data-title");
  if (tpl) document.title = tpl.replace("{city}", city.city).replace("{in}", city.cityIn);

  return city;
};
