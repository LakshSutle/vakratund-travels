import { playStamp } from "./motion/stamp.js";
const WHATSAPP_NUMBER = "917799799144";

export const SERVICES = {
  holiday: {
    label: "a holiday",
    name: "Holidays & Hotels",
    nounSingular: "traveller",
    nounPlural: "travellers",
    hasOrigin: false,
    prep1: "to",
    placeholder1: "Dubai",
    dateMode: "month",
    datePrep: "around",
  },
  flights: {
    label: "flights",
    name: "Flights",
    nounSingular: "traveller",
    nounPlural: "travellers",
    hasOrigin: true,
    originDefault: "Hyderabad",
    originPlaceholder: "Hyderabad",
    prep1: "to",
    placeholder1: "Singapore",
    dateMode: "month",
    datePrep: "around",
  },
  visa: {
    label: "a visa",
    name: "Visas",
    nounSingular: "applicant",
    nounPlural: "applicants",
    hasOrigin: false,
    prep1: "for",
    placeholder1: "UAE",
    dateMode: "month",
    datePrep: "around",
  },
  car: {
    label: "a car",
    name: "Car Rentals",
    nounSingular: "passenger",
    nounPlural: "passengers",
    hasOrigin: false,
    prep1: "for",
    placeholder1: "Hyderabad to the airport",
    dateMode: "day",
    datePrep: "on",
  },
  tickets: {
    label: "train or bus tickets",
    name: "Trains & Buses",
    nounSingular: "passenger",
    nounPlural: "passengers",
    hasOrigin: false,
    prep1: "from",
    placeholder1: "Hyderabad to Tirupati",
    dateMode: "day",
    datePrep: "on",
  },
  forex: {
    label: "forex or insurance",
    name: "Forex & Insurance",
    nounSingular: "traveller",
    nounPlural: "travellers",
    hasOrigin: false,
    prep1: "for",
    placeholder1: "USD 1,500",
    dateMode: "month",
    datePrep: "around",
  },
};

const state = {
  service: "holiday",
  origin: "Hyderabad",
  destination: "",
  dateLabel: "",
  dateISO: "",
  flexible: false,
  count: 2,
  dirty: false,
};

let els = {};
let previewTimer = null;
let holdTimer = null;
let holdInterval = null;

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function sizeInput(input) {
  if (!input) return;
  const text = input.value || input.placeholder || "";
  const ch = Math.min(Math.max(text.length + 1, 6), 18);
  input.style.width = `${ch}ch`;
}

function formatDayIN(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

function getNext12Months() {
  const list = [];
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });
  for (let i = 0; i < 12; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth() + i, 1);
    list.push(fmt.format(dt));
  }
  return list;
}

function buildMessageParts(useExamples) {
  const cfg = SERVICES[state.service];
  const destVal = state.destination.trim();
  const dest = destVal || (useExamples ? cfg.placeholder1 : "[destination]");
  const originVal = state.origin.trim() || cfg.originDefault || "Hyderabad";
  const datePrep = state.flexible ? "with" : cfg.datePrep;
  const dateVal = state.flexible
    ? "flexible dates"
    : state.dateLabel || (useExamples ? (cfg.dateMode === "month" ? "March 2027" : "12 Mar 2027") : `[${cfg.dateMode === "month" ? "month" : "date"}]`);
  const noun = state.count === 1 ? cfg.nounSingular : cfg.nounPlural;

  return {
    cfg,
    dest,
    destDim: !destVal,
    origin: originVal,
    datePrep,
    dateVal,
    dateDim: !state.flexible && !state.dateLabel,
    noun,
  };
}

function buildPlainMessage(useExamples = false) {
  const p = buildMessageParts(useExamples);
  const sentence = p.cfg.hasOrigin
    ? `I need ${p.cfg.label} from ${p.origin} ${p.cfg.prep1} ${p.dest} ${p.datePrep} ${p.dateVal} for ${state.count} ${p.noun}.`
    : `I need ${p.cfg.label} ${p.cfg.prep1} ${p.dest} ${p.datePrep} ${p.dateVal} for ${state.count} ${p.noun}.`;
  return `Hello Vakratund Travels,\n${sentence}\nService: ${p.cfg.name}`;
}

