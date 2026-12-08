/* OVK Group 48 - разметка содержательных блоков (v3.2, v3.3).
   Один и тот же код работает в двух местах:
   - при сборке (tools/build.js, Node): из config.js и значений по умолчанию таблицы получается статичный HTML -
     работы, отзывы, этапы, организации, рассрочка, контакты, подвал. Он читается без JavaScript;
   - в браузере (app.js): из актуальных данных (Google Таблица - data/content.js, импорт ВК - data/works-vk.js)
     получается та же разметка. Если она совпала со снимком сборки (по хэшу data-h), DOM не трогается;
     если данные поменялись, блок перерисовывается. Ручного дублирования разметки нет.
   Здесь нет обращений к document и window, кроме регистрации фабрики. */
(function (root) {
  "use strict";
  var MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; }
  function ruDate(d) { return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); }
  /* Стандарт текста для авторских текстов из Google Таблицы: прямые кавычки, дефис вместо тире, без точки с запятой.
     Таблицу не переписываем, приводим только при показе. Отзывы сюда не попадают: они в config.js и не меняются. */
  function typo(s) {
    return String(s)
      .replace(/[«»„“”]/g, '"')
      .replace(/[—–]/g, "-")
      .replace(/\s*;\s*/g, ", ")
      .replace(/,\s*$/, "");
  }
  /* короткий хэш (djb2) для сверки статичной разметки сборки с разметкой из актуальных данных */
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  /* Линейные чертежи (план и фасад), один штрих */
  var S = function (body) { return '<svg viewBox="0 0 64 48" aria-hidden="true" class="draw">' + body + "</svg>"; };
  var ROOM = '<rect class="room" x="3" y="3" width="58" height="42"/>';
  var ICON = {
    kitchen: S('<path d="M3 26h58"/><rect class="f" x="5" y="27" width="54" height="15"/><path d="M18.5 27v15M32 27v15M45.5 27v15"/><rect class="f" x="5" y="5" width="30" height="11"/><path d="M20 5v11"/><path d="M41 5h14l3 11H38z"/>'),
    wardrobe: S('<rect x="12" y="4" width="40" height="40"/><path d="M25 4v40M38 4v40"/><rect class="f" x="26.5" y="6" width="10" height="36"/><path d="M12 41h40"/>'),
    hallway: S('<rect x="5" y="4" width="22" height="40"/><path d="M16 4v40M13.5 20v6M18.5 20v6"/><path d="M33 13h26M38 13v4M46 13v4M54 13v4"/><rect class="f" x="33" y="31" width="26" height="6"/><path d="M35 37v7M57 37v7"/>'),
    bedroom: S('<rect class="f" x="4" y="18" width="5" height="24"/><rect x="9" y="29" width="34" height="7"/><path d="M9 36v6M43 36v6"/><rect class="f" x="12" y="24" width="10" height="5"/><rect x="48" y="28" width="12" height="14"/><path d="M48 35h12"/>'),
    kids: S('<rect x="36" y="4" width="24" height="40"/><path d="M36 14h24M36 24h24M48 4v20"/><rect class="f" x="36" y="34" width="24" height="10"/><rect class="f" x="4" y="24" width="4" height="18"/><rect x="8" y="32" width="24" height="7"/><path d="M8 39v3M32 39v3"/>'),
    living: S('<path d="M5 4v40M9 4v40M55 4v40M59 4v40"/><rect class="f" x="17" y="7" width="30" height="17"/><rect x="13" y="31" width="38" height="8"/><path d="M32 31v8"/>'),
    straight: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="11"/>'),
    corner: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="11"/><rect class="f" x="3" y="14" width="11" height="31"/>'),
    u: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="11"/><rect class="f" x="3" y="14" width="11" height="31"/><rect class="f" x="50" y="14" width="11" height="31"/>'),
    island: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="11"/><rect class="f" x="19" y="26" width="26" height="10"/>'),
    niche: S('<path class="wall" d="M4 4v40M60 4v40M4 4h56"/><rect x="9" y="6" width="46" height="38"/><path d="M24 6v38M40 6v38"/>'),
    free: S('<rect x="12" y="6" width="40" height="34"/><path d="M32 6v34M14 40v4M50 40v4M8 44h48"/>'),
    room: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="9"/><rect class="f" x="3" y="12" width="9" height="33"/><rect class="f" x="52" y="12" width="9" height="33"/>')
  };
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var OUT = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M9 6h9v9M18 6 6 18"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" class="star"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.8z"/></svg>';

  var ROUTE = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
  /* деньги: 100 000 ₽ (неразрывные пробелы, без копеек) */
  function rub(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽"; }

  /* C - config.js, B - настройки сборки (пути, значения по умолчанию), RAW - data/content.js, VKRAW - data/works-vk.js,
     DEMO - demo.js (только демо-сборки: демонстрационные условия калькулятора рассрочки) */
  function make(C, B, RAW, VKRAW, DEMO) {
    var VALS = RAW && typeof RAW === "object" && RAW.values && typeof RAW.values === "object" ? RAW.values : {};
    var DEF = B.defaults || {};
    function cv(key) {
      var v = VALS[key];
      if (typeof v === "string") return typo(v.trim());
      return typeof DEF[key] === "string" ? typo(DEF[key]) : "";
    }
    function yes(key) { return /^(да|yes|1|true)$/i.test(cv(key)); }
    function int(key, min, max) { var v = cv(key); if (!/^\d{1,3}$/.test(v)) return 0; var n = +v; return n >= min && n <= max ? n : 0; }
    /* «85000», «85 000 ₽», «25000 / пог. м» → «от 85 000 ₽», «от 25 000 ₽ / пог. м»; иначе пусто */
    function price(key) {
      var m = String(cv(key)).match(/^\s*(\d[\d  ]{0,11})\s*(?:₽|р\.?|руб\.?)?\s*(?:\/\s*([^\d<>]{1,20}?))?\s*$/i);
      if (!m) return "";
      var n = +m[1].replace(/[^\d]/g, "");
      if (!(n >= 100 && n <= 50000000)) return "";
      return "от " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽" + (m[2] ? " / " + m[2].trim() : "");
    }
    function warranty() { var n = int("гарантия.месяцев", 1, 120); return n ? n + " " + plural(n, "месяц", "месяца", "месяцев") : ""; }
    function payOwn() { return yes("рассрочка.своя.показывать"); }
    function payBank() { return yes("рассрочка.банки.показывать") && !!cv("рассрочка.банки.список"); }
    function payShort() { return payOwn() && payBank() ? "своя или через банк" : payOwn() ? "своя, без банка" : payBank() ? "через банк" : ""; }

    /* ---------- v3.4: калькулятор своей рассрочки (fail-closed) ----------
       Условия только из таблицы ("рассрочка.калькулятор.*") и только если владельцы их включили И подтвердили.
       Значений по умолчанию нет: пустое, неверное или несогласованное условие - калькулятора нет, вместо него нейтральная фраза.
       Неизвестный первый взнос не считается нулевым, максимальный срок не означает, что доступны все сроки до него.
       Те же правила для ячеек проверяет сервер (server/sync-sheet.php), здесь они проверяются ещё раз: данные могли прийти битыми.
       В демо-сборках, если в таблице условий нет, - демонстрационные условия из demo.js с пометкой в самом калькуляторе (текст пометок тоже в demo.js). */
    var IP = "рассрочка.калькулятор.";
    function instMonths(s) {
      var t = String(s == null ? "" : s).trim();
      if (!/^\d{1,2}(\s*[,;\s]\s*\d{1,2})*$/.test(t)) return null;
      var a = t.split(/[,;\s]+/).map(Number).sort(function (x, y) { return x - y; });
      if (a.length > 12 || a.some(function (m, i) { return m < 1 || m > 60 || (i && m === a[i - 1]); })) return null;
      return a;
    }
    function instDown(s) {
      var t = String(s == null ? "" : s).trim().replace(/\s+/g, " ").toLowerCase(), m;
      if (t === "без первого взноса") return { k: "none", v: 0 };
      if ((m = t.match(/^(\d{1,2})\s*%$/))) return +m[1] >= 1 && +m[1] <= 90 ? { k: "pct", v: +m[1] } : null;
      if ((m = t.match(/^(\d[\d  ]{0,10})\s*(?:₽|р\.?|руб\.?)?$/))) { var r = +m[1].replace(/\D/g, ""); return r >= 100 && r <= 50000000 ? { k: "rub", v: r } : null; }
      return null;
    }
    function instRub(s) {
      var m = String(s == null ? "" : s).trim().match(/^(\d[\d  ]{0,11})\s*(?:₽|р\.?|руб\.?)?$/i);
      var n = m ? +m[1].replace(/\D/g, "") : 0;
      return n >= 1000 && n <= 50000000 ? n : 0;
    }
    /* проверки между условиями; null - калькулятор не показывается */
    function instCheck(q) {
      if (!q.months || !q.down || !q.min || !q.max || q.min >= q.max) return null;
      if (q.down.k === "rub" && q.down.v >= q.min) return null;
      var upTo = int("рассрочка.своя.срок_до_месяцев", 1, 120);
      var nMax = q.months[q.months.length - 1];
      if (upTo && nMax > upTo) return null;
      // остаток после первого взноса при минимальной сумме - не меньше 100 ₽ на платёж: тогда округление вверх
      // всегда оставляет последний платёж больше нуля и не больше остальных
      var restMin = q.min - (q.down.k === "rub" ? q.down.v : q.down.k === "pct" ? Math.round(q.min * q.down.v / 100) : 0);
      if (restMin < 100 * nMax) return null;
      return q;
    }
    function inst() {
      // только своя рассрочка без процентов: калькулятор не считает проценты, комиссии и удорожание
      if (!payOwn() || !yes("рассрочка.своя.без_переплаты")) return null;
      if (yes(IP + "показывать") && yes(IP + "условия_подтверждены")) {
        var q = instCheck({ months: instMonths(cv(IP + "сроки_месяцев")), down: instDown(cv(IP + "первый_взнос")), min: instRub(cv(IP + "сумма_от")), max: instRub(cv(IP + "сумма_до")) });
        if (q) return q;
      }
      var d = B.flavor !== "prod" && DEMO && DEMO.installment;
      if (d && Array.isArray(d.months)) {
        var qd = instCheck({ months: instMonths(d.months.join(", ")), down: d.down === "уточняется" ? { k: "unknown", v: 0 } : instDown(d.down), min: instRub(String(d.min)), max: instRub(String(d.max)) });
        if (qd) { qd.demo = true; qd.badge = String(d.badge || ""); qd.label = String(d.label || ""); return qd; }
      }
      return null;
    }
    function instStep(q) { var r = q.max - q.min; return r <= 300000 ? 1000 : r <= 1500000 ? 5000 : 10000; }
    /* сумма по умолчанию - круглые 100 000 ₽ в пределах условий (не цена какого-то изделия) */
    function instStart(q) { var st = instStep(q), v = Math.min(Math.max(100000, q.min), q.max); return Math.min(q.max, q.min + Math.round((v - q.min) / st) * st); }
    /* Платёж = (стоимость - первый взнос) / число платежей. Округление вверх до рубля, последний платёж - остаток:
       он не больше остальных, а сумма всех платежей ровно равна стоимости заказа, не больше. */
    function instCalc(q, S, n) {
      var D = q.down.k === "pct" ? Math.round(S * q.down.v / 100) : q.down.k === "rub" ? q.down.v : 0;
      var rest = S - D, pay = Math.ceil(rest / n);
      return { sum: S, n: n, down: D, rest: rest, pay: pay, last: rest - pay * (n - 1) };
    }
    function instDownText(q, D) { return q.down.k === "pct" ? rub(D) + " (" + q.down.v + "%)" : q.down.k === "rub" ? rub(D) : q.down.k === "none" ? "без первого взноса" : "уточняется"; }
    function months(n) { return n + " " + plural(n, "месяц", "месяца", "месяцев"); }
    function instList(a) { return a.length === 1 ? months(a[0]) : a.slice(0, -1).join(", ") + " или " + months(a[a.length - 1]); }
    function instHtml(q) {
      var st = instStep(q), S = instStart(q), n = q.months[q.months.length - 1], r = instCalc(q, S, n);
      var pct = ((S - q.min) / (q.max - q.min) * 100).toFixed(2);
      var data = esc(JSON.stringify({ m: q.months, d: q.down, min: q.min, max: q.max, step: st }));
      var terms = q.months.length > 1
        ? '<fieldset class="inst-terms"><legend>Срок рассрочки</legend><div class="inst-term-row" style="--n:' + q.months.length + '">' + q.months.map(function (m) {
            return '<label class="inst-term"><input type="radio" name="inst-m" value="' + m + '"' + (m === n ? " checked" : "") + '><span aria-hidden="true">' + m + " <small>мес</small></span><span class=\"sr-only\">" + months(m) + "</span></label>";
          }).join("") + "</div></fieldset>"
        : '<p class="inst-one"><span>Срок рассрочки</span><strong>' + months(n) + "</strong></p>";
      return '<div class="inst" id="inst" role="group" aria-labelledby="inst-h" data-inst="' + data + '">' +
        (q.demo ? '<p class="inst-demo">' + esc(q.badge) + "</p>" : "") +
        '<p class="inst-h" id="inst-h">Примерный платёж</p>' +
        '<div class="inst-sum"><label for="inst-sum">Стоимость заказа</label><span class="inst-field"><input id="inst-sum" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" value="' + rub(S).replace(/ ₽$/, "").replace(/ /g, " ") + '" aria-describedby="inst-lim"><span aria-hidden="true">₽</span></span></div>' +
        '<input class="inst-range" id="inst-range" type="range" min="' + q.min + '" max="' + q.max + '" step="' + st + '" value="' + S + '" style="--p:' + pct + '%" aria-label="Стоимость заказа" aria-valuetext="' + rub(S) + '" aria-describedby="inst-lim">' +
        '<p class="inst-lim" id="inst-lim"><span>от ' + rub(q.min) + "</span> <span>до " + rub(q.max) + "</span></p>" +
        terms +
        '<div class="inst-out">' +
          '<p class="inst-down"><span>Первый взнос</span><strong id="inst-down">' + instDownText(q, r.down) + "</strong></p>" +
          '<p class="inst-pay"><span>Примерный платёж в месяц' + (q.down.k === "unknown" ? "<small>без учёта первого взноса</small>" : "") + '</span><strong id="inst-pay">' + rub(r.pay) + "</strong></p>" +
          '<p class="inst-last" id="inst-last"' + (r.last === r.pay ? " hidden" : "") + ">Последний платёж <strong>" + rub(r.last) + "</strong></p>" +
        "</div>" +
        '<p class="inst-note">Расчёт предварительный. Окончательный первый взнос и график платежей определяются при заключении договора.</p>' +
        '<p class="sr-only" id="inst-live" aria-live="polite"></p>' +
        "</div>";
    }
    /* те же условия текстом: видны и без JavaScript (калькулятор без него не показывается) */
    function instTermsHtml(q) {
      return (q.demo ? '<p class="inst-demo-s">' + esc(q.label) + "</p>" : "") + '<dl class="inst-dl">' +
        "<div><dt>Срок</dt><dd>" + instList(q.months) + "</dd></div>" +
        "<div><dt>Первый взнос</dt><dd>" + (q.down.k === "pct" ? q.down.v + "% от стоимости" : instDownText(q, q.down.v)) + "</dd></div>" +
        "<div><dt>Стоимость заказа</dt><dd>от " + rub(q.min) + " до " + rub(q.max) + "</dd></div></dl>";
    }

    /* Фото: свои (img/w, webp 480/960/1440) и из ВК (img/vk) */
    function widths(w) { var out = []; [480, 960, 1440].some(function (s) { var x = Math.min(s, w); out.push(x); return x === w; }); return out; }
    function P(p) {
      if (Array.isArray(p)) return { key: p[0], w: p[1], h: p[2], ws: widths(p[1]), url: function (x) { return B.paths.img + p[0] + "-" + x + ".webp"; } };
      return { key: "vk-" + p.f, w: p.w, h: p.h, ws: p.s, url: function (x) { return B.paths.vk + p.f + "-" + x + "." + p.ext; } };
    }
    function img(p, sizes, alt, opts) {
      opts = opts || {}; var q = P(p);
      var srcset = q.ws.map(function (x) { return q.url(x) + " " + x + "w"; }).join(", ");
      var mid = q.ws[Math.min(1, q.ws.length - 1)];
      return '<img src="' + q.url(mid) + '" srcset="' + srcset + '" sizes="' + sizes + '" width="' + q.w + '" height="' + q.h +
        '" alt="' + esc(alt || "") + '"' + (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
    }

    /* Работы: из ВК (новые, по хэштегу) + из конфига */
    var VKL = VKRAW && Array.isArray(VKRAW.items) ? VKRAW.items : [];
    var VK = VKL.filter(function (x) {
      return x && /^\d+$/.test(String(x.id)) && typeof x.title === "string" && Array.isArray(x.photos) && x.photos.length &&
        x.photos.every(function (p) { return p && /^[\w-]+$/.test(p.f) && /^(webp|jpg)$/.test(p.ext) && p.w > 0 && p.h > 0 && Array.isArray(p.s) && p.s.length; });
    }).map(function (x) {
      var d = /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? new Date(+x.date.slice(0, 4), +x.date.slice(5, 7) - 1, +x.date.slice(8, 10)) : null;
      var okType = C.types.some(function (t) { return t.id === x.type; });
      return { no: "vk" + x.id, vk: true, id: +x.id, type: okType ? x.type : null, cat: okType ? x.type : "other", title: x.title,
        text: typeof x.text === "string" ? x.text : "", date: d, photos: x.photos, alt: x.title, notes: [] };
    });
    // один пост ВК - одна работа, даже если импорт по ошибке записал его дважды
    var seen = {};
    VK = VK.filter(function (w) { if (seen[w.no]) return false; seen[w.no] = 1; return true; });
    var WORKS = VK.concat(C.works);
    function work(no) { return WORKS.filter(function (w) { return w.no === no; })[0]; }
    function type(id) { return C.types.filter(function (t) { return t.id === id; })[0]; }
    function photoById(id) {
      for (var i = 0; i < C.works.length; i++) for (var j = 0; j < C.works[i].photos.length; j++)
        if (C.works[i].photos[j][0] === id) return C.works[i].photos[j];
      return null;
    }

    function workInfo(w) {
      var t = type(w.type);
      if (w.vk) {
        return '<div class="work-info"><p class="work-meta"><span class="no">ВК</span>' + (w.date ? "Новая работа · " + ruDate(w.date) : "Новая работа") + " · " + w.photos.length + " фото</p>" +
          '<h3 id="wt-' + w.no + '">' + esc(w.title) + "</h3>" + (w.text ? '<div class="work-text">' + w.text.split(/\n+/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" : "") +
          '<a class="work-post" href="' + C.contacts.vk.post + w.id + '" target="_blank" rel="noopener">Пост во ВКонтакте ' + OUT + "</a>" +
          '<button type="button" class="btn btn-like" data-like="' + w.no + '">Хочу похожую</button></div>';
      }
      return '<div class="work-info"><p class="work-meta"><span class="no">№' + w.no + "</span>" + esc(t.label) + " · " + w.photos.length + " фото</p>" +
        '<h3 id="wt-' + w.no + '">' + esc(w.title) + '</h3><ul class="notes">' + w.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" +
        '<button type="button" class="btn btn-like" data-like="' + w.no + '">Хочу похожую</button></div>';
    }
    /* Карточка работы. Подпись к фото - видимые номер, название и заметки работы рядом с лентой (в той же статье);
       alt первого фото - описание работы, у остальных - название и номер фото.
       data-h - хэш самой карточки: по нему браузер узнаёт карточку из статичной разметки и не пересоздаёт её. */
    function workHtml(w) {
      var n = w.photos.length;
      var h = '<div class="strip-wrap"><div class="work-strip" role="list" aria-label="Фото: ' + esc(w.title) + '">' + w.photos.map(function (p, i) {
          var q = P(p), wide = q.w > q.h;
          return '<figure role="listitem" class="wp' + (wide ? " wide" : "") + '" style="--ar:' + q.w + "/" + q.h + '"><button type="button" class="ph-btn" data-open="' + w.no + ":" + i + '" aria-label="Открыть фото ' + (i + 1) + " из " + n + '">' +
            img(p, "(min-width: 1024px) 34vw, 82vw", i === 0 ? w.alt : w.title + ", фото " + (i + 1)) + "</button></figure>";
        }).join("") +
        /* хвост ленты на ПК: заполняет пустое место, если фото меньше ширины ряда */
        '<div class="strip-end" role="listitem"><p class="se-t">Нравится эта работа?</p><p class="se-p">Добавим её в сообщение для расчёта: мы сразу поймём, какую мебель вы хотите.</p><button type="button" class="btn btn-like" data-like="' + w.no + '" tabindex="-1">Хочу похожую</button></div>' +
        "</div>" +
        (n > 1 ? '<button type="button" class="strip-nav prev" aria-label="Предыдущие фото" disabled><svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button type="button" class="strip-nav next" aria-label="Следующие фото">' + ARROW + "</button>" : "") + "</div>" +
        workInfo(w);
      return '<article class="work" id="work-' + w.no + '" aria-labelledby="wt-' + w.no + '" data-h="' + hash(h) + '">' + h + "</article>";
    }
    var FIRST = 5;
    var RV_FIRST = 2;

    /* v3.3: организации - карточка с одним основным фото и названием (в HTML, читается без JavaScript).
       Остальные фото заказчика есть только в данных: просмотр подгружает их по одному, когда человек листает.
       Первая карточка - крупная (на ПК 2×2 клетки сетки, на телефоне во всю ширину). alt - что видно на фото. */
    function orgsHtml() {
      var list = C.commercial && C.commercial.clients || [];
      return list.filter(function (o) { return o.photos && o.photos.length; }).map(function (o, k) {
        var n = o.photos.length, p = o.photos[0];
        var sizes = k === 0 ? "(min-width: 1024px) 46vw, calc(100vw - 32px)" : "(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw";
        var label = n > 1 ? "Открыть фото: " + o.name + ", " + n + " фото" : "Открыть фото: " + o.name;
        return '<li class="org' + (k === 0 ? " org-lead" : "") + '"><h3>' + esc(o.name) + (o.place ? '<span class="org-place">' + esc(o.place) + "</span>" : "") + "</h3>" +
          '<button type="button" class="ph-btn org-ph" data-open="org' + k + ':0" aria-label="' + esc(label) + '" style="--ar:' + p[1] + "/" + p[2] + '">' + img(p, sizes, p[3] || o.name) +
          (n > 1 ? '<span class="org-n" aria-hidden="true">' + n + " фото</span>" : "") + "</button></li>";
      }).join("");
    }
    function orgItem(k) {
      var o = (C.commercial && C.commercial.clients || []).filter(function (x) { return x.photos && x.photos.length; })[k];
      return o ? { no: null, title: o.name, alt: o.photos[0][3] || o.name, photos: o.photos } : null;
    }

    /* Отзывы: абзацы и главное жирным, текст не меняется */
    function reviewHtml(r) {
      var parts = [r.text];
      (r.breaks || []).forEach(function (b) {
        var last = parts.pop(), i = last.indexOf(b);
        if (i > 0) { parts.push(last.slice(0, i).replace(/\s+$/, "")); parts.push(last.slice(i)); } else parts.push(last);
      });
      var keyDone = false;
      var ps = parts.map(function (p) {
        var i = r.key && !keyDone ? p.indexOf(r.key) : -1;
        if (i < 0) return "<p>" + esc(p) + "</p>";
        keyDone = true;
        return "<p>" + esc(p.slice(0, i)) + "<strong>" + esc(r.key) + "</strong>" + esc(p.slice(i + r.key.length)) + "</p>";
      });
      return '<blockquote class="rv"><div class="rv-text">' + ps.join("") + "</div>" +
        (r.addon ? '<p class="rv-add"><span>Дополнение, ' + esc(r.addon.date) + ":</span> " + esc(r.addon.text) + "</p>" : "") +
        "<footer><strong>" + esc(r.by) + "</strong><span>" + esc(r.date) + "</span>" + (r.order ? '<span class="rv-order">Заказ: ' + esc(r.order) + "</span>" : "") + "</footer></blockquote>";
    }

    /* Блоки страницы: id контейнера → разметка. Сборка заполняет ими index.html, браузер сверяет и при надобности обновляет. */
    function sections() {
      var w = warranty(), p = payShort(), out = {};
      var f = ["<li>Свой цех в Липецке с " + C.brand.since + " года</li>"];
      if (w) f.push("<li>Гарантия " + esc(w) + "</li>");
      if (p) f.push('<li><a href="#rassrochka">Рассрочка: ' + esc(p) + "</a></li>");
      out["hero-facts"] = f.join("");
      out["hero-rating"] = STAR + "<strong>" + C.rating.value + "</strong> по " + C.rating.count + " " + plural(C.rating.count, "отзыву", "отзывам", "отзывам") + ' во ВКонтакте · <a href="#otzyvy">читать</a>';
      out["tier-plan"] = ICON.corner;

      out["process-list"] = C.process.map(function (s, i) {
        return '<li><span class="pn" aria-hidden="true">' + (i + 1) + "</span><h3>" + esc(s.title) + "</h3><p>" + esc(s.text) + (s.warranty && w ? " <strong>Гарантия " + esc(w) + ".</strong>" : "") + "</p></li>";
      }).join("");

      // рассрочка: своя и через банки - раздельно. Своя - без процентов (ответ владельцев 07.12.2026), срок - только из таблицы.
      // У банковской ни ставки, ни срока: условия сообщает банк.
      // v3.4: у своей - калькулятор (только на подтверждённых условиях) или нейтральная фраза. Банковская - отдельной, более тихой карточкой.
      var cards = [];
      if (payOwn()) {
        var tags = [], m = int("рассрочка.своя.срок_до_месяцев", 1, 60), q = inst();
        if (yes("рассрочка.своя.без_переплаты")) tags.push("без процентов");
        if (m) tags.push("до " + m + " " + plural(m, "месяца", "месяцев", "месяцев"));
        cards.push('<div class="pay-card pay-own' + (q ? " has-calc" : "") + '"><div class="pay-own-text"><h4>Своя рассрочка</h4>' + (tags.length ? '<p class="pay-tags">' + tags.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</p>" : "") +
          "<p>" + esc(cv("рассрочка.своя.условия")) + "</p>" +
          (q ? instTermsHtml(q) : '<p class="pay-note">Возможна рассрочка от компании. Условия уточняйте при оформлении заказа.</p>') + "</div>" +
          (q ? instHtml(q) : "") + "</div>");
      }
      if (payBank()) {
        cards.push('<div class="pay-card pay-bank"><h4>Через банк</h4><p class="pay-banks">' + esc(cv("рассрочка.банки.список")) + "</p><p>" + esc(cv("рассрочка.банки.условия")) + "</p>" +
          '<p class="pay-sep">Это отдельная услуга банка, условия своей рассрочки к ней не относятся.</p></div>');
      }
      out["pay-cards"] = cards.join("");

      out["about-facts"] =
        "<div><dt>Цех и встречи</dt><dd>" + esc(C.contacts.address) + ". " + esc(C.contacts.meet) + ".</dd></div>" +
        (w ? "<div><dt>Гарантия</dt><dd>" + esc(w) + "</dd></div>" : "") +
        "<div><dt>Где работаем</dt><dd>" + esc(C.geography.main) + ", а также " + C.geography.also.slice(0, -1).map(esc).join(", ") + " и " + esc(C.geography.also.slice(-1)[0]) + ".</dd></div>";
      var w6 = work("06");
      out["about-photo"] = '<button type="button" class="ph-btn" data-open="06:0" aria-label="Открыть фото: ' + esc(w6.title) + '">' + img(w6.photos[0], "(min-width: 1024px) 40vw, calc(100vw - 32px)", w6.alt) + '</button><figcaption><span class="no">№06</span> ' + esc(w6.title) + "</figcaption>";

      out["reviews-score"] = STAR + STAR + STAR + STAR + STAR + "<strong>" + C.rating.value + "</strong> на основе " + C.rating.count + " отзывов во ВКонтакте";
      out["review-list"] = C.reviews.map(reviewHtml).join("");
      // v3.3: на телефоне сначала видны RV_FIRST полных отзывов, остальные - по кнопке (без JavaScript видны все, кнопки нет)
      var rest = C.reviews.length - RV_FIRST;
      out["reviews-more"] = rest > 0 ? "Показать ещё " + rest + " " + plural(rest, "отзыв", "отзыва", "отзывов") : "";
      out["org-list"] = orgsHtml();

      // контакты: один номер и два действия, почта, адрес
      var mx = C.contacts.max;
      out["channels"] =
        '<li><a class="ch" href="' + C.contacts.vk.write + '" target="_blank" rel="noopener" data-ch="vk"><span class="ch-k">ВКонтакте</span><span class="ch-v">Сообщения сообщества</span>' + ARROW + "</a></li>" +
        '<li class="ch ch-phone"><span class="ch-k">Телефон и MAX</span><span class="ch-v">' + esc(C.contacts.phoneDisplay) + '</span><span class="ch-acts">' +
          '<a class="btn btn-main" href="' + C.contacts.phoneHref + '" data-ch="tel">Позвонить</a>' +
          (mx.url ? '<a class="btn btn-dark" href="' + mx.url + '" target="_blank" rel="noopener" data-ch="max">Написать в MAX</a>' : '<button type="button" class="btn btn-dark" data-ch="max">Написать в MAX</button>') +
        "</span></li>" +
        '<li><a class="ch" href="mailto:' + esc(C.contacts.email) + '" data-ch="mail"><span class="ch-k">Почта</span><span class="ch-v">' + esc(C.contacts.email) + "</span>" + ARROW + "</a></li>" +
        '<li class="ch ch-addr"><span class="ch-k">Адрес</span><span class="ch-v">' + esc(C.contacts.address) + '</span><span class="ch-sub">' + esc(C.contacts.meet) + ": договоритесь о времени по телефону или в сообщениях.</span>" +
          // v3.4: маршрут в Яндекс Картах до точки - обычная ссылка, работает без JavaScript
          (C.contacts.map && C.contacts.map.route ? '<span class="ch-acts"><a class="btn btn-dark btn-route" href="' + esc(C.contacts.map.route) + '" target="_blank" rel="noopener" data-ch="route">' + ROUTE + 'Маршрут<span class="sr-only"> в Яндекс Картах</span></a></span>' : "") +
        "</li>";
      out["foot-geo"] = esc(C.geography.main + ", " + C.geography.also.join(", "));
      out["foot-legal"] = esc(C.legal.ip + " · ИНН " + C.legal.inn + " · ОГРНИП " + C.legal.ogrnip + " · " + C.contacts.address);

      var gl = [
        "<li><strong>Три варианта одного проекта</strong> под разный бюджет: цены рядом, выбираете вы.</li>",
        "<li><strong>Проект по вашим размерам</strong> и пожеланиям. Нет размеров - договоримся о замере.</li>",
        "<li><strong>Изготовление в своём цехе</strong> в Липецке и установка нашей командой.</li>"
      ];
      if (w) gl.push("<li><strong>Гарантия " + esc(w) + "</strong> на мебель.</li>");
      if (p) gl.push('<li><strong>Рассрочка</strong>: ' + esc(p) + '. <a href="#rassrochka">Условия</a></li>');
      out["gets"] = '<p class="gets-title">Что вы получите</p><ul>' + gl.join("") + '</ul><p class="gets-note">Заявка уйдёт, только когда вы сами отправите сообщение в ВК или MAX. Сайт ваши контакты не собирает.</p>';
      return out;
    }
    /* Работы в исходном порядке; при сборке - все (без JavaScript видны все), в браузере - первые FIRST до «Показать ещё» */
    function worksHtml(list) { return list.map(workHtml).join(""); }

    return {
      esc: esc, plural: plural, ruDate: ruDate, typo: typo, hash: hash, cv: cv, yes: yes, int: int, price: price,
      warranty: warranty, payOwn: payOwn, payBank: payBank, payShort: payShort, P: P, img: img,
      inst: inst, instCalc: instCalc, instDownText: instDownText, instMonths: instMonths, instDown: instDown, instRub: instRub, rub: rub, months: months,
      VK: VK, WORKS: WORKS, work: work, type: type, photoById: photoById, workHtml: workHtml, worksHtml: worksHtml, FIRST: FIRST, RV_FIRST: RV_FIRST, orgItem: orgItem,
      sections: sections, ICON: ICON, ARROW: ARROW, OUT: OUT, CHECK: CHECK, STAR: STAR
    };
  }
  root.OVK_RENDER = make;
})(typeof window !== "undefined" ? window : this);

/* OVK Group 48 - сайт. Логика здесь, разметка содержательных блоков - в render.js (общая со сборкой), постоянные данные в config.js. То, что владелец меняет сам, -
   в data/content.js (из Google Таблицы) и data/works-vk.js (посты ВК с хэштегом). Оба файла пишет сервер
   по расписанию; если их нет или они битые, сайт берёт значения по умолчанию. Внешних запросов нет. */
(function () {
  "use strict";
  var C = window.OVK_CONFIG;
  var D = window.OVK_DEMO || null; // заметки и вопросы владельцам: только в демо-сборках (demo.js)
  var B = window.OVK_BUILD || { flavor: "demo", paths: { img: "img/w/", vk: "img/vk/" }, defaults: {} };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Данные и разметка блоков: общий код со сборкой (render.js) ---------- */
  var RAW = window.OVK_CONTENT;
  // works-vk.js не загрузился или битый - берём снимок сборки (B.vk), чтобы не убрать уже показанные работы из ВК
  var VKD = window.OVK_VK && Array.isArray(window.OVK_VK.items) ? window.OVK_VK : { items: B.vk || [] };
  // demo.js (демонстрационные условия калькулятора рассрочки) - только в демо-сборках; в боевой его нет, и flavor проверяется ещё раз
  var R = window.OVK_RENDER(C, B, RAW, VKD, B.flavor !== "prod" ? D : null);
  var esc = R.esc, plural = R.plural, ruDate = R.ruDate, cv = R.cv, yes = R.yes, price = R.price, warranty = R.warranty, payShort = R.payShort;
  var P = R.P, img = R.img, VK = R.VK, WORKS = R.WORKS, work = R.work, type = R.type, photoById = R.photoById;
  var ICON = R.ICON, ARROW = R.ARROW, CHECK = R.CHECK;
  /* Блок из статичной разметки сборки остаётся как есть, если разметка из актуальных данных совпала (data-h);
     иначе заменяется. Так нет мерцания и повторной загрузки фото, а новые данные таблицы и ВК видны сразу. */
  function put(el, html) {
    if (!el) return;
    var h = R.hash(html);
    if (el.getAttribute("data-h") === h) return;
    el.innerHTML = html; el.setAttribute("data-h", h);
  }
  function parseDate(s) {
    var m = String(s || "").trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); if (!m) return null;
    var d = new Date(+m[3], +m[2] - 1, +m[1]);
    return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? d : null;
  }
  function activePromos() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    return [1, 2].map(function (i) {
      var t = cv("акция" + i + ".заголовок"), d = parseDate(cv("акция" + i + ".действует_до"));
      return t && d && d >= today ? { title: t, text: cv("акция" + i + ".текст"), until: d } : null;
    }).filter(Boolean);
  }

  /* Рендеры вариантов расчёта (v3): заменяют только картинку кнопки; при ошибке загрузки остаётся чертёж */
  var RENDER = { straight: "kitchen_pryamaya", corner: "kitchen_uglovaya", u: "kitchen_p", island: "kitchen_ostrov", niche: "shkaf_nisha", free: "shkaf_otdelno", room: "shkaf_garderobnaya" };
  function variantPic(id) {
    if (!RENDER[id]) return ICON[id];
    return '<span class="vr">' + ICON[id] + '<img src="' + B.paths.img + RENDER[id] + '-480.webp" width="480" height="360" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add(&quot;vr-off&quot;);this.remove()"></span>';
  }
  var MARK = '<span class="vr-mark" aria-hidden="true">' + CHECK + "</span>";
  var PRIVACY = '<p class="privacy">Сайт не собирает и не хранит ваши контакты: сообщение уйдёт, когда вы сами нажмёте "Отправить" в чате. <a href="politika.html">Политика обработки персональных данных</a></p>';

  /* ---------- Состояние расчёта (сохраняется в браузере) ---------- */
  var KEY = "ovk-calc-v1";
  var blank = function () { return { step: 1, type: null, shape: null, walls: {}, height: "", kind: null, dims: {}, items: [], kids: null, style: null, place: null, placeOther: "", comment: "", measure: false, ref: null }; };
  var st = blank();
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && typeof saved === "object") st = Object.assign(blank(), saved); } catch (e) {}
  if (st.ref && !work(st.ref)) st.ref = null;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  /* ---------- Сообщение ---------- */
  function num(v) { v = String(v || "").replace(/[^\d]/g, ""); return v ? v : ""; }
  function lines() {
    var L = [], t = type(st.type);
    L.push({ k: "hi", v: "Здравствуйте! Подготовьте, пожалуйста, расчёт в трёх ценовых категориях." });
    if (!t) { L.push({ k: "type", v: "Что нужно: выберу на сайте ↓", ph: true }); return L; }
    var what = "Что нужно: " + t.inMessage;
    if (t.id === "kitchen" && st.shape) what += ", " + t.shapes.filter(function (s) { return s.id === st.shape; })[0].label.toLowerCase();
    if (t.id === "wardrobe" && st.kind) what += ", " + t.kinds.filter(function (s) { return s.id === st.kind; })[0].label.toLowerCase();
    L.push({ k: "type", v: what + "." });
    if (t.items && st.items.length) L.push({ k: "items", v: "Состав: " + st.items.join(", ").toLowerCase() + "." });
    if (t.kidsCount && st.kids) L.push({ k: "kids", v: "Детей: " + st.kids + "." });
    var dims = [];
    if (t.id === "kitchen" && st.shape) {
      var sh = t.shapes.filter(function (s) { return s.id === st.shape; })[0];
      sh.walls.forEach(function (lab, i) { var v = num(st.walls[i]); if (v) dims.push(lab.toLowerCase() + " — " + v + " см"); });
      if (num(st.height)) dims.push("высота до потолка — " + num(st.height) + " см");
    } else if (t.dims) {
      t.dims.forEach(function (lab, i) { var v = num(st.dims[i]); if (v) dims.push(lab.toLowerCase() + " — " + v + " см"); });
    }
    if (dims.length) L.push({ k: "dims", v: "Размеры примерно: " + dims.join(", ") + "." });
    if (st.measure) L.push({ k: "measure", v: "Нужен замер." });
    if (st.style) {
      var s = C.styles.filter(function (x) { return x.id === st.style; })[0];
      if (s) L.push({ k: "style", v: s.id === "ref" ? "Стиль: пришлю фото-пример в этот чат." : s.id === "unsure" ? "Стиль: пока не знаю, нужен совет." : "Стиль: " + s.label.toLowerCase() + "." });
    }
    if (st.ref) {
      var w = work(st.ref);
      if (w) L.push({ k: "ref", v: w.vk ? "Хочу похожую на работу «" + w.title + "» с вашего сайта (пост во ВКонтакте: " + C.contacts.vk.post + w.id + ")." : "Хочу похожую на работу №" + w.no + " «" + w.title + "» с вашего сайта." });
    }
    var place = st.place === "Другой город" ? (st.placeOther.trim() || "") : st.place;
    if (place) L.push({ k: "place", v: "Где: " + place + "." });
    if (st.comment.trim()) L.push({ k: "comment", v: "Ещё важно: " + st.comment.trim() });
    return L;
  }
  function messageText() { return lines().filter(function (l) { return !l.ph; }).map(function (l) { return l.v; }).join("\n"); }

  var prevLines = {};
  function renderPreview() {
    var box = $("#preview-body"), L = lines();
    if (st.step === 4) {
      var ta = $("#msg");
      if (!ta) {
        box.innerHTML = '<label class="sr-only" for="msg">Текст сообщения, можно исправить</label><textarea id="msg" rows="9" spellcheck="true"></textarea><p class="msg-hint">Текст можно исправить перед отправкой.</p>';
        ta = $("#msg");
        ta.addEventListener("input", function () { ta.dataset.edited = "1"; });
      }
      if (!ta.dataset.edited) { ta.value = messageText(); autoSize(ta); }
      return;
    }
    box.innerHTML = L.map(function (l) {
      var changed = Object.keys(prevLines).length > 0 && prevLines[l.k] !== l.v;
      return '<p class="ml' + (l.ph ? " ph" : "") + (changed && !reduced ? " is-new" : "") + '">' + esc(l.v) + "</p>";
    }).join("");
    prevLines = {}; L.forEach(function (l) { prevLines[l.k] = l.v; });
    var mini = $("#mini-summary");
    if (mini) mini.textContent = L.slice(1).filter(function (l) { return !l.ph; }).map(function (l) { return l.v.replace(/^[^:]+:\s*/, "").replace(/\.$/, ""); }).join(" · ");
  }
  function autoSize(ta) { ta.style.height = "auto"; ta.style.height = Math.max(ta.scrollHeight + 2, 160) + "px"; }

  /* ---------- Шаги ---------- */
  var STEPS = ["Мебель", "Параметры", "Стиль и город", "Сообщение"];
  function renderSteps() {
    $("#steps").innerHTML = STEPS.map(function (s, i) {
      var n = i + 1, can = n === 1 || !!st.type;
      return '<li><button type="button" data-go="' + n + '"' + (n === st.step ? ' aria-current="step"' : "") + (can ? "" : " disabled") + '><span class="sn">' + n + "</span>" + s + "</button></li>";
    }).join("");
  }
  function chip(label, pressed, attrs, extraClass) {
    return '<button type="button" class="chip' + (extraClass ? " " + extraClass : "") + '" aria-pressed="' + (pressed ? "true" : "false") + '" ' + attrs + ">" + label + "</button>";
  }
  function field(id, label, val) {
    return '<label class="num"><span>' + esc(label) + '</span><span class="num-in"><input id="' + id + '" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" value="' + esc(val || "") + '"><span class="unit">см</span></span></label>';
  }

  function panel1() {
    var any = false;
    var h = '<h3 class="ph3">Что нужно сделать?</h3><div class="type-grid">' + C.types.map(function (t) {
      var pr = price(t.price); if (pr) any = true;
      return '<button type="button" class="type-btn" data-type="' + t.id + '" aria-pressed="' + (st.type === t.id) + '">' + ICON[t.icon] + '<span class="tb-l">' + esc(t.label) + (pr ? '<span class="tb-p">' + esc(pr) + "</span>" : "") + "</span></button>";
    }).join("") + "</div>";
    if (any && cv("цена_от.пояснение")) h += '<p class="price-note">' + esc(cv("цена_от.пояснение")) + "</p>";
    return h;
  }
  function panel2() {
    var t = type(st.type), h = "";
    if (!t) return panel1();
    if (t.id === "kitchen") {
      h += '<fieldset><legend>Форма кухни</legend><div class="shape-grid">' + t.shapes.map(function (s) {
        return '<button type="button" class="shape-btn" data-shape="' + s.id + '" aria-pressed="' + (st.shape === s.id) + '">' + variantPic(s.id) + MARK + "<span>" + s.label + "</span></button>";
      }).join("") + '</div><p class="viz-note">визуализация</p></fieldset>';
      h += '<div id="kitchen-dims">' + kitchenDims(t) + "</div>";
    } else if (t.id === "wardrobe") {
      h += '<fieldset><legend>Как будет стоять</legend><div class="shape-grid three">' + t.kinds.map(function (s) {
        return '<button type="button" class="shape-btn" data-kind="' + s.id + '" aria-pressed="' + (st.kind === s.id) + '">' + variantPic(s.id) + MARK + "<span>" + s.label + "</span></button>";
      }).join("") + '</div><p class="viz-note">визуализация</p></fieldset>';
      h += '<fieldset><legend>Примерные размеры <span class="opt">необязательно</span></legend><div class="num-grid">' + t.dims.map(function (lab, i) { return field("d" + i, lab, st.dims[i]); }).join("") + "</div></fieldset>";
    } else {
      h += '<fieldset><legend>Что нужно <span class="opt">можно несколько</span></legend><div class="chip-wrap">' + t.items.map(function (it) {
        return chip(esc(it), st.items.indexOf(it) > -1, 'data-item="' + esc(it) + '"');
      }).join("") + "</div></fieldset>";
      if (t.kidsCount) h += '<fieldset><legend>Сколько детей</legend><div class="chip-wrap">' + ["1", "2", "3"].map(function (n) { return chip(n, st.kids === n, 'data-kids="' + n + '"', "chip-n"); }).join("") + "</div></fieldset>";
      h += '<fieldset><legend>Примерные размеры <span class="opt">необязательно</span></legend><div class="num-grid">' + t.dims.map(function (lab, i) { return field("d" + i, lab, st.dims[i]); }).join("") + "</div></fieldset>";
    }
    h += '<label class="check"><input type="checkbox" id="measure"' + (st.measure ? " checked" : "") + '><span>Нужен замер</span></label>';
    h += '<div class="panel-actions"><button type="button" class="btn btn-main" data-go="3">Дальше: стиль ' + ARROW + '</button><button type="button" class="btn btn-ghost" data-shortcut>Размеров нет: нужен замер, сразу к сообщению</button></div>';
    return h;
  }
  /* поля размеров зависят от формы кухни: при смене формы обновляется только этот блок, кнопки с рендерами остаются на месте */
  function kitchenDims(t) {
    var sh = t.shapes.filter(function (s) { return s.id === st.shape; })[0];
    if (!sh) return "";
    return '<fieldset><legend>Примерные размеры <span class="opt">необязательно</span></legend><div class="num-grid">' +
      sh.walls.map(function (lab, i) { return field("w" + i, lab, st.walls[i]); }).join("") + field("hgt", t.heightLabel, st.height) + "</div></fieldset>";
  }
  function panel3() {
    var h = '<fieldset><legend>Стиль <span class="opt">необязательно</span></legend><div class="style-grid">' + C.styles.map(function (s) {
      var p = s.photo && photoById(s.photo);
      return '<button type="button" class="style-btn' + (p ? "" : " no-photo") + '" data-style="' + s.id + '" aria-pressed="' + (st.style === s.id) + '">' + (p ? img(p, "160px", "") : "") + "<span>" + esc(s.label) + "</span></button>";
    }).join("") + "</div></fieldset>";
    h += '<fieldset><legend>Где объект</legend><div class="chip-wrap">' + C.places.map(function (p) { return chip(esc(p), st.place === p, 'data-place="' + esc(p) + '"'); }).join("") + "</div>" +
      (st.place === "Другой город" ? '<label class="txt"><span>Город</span><input id="placeOther" autocomplete="address-level2" value="' + esc(st.placeOther) + '"></label>' : "") + "</fieldset>";
    h += '<label class="txt"><span>Что ещё важно <span class="opt">необязательно</span></span><textarea id="comment" rows="2" placeholder="Например: встроить посудомойку, нужен стол в цвет столешницы">' + esc(st.comment) + "</textarea></label>";
    h += '<div class="panel-actions"><button type="button" class="btn btn-main" data-go="4">Показать готовое сообщение ' + ARROW + "</button></div>";
    return h;
  }
  function cheat() {
    var rows = [];
    lines().slice(1).forEach(function (l) { if (!l.ph) { var m = l.v.match(/^([^:]+):\s*(.*)$/); if (m) rows.push([m[1], m[2].replace(/\.$/, "")]); else rows.push(["", l.v.replace(/\.$/, "")]); } });
    return '<div class="cheat" id="cheat"><p class="cheat-title">Под рукой для звонка</p><dl>' + rows.map(function (r) { return (r[0] ? "<dt>" + esc(r[0]) + "</dt>" : "<dt>Ещё</dt>") + "<dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl></div>";
  }
  function panel4() {
    var mx = C.contacts.max;
    return '<h3 class="ph3">Сообщение готово</h3><p class="p4">Отправьте его нам в удобный мессенджер или позвоните. Заявка уйдёт, когда вы сами нажмёте "Отправить" в чате.</p>' +
      '<div class="send">' +
      '<button type="button" class="btn btn-main" data-send="vk">Скопировать и открыть ВКонтакте</button>' +
      '<button type="button" class="btn btn-dark" data-send="max">' + (mx.url ? "Скопировать и открыть MAX" : "Скопировать для MAX") + "</button>" +
      '<a class="btn btn-dark" data-send="tel" href="' + C.contacts.phoneHref + '">Позвонить ' + esc(C.contacts.phoneDisplay) + "</a>" +
      '<button type="button" class="btn btn-ghost" data-send="copy">Только скопировать текст</button>' +
      "</div>" +
      '<p class="send-status" id="send-status" role="status" aria-live="polite"></p>' +
      PRIVACY + cheat() +
      '<div class="panel-actions"><button type="button" class="btn btn-ghost" data-go="2">Изменить параметры</button><button type="button" class="btn btn-ghost" data-reset>Начать заново</button></div>';
  }

  function renderPanel(focus) {
    var host = $("#step-panels");
    var html = st.step === 1 ? panel1() : st.step === 2 ? panel2() : st.step === 3 ? panel3() : panel4();
    if (st.step < 4) html += '<p class="mini"><span>В сообщении:</span> <span id="mini-summary"></span></p>';
    host.innerHTML = '<div class="panel" data-step="' + st.step + '">' + html + "</div>";
    $("#calc-app").dataset.step = st.step;
    $("#preview").dataset.step = st.step;
    renderSteps(); renderRef(); renderPreview(); bindPanel();
    if (focus) { var h = $(".panel h3, .panel legend", host); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
  }
  function go(n, focus) { st.step = n; save(); renderPanel(focus); }

  function renderRef() {
    var b = $("#ref-banner"), w = st.ref && work(st.ref);
    if (!w) { b.hidden = true; b.innerHTML = ""; return; }
    b.hidden = false;
    b.innerHTML = img(w.photos[0], "64px", "") + "<p><span>Образец</span>" + (w.vk ? "Работа из ВКонтакте \"" + esc(w.title) + "\"" : "Работа №" + w.no + " \"" + esc(w.title) + "\"") + '</p><button type="button" class="x" data-unref aria-label="Убрать образец из сообщения"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
    $("[data-unref]", b).onclick = function () { st.ref = null; save(); renderRef(); renderPreview(); syncLikes(); };
  }

  function setType(id) {
    if (st.type !== id) { st.shape = null; st.walls = {}; st.height = ""; st.kind = null; st.dims = {}; st.items = []; st.kids = null; }
    st.type = id;
  }

  function bindPanel() {
    var host = $("#step-panels");
    $$("[data-type]", host).forEach(function (b) { b.onclick = function () { setType(b.dataset.type); go(2, true); if (window.innerWidth < 1024) scrollToSteps(); }; });
    $$("[data-shape]", host).forEach(function (b) { b.onclick = function () {
      st.shape = b.dataset.shape; st.walls = {}; save();
      $$("[data-shape]", host).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      $("#kitchen-dims", host).innerHTML = kitchenDims(type(st.type));
      bindPanel(); renderPreview();
      var f = $("#w0"); if (f) f.focus({ preventScroll: true });
    }; });
    $$("[data-kind]", host).forEach(function (b) { b.onclick = function () { st.kind = b.dataset.kind; save(); $$("[data-kind]", host).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); renderPreview(); }; });
    $$("[data-item]", host).forEach(function (b) { b.onclick = function () { var i = st.items.indexOf(b.dataset.item); if (i > -1) st.items.splice(i, 1); else st.items.push(b.dataset.item); b.setAttribute("aria-pressed", i < 0); save(); renderPreview(); }; });
    $$("[data-kids]", host).forEach(function (b) { b.onclick = function () { st.kids = st.kids === b.dataset.kids ? null : b.dataset.kids; $$("[data-kids]", host).forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.kids === st.kids); }); save(); renderPreview(); }; });
    $$("[data-style]", host).forEach(function (b) { b.onclick = function () { st.style = st.style === b.dataset.style ? null : b.dataset.style; $$("[data-style]", host).forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.style === st.style); }); save(); renderPreview(); }; });
    $$("[data-place]", host).forEach(function (b) { b.onclick = function () { st.place = st.place === b.dataset.place ? null : b.dataset.place; save(); renderPanel(); if (st.place === "Другой город") $("#placeOther").focus(); }; });
    $$("input[id^=w]", host).forEach(function (f) { f.oninput = function () { st.walls[f.id.slice(1)] = f.value; save(); renderPreview(); }; });
    $$("input[id^=d]", host).forEach(function (f) { f.oninput = function () { st.dims[f.id.slice(1)] = f.value; save(); renderPreview(); }; });
    var hg = $("#hgt", host); if (hg) hg.oninput = function () { st.height = hg.value; save(); renderPreview(); };
    var po = $("#placeOther", host); if (po) po.oninput = function () { st.placeOther = po.value; save(); renderPreview(); };
    var cm = $("#comment", host); if (cm) cm.oninput = function () { st.comment = cm.value; save(); renderPreview(); };
    var ms = $("#measure", host); if (ms) ms.onchange = function () { st.measure = ms.checked; save(); renderPreview(); };
    var sc = $("[data-shortcut]", host); if (sc) sc.onclick = function () { st.measure = true; go(4, true); scrollToSteps(); };
    $$("[data-send]", host).forEach(function (b) { b.addEventListener("click", function (e) { send(b.dataset.send, e); }); });
    var rs = $("[data-reset]", host); if (rs) rs.onclick = function () { st = blank(); save(); var ta = $("#msg"); if (ta) ta.removeAttribute("data-edited"); prevLines = {}; go(1, true); syncLikes(); };
  }

  /* ---------- Отправка: копирование и переход, без имитации «заявка отправлена» ---------- */
  function currentText() { var ta = $("#msg"); return ta ? ta.value : messageText(); }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); return ok;
  }
  function status(html, el) { var s = el || $("#send-status"); if (s) { s.innerHTML = html; s.classList.remove("flash"); void s.offsetWidth; s.classList.add("flash"); s.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" }); } }
  function send(kind) {
    var text = currentText();
    if (kind === "tel") {
      $("#cheat").classList.add("is-call");
      status("Звоним на " + esc(C.contacts.phoneDisplay) + ". Параметры остаются на экране: их удобно продиктовать по телефону.");
      return;
    }
    copy(text).then(function (ok) {
      var copied = ok ? "Текст скопирован." : "Не получилось скопировать автоматически: выделите текст сообщения и скопируйте вручную.";
      if (kind === "vk") {
        window.open(C.contacts.vk.write, "_blank", "noopener");
        status(copied + " В диалоге с OVK Group 48 во ВКонтакте вставьте его и нажмите \"Отправить\".");
      } else if (kind === "max") {
        if (C.contacts.max.url) window.open(C.contacts.max.url, "_blank", "noopener");
        status(copied + (C.contacts.max.url ? " В чате MAX вставьте его и нажмите \"Отправить\"." : " Откройте MAX, найдите номер " + esc(C.contacts.max.phone) + " и вставьте текст в чат."));
      } else {
        status(copied + " Вставьте его в любой чат с нами.");
      }
    });
  }

  function scrollToCalc() { $("#raschet").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); }
  /* к шагам расчёта (минуя вводный текст): после выбора типа, «Хочу похожую», смены шага */
  function scrollToSteps() {
    var el = window.innerWidth < 1024 ? $("#steps") : $("#raschet");
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  /* ---------- Тексты из таблицы, акции, факты первого экрана ---------- */
  function applyContent() {
    $$("[data-c]").forEach(function (el) { var v = cv(el.dataset.c); if (v) el.textContent = v; });
    var pr = activePromos(), box = $("#promos");
    box.hidden = !pr.length;
    box.innerHTML = pr.map(function (p) {
      return '<div class="promo"><p class="promo-t"><span class="promo-k">Акция</span>' + esc(p.title) + "</p>" + (p.text ? '<p class="promo-x">' + esc(p.text) + "</p>" : "") +
        '<p class="promo-d">До ' + ruDate(p.until) + " включительно</p></div>";
    }).join("");
    var w = warranty(), p = payShort();
    if (!p) $$('[data-nav] a[href="#rassrochka"]').forEach(function (a) { a.remove(); });
    // гарантия в инфо-строке шапки - из таблицы. Пусто - не упоминается. В меню её нет (v3.5: гарантию в меню не дублируем)
    var hw = $("#head-warranty");
    if (w) hw.textContent = "Гарантия " + w; else hw.remove();
  }

  /* ---------- Hero ---------- */
  /* фото работы 01 стоит в index.html (v3): так браузер начинает грузить главное фото до запуска скрипта */
  function renderHero() {
    $("#hero-types").innerHTML = C.types.map(function (t) {
      return '<li><button type="button" class="chip chip-type" data-quick="' + t.id + '">' + ICON[t.icon] + esc(t.label) + "</button></li>";
    }).join("");
    $$("[data-quick]").forEach(function (b) { b.onclick = function () { setType(b.dataset.quick); go(2); scrollToSteps(); }; });
  }

  /* ---------- Работы ---------- */
  var cat = "all", showAll = false;
  function renderFilters() {
    $("#filters").innerHTML = C.categories.map(function (c) {
      var n = c.id === "all" ? WORKS.length : WORKS.filter(function (w) { return w.cat === c.id; }).length;
      return n ? chip(esc(c.label) + ' <span class="cnt">' + n + "</span>", c.id === cat, 'data-cat="' + c.id + '"', "chip-filter") : "";
    }).join("");
    $$("[data-cat]").forEach(function (b) { b.onclick = function () { cat = b.dataset.cat; showAll = false; renderFilters(); renderWorks(); }; });
  }
  /* Первый вызов сверяет карточки со статичной разметкой сборки (по id и хэшу data-h): совпавшие остаются теми же узлами,
     устаревшие и лишние удаляются, новые создаются, порядок - как в данных. Дальше (фильтры, "Показать ещё") - как раньше. */
  var hydrated = false;
  function renderWorks() {
    var list = WORKS.filter(function (w) { return cat === "all" || w.cat === cat; });
    var visible = cat === "all" && !showAll ? list.slice(0, R.FIRST) : list;
    var box = $("#work-list");
    if (!hydrated) {
      hydrated = true;
      var keep = {};
      $$(".work", box).forEach(function (el) { keep[el.id] = el; });
      var nodes = visible.map(function (w) {
        var html = R.workHtml(w), h = (html.match(/ data-h="([^"]+)"/) || [])[1], el = keep["work-" + w.no];
        if (el && el.getAttribute("data-h") === h) { delete keep["work-" + w.no]; return el; }
        var t = document.createElement("template"); t.innerHTML = html; return t.content.firstChild;
      });
      Object.keys(keep).forEach(function (k) { box.removeChild(keep[k]); });
      nodes.forEach(function (n, i) { if (box.children[i] !== n) box.insertBefore(n, box.children[i] || null); });
      box.setAttribute("data-live", "");
    } else {
      box.innerHTML = visible.map(R.workHtml).join("");
    }
    var more = $("#more-works"), rest = list.length - visible.length;
    more.hidden = rest <= 0;
    if (rest > 0) more.textContent = "Показать ещё " + rest + " " + plural(rest, "работу", "работы", "работ");
    bindLikes(); syncLikes(); bindOpen(); bindStrips();
  }
  function bindStrips() {
    $$(".strip-wrap").forEach(function (wr) {
      var sc = $(".work-strip", wr), p = $(".prev", wr), n = $(".next", wr);
      if (!p || sc._ovk) return;
      sc._ovk = 1;
      var upd = function () { p.disabled = sc.scrollLeft < 8; n.disabled = sc.scrollLeft + sc.clientWidth > sc.scrollWidth - 8; };
      p.onclick = function () { sc.scrollBy({ left: -sc.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" }); };
      n.onclick = function () { sc.scrollBy({ left: sc.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" }); };
      sc.addEventListener("scroll", upd, { passive: true }); upd();
    });
  }
  $("#more-works").onclick = function () {
    showAll = true; var y = window.scrollY; renderWorks(); window.scrollTo(0, y);
    var n = $(".work:nth-child(" + (R.FIRST + 1) + ")"); if (n) { var h = $("h3", n); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  };

  function bindLikes() {
    $$("[data-like]").forEach(function (b) {
      b.onclick = function () {
        var w = work(b.dataset.like); if (!w) return;
        st.ref = w.no; if (w.type) setType(w.type); st.step = w.type ? 2 : 1; save();
        renderPanel(); syncLikes(); scrollToSteps();
      };
    });
  }
  function syncLikes() {
    $$("[data-like]").forEach(function (b) {
      var on = st.ref === b.dataset.like;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (b.classList.contains("btn-like")) b.innerHTML = on ? CHECK + "В сообщении для расчёта" : "Хочу похожую";
    });
  }

  /* ---------- Мебель для организаций ---------- */
  function renderOrgs() {
    if (!R.orgItem(0)) $("#organizacii").hidden = true;
  }

  /* ---------- Отзывы на телефоне (v3.3): два полных отзыва, остальные по кнопке ----------
     Скрытие - CSS (.js и ширина до 720 px), поэтому до запуска скрипта ничего не прыгает. Кнопка раскрывает все отзывы,
     фокус переходит на первый открывшийся отзыв. Без JavaScript кнопки нет, видны все отзывы. */
  function reviewsMore() {
    var b = $("#reviews-more"), list = $("#review-list");
    if (!b.textContent) { b.hidden = true; return; }
    b.onclick = function () {
      list.classList.add("is-open"); b.setAttribute("aria-expanded", "true"); b.hidden = true;
      var first = list.children[R.RV_FIRST];
      if (first) { first.setAttribute("tabindex", "-1"); first.focus({ preventScroll: true }); }
    };
  }

  /* ---------- Просмотр фото ---------- */
  var lb = $("#lightbox"), lbWork = null, lbIdx = 0, lbFrom = null;
  function lbItem(key) {
    if (key.indexOf("org") === 0) return R.orgItem(+key.slice(3));
    return work(key);
  }
  function lbShow() {
    var q = P(lbWork.photos[lbIdx]), big = q.ws[q.ws.length - 1];
    var im = $("#lb-img");
    im.removeAttribute("srcset");
    im.src = q.url(big); im.width = q.w; im.height = q.h;
    var own = lbWork.photos[lbIdx][3]; // у фото организаций свой alt (что видно на фото)
    im.alt = own || (lbIdx === 0 ? lbWork.alt : lbWork.title + ", фото " + (lbIdx + 1));
    $("#lb-cap").innerHTML = (lbWork.no && !lbWork.vk ? "<span>№" + lbWork.no + "</span> " : "") + esc(lbWork.title) + " · " + (lbIdx + 1) + " / " + lbWork.photos.length;
    $("#lb-prev").hidden = $("#lb-next").hidden = lbWork.photos.length < 2;
  }
  function bindOpen() {
    $$("[data-open]").forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.open.split(":"); lbWork = lbItem(a[0]); if (!lbWork) return; lbIdx = +a[1]; lbShow();
        lbFrom = b;
        if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
      };
    });
  }
  $("#lb-close").onclick = function () { lb.close(); };
  // после закрытия просмотра фокус возвращается на фото, с которого его открыли (v3.3: явно, не полагаясь на браузер)
  lb.addEventListener("close", function () { if (lbFrom && document.contains(lbFrom)) lbFrom.focus({ preventScroll: true }); lbFrom = null; });
  $("#lb-prev").onclick = function () { lbIdx = (lbIdx - 1 + lbWork.photos.length) % lbWork.photos.length; lbShow(); };
  $("#lb-next").onclick = function () { lbIdx = (lbIdx + 1) % lbWork.photos.length; lbShow(); };
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") $("#lb-prev").click(); if (e.key === "ArrowRight") $("#lb-next").click(); });
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) (dx < 0 ? $("#lb-next") : $("#lb-prev")).click(); tx = null; });

  /* ---------- Содержательные блоки: разметка из render.js (та же, что в статичном HTML сборки) ---------- */
  function renderBlocks() {
    var SEC = R.sections();
    Object.keys(SEC).forEach(function (id) { put(document.getElementById(id), SEC[id]); });
    $("#rassrochka").hidden = !SEC["pay-cards"];
    var mb = $('button[data-ch="max"]');
    if (mb) mb.onclick = function () {
      copy(C.contacts.phoneHref.replace(/^tel:/, "")).then(function (ok) {
        status((ok ? "Номер " + esc(C.contacts.max.phone) + " скопирован." : "Номер: " + esc(C.contacts.max.phone) + ".") + " Откройте MAX, вставьте номер в поиск и напишите нам.", $("#ch-status"));
      });
    };
    var fd = $("#foot-demo");
    if (B.flavor !== "prod" && D && fd) { fd.hidden = false; if (fd.textContent !== D.label) fd.textContent = D.label; }
    bindOpen(); bindLikes();
  }

  /* ---------- v3.4: калькулятор своей рассрочки ----------
     Разметку и условия даёт render.js (только подтверждённые условия таблицы или, в демо, демонстрационные).
     Здесь - только ввод и пересчёт, всё локально: суммы и сроки никуда не отправляются и не сохраняются.
     События ловит контейнер карточек: если блок перерисуется по свежим данным таблицы, обработчики остаются.
     Результат для экранного диктора - одна фраза после паузы: ползунок и сроки объявляют себя сами, платёж не повторяется на каждом шаге. */
  function instBind() {
    var box = $("#pay-cards"); if (!box) return;
    var sum = null, liveT = null;
    function Q() { var el = $("#inst"); if (!el) return null; try { return JSON.parse(el.getAttribute("data-inst")); } catch (e) { return null; } }
    function digits(v) { return +String(v).replace(/\D/g, "").slice(0, 9) || 0; }
    function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
    function show(S, delay) {
      var el = $("#inst"), q = Q(); if (!el || !q) return;
      var r = $('input[name="inst-m"]:checked', el), n = r ? +r.value : q.m[q.m.length - 1];
      var c = R.instCalc({ down: q.d }, S, n), rng = $("#inst-range"), last = $("#inst-last");
      sum = S;
      rng.setAttribute("aria-valuetext", R.rub(S));
      rng.style.setProperty("--p", ((Math.min(Math.max(S, q.min), q.max) - q.min) / (q.max - q.min) * 100).toFixed(2) + "%");
      $("#inst-down").textContent = R.instDownText({ down: q.d }, c.down);
      $("#inst-pay").textContent = R.rub(c.pay);
      last.hidden = c.last === c.pay; $("strong", last).textContent = R.rub(c.last);
      clearTimeout(liveT);
      liveT = setTimeout(function () { $("#inst-live").textContent = "Примерный платёж " + R.rub(c.pay) + " в месяц" + (c.last !== c.pay ? ", последний " + R.rub(c.last) : ""); }, delay);
    }
    function current() { return sum || +$("#inst-range").value; }
    function commit(inp) {
      var q = Q(), el = $("#inst"); if (!q) return;
      var v = digits(inp.value); v = v ? Math.min(Math.max(v, q.min), q.max) : current();
      inp.value = group(v); inp.removeAttribute("aria-invalid"); el.classList.remove("is-out");
      $("#inst-range").value = v; show(v, 300);
    }
    box.addEventListener("input", function (e) {
      var el = $("#inst"), q = Q(); if (!el || !q || !el.contains(e.target)) return;
      if (e.target.id === "inst-range") { var v = +e.target.value; $("#inst-sum").value = group(v); $("#inst-sum").removeAttribute("aria-invalid"); el.classList.remove("is-out"); show(v, 900); }
      else if (e.target.id === "inst-sum") {
        // пока человек печатает, сумма вне пределов не считается: подсказка "от ... до ..." выделяется, результат прежний
        var s = digits(e.target.value), ok = s >= q.min && s <= q.max;
        el.classList.toggle("is-out", !!s && !ok);
        if (s && !ok) e.target.setAttribute("aria-invalid", "true"); else e.target.removeAttribute("aria-invalid");
        if (ok) { $("#inst-range").value = s; show(s, 1200); }
      }
    });
    box.addEventListener("change", function (e) {
      var el = $("#inst"); if (!el || !el.contains(e.target)) return;
      if (e.target.id === "inst-sum") commit(e.target);
      else if (e.target.name === "inst-m") show(current(), 500);
    });
    box.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "inst-sum") { e.preventDefault(); commit(e.target); } });
  }

  /* ---------- v3.4: карта в контактах ----------
     Статическая картинка Конструктора Яндекс Карт. Запрос к Яндексу - только когда человек подходит к контактам (не на старте).
     Место под картинку зарезервировано (width/height), сдвигов нет. Не загрузилась (блокировщик, нет сети, Яндекс недоступен,
     нет ответа 8 с) - вместо неё спокойная плашка со ссылкой на Яндекс Карты; адрес, "Встречи по записи" и "Маршрут" остаются в контактах текстом. */
  function mapLazy() {
    var im = $("#map-img"), box = im && im.closest(".map-box"); if (!im || !im.getAttribute("data-src")) return;
    var tm = null;
    // текст плашки - только при ошибке (в HTML его нет: поисковик не возьмёт "не загрузилась" в сниппет)
    function off() { var o = $("#map-off"); if (!o.firstChild) o.innerHTML = '<span class="map-off-t">Карта Яндекса не загрузилась</span><span class="map-off-a">' + esc(C.contacts.address) + "</span>"; box.classList.add("is-off"); }
    im.addEventListener("load", function () { clearTimeout(tm); if (im.naturalWidth < 100) { off(); return; } box.classList.remove("is-off"); box.classList.add("is-on"); });
    im.addEventListener("error", function () { clearTimeout(tm); off(); });
    function start() {
      im.src = im.getAttribute("data-src"); im.removeAttribute("data-src");
      tm = setTimeout(function () { if (!(im.complete && im.naturalWidth)) off(); }, 8000);
    }
    if (!("IntersectionObserver" in window)) { start(); return; }
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: "400px 0px" });
    io.observe($("#kontakty"));
  }

  /* v3.3: плавающей кнопки расчёта на телефоне больше нет (перекрывала кнопки первого экрана, мастер-промт запрещает липкую "Заказать").
     К расчёту ведут шапка, меню, кнопка первого экрана, "Хочу похожую" и контакты. */

  /* ---------- Проверка для владельца: ?status — когда обновлялись таблица и ВК, какие ячейки не приняты ---------- */
  function statusPanel() {
    if (!/[?&]status\b/.test(location.search)) return;
    var vk = window.OVK_VK || {};
    var when = function (s) { var d = s ? new Date(s) : null; return d && !isNaN(d) ? d.toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "ещё не было"; };
    var rej = RAW && Array.isArray(RAW.rejected) ? RAW.rejected : [];
    var el = document.createElement("section"); el.className = "status-panel"; el.setAttribute("aria-label", "Состояние обновлений");
    el.innerHTML = '<div class="wrap"><h2>Состояние обновлений</h2><dl>' +
      "<div><dt>Google Таблица</dt><dd>Последняя загрузка: " + esc(when(RAW && RAW.updated)) + (RAW && RAW.source === "defaults" ? " (пока значения по умолчанию)" : "") + "</dd></div>" +
      "<div><dt>Работы из ВК (#" + esc(vk.hashtag || "нашиработы") + ")</dt><dd>Последняя проверка: " + esc(when(vk.updated)) + ". На сайте: " + VK.length + " " + plural(VK.length, "пост", "поста", "постов") + ".</dd></div></dl>" +
      (rej.length ? '<h3>Не приняты (на сайте осталось прежнее значение)</h3><ul>' + rej.map(function (r) { return "<li><strong>" + esc(r.key) + "</strong>: " + esc(r.reason) + "</li>"; }).join("") + "</ul>" : "<p>Все ячейки таблицы приняты.</p>") +
      "</div>";
    document.body.insertBefore(el, document.body.firstChild);
  }

  /* ---------- Режим владельца (только демо) ---------- */
  /* 3D-фасады в расчёте стоят на 600-800 px ниже первого экрана, а запас ленивой загрузки браузера 1250-2500 px:
     с loading="lazy" они попадали в стартовую загрузку. Подставляем адрес, когда до картинки остаётся 300 px.
     На телефоне фигура скрыта (display: none), наблюдатель не срабатывает и картинка не грузится. */
  function lazyFig() {
    const imgs = document.querySelectorAll("img[data-srcset]");
    const set = (im) => { im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute("data-srcset"); im.removeAttribute("data-src"); };
    if (!("IntersectionObserver" in window)) { imgs.forEach(set); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); set(e.target); } }), { rootMargin: "300px 0px" });
    imgs.forEach((im) => io.observe(im));
  }

  function owner() {
    if (B.flavor === "prod" || !D) return;
    var q = new URLSearchParams(location.search);
    if (!q.has("owner") && location.hash !== "#owner") return;
    document.body.classList.add("is-owner");
    var bar = document.createElement("div");
    bar.className = "owner-bar";
    bar.innerHTML = '<div class="wrap"><p><strong>Режим владельца.</strong> Заметки объясняют, зачем каждое решение. Покупатели их не видят.</p><a href="#voprosy">Вопросы к вам (' + D.questions.length + ")</a></div>";
    document.body.insertBefore(bar, document.body.firstChild);
    $$("[data-owner]").forEach(function (sec) {
      var n = D.notes[sec.dataset.owner]; if (!n) return;
      var a = document.createElement("aside"); a.className = "owner-note";
      a.innerHTML = "<p><strong>Зачем так.</strong> " + esc(n) + "</p>";
      if (sec.classList.contains("tiers")) sec.appendChild(a); else sec.insertBefore(a, sec.firstChild);
    });
    var qs = document.createElement("section"); qs.className = "owner-q"; qs.id = "voprosy";
    qs.innerHTML = '<div class="wrap"><h2>Вопросы владельцам</h2><p>Без ответов на них сайт ничего не придумывает: неизвестное не показывается.</p><ol>' +
      D.questions.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></div>";
    $("main").appendChild(qs);
    if (location.hash === "#voprosy") qs.scrollIntoView();
  }

  /* ---------- Шапка (v3): два состояния, меню на телефоне, MAX ---------- */
  function headToast(html, el) {
    el.innerHTML = html;
    clearTimeout(el._t); el._t = setTimeout(function () { el.innerHTML = ""; }, 9000);
  }
  function maxAction(el) {
    var mx = C.contacts.max;
    if (mx.url) { window.open(mx.url, "_blank", "noopener"); return; }
    copy(C.contacts.phoneHref.replace(/^tel:/, "")).then(function (ok) {
      headToast((ok ? "Номер " + esc(mx.phone) + " скопирован." : "Номер: " + esc(mx.phone) + ".") + " Откройте MAX, вставьте номер в поиск и напишите нам.", el);
    });
  }
  /* переход к разделу: без плавной прокрутки, фокус на заголовок раздела (для клавиатуры и чтения с экрана) */
  function goTo(hash) {
    var el = $(hash); if (!el) return;
    el.scrollIntoView({ block: "start" });
    if (history.pushState) history.pushState(null, "", hash);
    var h = el.matches("h1, h2, h3") ? el : $("h2, h3", el);
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  function header() {
    var h = $("#site-head"), compact = false, ticking = false;
    // гистерезис: сжатие после 56 px, возврат ближе 16 px от верха — нет дрожания на границе
    function upd() {
      ticking = false;
      var y = window.scrollY, c = compact ? y > 16 : y > 56;
      if (c !== compact) { compact = c; h.classList.toggle("is-compact", c); }
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();

    $("[data-max]", h).onclick = function () { maxAction($("#head-status")); };

    var dlg = $("#head-menu"), btn = $("#head-menu-btn"), timer = 0;
    /* v3.5: картинки плиток грузятся только при первом открытии меню (до этого у них нет src). Повторное открытие их не трогает,
       браузер берёт из кеша. Ошибка загрузки - картинка прячется, плитка с текстом остаётся. */
    function menuImages() {
      $$("img[data-src]", dlg).forEach(function (im) {
        im.onerror = function () { im.parentNode.classList.add("is-broken"); };
        im.src = im.getAttribute("data-src"); im.removeAttribute("data-src");
      });
    }
    function open() {
      if (dlg.open) return;
      clearTimeout(timer);
      menuImages();
      document.documentElement.classList.add("menu-open");
      dlg.showModal();
      btn.setAttribute("aria-expanded", "true");
      // класс в следующем кадре: переход opacity/transform без принудительного пересчёта раскладки в обработчике
      if (reduced) dlg.classList.add("is-open");
      else requestAnimationFrame(function () { requestAnimationFrame(function () { if (dlg.open) dlg.classList.add("is-open"); }); });
    }
    function close(then) {
      if (!dlg.open) return;
      dlg.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      var done = function () {
        dlg.close(); document.documentElement.classList.remove("menu-open");
        if (then) then(); else btn.focus();
      };
      clearTimeout(timer);
      if (reduced) done(); else timer = setTimeout(done, 200);
    }
    btn.onclick = open;
    $("#head-menu-close").onclick = function () { close(); };
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    // если браузер закрыл диалог сам (повторный Escape, жест «назад»), состояние шапки всё равно синхронно
    dlg.addEventListener("close", function () { dlg.classList.remove("is-open"); document.documentElement.classList.remove("menu-open"); btn.setAttribute("aria-expanded", "false"); });
    $$(".menu-nav a", dlg).forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); var id = a.getAttribute("href"); close(function () { goTo(id); }); });
    });
    $("[data-max]", dlg).onclick = function () { maxAction($("#menu-status")); };
    var mq = window.matchMedia("(min-width: 1024px)");
    var onMq = function () { if (mq.matches && dlg.open) { clearTimeout(timer); dlg.classList.remove("is-open"); dlg.close(); document.documentElement.classList.remove("menu-open"); btn.setAttribute("aria-expanded", "false"); } };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------- Квартира «под ключ» (v3): комната → реальные работы этой категории ---------- */
  var ROOMS = { kuhnya: "kitchen", spalnya: "bedroom", prihozhaya: "hallway", detskaya: "kids" };
  var ROOM_LABEL = { kitchen: "Кухня", bedroom: "Спальня", hallway: "Прихожая", kids: "Детская" };
  function catCount(id) { return WORKS.filter(function (w) { return w.cat === id; }).length; }
  /* категория без работ не создаётся: ведём к общим работам */
  function openCat(id, byKeyboard) {
    cat = C.categories.some(function (c) { return c.id === id; }) && catCount(id) ? id : "all";
    showAll = false; renderFilters(); renderWorks();
    $("#raboty").scrollIntoView({ block: "start" });
    // фокус на включённый фильтр; рамку фокуса показываем только при работе с клавиатуры
    var b = $('[data-cat="' + cat + '"]'); if (b) b.focus({ preventScroll: true, focusVisible: !!byKeyboard });
  }
  function flat() {
    var sec = $("#kvartira"), stage = $("#flat-stage"), im = $("#flat-img"), variant = null;
    var links = $$("#flat-links [data-room]");
    var cur = null;
    function hl(room) {
      cur = room || null;
      $$("[data-room]", sec).forEach(function (el) { el.classList.toggle("is-on", !!room && el.dataset.room === room); });
      stage.classList.toggle("has-hl", !!room);
    }
    // снять подсветку может только тот, кто её включил: при переходе строка → комната «уход» со строки
    // приходит после «входа» в комнату и иначе гасил бы новую подсветку
    // после ухода мыши подсветка возвращается к строке с фокусом клавиатуры, если она есть
    var foc = null;
    function unhl(room) { if (cur === room) hl(foc); }
    links.forEach(function (a) {
      var n = catCount(a.dataset.room);
      // число опубликованных на сайте работ этой категории (из тех же данных, что и галерея: конфиг + импорт ВК)
      if (n) a.insertAdjacentHTML("beforeend", ' <span class="cnt">' + n + "</span>");
      a.insertAdjacentHTML("beforeend", '<span class="room-c">' + (n ? n + " " + plural(n, "работа", "работы", "работ") + " на сайте" : "Смотреть все работы") + "</span>" +
        '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico room-go"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');
      a.addEventListener("click", function (e) { e.preventDefault(); openCat(a.dataset.room, e.detail === 0); });
      a.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hl(a.dataset.room); });
      a.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") unhl(a.dataset.room); });
      a.addEventListener("focus", function () { foc = a.dataset.room; hl(foc); });
      a.addEventListener("blur", function () { foc = null; unhl(a.dataset.room); });
    });
    function valid(pts) {
      return Array.isArray(pts) && pts.length >= 3 && pts.every(function (p) { return Array.isArray(p) && p.length === 2 && p.every(function (v) { return typeof v === "number" && v >= 0 && v <= 1; }); });
    }
    function clear() { $$(".flat-map, .flat-tag", stage).forEach(function (el) { el.remove(); }); }
    function draw(data) {
      clear();
      var polys = "", tags = "";
      Object.keys(ROOMS).forEach(function (k) {
        var room = ROOMS[k], pts = data && data[k];
        if (!valid(pts)) return;
        var cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
        polys += '<polygon data-room="' + room + '" points="' + pts.map(function (p) { return p[0] + "," + p[1]; }).join(" ") + '" vector-effect="non-scaling-stroke"/>';
        tags += '<span class="flat-tag" data-room="' + room + '" style="left:' + (cx * 100).toFixed(2) + "%;top:" + (cy * 100).toFixed(2) + '%">' + ROOM_LABEL[room] + "</span>";
      });
      if (!polys) return;
      // многоугольники в долях картинки: viewBox 0..1 растягивается ровно на картинку, поэтому не смещаются при любом размере
      stage.insertAdjacentHTML("beforeend", '<svg class="flat-map" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + polys + "</svg>" + tags);
      $$(".flat-map polygon", stage).forEach(function (p) {
        p.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hl(p.dataset.room); });
        p.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") unhl(p.dataset.room); });
        p.addEventListener("click", function () { hl(null); openCat(p.dataset.room); });
      });
    }
    function build() {
      if (!im.currentSrc || !im.naturalWidth) return;
      var v = /kvartira_mobile/.test(im.currentSrc) ? "mobile" : "desktop";
      if (v === variant) return;
      variant = v; clear();
      if (!window.fetch) return;
      fetch(B.paths.img + "kvartira_" + v + "_rooms.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (data) { if (variant === v) draw(data); })
        .catch(function () { clear(); }); // без JSON остаются текстовые ссылки на категории
    }
    im.addEventListener("load", build);
    im.addEventListener("error", function () { clear(); variant = null; sec.classList.add("no-img"); });
    // подгрузка за ~500 px до показа: на старте канал отдан главному фото
    /* превью: первое фото первой работы категории — то, что откроется первым после перехода.
       Только на ПК (на телефоне список — чипы без картинок) и только когда блок близко: на старте не грузятся. */
    var started = false, loaded = document.readyState === "complete", mqThumb = window.matchMedia("(min-width: 1024px)");
    function thumbs() {
      if (!started || !loaded || !mqThumb.matches) return;
      links.forEach(function (a) {
        var ph = $(".room-ph", a); if (!ph || ph.firstChild) return;
        var first = WORKS.filter(function (w) { return w.cat === a.dataset.room; })[0];
        if (!first) return; // пустая категория: нейтральная плашка, чужое фото не подставляем
        ph.innerHTML = img(first.photos[0], "56px", "");
        var t = ph.firstChild; t.onerror = function () { t.remove(); ph.classList.add("is-off"); };
      });
    }
    if (mqThumb.addEventListener) mqThumb.addEventListener("change", thumbs); else if (mqThumb.addListener) mqThumb.addListener(thumbs);
    // превью — после загрузки страницы и когда сам список подходит к экрану (не в стартовом трафике)
    if (!loaded) window.addEventListener("load", function () { loaded = true; thumbs(); });
    if ("IntersectionObserver" in window) {
      var ioT = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { ioT.disconnect(); started = true; thumbs(); } }, { rootMargin: "150px 0px" });
      ioT.observe($("#flat-links"));
    } else started = true;
    function start() {
      var srcEl = $("source[data-srcset]", stage);
      if (srcEl) { srcEl.srcset = srcEl.dataset.srcset; srcEl.removeAttribute("data-srcset"); }
      if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute("data-src"); }
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: "500px 0px" });
      io.observe(stage);
    } else start();
  }

  /* ---------- Старт ---------- */
  $$("[data-start]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); if (st.step === 4 && !st.type) st.step = 1; scrollToCalc(); }); });
  $("#steps").addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b && !b.disabled) go(+b.dataset.go, true); });
  $("#step-panels").addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) { go(+b.dataset.go, true); if (window.innerWidth < 1024) scrollToSteps(); } });

  if (st.step > 1 && !st.type) st.step = 1;
  // если скрипт упал на старте, снимаем класс js: тогда видно всё статичное содержимое, включая работы после пятой
  try { lazyFig(); renderBlocks(); instBind(); mapLazy(); applyContent(); renderHero(); renderOrgs(); reviewsMore(); renderFilters(); renderWorks(); renderPanel(); header(); flat(); statusPanel(); owner(); }
  catch (e) { document.documentElement.classList.remove("js"); throw e; }
  document.documentElement.classList.add("js-ready");
})();
