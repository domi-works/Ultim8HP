// Gemensam sidhuvud, sidfot, meny, nedräkning och Klaviyo för alla sidor.
(function () {
  const CFG = window.SITE_CONFIG || {};

  // Menyn i sidhuvudet. Loggan till vänster leder till startsidan.
  const NAV = [
    { href: "about.html", label: "About Ultim8HP", page: "about" },
    { href: "working-principle.html", label: "Working principle", page: "principle" },
    { href: "exploded-view.html", label: "Exploded view", page: "exploded" },
    { href: "variants.html", label: "Available variants", page: "variants" },
    { href: "tccc.html", label: "Torque converters", page: "tccc" },
    { href: "tc-add-ons.html", label: "TC add-ons", page: "tc" },
  ];

  const ICONS = {
    instagram:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor"/></svg>',
    facebook:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.98 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3.3 9h3.4v11.5H3.3zM9 9h3.3v1.6h.05c.46-.86 1.6-1.77 3.28-1.77 3.5 0 4.15 2.3 4.15 5.3v6.37h-3.4v-5.65c0-1.35-.03-3.08-1.88-3.08-1.88 0-2.17 1.47-2.17 2.98v5.75H9z"/></svg>',
  };

  const current = document.body.dataset.page;

  function socialLinks() {
    return Object.entries(CFG.social || {})
      .map(
        ([name, url]) =>
          `<a class="social" href="${url}" target="_blank" rel="noopener" aria-label="${name}">${ICONS[name] || name}</a>`
      )
      .join("");
  }

  function renderHeader() {
    const el = document.getElementById("site-header");
    if (!el) return;
    el.className = "site-header";
    el.innerHTML = `
      <div class="wrap header-inner">
        <a class="brand" href="index.html" aria-label="Ultim8HP home">
          <span class="brand-mark">ULTIM8HP</span>
          <span class="brand-sub">by DomiWorks</span>
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>
        <nav id="site-nav" class="site-nav" aria-label="Main">
          ${NAV.map(
            (n) =>
              `<a href="${n.href}"${n.page === current ? ' aria-current="page"' : ""}>${n.label}</a>`
          ).join("")}
          <div class="nav-social">${socialLinks()}</div>
        </nav>
      </div>`;

    const toggle = el.querySelector(".nav-toggle");
    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    const onScroll = () => el.classList.toggle("is-scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    el.className = "site-footer";
    const year = new Date().getFullYear();
    el.innerHTML = `
      <section class="signup wrap" id="signup">
        <div class="signup-form">
          <!-- Rubrik, text och knapp kommer från formuläret i Klaviyo. -->
          <div class="klaviyo-form-${CFG.klaviyo?.formId || ""}"></div>
          <noscript><p class="muted">Enable JavaScript to sign up for the newsletter.</p></noscript>
        </div>
      </section>
      <div class="footer-bottom">
        <div class="wrap footer-inner">
          <address class="footer-address">
            <strong>DomiWorks Engineering AB</strong>
            Hjärtlandavägen 23<br>576 33 Sävsjö<br>Sweden
          </address>
          <div class="footer-legal">
            <p>ULTIM8HP is a trademark owned by DomiWorks Engineering AB</p>
            <p>&copy; ${year} DomiWorks Engineering AB. All rights reserved.</p>
          </div>
          <div class="footer-social">${socialLinks()}</div>
        </div>
      </div>`;
  }

  function loadKlaviyo() {
    const id = CFG.klaviyo?.companyId;
    if (!id) return;
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://static.klaviyo.com/onsite/js/${encodeURIComponent(id)}/klaviyo.js`;
    document.head.appendChild(s);
  }

  // Klaviyo ritar bara ut formuläret för besökare som ska se det. Visa
  // signup-ytan och "Get notified"-knapparna först när det finns ett formulär.
  function watchSignup() {
    const box = document.querySelector(`.klaviyo-form-${CFG.klaviyo?.formId || "none"}`);
    if (!box) return;
    // Sätts bara på, aldrig av: efter "Sign me up" byter Klaviyo formuläret mot
    // ett tack-meddelande, och det ska synas kvar.
    const check = () => {
      if (box.querySelector("form, input, button")) document.body.classList.add("has-signup");
    };
    new MutationObserver(check).observe(box, { childList: true, subtree: true });
    check();
  }

  function startCountdowns() {
    document.querySelectorAll("[data-countdown]").forEach((root) => {
      const target = new Date(CFG.launchDate).getTime();
      if (isNaN(target)) {
        root.hidden = true;
        return;
      }
      const units = [
        ["days", 86400],
        ["hours", 3600],
        ["minutes", 60],
        ["seconds", 1],
      ];
      root.innerHTML = units
        .map(
          ([u]) =>
            `<div class="cd-cell"><span class="cd-num" data-unit="${u}">00</span><span class="cd-label">${u}</span></div>`
        )
        .join("");
      const nums = Object.fromEntries(
        units.map(([u]) => [u, root.querySelector(`[data-unit="${u}"]`)])
      );

      const tick = () => {
        let left = Math.max(0, Math.floor((target - Date.now()) / 1000));
        if (left === 0) {
          // Nedräkningen står kvar på 00 överallt; texten läggs under den.
          for (const [u] of units) nums[u].textContent = "00";
          if (CFG.launchedText && !root.nextElementSibling?.classList.contains("cd-done")) {
            root.insertAdjacentHTML("afterend", `<p class="cd-done">${CFG.launchedText}</p>`);
          }
          clearInterval(timer);
          return;
        }
        for (const [u, sec] of units) {
          const v = Math.floor(left / sec);
          left -= v * sec;
          nums[u].textContent = String(v).padStart(2, "0");
        }
      };
      const timer = setInterval(tick, 1000);
      tick();
    });
  }

  function revealOnScroll() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((i) => i.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    items.forEach((i) => io.observe(i));
  }

  renderHeader();
  renderFooter();
  startCountdowns();
  watchSignup();
  loadKlaviyo();
  // Sidor som bygger innehåll med JS anropar window.reveal() när de är klara.
  window.reveal = revealOnScroll;
  revealOnScroll();
})();