function updatePreview() {
  if (!els.previewText) return;
  const useExamples = !state.dirty;
  if (els.previewHint) {
    els.previewHint.hidden = state.dirty;
  }

  els.previewText.classList.add("is-updating");
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    const p = buildMessageParts(useExamples);
    els.previewText.replaceChildren();

    const addText = (txt, dim = false) => {
      if (dim) {
        const span = document.createElement("span");
        span.className = "vt-preview-dim";
        span.textContent = txt;
        els.previewText.append(span);
      } else {
        els.previewText.append(document.createTextNode(txt));
      }
    };

    if (useExamples) {
      addText(buildPlainMessage(true), true);
    } else {
      addText("Hello Vakratund Travels,\n");
      addText(`I need ${p.cfg.label} `);
      if (p.cfg.hasOrigin) {
        addText(`from ${p.origin} `);
      }
      addText(`${p.cfg.prep1} `);
      addText(p.dest, p.destDim);
      addText(` ${p.datePrep} `);
      addText(p.dateVal, p.dateDim);
      addText(` for ${state.count} ${p.noun}.\nService: ${p.cfg.name}`);
    }

    if (els.previewTime) {
      els.previewTime.textContent = new Intl.DateTimeFormat("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());
    }

    els.previewText.classList.remove("is-updating");
    if (els.previewLive) {
      els.previewLive.textContent = buildPlainMessage(useExamples);
    }
  }, 150);
}

