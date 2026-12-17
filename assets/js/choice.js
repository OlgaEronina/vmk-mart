/* Главная: подсветка текущего раздела в левой навигации */

(function () {
  "use strict";

  var nav = document.querySelector(".side-nav");
  if (!nav) return;

  var links = Array.prototype.slice.call(nav.querySelectorAll("[data-nav]"));
  var items = [];
  links.forEach(function (link) {
    var el = document.getElementById(link.getAttribute("data-nav"));
    if (el) items.push({ link: link, el: el });
  });
  if (!items.length) return;

  var ticking = false;
  var pinned = null;

  function setActive(link) {
    links.forEach(function (l) {
      l.classList.remove("is-active");
      l.removeAttribute("aria-current");
    });
    if (!link) return;

    /* Подсвечиваем и сам пункт, и его группу верхнего уровня. */
    var group = link.closest ? link.closest(".side-nav__item") : null;
    var topLink = group ? group.querySelector(".side-nav__link") : null;
    if (topLink) topLink.classList.add("is-active");
    link.classList.add("is-active");
    link.setAttribute("aria-current", "location");
  }

  function update() {
    ticking = false;

    /* Пункт, по которому только что кликнули, держим активным,
       пока пользователь не начнёт прокручивать страницу сам:
       цель у нижнего края может не дотянуться до порога. */
    if (pinned) {
      setActive(pinned);
      return;
    }

    var threshold = Math.min(180, window.innerHeight * 0.3 + 40);
    var active = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].el.getBoundingClientRect().top <= threshold) active = items[i].link;
    }
    setActive(active);
  }

  function request() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  function release() {
    if (!pinned) return;
    pinned = null;
    request();
  }

  function findByHash() {
    if (!location.hash) return null;
    for (var i = 0; i < items.length; i++) {
      if ("#" + items[i].link.getAttribute("data-nav") === location.hash) return items[i].link;
    }
    return null;
  }

  nav.addEventListener("click", function (e) {
    var link = e.target && e.target.closest ? e.target.closest("[data-nav]") : null;
    if (!link) return;
    pinned = link;
    setActive(link);
  });

  window.addEventListener("wheel", release, { passive: true });
  window.addEventListener("touchstart", release, { passive: true });
  window.addEventListener("pointerdown", function (e) {
    if (pinned && !nav.contains(e.target)) release();
  }, { passive: true });
  window.addEventListener("keydown", function (e) {
    var scrollKeys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "];
    if (pinned && scrollKeys.indexOf(e.key) >= 0) release();
  });
  window.addEventListener("resize", request);
  window.addEventListener("hashchange", function () {
    pinned = findByHash();
    if (pinned) setActive(pinned);
    request();
  });
  window.addEventListener("scroll", function () {
    if (pinned) return;
    request();
  }, { passive: true });

  pinned = findByHash();
  update();
})();
