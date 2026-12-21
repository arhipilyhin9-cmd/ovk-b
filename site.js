/* OVK Group 48, v4. Без библиотек. Всё важное есть в HTML и без этого файла. */
(function () {
  "use strict";
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var VK = "https://vk.ru/write-144775041", PHONE = "8 904 682-75-54", base = d.body.dataset.base || "";
  d.documentElement.classList.add("js");

  /* шапка: возвращается, когда листают вверх */
  var top = $("#top"), last = 0, tick = false;
  function head() { tick = false; var y = scrollY, h = innerHeight * .8;
    if (d.body.classList.contains("mo")) return;
    if (y < 90 && last >= y && y < 10) top.classList.remove("fix", "on"); else if (y > h) top.classList.add("fix");
    if (top.classList.contains("fix")) top.classList.toggle("on", y < last && y > 90 || (y <= h && y > 10 && y <= last)); last = y; }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(head); } }, { passive: true });
  var bur = $(".bur"), menu = $("#menu");
  function mo(on) { menu.hidden = !on; bur.setAttribute("aria-expanded", on); bur.setAttribute("aria-label", on ? "Закрыть меню" : "Меню"); d.body.classList.toggle("mo", on); $("#main").inert = on; }
  bur.addEventListener("click", function () { mo(menu.hidden); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) mo(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { mo(false); bur.focus(); } });
  matchMedia("(min-width:1241px)").addEventListener("change", function (e) { if (e.matches && !menu.hidden) mo(false); });

  /* свет включается один раз, когда фото входит в экран */
  var lit = $$(".tg-p,.gard-p,.vst-p,.liv-p,.w1,.w2,.w3,.mz .ph,.wide .ph,.hall-p,.cost-p");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }); }, { threshold: .22 });
    lit.forEach(function (x) { if (x.getBoundingClientRect().top > innerHeight * .9) { x.classList.add("lit"); io.observe(x); } });
  }

  /* закрыто / открыто */
  $$("[data-tg]").forEach(function (t) { var b = $$("button", t); b.forEach(function (x, i) { x.addEventListener("click", function () { t.classList.toggle("b", i === 1); b.forEach(function (y, j) { y.setAttribute("aria-pressed", i === j); }); }); }); $(".tg-p", t).addEventListener("click", function () { b[t.classList.contains("b") ? 0 : 1].click(); }); });

  /* уведомление и копирование */
  var to; function toast(s) { var t = $("#toast"); t.textContent = s; t.classList.add("on"); clearTimeout(to); to = setTimeout(function () { t.classList.remove("on"); }, 6000); }
  function copy(s) { function old() { var a = d.createElement("textarea"); a.value = s; a.style.cssText = "position:fixed;opacity:0"; d.body.appendChild(a); a.select(); var ok = false; try { ok = d.execCommand("copy"); } catch (e) {} a.remove(); return ok; }
    return navigator.clipboard && isSecureContext ? navigator.clipboard.writeText(s).then(function () { return true; }, old) : Promise.resolve(old()); }
  $$("[data-copy]").forEach(function (b) { b.addEventListener("click", function () { copy(b.dataset.copy).then(function (ok) { toast(ok ? "Номер скопирован. Найдите нас по нему в MAX." : "Наш номер в MAX: " + PHONE); }); }); });

  /* расчёт: собираем сообщение, отправляет его сам человек */
  var f = $("#f"), pick = null;
  function text() { var t = $("input[name=type]:checked", f), s = f.size.value.trim(), w = f.wish.value.trim(), org = !!f.dataset.org;
    return ["Здравствуйте! " + (org ? "Хотим обсудить мебель для " + t.dataset.m + "." : "Хочу узнать стоимость " + t.dataset.m + "."), pick && "Понравилась ваша работа " + pick.no + ", \"" + pick.title + "\".", s && (org ? "Нужно: " : "Размеры: ") + s + (/[.!?]$/.test(s) ? "" : "."), w && "Важно: " + w + (/[.!?]$/.test(w) ? "" : "."), org ? "Подскажите, какие данные нужны для расчёта?" : "Посчитайте, пожалуйста, три варианта под разный бюджет."].filter(Boolean).join("\n"); }
  function draw() { $("#msg").textContent = text(); }
  function setPick(p) { pick = p; var b = $("#picked"); b.hidden = !p; if (p) { $("span", b).textContent = "Работа " + p.no + ": " + p.title; var r = $('input[value="' + p.type + '"]', f); if (r) { r.checked = true; ph(); } } draw(); }
  function ph() { if (!f.dataset.org) f.size.placeholder = $("input[name=type]:checked", f).dataset.ph; price(); }
  function price() { var v = (window.OVK_CONTENT || {}).values || {}, m = { kitchen: "кухня", wardrobe: "шкаф", hallway: "прихожая", bedroom: "спальня", kids: "детская", living: "гостиная" }, p = !f.dataset.org && v["цена_от." + m[$("input[name=type]:checked", f).value]], b = $("[data-price]");
    if (b) { b.hidden = !p; if (p) b.textContent = "От " + String(p).replace(/\d+/, function (n) { return Number(n).toLocaleString("ru-RU") + " ₽"; }) + ". " + (v["цена_от.пояснение"] || ""); } }
  if (f) {
    f.addEventListener("input", draw); f.addEventListener("change", function () { ph(); draw(); }); f.addEventListener("submit", function (e) { e.preventDefault(); });
    $("#picked button").addEventListener("click", function () { setPick(null); });
    $$("[data-send]").forEach(function (b) { b.addEventListener("click", function () { var vk = b.dataset.send === "vk";
      copy(text()).then(function (ok) { if (vk) open(VK, "_blank", "noopener"); toast(!ok ? "Не получилось скопировать. Выделите текст сообщения и скопируйте вручную." : vk ? "Текст скопирован. Вставьте его в чат ВКонтакте и отправьте." : "Текст скопирован. Откройте MAX, найдите нас по номеру " + PHONE + " и вставьте его."); }); }); });
    draw(); ph();
  }
  d.addEventListener("click", function (e) { var b = e.target.closest("[data-like]"); if (!b || !f) return; setPick({ no: b.dataset.like, title: b.dataset.title, type: b.dataset.type }); $("#raschet").scrollIntoView(); setTimeout(function () { f.size.focus({ preventScroll: true }); }, 700); });

  /* поле пожеланий растёт вместе с текстом */
  if (f) f.wish.addEventListener("input", function () { this.style.height = "auto"; this.style.height = this.scrollHeight + 2 + "px"; });

  /* схема наполнения шкафа: строка списка подсвечивает свою часть */
  $$("[data-fill]").forEach(function (s) { var li = $$("li", s); function on(x) { li.forEach(function (y) { y.classList.toggle("on", y === x); }); $$("[data-z]", s).forEach(function (z) { z.classList.toggle("on", z.dataset.z === x.dataset.to); }); }
    li.forEach(function (x) { x.addEventListener("pointerenter", function () { on(x); }); $("button", x).addEventListener("click", function () { on(x); }); $("button", x).addEventListener("focus", function () { on(x); }); }); $$("[data-z]", s).forEach(function (z) { z.addEventListener("pointerenter", function () { on(li.find(function (y) { return y.dataset.to === z.dataset.z; })); }); }); on(li[0]); });

  /* просмотр фото: листаем всё, что относится к этой работе */
  var lb = $("#lb"), li = $("img", lb), set = [], at = 0;
  function show(i) { at = (i + set.length) % set.length; var x = set[at]; li.src = x.f; li.alt = x.a; $(".lb-t").textContent = x.a; $(".lb-c").textContent = set.length > 1 ? at + 1 + " из " + set.length : ""; $(".lb-p").hidden = $(".lb-n").hidden = set.length < 2; }
  d.addEventListener("click", function (e) { var b = e.target.closest("button.ph"); if (!b) return; var seen = {}; set = $$("[data-g='" + b.dataset.g + "']").map(function (x) { return { f: x.dataset.full, a: x.dataset.alt }; }).filter(function (x) { return seen[x.f] ? 0 : seen[x.f] = 1; });
    lb.showModal(); show(set.findIndex(function (x) { return x.f === b.dataset.full; })); });
  $(".lb-x").addEventListener("click", function () { lb.close(); }); $(".lb-p").addEventListener("click", function () { show(at - 1); }); $(".lb-n").addEventListener("click", function () { show(at + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); }); lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
  var x0 = null; lb.addEventListener("pointerdown", function (e) { x0 = e.clientX; }); lb.addEventListener("pointerup", function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 50 && set.length > 1) show(at + (e.clientX < x0 ? 1 : -1)); x0 = null; });

  /* работы: фильтр и свежие посты из ВК (data/works-vk.js пишет сервер) */
  var grid = $("#grid");
  if (grid) {
    ((window.OVK_VK || {}).items || []).forEach(function (p) { if (!p.photos || !p.photos.length) return; var ph = p.photos, u = function (x, w) { return base + "img/vk/" + x.f + "-" + w + "." + x.ext; }, big = function (x) { return u(x, x.s[x.s.length - 1]); };
      var c = d.createElement("article"); c.className = "card"; c.dataset.cat = p.type || "kitchen"; var ttl = p.title || "Новая работа";
      ph.forEach(function (x, i) { var e = d.createElement(i ? "a" : "button"); e.dataset.g = "v" + p.id; e.dataset.full = big(x); e.dataset.alt = ttl; if (!i) { e.type = "button"; e.className = "ph"; e.setAttribute("aria-label", "Открыть фото: " + ttl); var im = d.createElement("img"); im.src = u(x, x.s[Math.min(1, x.s.length - 1)]); im.width = x.w; im.height = x.h; im.loading = "lazy"; im.alt = ttl; e.appendChild(im); } else e.hidden = true; c.appendChild(e); });
      var h = d.createElement("h2"); h.textContent = ttl; var t = d.createElement("p"); t.textContent = p.text || ""; c.appendChild(h); c.appendChild(t); grid.insertBefore(c, grid.children[1]); });
    var fl = $$("[data-f]"); fl.forEach(function (b) { b.addEventListener("click", function () { fl.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); grid.classList.toggle("f", b.dataset.f !== "all"); $$(".card", grid).forEach(function (c) { c.hidden = b.dataset.f !== "all" && c.dataset.cat !== b.dataset.f; }); }); });
  }

  /* тексты и акции из таблицы владельца (data/content.js пишет сервер) */
  var K = window.OVK_CONTENT || {}, v = K.values || {};
  if (K.source === "sheet") $$("[data-c]").forEach(function (e) { var s = v[e.dataset.c]; if (s) e.textContent = s; });
  var pr = $("#promo"); if (pr) [1, 2].forEach(function (n) { var t = v["акция" + n + ".заголовок"], q = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(v["акция" + n + ".действует_до"] || ""); if (!t || !q || new Date(+q[3], q[2] - 1, +q[1], 23, 59) < new Date()) return; var p = d.createElement("p"); p.textContent = t + ". " + (v["акция" + n + ".текст"] || "") + " До " + q[0] + "."; pr.appendChild(p); pr.hidden = false; });
})();