function renderDynamicSentence() {
  const cfg = SERVICES[state.service];
  const wrap = els.dynamicWrap;
  if (!wrap) return;

  wrap.classList.add("is-swapping");
  setTimeout(() => {
    wrap.replaceChildren();

    if (cfg.hasOrigin) {
      const originPhrase = document.createElement("span");
      originPhrase.className = "phrase";
      originPhrase.append(document.createTextNode("from "));

      const originLabel = document.createElement("label");
      originLabel.className = "vt-sr-only";
      originLabel.htmlFor = "vt-origin";
      originLabel.textContent = "Origin city";

      const originInput = document.createElement("input");
      originInput.type = "text";
      originInput.id = "vt-origin";
      originInput.className = "vt-blank";
      originInput.value = state.origin;
      originInput.placeholder = cfg.originPlaceholder;
      originInput.autocomplete = "off";
      sizeInput(originInput);
      originInput.addEventListener("input", () => {
        state.dirty = true;
        state.origin = originInput.value;
        sizeInput(originInput);
        updatePreview();
      });
      originPhrase.append(originLabel, originInput);
      wrap.append(originPhrase, document.createTextNode(" "));
    }

    // Destination phrase
    const destPhrase = document.createElement("span");
    destPhrase.className = "phrase";
    destPhrase.append(document.createTextNode(`${cfg.prep1} `));

    const destLabel = document.createElement("label");
    destLabel.className = "vt-sr-only";
    destLabel.htmlFor = "vt-destination";
    destLabel.textContent = "Destination or route";

    const destInput = document.createElement("input");
    destInput.type = "text";
    destInput.id = "vt-destination";
    destInput.className = "vt-blank";
    destInput.value = state.destination;
    destInput.placeholder = cfg.placeholder1;
    destInput.required = true;
    destInput.autocomplete = "off";
    destInput.setAttribute("aria-describedby", "vt-enquiry-error");
    sizeInput(destInput);

    destInput.addEventListener("input", () => {
      state.dirty = true;
      state.destination = destInput.value;
      sizeInput(destInput);
      if (state.destination.trim()) {
        destInput.classList.remove("is-error");
        if (els.error) els.error.textContent = "";
      }
      updatePreview();
    });

    els.destInput = destInput;
    destPhrase.append(destLabel, destInput);
    wrap.append(destPhrase, document.createTextNode(" "));

    // Date phrase
    const datePhrase = document.createElement("span");
    datePhrase.className = "phrase vt-date-phrase";
    const prepText = state.flexible ? "with " : `${cfg.datePrep} `;
    datePhrase.append(document.createTextNode(prepText));

    const dateBtn = document.createElement("button");
    dateBtn.type = "button";
    dateBtn.className = "vt-blank vt-blank--btn";
    dateBtn.textContent = state.flexible
      ? "flexible dates"
      : state.dateLabel || (cfg.dateMode === "month" ? "pick a month" : "pick a date");
    if (!state.flexible && !state.dateLabel) {
      dateBtn.classList.add("is-empty");
    }

    if (cfg.dateMode === "month") {
      dateBtn.setAttribute("aria-haspopup", "listbox");
      dateBtn.setAttribute("aria-expanded", "false");
      dateBtn.setAttribute("aria-label", "Travel month");

      const popover = document.createElement("div");
      popover.className = "vt-month-popover";
      popover.setAttribute("role", "listbox");
      popover.setAttribute("aria-label", "Choose a travel month");
      popover.hidden = true;

      const options = [...getNext12Months(), "I'm flexible"];
      const optButtons = options.map((opt) => {
        const optBtn = document.createElement("button");
        optBtn.type = "button";
        optBtn.className = "vt-month-chip";
        optBtn.setAttribute("role", "option");
        const isSelected =
          (opt === "I'm flexible" && state.flexible) || opt === state.dateLabel;
        optBtn.setAttribute("aria-selected", String(isSelected));
        optBtn.textContent = opt;
        optBtn.addEventListener("click", () => {
          state.dirty = true;
          if (opt === "I'm flexible") {
            state.flexible = true;
            state.dateLabel = "";
          } else {
            state.flexible = false;
            state.dateLabel = opt;
          }
          closePopover();
          renderDynamicSentence();
          updatePreview();
        });
        popover.append(optBtn);
        return optBtn;
      });

      function openPopover() {
        popover.hidden = false;
        dateBtn.setAttribute("aria-expanded", "true");
        const active = optButtons.find((b) => b.getAttribute("aria-selected") === "true") || optButtons[0];
        active?.focus();
      }

      function closePopover(returnFocus = true) {
        popover.hidden = true;
        dateBtn.setAttribute("aria-expanded", "false");
        if (returnFocus) dateBtn.focus();
      }

      dateBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (popover.hidden) openPopover();
        else closePopover();
      });

      popover.addEventListener("keydown", (e) => {
        const idx = optButtons.indexOf(document.activeElement);
        if (e.key === "Escape") {
          e.preventDefault();
          closePopover(true);
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          optButtons[(idx + 1) % optButtons.length]?.focus();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          optButtons[(idx - 1 + optButtons.length) % optButtons.length]?.focus();
        }
      });

      document.addEventListener("click", (e) => {
        if (!popover.hidden && !datePhrase.contains(e.target)) {
          closePopover(false);
        }
      });

      datePhrase.append(dateBtn, popover);
    } else {
      dateBtn.setAttribute("aria-haspopup", "dialog");
      dateBtn.setAttribute("aria-expanded", "false");
      dateBtn.setAttribute("aria-label", "Travel date");

      const calPopover = document.createElement("div");
      calPopover.className = "vt-cal-popover";
      calPopover.setAttribute("role", "dialog");
      calPopover.setAttribute("aria-label", "Choose a travel date");
      calPopover.hidden = true;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let viewYear = today.getFullYear();
      let viewMonth = today.getMonth();

      if (state.dateISO) {
        const [sy, sm] = state.dateISO.split("-").map(Number);
        viewYear = sy;
        viewMonth = sm - 1;
      }

      function renderCalendar() {
        calPopover.replaceChildren();

        const header = document.createElement("div");
        header.className = "vt-cal-header";

        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "vt-cal-nav";
        prevBtn.setAttribute("aria-label", "Previous month");
        prevBtn.textContent = "‹";
        prevBtn.disabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();
        prevBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (viewMonth === 0) {
            viewMonth = 11;
            viewYear -= 1;
          } else {
            viewMonth -= 1;
          }
          renderCalendar();
        });

        const title = document.createElement("span");
        title.className = "vt-cal-title";
        title.textContent = new Intl.DateTimeFormat("en-IN", {
          month: "long",
          year: "numeric",
        }).format(new Date(viewYear, viewMonth, 1));

        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "vt-cal-nav";
        nextBtn.setAttribute("aria-label", "Next month");
        nextBtn.textContent = "›";
        nextBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (viewMonth === 11) {
            viewMonth = 0;
            viewYear += 1;
          } else {
            viewMonth += 1;
          }
          renderCalendar();
        });

        header.append(prevBtn, title, nextBtn);

        const grid = document.createElement("div");
        grid.className = "vt-cal-grid";

        ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].forEach((d) => {
          const wd = document.createElement("span");
          wd.className = "vt-cal-wd";
          wd.textContent = d;
          grid.append(wd);
        });

        const firstDay = new Date(viewYear, viewMonth, 1).getDay();
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
          grid.append(document.createElement("span"));
        }

        for (let day = 1; day <= daysInMonth; day++) {
          const cellDate = new Date(viewYear, viewMonth, day);
          const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "vt-cal-day";
          btn.textContent = String(day);
          if (cellDate < today) {
            btn.disabled = true;
          }
          if (cellDate.getTime() === today.getTime()) {
            btn.classList.add("is-today");
          }
          if (state.dateISO === iso && !state.flexible) {
            btn.classList.add("is-selected");
          }
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            state.dirty = true;
            state.flexible = false;
            state.dateISO = iso;
            state.dateLabel = formatDayIN(iso);
            calPopover.hidden = true;
            dateBtn.setAttribute("aria-expanded", "false");
            renderDynamicSentence();
            updatePreview();
          });
          grid.append(btn);
        }

        const footer = document.createElement("div");
        footer.className = "vt-cal-footer";
        const flexOpt = document.createElement("button");
        flexOpt.type = "button";
        flexOpt.className = "vt-month-chip";
        flexOpt.setAttribute("aria-selected", String(state.flexible));
        flexOpt.textContent = "I'm flexible";
        flexOpt.addEventListener("click", (e) => {
          e.stopPropagation();
          state.dirty = true;
          state.flexible = true;
          state.dateISO = "";
          state.dateLabel = "";
          calPopover.hidden = true;
          dateBtn.setAttribute("aria-expanded", "false");
          renderDynamicSentence();
          updatePreview();
        });
        footer.append(flexOpt);

        calPopover.append(header, grid, footer);
      }

      dateBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (calPopover.hidden) {
          renderCalendar();
          calPopover.hidden = false;
          dateBtn.setAttribute("aria-expanded", "true");
        } else {
          calPopover.hidden = true;
          dateBtn.setAttribute("aria-expanded", "false");
        }
      });

      calPopover.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          calPopover.hidden = true;
          dateBtn.setAttribute("aria-expanded", "false");
          dateBtn.focus();
        }
      });

      document.addEventListener("click", (e) => {
        if (!calPopover.hidden && !datePhrase.contains(e.target)) {
          calPopover.hidden = true;
          dateBtn.setAttribute("aria-expanded", "false");
        }
      });

      datePhrase.append(dateBtn, calPopover);
    }

    wrap.append(datePhrase, document.createTextNode(" "));

    // Count phrase
    const countPhrase = document.createElement("span");
    countPhrase.className = "phrase";
    countPhrase.append(document.createTextNode("for "));

    const stepper = document.createElement("span");
    stepper.className = "vt-stepper";

    const noun = state.count === 1 ? cfg.nounSingular : cfg.nounPlural;

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "vt-step-btn";
    decBtn.setAttribute("aria-label", `Decrease ${cfg.nounPlural}`);
    decBtn.textContent = "−";
    decBtn.disabled = state.count <= 1;

    const countVal = document.createElement("span");
    countVal.className = "vt-blank vt-blank--count vt-tabular";
    countVal.textContent = String(state.count);

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "vt-step-btn";
    incBtn.setAttribute("aria-label", `Increase ${cfg.nounPlural}`);
    incBtn.textContent = "+";
    incBtn.disabled = state.count >= 20;

    const nounSpan = document.createElement("span");
    nounSpan.textContent = ` ${noun}.`;

    function step(delta) {
      const next = state.count + delta;
      if (next < 1 || next > 20) return;
      state.dirty = true;
      state.count = next;
      countVal.textContent = String(state.count);
      decBtn.disabled = state.count <= 1;
      incBtn.disabled = state.count >= 20;
      nounSpan.textContent = ` ${state.count === 1 ? cfg.nounSingular : cfg.nounPlural}.`;
      updatePreview();
    }

    function attachHold(btn, delta) {
      const stop = () => {
        clearTimeout(holdTimer);
        clearInterval(holdInterval);
      };
      btn.addEventListener("pointerdown", () => {
        step(delta);
        holdTimer = setTimeout(() => {
          holdInterval = setInterval(() => step(delta), 100);
        }, 400);
      });
      btn.addEventListener("pointerup", stop);
      btn.addEventListener("pointerleave", stop);
      btn.addEventListener("pointercancel", stop);
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          step(delta);
        }
      });
    }

    attachHold(decBtn, -1);
    attachHold(incBtn, 1);

    stepper.append(decBtn, countVal, incBtn);
    countPhrase.append(stepper, nounSpan);
    wrap.append(countPhrase);
    wrap.classList.remove("is-swapping");
  }, 100);
}

