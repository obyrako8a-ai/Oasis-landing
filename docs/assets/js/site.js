(() => {
  const header = document.querySelector(".header");
  const menu = document.querySelector(".menu-button");
  const navigation = document.querySelector(".navigation");

  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }

  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.querySelector(".header-logo").addEventListener("click", () => setMenu(false));
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });

  function updateHeader() {
    header.classList.toggle("scrolled", window.scrollY > 24);
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const desktopHover = window.matchMedia("(hover: hover)");
  for (const card of document.querySelectorAll(".flip")) {
    function syncCard() {
      const expanded = card.classList.contains("is-flipped") || (desktopHover.matches && card.matches(":hover"));
      card.setAttribute("aria-expanded", String(expanded));
      document.getElementById(card.getAttribute("aria-controls")).setAttribute("aria-hidden", String(!expanded));
    }

    syncCard();
    card.addEventListener("click", () => {
      card.classList.toggle("is-flipped");
      syncCard();
    });
    card.addEventListener("pointerenter", syncCard);
    card.addEventListener("pointerleave", syncCard);
  }

  const form = document.querySelector(".signup");
  const email = form.querySelector("#email");
  const consent = form.querySelector("[name=consent]");
  const submit = form.querySelector("button");
  const status = form.querySelector(".form-status");
  let sending = false;

  function enableSubmit() {
    submit.disabled = sending;
  }

  form.addEventListener("input", () => {
    if (!sending) status.textContent = "";
    enableSubmit();
  });

  enableSubmit();
  window.addEventListener("pageshow", enableSubmit);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;

    if (!form.checkValidity()) {
      submit.classList.remove("is-shaking");
      void submit.offsetWidth;
      submit.classList.add("is-shaking");
      form.reportValidity();
      return;
    }

    const endpoint = form.dataset.endpoint.trim();
    if (!endpoint) {
      status.textContent = "Чтобы отправить заявку, открой страницу через сервер «Оазиса».";
      return;
    }

    sending = true;
    enableSubmit();
    status.textContent = "Отправляем заявку…";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email.value.trim(), consent: consent.checked }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || result.ok === false || result.errors?.length) {
  throw new Error("Signup failed");
}

      form.reset();
      if (decision === "accept" && metrikaLoaded) {
  window.ym?.(Number(counter), "reachGoal", "signup_success");
}
      status.textContent = "Спасибо за заявку! Мы сообщим тебе о запуске «Оазиса».";
    } catch {
      status.textContent = "Заявку не удалось отправить. Попробуй ещё раз.";
    } finally {
      sending = false;
      enableSubmit();
    }
  });

  const cookie = document.querySelector(".cookie");
  const settings = document.querySelector("[data-cookie-settings]");
  const key = "oasis.analytics.v2";
  const counter = document.documentElement.dataset.metrikaId;
  let decision;
  let metrikaLoaded = false;
  let restoreFocus = false;

  try {
    decision = localStorage.getItem(key);
  } catch {
    decision = null;
  }

  function loadMetrika() {
    if (metrikaLoaded || decision !== "accept" || !/^\d+$/.test(counter)) return;

    metrikaLoaded = true;
    window.ym = window.ym || function (...args) {
      (window.ym.a ||= []).push(args);
    };
    window.ym.l = Date.now();

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counter}`;
    script.addEventListener("error", () => {
      metrikaLoaded = false;
      script.remove();
    }, { once: true });
    document.head.append(script);

    window.ym(Number(counter), "init", {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: "dataLayer",
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce: true,
      trackLinks: true,
    });
  }

  if (!/^\d+$/.test(counter)) {
    const note = document.createElement("p");
    note.textContent = "В этой версии аналитика не подключена.";
    cookie.querySelector(".cookie-actions").before(note);
  }

  cookie.hidden = ["accept", "reject", "dismiss"].includes(decision);
  loadMetrika();

  settings.addEventListener("click", () => {
    restoreFocus = true;
    cookie.hidden = false;
    cookie.querySelector(".cookie-close").focus();
  });

  function choose(action) {
    const wasTracking = metrikaLoaded;

    if (!(action === "dismiss" && decision)) {
      decision = action;
      try {
        localStorage.setItem(key, decision);
      } catch {
        // Выбор действует до закрытия страницы.
      }
    }

    cookie.hidden = true;
    if (restoreFocus) settings.focus();
    restoreFocus = false;

    if (action === "reject" && wasTracking) {
      window.ym?.(Number(counter), "destruct");
      location.reload();
    } else {
      loadMetrika();
    }
  }

  cookie.addEventListener("click", (event) => {
    const control = event.target.closest("[data-choice]");
    if (control) choose(control.dataset.choice);
  });

  window.addEventListener("storage", (event) => {
    if (event.key === key && event.newValue !== decision) location.reload();
  });
})();