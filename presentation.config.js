/* =========================================================
   «МАРТ» — конфигурация клиентской презентации
   ---------------------------------------------------------
   Оболочка (index.html, presentation.js) только отображает
   данные из этого файла. Страницы и разделы описаны здесь.

   Как включить исследование позже:
   1. В разделе "research" поставить enabled: true.
   2. При необходимости добавить страницы и скриншоты.

   Допустимые mobileMode:
   - "responsive"  — одна адаптивная страница;
   - "separate"    — отдельная мобильная страница (mobilePath);
   - "unavailable" — мобильная версия не подготовлена.
   ========================================================= */

window.PRESENTATION_CONFIG = {
  title: "Март",
  subtitle: "Концепции главной страницы",
  year: 2026,
  defaultPage: "concept-1",

  sections: [
    {
      id: "concepts",
      title: "Концепции",
      enabled: true,
      pages: [
        {
          id: "concept-1",
          title: "Концепция 1",
          label: "Монохромная",
          thumb: "assets/img/concepts/concept-1.jpg",
          desktopPath: "home-mono.html",
          mobileMode: "unavailable",
          description: "Крупная наборная типографика, светло-серое поле, белые панели и графитовые акценты."
        },
        {
          id: "concept-2",
          title: "Концепция 2",
          label: "Светлая",
          thumb: "assets/img/concepts/concept-2.jpg",
          desktopPath: "home-light.html",
          mobileMode: "unavailable",
          description: "Голубой акцент, видео облаков и форма обратного звонка в первом экране, цветные карточки комплексов, интерактивная карта и FAQ."
        }
      ]
    },
    {
      /* Место под исследование: раздел уже описан, но выключен
         и не показывается в каталоге, пока идёт выбор концепции. */
      id: "research",
      title: "Исследование",
      enabled: false,
      pages: [
        {
          id: "research",
          title: "Исследование",
          label: "Аудит и концепция",
          desktopPath: "research.html",
          mobileMode: "unavailable",
          description: "Материалы исследования текущего сайта и принятых решений."
        }
      ]
    }
  ]
};