export function setService(name, destinationValue = "") {
  const key = Object.keys(SERVICES).find(
    (k) => k === name.toLowerCase() || SERVICES[k].name.toLowerCase() === name.toLowerCase()
  );
  if (key) {
    state.service = key;
    if (els.serviceSelect) els.serviceSelect.value = key;
  }
  if (destinationValue) {
    state.dirty = true;
    state.destination = destinationValue;
  }
  renderDynamicSentence();
  updatePreview();

  const section = document.getElementById("enquire");
  section?.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => {
    els.destInput?.focus({ preventScroll: true });
  }, 350);
}

function initDeskStatus() {
  const statusEl = document.getElementById("vt-enquiry-status");
  if (!statusEl) return;

  function update() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).formatToParts(new Date());

    const get = (type) => parts.find((p) => p.type === type)?.value || "";
    const weekday = get("weekday");
    const rawHour = Number(get("hour"));
    const hour = rawHour === 24 ? 0 : rawHour;
    const mins = hour * 60 + Number(get("minute"));

    const isSun = weekday === "Sun";
    const isSat = weekday === "Sat";
    const openMins = isSun ? 13 * 60 : 10 * 60 + 30;
    const closeMins = isSun ? 17 * 60 : 21 * 60;

    if (mins >= openMins && mins < closeMins) {
      statusEl.textContent = isSun
        ? "Our desk is open until 5 pm today."
        : "Our desk is open until 9 pm today.";
    } else if (mins < openMins) {
      statusEl.textContent = isSun
        ? "Our desk opens at 1 pm today."
        : "Our desk opens at 10:30 am today.";
    } else {
      statusEl.textContent = isSat
        ? "Our desk opens tomorrow at 1 pm."
        : "Our desk opens tomorrow at 10:30 am.";
    }
  }

  update();
  const timer = setInterval(update, 60000);
  window.addEventListener("pagehide", () => clearInterval(timer), { once: true });
}

