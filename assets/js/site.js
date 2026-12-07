// Gemensam sidhuvud, sidfot, meny, nedräkning och Klaviyo för alla sidor.
(function () {
  const CFG = window.SITE_CONFIG || {};

  // Menyn i sidhuvudet. Loggan till vänster leder till startsidan.
  // Ett menyval med "children" blir en rullgardin.
  const NAV = [
    { href: "about.html", label: "About Ultim8HP", page: "about" },
    { href: "variants.html", label: "Bellhousings", page: "variants" },
    { href: "u8core.html", label: "U8 Core", page: "u8core" },
    {
      label: "Tech info",
      children: [
        { href: "exploded-view.html", label: "Exploded view", page: "exploded" },
        { href: "working-principle.html", label: "Working principle", page: "principle" },
        { href: "tccc.html", label: "Torque converters", page: "tccc" },
        { href: "tc-add-ons.html", label: "TC add-ons", page: "tc" },
        { href: "billet-hybrid-cast.html", label: "Billet hybrid cast", page: "billet" },
      ],
    },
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
          <a class="nav-home" href="index.html"${current === "home" ? ' aria-current="page"' : ""}>Ultim8HP</a>
          ${NAV.map(navItem).join("")}
          <div class="nav-social">${socialLinks()}</div>
        </nav>
        ${CFG.shopUrl ? `<a class="btn-shop" href="${CFG.shopUrl}">Shop Ultim8HP</a>` : ""}
      </div>`;

    const toggle = el.querySelector(".nav-toggle");
    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    // Rullgardinen öppnas med hovring på dator och med klick/tangentbord överallt.
    el.querySelectorAll(".nav-group").forEach((group) => {
      const btn = group.querySelector(".nav-group-btn");
      const setOpen = (open) => {
        group.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      };
      btn.addEventListener("click", () => setOpen(!group.classList.contains("is-open")));
      group.addEventListener("focusout", (e) => {
        if (!group.contains(e.relatedTarget)) setOpen(false);
      });
      group.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          setOpen(false);
          btn.focus();
        }
      });
    });
    document.addEventListener("click", (e) => {
      el.querySelectorAll(".nav-group.is-open").forEach((g) => {
        if (!g.contains(e.target)) {
          g.classList.remove("is-open");
          g.querySelector(".nav-group-btn").setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  function navLink(n) {
    return `<a href="${n.href}"${n.page === current ? ' aria-current="page"' : ""}>${n.label}</a>`;
  }

  function navItem(n) {
    if (!n.children) return navLink(n);
    const active = n.children.some((c) => c.page === current);
    return `
      <div class="nav-group${active ? " is-active" : ""}">
        <button class="nav-group-btn" type="button" aria-expanded="false">${n.label}</button>
        <div class="nav-sub">${n.children.map(navLink).join("")}</div>
      </div>`;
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

  // Breda tabeller: dra i sidled med musen (som med fingret i mobilen) i stället
  // för att leta upp scrollisten längst ner. En liten hint visas när det går.
  function dragTables() {
    document.querySelectorAll(".table-wrap").forEach((wrap) => {
      const hint = document.createElement("p");
      hint.className = "drag-hint";
      hint.textContent = "Drag sideways to see all columns";
      wrap.before(hint);

      const update = () => {
        const can = wrap.scrollWidth > wrap.clientWidth + 1;
        wrap.classList.toggle("can-drag", can);
        hint.hidden = !can;
      };
      update();
      window.addEventListener("resize", update);
      if (window.ResizeObserver) new ResizeObserver(update).observe(wrap);

      let down = false;
      let moved = false;
      let startX = 0;
      let startLeft = 0;
      wrap.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" || e.button !== 0 || !wrap.classList.contains("can-drag")) return;
        down = true;
        moved = false;
        startX = e.clientX;
        startLeft = wrap.scrollLeft;
      });
      window.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (!moved && Math.abs(dx) > 4) {
          moved = true;
          wrap.classList.add("is-dragging");
        }
        if (moved) {
          wrap.scrollLeft = startLeft - dx;
          e.preventDefault();
        }
      });
      window.addEventListener("pointerup", () => {
        down = false;
        wrap.classList.remove("is-dragging");
      });
      // Ett drag ska inte räknas som klick på en länk i tabellen.
      wrap.addEventListener(
        "click",
        (e) => {
          if (moved) {
            e.preventDefault();
            e.stopPropagation();
            moved = false;
          }
        },
        true
      );
    });
  }

  renderHeader();
  renderFooter();
  startCountdowns();
  watchSignup();
  dragTables();
  loadKlaviyo();
  // Sidor som bygger innehåll med JS anropar window.reveal() när de är klara.
  window.reveal = revealOnScroll;
  revealOnScroll();
})();
