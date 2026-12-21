(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const stack = document.querySelector(".stack");
  const panels = [...stack.querySelectorAll(".panel")];
  const header = document.querySelector(".header");
  const hero = document.querySelector(".hero");
  const rewards = document.querySelector(".rewards");
  const orbit = document.querySelector(".reward-orbit");
  const rewardCopy = document.querySelector(".reward-copy");
  const objects = [...orbit.querySelectorAll("img")];
  const waves = Object.fromEntries([...document.querySelectorAll("[data-wave]")].map((svg) => [svg.dataset.wave, svg.querySelector("path")]));
  const initialPaths = Object.values(waves).map((path) => path.getAttribute("d"));
  const observed = [...document.querySelectorAll("[data-reveal], [data-quotes], [data-qr]")];
  const animated = new Set();
  let revealObserver;
  let sceneObserver;
  let frame = 0;
  let lastTime = 0;
  let orbitPhase = 0;
  let radius = 0;
  let orbitBack = 0;
  let orbitFront = 0;

  function measure() {
    const headerHeight = header.offsetHeight;
    root.style.setProperty("--header", `${headerHeight}px`);
    for (const panel of panels) {
      // Tall panels scroll through first, then hold their bottom as the next card slides over them.
      panel.style.setProperty("--pin", `${Math.min(headerHeight, window.innerHeight - panel.offsetHeight)}px`);
    }
    radius = orbit.clientWidth * (orbit.clientWidth < 700 ? 0.32 : 0.25);
    orbitBack = rewardCopy.offsetTop + rewardCopy.offsetHeight / 2 - orbit.offsetTop;
    orbitFront = orbit.clientHeight * 0.69;
  }

  function render(time) {
    frame = 0;
    const waveOffset = Math.min(7, window.scrollY / 130);
    if (animated.has(hero)) {
      const sway = Math.sin(time / 1600) * 4 + waveOffset;
      waves.hero.setAttribute("d", `M0 ${55+sway}C185 ${205-sway} 415 ${132+sway} 690 ${63-sway}S1220 ${-33+sway} 1440 ${47-sway}V150H0Z`);
    }
    if (animated.has(rewards)) {
      const sway = Math.sin(time / 2200 + window.scrollY / 520) * 7;
      waves.upper.setAttribute("d", `M0 0H1440V${152+sway}C1240 ${40-sway} 965 ${97+sway} 720 ${78-sway}S165 ${173+sway} 0 ${6-sway}Z`);
      waves.lower.setAttribute("d", `M0 ${15-sway}C180 ${138+sway} 505 ${119-sway} 714 ${119+sway}S1230 ${98-sway} 1440 ${162+sway}V170H0Z`);
      if (lastTime) orbitPhase += Math.min(50, time - lastTime) * (2 * Math.PI / 17000);
      lastTime = time;
      for (const [index, item] of objects.entries()) {
        const angle = orbitPhase + index * 2 * Math.PI / 3;
        const depth = (Math.cos(angle) + 1) / 2;
        item.style.left = "50%";
        item.style.top = "0";
        item.style.width = "clamp(110px, 22vw, 385px)";
        const mobile = orbit.clientWidth < 700;
        const scale = 0.33 + depth * (mobile ? 1.15 : 0.67);
        const vertical = orbitBack + (orbitFront - orbitBack) * depth;
        item.style.transform = `translate(-50%, -50%) translate(${Math.sin(angle) * radius}px,${vertical}px) scale(${scale})`;
        item.style.zIndex = String(Math.round(depth * 100));
      }
    } else {
      lastTime = 0;
    }
    if (animated.size) frame = requestAnimationFrame(render);
  }

  function configure() {
    revealObserver?.disconnect();
    sceneObserver?.disconnect();
    animated.clear();
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    const active = !reduced.matches && "IntersectionObserver" in window;
    root.classList.toggle("motion", active);
    stack.classList.toggle("is-pinned", active);
    measure();
    if (!active) {
      Object.values(waves).forEach((path, index) => path.setAttribute("d", initialPaths[index]));
      objects.forEach((item) => item.removeAttribute("style"));
      return;
    }
    revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add(entry.target.hasAttribute("data-qr") ? "playing" : "shown");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.14 });
    observed.forEach((element) => revealObserver.observe(element));
    sceneObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) animated.add(entry.target);
        else animated.delete(entry.target);
      }
      if (!frame && animated.size) frame = requestAnimationFrame(render);
    });
    [hero, rewards].forEach((element) => sceneObserver.observe(element));
  }

  configure();
  reduced.addEventListener("change", configure);
  if ("ResizeObserver" in window) {
    const resize = new ResizeObserver(measure);
    [header, orbit, rewardCopy, ...panels].forEach((element) => resize.observe(element));
  } else window.addEventListener("resize", measure, { passive: true });

  window.addEventListener("pageshow", () => {
    if (location.hash) document.querySelector(`#${CSS.escape(location.hash.slice(1))}`)?.scrollIntoView();
  });
})();
