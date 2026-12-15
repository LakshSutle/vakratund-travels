(() => {
  const WHATSAPP_NUMBER = "917799799144";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Live IST Desk Status
  function updateDeskStatus() {
    const container = document.getElementById("desk-status");
    const textEl = document.getElementById("desk-status-text");
    if (!container || !textEl) return;

    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).formatToParts(new Date());

    const map = {};
    for (const p of parts) map[p.type] = p.value;
    const mins = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);
    const isSun = map.weekday === "Sun";

    const isOpen = isSun
      ? mins >= 13 * 60 && mins < 17 * 60
      : mins >= 10 * 60 + 30 && mins < 21 * 60;

    container.setAttribute("data-open", String(isOpen));
    textEl.textContent = isOpen ? "Desk Open (IST)" : "Desk Closed (IST)";
  }

  updateDeskStatus();
  setInterval(updateDeskStatus, 60000);

  // 2. Hero Glass Quote Dock (Segmented Dark Glass Cells)
  const SERVICE_CONFIG = {
    Flights: {
      routeLabel: "ORIGIN → DESTINATION",
      routePlaceholder: "e.g. HYD to DXB",
      paxLabel: "TRAVELERS / CLASS",
      paxPlaceholder: "e.g. 2 Adults, Economy",
    },
    Visas: {
      routeLabel: "DESTINATION COUNTRY",
      routePlaceholder: "e.g. UAE, Schengen, USA",
      paxLabel: "APPLICANTS / VISA TYPE",
      paxPlaceholder: "e.g. 2 Tourist Visas",
    },
    "Car Rentals": {
      routeLabel: "PICKUP & DROP / TRIP TYPE",
      routePlaceholder: "e.g. Begum Bazar to RGIA",
      paxLabel: "VEHICLE / PASSENGERS",
      paxPlaceholder: "e.g. Innova, 4 Passengers",
    },
    "Holidays & Hotels": {
      routeLabel: "DESTINATION / STAY",
      routePlaceholder: "e.g. Goa, Dubai, Ladakh",
      paxLabel: "GUESTS / ROOMS",
      paxPlaceholder: "e.g. 2 Adults, 1 Room",
    },
    "Trains / Bus / Forex": {
      routeLabel: "ROUTE / CURRENCY",
      routePlaceholder: "e.g. HYD to Tirupati / USD",
      paxLabel: "PASSENGERS / AMOUNT",
      paxPlaceholder: "e.g. 2 Sleeper / INR 50,000",
    },
  };

  let activeService = "Flights";
  const form = document.getElementById("quote-form");
  const dockTabs = document.querySelectorAll(".dock-tab");
  const routeLabelEl = document.getElementById("label-route");
  const routeInputEl = document.getElementById("q-route");
  const paxLabelEl = document.getElementById("label-passengers");
  const paxInputEl = document.getElementById("q-passengers");

  function syncDockTabs(val) {
    activeService = val;
    dockTabs.forEach((tab) => {
      tab.setAttribute("aria-pressed", String(tab.getAttribute("data-pill-service") === val));
    });
    const cfg = SERVICE_CONFIG[val] || SERVICE_CONFIG.Flights;
    if (routeLabelEl) routeLabelEl.textContent = cfg.routeLabel;
    if (routeInputEl) routeInputEl.placeholder = cfg.routePlaceholder;
    if (paxLabelEl) paxLabelEl.textContent = cfg.paxLabel;
    if (paxInputEl) paxInputEl.placeholder = cfg.paxPlaceholder;
    if (!prefersReducedMotion && window.gsap) {
      gsap.fromTo(".dock-cell", { opacity: 0.72, y: 4 }, { opacity: 1, y: 0, duration: 0.24, stagger: 0.03, clearProps: "transform,opacity" });
    }
  }

  dockTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const val = tab.getAttribute("data-pill-service");
      if (val) syncDockTabs(val);
    });
  });

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const route = routeInputEl?.value.trim() || "Not specified";
      const date = document.getElementById("q-date")?.value || "Flexible";
      const passengers = paxInputEl?.value.trim() || "Not specified";

      const msg = [
        "Hello Vakratund Travels,",
        `Service: ${activeService}`,
        `Details: ${route}`,
        `Travel Date: ${date}`,
        `Travelers / Spec: ${passengers}`,
      ].join("\n");

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });
  }

  // 3. Service Filter Tabs
  const filterBtns = document.querySelectorAll("[data-filter]");
  const serviceCards = document.querySelectorAll(".service-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      serviceCards.forEach((card) => {
        card.hidden = filter !== "all" && card.getAttribute("data-category") !== filter;
      });
      if (!prefersReducedMotion && window.gsap) {
        const visibleCards = Array.from(serviceCards).filter((c) => !c.hidden);
        gsap.fromTo(visibleCards, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, clearProps: "transform,opacity" });
      }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  // 4. Visa & Forex Interactive Desk
  const VISA_DATA = {
    UAE: [
      "Passport valid for at least 6 months from travel date",
      "Recent colour photograph on a white background",
      "Confirmed return flight itinerary",
      "Hotel reservation or host Emirates ID copy",
    ],
    Thailand: [
      "Passport valid for at least 6 months from arrival",
      "Recent passport-size photograph (white background)",
      "Confirmed return flight tickets",
      "Hotel booking confirmation and proof of funds",
    ],
    Schengen: [
      "Passport valid for 3 months beyond return date",
      "Completed Schengen visa form and biometric appointment",
      "Travel medical insurance (minimum EUR 30,000 coverage)",
      "Bank statements (last 3 to 6 months), flights, and hotel bookings",
    ],
    Singapore: [
      "Passport valid for at least 6 months from arrival",
      "Form 14A with recent matte-finish colour photograph",
      "Confirmed return flight and hotel reservation",
      "Bank statement or employment proof",
    ],
    "Saudi Arabia": [
      "Passport valid for at least 6 months from travel date",
      "Recent colour photograph on a white background",
      "Confirmed flight itinerary and accommodation details",
      "Travel insurance as required for the visa category",
    ],
    USA: [
      "Valid passport and completed DS-160 confirmation",
      "VAC biometric and consular interview appointment",
      "Employment, business, or financial supporting documents",
      "Previous travel history and itinerary details",
    ],
  };

  const visaTabs = document.querySelectorAll(".visa-tab");
  const visaTitle = document.getElementById("visa-dest-title");
  const visaList = document.getElementById("visa-checklist");
  const visaLabel = document.getElementById("visa-dest-label");
  const visaWaLink = document.getElementById("visa-wa-link");

  visaTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const dest = tab.getAttribute("data-dest");
      if (!dest || !VISA_DATA[dest]) return;

      visaTabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      if (visaTitle) visaTitle.textContent = `${dest} tourist visa checklist`;
      if (visaLabel) visaLabel.textContent = dest;
      if (visaList) {
        visaList.innerHTML = VISA_DATA[dest].map((item) => `<li>${item}</li>`).join("");
        if (!prefersReducedMotion && window.gsap) {
          gsap.fromTo("#visa-dest-title, #visa-checklist li", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, stagger: 0.04, clearProps: "transform,opacity" });
        }
      }
      if (visaWaLink) {
        const msg = encodeURIComponent(
          `Hello Vakratund Travels, please share current visa fees and INR forex rates for ${dest}.`
        );
        visaWaLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
      }
    });
  });

  // 5. Pointer-reactive glare on hover-capable desktop screens
  if (!prefersReducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".service-card, .proof-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  // 6. Lenis + GSAP 3 + ScrollTrigger
  if (!prefersReducedMotion && window.Lenis && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Top scroll-progress bar
    const progressBar = document.createElement("div");
    progressBar.className = "scroll-progress";
    progressBar.setAttribute("aria-hidden", "true");
    document.body.prepend(progressBar);

    gsap.to(progressBar, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    document.querySelectorAll("[data-scroll-to]").forEach((el) => {
      el.addEventListener("click", (e) => {
        const target = el.getAttribute("data-scroll-to");
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -80 });
        }
      });
    });

    serviceCards.forEach((card) => {
      card.addEventListener("click", () => {
        const val = card.getAttribute("data-quote-service");
        if (serviceSelect && val) {
          serviceSelect.value = val;
          syncDockTabs(val);
        }
        lenis.scrollTo("#quote-dock", { offset: -90 });
      });
    });

    // Hero parallax
    gsap.fromTo(
      ".hero-bg",
      { yPercent: -6, scale: 1.06 },
      {
        yPercent: 8,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      }
    );

    // Responsive ScrollTrigger choreography
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      gsap.from(".service-card", {
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.07,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".services-bento",
          start: "top 82%",
          once: true,
        },
      });
    });

    mm.add("(max-width: 767px)", () => {
      gsap.from(".service-card", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".services-bento",
          start: "top 88%",
          once: true,
        },
      });
    });

    gsap.from(".visa-panel, .proof-card, .footer-glass-card", {
      y: 24,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: ".visa-section",
        start: "top 82%",
        once: true,
      },
    });
  } else {
    serviceCards.forEach((card) => {
      card.addEventListener("click", () => {
        const val = card.getAttribute("data-quote-service");
        if (serviceSelect && val) {
          serviceSelect.value = val;
          syncDockTabs(val);
        }
        document.getElementById("quote-dock")?.scrollIntoView({ behavior: "smooth" });
      });
    });
  }
})();
