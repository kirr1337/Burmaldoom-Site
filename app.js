/* ===========================================================
   BURMALDOOM — поведение страницы.
   Задача файла: переключатель RU/EN и вежливая заглушка для ссылок,
   которые ещё не заполнены (Discord, Telegram).
   Никаких зависимостей: всё на ванильном DOM.
   =========================================================== */

(function () {
  "use strict";

  var html = document.documentElement;
  var switchBtn = document.getElementById("lang-switch");

  // Текст, который нельзя переключить классом в разметке: <title> и meta.
  var META = {
    ru: {
      title: "BURMALDOOM — ПвП-шутер с динамическим светом",
      description:
        "BURMALDOOM — бесплатный ПвП-шутер на своём движке: динамическое солнце и тени, карты на Lua, сервер до 32 игроков. Windows, Linux, macOS.",
      button: "EN"
    },
    en: {
      title: "BURMALDOOM — a PvP shooter with dynamic lighting",
      description:
        "BURMALDOOM is a free PvP shooter on a custom engine: moving sun and real-time shadows, maps scripted in Lua, servers up to 32 players. Windows, Linux, macOS.",
      button: "RU"
    }
  };

  var TOAST = {
    ru: "Ссылка появится к релизу",
    en: "Link coming soon"
  };

  function applyLanguage(lang, remember) {
    if (!META[lang]) lang = "ru";

    html.setAttribute("data-lang", lang);
    html.setAttribute("lang", lang);
    document.title = META[lang].title;

    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", META[lang].description);

    if (switchBtn) {
      switchBtn.textContent = META[lang].button;
      switchBtn.setAttribute("aria-label", lang === "ru" ? "Switch to English" : "Переключить на русский");
    }

    if (remember) {
      try {
        localStorage.setItem("burmaldoom-lang", lang);
      } catch (e) {
        /* приватный режим — просто не запоминаем */
      }
    }
  }

  function initialLanguage() {
    var saved = null;
    try {
      saved = localStorage.getItem("burmaldoom-lang");
    } catch (e) {}
    if (saved === "ru" || saved === "en") return saved;

    // По умолчанию — русский: аудитория ВК/Telegram, английский по кнопке.
    var nav = (navigator.language || "ru").toLowerCase();
    return nav.indexOf("ru") === 0 ? "ru" : "en";
  }

  applyLanguage(initialLanguage(), false);

  if (switchBtn) {
    switchBtn.addEventListener("click", function () {
      var next = html.getAttribute("data-lang") === "ru" ? "en" : "ru";
      applyLanguage(next, true);
    });
  }

  // ---- заглушки для ещё не заполненных ссылок ----
  var toastTimer = null;

  function showToast(message) {
    var toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("toast-visible");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("toast-visible");
    }, 2600);
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("[data-placeholder]");
    if (!link) return;

    var href = link.getAttribute("href");
    if (href && href !== "#" && href !== "") return; // ссылку уже вписали — ведём себя как обычно

    event.preventDefault();
    showToast(TOAST[html.getAttribute("data-lang")] || TOAST.ru);
  });
})();