export function initEnquiry() {
  els = {
    form: document.getElementById("vt-sentence-form"),
    serviceSelect: document.getElementById("vt-service"),
    dynamicWrap: document.getElementById("vt-sentence-dynamic"),
    error: document.getElementById("vt-enquiry-error"),
    previewHint: document.getElementById("vt-preview-hint"),
    previewText: document.getElementById("vt-preview-text"),
    previewTime: document.getElementById("vt-preview-time"),
    previewLive: document.getElementById("vt-preview-live"),
    copyBtn: document.getElementById("vt-copy-msg"),
  };

  if (!els.form || !els.serviceSelect) return;

  els.serviceSelect.addEventListener("change", () => {
    state.dirty = true;
    state.service = els.serviceSelect.value;
    renderDynamicSentence();
    updatePreview();
  });

  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.destination.trim()) {
      if (els.error) {
        els.error.textContent = "Tell us where you are travelling.";
      }
      if (els.destInput) {
        els.destInput.classList.add("is-error");
        els.destInput.classList.remove("is-shaking");
        void els.destInput.offsetWidth;
        els.destInput.classList.add("is-shaking");
        els.destInput.focus();
      }
      return;
    }

    const msg = buildPlainMessage(false);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    playStamp();
    const win = window.open(waUrl, "_blank", "noopener,noreferrer");
    if (!win) {
      window.location.href = waUrl;
    }
  });

  els.copyBtn?.addEventListener("click", async () => {
    const msg = buildPlainMessage(!state.dirty);
    try {
      await navigator.clipboard.writeText(msg);
      els.copyBtn.textContent = "Copied";
      setTimeout(() => {
        els.copyBtn.textContent = "Copy message";
      }, 2000);
    } catch {
      els.copyBtn.textContent = "Could not copy. Use Send to our desk instead.";
    }
  });

  document.querySelectorAll("[data-dest]").forEach((card) => {
    card.addEventListener("click", () => {
      setService("holiday", card.getAttribute("data-dest") || "");
    });
  });

  document.querySelectorAll("[data-quote-service]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      setService(btn.getAttribute("data-quote-service") || "holiday");
    });
  });

  renderDynamicSentence();
  updatePreview();
  initDeskStatus();
}
