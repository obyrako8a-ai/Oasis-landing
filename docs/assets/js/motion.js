(() => {
  const pageStyles = document.createElement("style");
  pageStyles.textContent = `
    .hero {
      --photo-edge: polygon(0 0, 100% 0, 100% 91%, 75% 98%, 50% 91%, 25% 80%, 0 91%);
      background: #fff;
    }

    .hero .hero-image, .hero::after {
      clip-path: var(--photo-edge);
    }

    .hero .hero-wave { display: none; }

    .hero + .problem {
      margin-top: 0;
      padding-top: clamp(92px, 8vw, 150px);
    }

    .problems img {
      width: 82%;
      height: clamp(86px, 16.5vw, 330px);
      margin-inline: auto;
      animation: levitate 5.2s ease-in-out infinite;
    }

    .problems li:nth-child(2) img { animation-delay: -1.7s; }
    .problems li:nth-child(3) img { animation-delay: -3.4s; }

    .conditions .features li {
      --glow-x: 50%;
      --glow-y: 105%;
      --glow-width: 90%;
      --glow-height: 90%;
    }

    .conditions .features li:nth-child(n) {
      background: radial-gradient(
        ellipse var(--glow-width) var(--glow-height) at var(--glow-x) var(--glow-y),
        #cdf6d2 8%, #dbf5e1 35%, #e7f3fa 65%, #e5f2fb 82%
      );
    }

    .conditions .features li:nth-child(1),
    .conditions .features li:nth-child(4) { --glow-x: 96%; }

    .conditions .features li:nth-child(3),
    .conditions .features li:nth-child(6) { --glow-x: 4%; }

    .conditions .features li:nth-child(n+4) { --glow-y: -5%; }

    .rewards { background: transparent; }

    .rewards::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 0;
      background: var(--wash);
      clip-path: var(--rewards-edge, inset(0));
      pointer-events: none;
    }

    .rewards .reward-wave { display: none; }

    .quotes li > img {
      display: block;
      flex: 0 0 auto;
      width: clamp(32px, 4vw, 48px);
      height: auto;
      aspect-ratio: 1;
    }

    .motion [data-quotes] li:nth-child(n) {
      opacity: 1;
      translate: none;
      transition: none;
    }

    .motion [data-quotes] blockquote {
      transition: opacity .88s ease, translate .95s cubic-bezier(.21, .72, .28, 1);
    }

    .motion [data-quotes]:not(.shown) blockquote {
      opacity: 0;
      translate: 0 18px;
    }

    .motion [data-quotes].shown blockquote {
      transition-delay: calc(var(--order, 0) * 260ms);
    }

    .qr-demo .phone-screen,
    .qr-demo .phone::before {
      inset: 3% 6% 0;
      border-radius: 15% 15% 0 0;
    }

    .qr-demo .phone-screen {
      width: 88%;
      height: 97%;
      object-position: center top;
    }

    .footer .footer-nav {
      display: flex;
      flex-direction: column;
      gap: 7px;
      grid-column: auto;
      grid-row: auto;
    }

    .footer .socials {
      display: flex;
      flex-wrap: nowrap;
      gap: clamp(5px, 1vw, 12px);
    }

    @media (min-width: 901px) 
    .conditions .features li {
  padding-block: calc(clamp(18px, 2vw, 42px) + 18px);
}
    {
      .footer .footer-grid {
        grid-template-columns: repeat(4, max-content);
        justify-content: space-between;
      }

      .footer .footer-legal { grid-column: 4; }
      .footer .socials img { width: 29px; height: 29px; }
      .footer .socials a { min-width: 38px; min-height: 38px; }
    }

    @media (max-width: 700px) {
      .footer .footer-grid {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 20px 12px;
      }

      .footer .logo { grid-column: 1 / -1; grid-row: 1; }
      .footer .footer-nav { grid-column: 1; grid-row: 2; }
      .footer .footer-legal { grid-column: 2; grid-row: 2; overflow-wrap: anywhere; }
      .footer .footer-author { grid-column: 1; grid-row: 3; align-self: center; }

      .footer .socials {
        grid-column: 2;
        grid-row: 3;
        justify-content: space-between;
        gap: 4px;
      }

      .footer .socials a { min-width: 24px; min-height: 32px; }
      .footer .socials img { width: 21px; height: 21px; }

      .conditions .features {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        max-width: 1080px;
      }

      .conditions .features li {
  min-height: 188px;
  justify-content: center;
}

      .conditions .features li:nth-child(n) {
        background: linear-gradient(115deg, #dceffa 10%, #e4f4ed 50%, #d2f3d7 90%);
      }

      .motion .conditions .features li[data-reveal]:not(.shown) {
        opacity: 0;
        translate: -22px 0;
      }

      .motion .conditions .features li[data-reveal].shown:nth-child(even) {
        transition-delay: .18s;
      }

      .solution .lens,
      .solution .funnel { display: none; }

      .trust-grid article:nth-child(2) .flip-front img {
        object-position: center 12%;
      }

      .trust-grid .flip-back {
  font-size: 16px;
  line-height: 1.48;
}

      .solution .scenario.reverse .scenario-photo {
        object-position: center 38%;
      }

      .hero { padding-bottom: clamp(94px, 22vw, 122px); }
      .hero + .problem { padding-top: clamp(74px, 15vw, 100px); }
      .problems img { height: clamp(60px, 19vw, 118px); }

      .rewards { min-height: 580px; }
      .reward-orbit img { width: clamp(84px, 29vw, 134px); }
      .reward-orbit img:nth-child(2),
      .reward-orbit img:nth-child(3) { width: clamp(32px, 13vw, 60px); }

    }
  `;
  document.head.append(pageStyles);

  const navigation = document.querySelector(".navigation");
  const problemLink = navigation.querySelector('[href="#problem"]');
  const trustLink = navigation.querySelector('[href="#trust"]');
  const rewardsLink = navigation.querySelector('[href="#rewards"]');
  problemLink.textContent = "Проблема";
  rewardsLink.before(trustLink);

  const footerNav = document.querySelector(".footer-nav");
  const footerLinks = [...navigation.querySelectorAll("a:not(.nav-cta)")];
  footerNav.replaceChildren(...footerLinks.map((link) => link.cloneNode(true)));

  const problemList = document.querySelector(".problems");
  problemList.setAttribute("data-reveal", "");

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
  const observed = [...document.querySelectorAll("[data-reveal], [data-quotes], [data-qr]")];
  const animated = new Set();

  let revealObserver;
  let sceneObserver;
  let frame = 0;
  let lastTime = 0;
  let orbitClock = 0;
  let radius = 0;
  let orbitBack = 0;
  let orbitFront = 0;

  function measure() {
    const headerHeight = header.offsetHeight;
    root.style.setProperty("--header", `${headerHeight}px`);

    for (const panel of panels) {
      const pin = Math.min(headerHeight, window.innerHeight - panel.offsetHeight);
      panel.style.setProperty("--pin", `${pin}px`);
    }

    radius = orbit.clientWidth * (window.matchMedia("(max-width: 700px)").matches ? 0.32 : 0.31);
    orbitBack = rewardCopy.offsetTop + rewardCopy.offsetHeight / 2 - orbit.offsetTop;
    orbitFront = orbit.clientHeight * 0.54;
  }

  function wavePoints(start, end, baseline, amplitude, phase) {
    const points = [];
    const direction = start < end ? 1 : -1;

    for (let index = start; index !== end + direction; index += direction) {
      const position = index / 64;
      const edge = baseline + Math.sin(position * 2 * Math.PI + phase) * amplitude;
      points.push(`${(position * 100).toFixed(3)}% ${edge.toFixed(3)}%`);
    }

    return points;
  }

  function drawPhotoEdge(phase) {
    const mobile = window.matchMedia("(max-width: 700px)").matches;
    const amplitude = mobile ? 3.5 : 10;
    const baseline = mobile ? 95.5 : 89;
    const points = ["0% 0%", "100% 0%", ...wavePoints(64, 0, baseline, amplitude, phase)];
    hero.style.setProperty("--photo-edge", `polygon(${points.join(", ")})`);
  }

  function drawRewardsEdges(phase) {
    const amplitude = rewards.clientWidth < 700 ? 3.5 : 6;
    const top = wavePoints(0, 64, amplitude + 1, amplitude, phase);
    const bottom = wavePoints(64, 0, 99 - amplitude, amplitude, phase + Math.PI / 2);
    rewards.style.setProperty("--rewards-edge", `polygon(${[...top, ...bottom].join(", ")})`);
  }

  function render(time) {
    frame = 0;
    const phase = time / 970 + window.scrollY / 420;

    if (animated.has(hero)) drawPhotoEdge(phase);

    if (animated.has(rewards)) {
      drawRewardsEdges(phase);

      if (lastTime) orbitClock += Math.min(50, time - lastTime);

      const cycle = 3150;
      const lap = Math.floor(orbitClock / cycle);
      const progress = Math.max(0, (orbitClock % cycle - 1000) / 2150);
      const eased = progress * progress * (3 - 2 * progress);
      const orbitPhase = (lap % 3 + eased) * 2 * Math.PI / 3;
      lastTime = time;

      const mobile = window.matchMedia("(max-width: 700px)").matches;

      for (const [index, item] of objects.entries()) {
        const angle = orbitPhase + index * 2 * Math.PI / 3;
        const depth = (Math.cos(angle) + 1) / 2;

        item.style.left = "50%";
        item.style.top = "0";
        item.style.width = mobile
          ? "clamp(84px, 29vw, 134px)"
          : "clamp(110px, 22vw, 385px)";

        const scale = 0.33 + depth * 0.67;
        const horizontal = Math.sin(angle) * radius;
        const vertical = orbitBack + (orbitFront - orbitBack) * depth;

        item.style.transform = `translate(-50%, -50%) translate(${horizontal}px, ${vertical}px) scale(${scale})`;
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
    drawPhotoEdge(0.35);
    drawRewardsEdges(0.35);

    if (!active) {
      objects.forEach((item) => item.removeAttribute("style"));
      return;
    }

    revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        const className = entry.target.hasAttribute("data-qr") ? "playing" : "shown";
        entry.target.classList.add(className);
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
  } else {
    window.addEventListener("resize", measure, { passive: true });
  }

  window.addEventListener("pageshow", () => {
    if (location.hash) {
      document.querySelector(`#${CSS.escape(location.hash.slice(1))}`)?.scrollIntoView();
    }
  });
})();