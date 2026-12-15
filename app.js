(() => {
  const WHATSAPP_NUMBER = "917799799144";

  function updateDeskStatus() {
    const el = document.getElementById("desk-status");
    if (!el) return;

    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).formatToParts(now);

    const map = {};
    for (const p of parts) map[p.type] = p.value;
    const day = map.weekday;
    const mins = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);

    let isOpen = false;
    let scheduleText = "";

    if (day === "Sun") {
      isOpen = mins >= 13 * 60 && mins < 17 * 60;
      scheduleText = isOpen ? "Desk open (closes 5:00 PM IST)" : "Desk closed (Sun 1:00 PM to 5:00 PM IST)";
    } else {
      isOpen = mins >= 10 * 60 + 30 && mins < 21 * 60;
      scheduleText = isOpen ? "Desk open (closes 9:00 PM IST)" : "Desk closed (Mon to Sat 10:30 AM to 9:00 PM IST)";
    }

    el.textContent = scheduleText;
    el.setAttribute("data-open", String(isOpen));
  }

  function updateQuotePreview() {
    const preview = document.getElementById("quote-preview");
    if (preview) {
      preview.textContent = buildWhatsAppMessage();
    }
  }

  function buildWhatsAppMessage() {
    const service = document.getElementById("q-service")?.value || "Flights";
    const date = document.getElementById("q-date")?.value || "Flexible";
    const route = document.getElementById("q-route")?.value.trim() || "Not specified";
    const passengers = document.getElementById("q-passengers")?.value.trim() || "Not specified";
    const notes = document.getElementById("q-notes")?.value.trim();

    const lines = [
      "Hello Vakratund Travels,",
      `Service: ${service}`,
      `Route / Destination: ${route}`,
      `Travel Date: ${date}`,
      `Travelers: ${passengers}`,
    ];
    if (notes) lines.push(`Notes: ${notes}`);
    return lines.join("\n");
  }

  const form = document.getElementById("quote-form");
  const serviceSelect = document.getElementById("q-service");
  const quotePills = document.querySelectorAll(".quote-pill");

  function syncQuotePills(value) {
    quotePills.forEach((p) => {
      p.setAttribute("aria-pressed", String(p.getAttribute("data-pill-service") === value));
    });
  }

  quotePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const val = pill.getAttribute("data-pill-service");
      if (serviceSelect && val) {
        serviceSelect.value = val;
        syncQuotePills(val);
        updateQuotePreview();
      }
    });
  });

  if (serviceSelect) {
    serviceSelect.addEventListener("change", () => syncQuotePills(serviceSelect.value));
  }

  if (form) {
    form.addEventListener("input", updateQuotePreview);
    form.addEventListener("change", updateQuotePreview);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = encodeURIComponent(buildWhatsAppMessage());
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank", "noopener");
    });
  }
  updateQuotePreview();

  const copyBtn = document.getElementById("copy-quote-btn");
  const feedback = document.getElementById("copy-feedback");
  if (copyBtn && feedback) {
    copyBtn.addEventListener("click", async () => {
      const msg = buildWhatsAppMessage();
      try {
        await navigator.clipboard.writeText(msg);
        feedback.textContent = "Inquiry copied to clipboard.";
      } catch {
        feedback.textContent = "Copy failed. Please use Send on WhatsApp.";
      }
    });
  }

  // Service category filter
  const filterBtns = document.querySelectorAll("[data-filter]");
  const serviceCards = document.querySelectorAll(".service-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      serviceCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        card.hidden = filter !== "all" && cat !== filter;
      });
    });
  });

  // Pre-select service in Quote Builder
  const serviceSelect = document.getElementById("q-service");
  const quoteBuilder = document.getElementById("quote-builder");
  document.querySelectorAll(".service-quote-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetService = btn.getAttribute("data-quote-service");
      if (serviceSelect && targetService) {
        serviceSelect.value = targetService;
      }
      if (quoteBuilder) {
        quoteBuilder.scrollIntoView({ behavior: "smooth", block: "center" });
        serviceSelect?.focus();
      }
      updateQuotePreview();
    });
  });

  // Visa & Forex Quick-Reference Desk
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
      if (visaTitle) visaTitle.textContent = `${dest} visa checklist`;
      if (visaLabel) visaLabel.textContent = dest;
      if (visaList) {
        visaList.innerHTML = VISA_DATA[dest].map((item) => `<li>${item}</li>`).join("");
      }
      if (visaWaLink) {
        const msg = encodeURIComponent(
          `Hello Vakratund Travels, please share current visa fees and INR forex rates for ${dest}.`
        );
        visaWaLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
      }
    });
  });

  updateDeskStatus();
  setInterval(updateDeskStatus, 60000);

  // Subtle scroll-reveal for cards and panels
  const revealTargets = document.querySelectorAll(".service-card, .visa-panel");
  if (revealTargets.length && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-ready");
    revealTargets.forEach((el) => el.classList.add("reveal-item"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }
})();
