import "./destinations.css";
import { initEnquiry, setService } from "./js/enquiry.js";
import { initMotion } from "./js/motion.js";

const navBar = document.getElementById("nav-bar");
window.addEventListener(
  "scroll",
  () => {
    if (navBar) navBar.classList.toggle("is-scrolled", window.scrollY > 40);
  },
  { passive: true }
);

const form = document.getElementById("enquiry-form");
const destInput = document.getElementById("destination");

document.querySelectorAll("[data-dest]").forEach((card) => {
  card.addEventListener("click", () => {
    if (destInput) destInput.value = card.getAttribute("data-dest") || "";
  });
});

form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const service = document.getElementById("service")?.value || "Travel enquiry";
  const dest = destInput?.value.trim() || "Not specified";
  const dates = document.getElementById("dates")?.value.trim() || "Flexible";
  const msg = `Hello Vakratund Travels,\nService: ${service}\nDestination/Route: ${dest}\nTravel date: ${dates}`;
  window.open(`https://wa.me/917799799144?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
});


function initFooter() {
  const statusEl = document.getElementById("vt-desk-status");

  function updateStatus() {
    if (!statusEl) return;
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
    const minute = Number(get("minute"));
    const mins = hour * 60 + minute;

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

  updateStatus();
  const timer = setInterval(updateStatus, 60000);
  window.addEventListener("pagehide", () => clearInterval(timer), { once: true });

  const footer = document.getElementById("footer");
  const reveals = document.querySelectorAll(".vt-reveal");
  if (!footer || !reveals.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alreadyInView = footer.getBoundingClientRect().top < window.innerHeight;
  if (!("IntersectionObserver" in window) || reduceMotion || alreadyInView) {
    return;
  }

  footer.classList.add("vt-ready");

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

  reveals.forEach((el) => observer.observe(el));
}

if (document.readyState !== "loading") {
  initFooter();
} else {
  document.addEventListener("DOMContentLoaded", initFooter, { once: true });
}


const reviewsTrack = document.getElementById("reviews-track");
document.getElementById("reviews-prev")?.addEventListener("click", () => {
  reviewsTrack?.scrollBy({ left: -380, behavior: "smooth" });
});
document.getElementById("reviews-next")?.addEventListener("click", () => {
  reviewsTrack?.scrollBy({ left: 380, behavior: "smooth" });
});

if (document.readyState !== "loading") {
  initEnquiry();
} else {
  document.addEventListener("DOMContentLoaded", initEnquiry, { once: true });
}

if (document.readyState !== "loading") {
  initMotion();
} else {
  document.addEventListener("DOMContentLoaded", initMotion, { once: true });
}

const destEl = document.getElementById("destinations");
if (destEl) {
  const destObs = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        destObs.disconnect();
        import("./js/destinations-ring.js").then((m) => m.initDestinationsRing());
      }
    },
    { rootMargin: "400px" }
  );
  destObs.observe(destEl);
}

const globeEl = document.getElementById("vt-globe-wrap");
if (globeEl) {
  const globeObs = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        globeObs.disconnect();
        import("./js/particle-globe.js").then((m) => m.initParticleGlobe());
      }
    },
    { rootMargin: "300px" }
  );
  globeObs.observe(globeEl);
}

document.getElementById("vt-plan-trip")?.addEventListener("click", () => {
  setService("holiday");
});

const overviewStatusEl = document.getElementById("vt-overview-status");
if (overviewStatusEl) {
  const updateOverviewStatus = () => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value || "";
    const weekday = get("weekday");
    const rawHour = Number(get("hour"));
    const mins = (rawHour === 24 ? 0 : rawHour) * 60 + Number(get("minute"));
    const isSun = weekday === "Sun";
    const isSat = weekday === "Sat";
    const open = isSun ? 780 : 630;
    const close = isSun ? 1020 : 1260;
    if (mins >= open && mins < close) {
      overviewStatusEl.textContent = isSun
        ? "Our desk is open until 5 pm today."
        : "Our desk is open until 9 pm today.";
    } else if (mins < open) {
      overviewStatusEl.textContent = isSun
        ? "Our desk opens at 1 pm today."
        : "Our desk opens at 10:30 am today.";
    } else {
      overviewStatusEl.textContent = isSat
        ? "Our desk opens tomorrow at 1 pm."
        : "Our desk opens tomorrow at 10:30 am.";
    }
  };
  updateOverviewStatus();
  const ovTimer = setInterval(updateOverviewStatus, 60000);
  window.addEventListener("pagehide", () => clearInterval(ovTimer), { once: true });
}

const navLinks = Array.from(document.querySelectorAll(".nav-link"));
if (navLinks.length) {
  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const id = (link.getAttribute("href") || "").replace("#", "");
      if (id) setActiveNav(id);
    });
  });

  const navSections = ["top", "overview", "destinations", "enquire"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const navObs = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((e) => e.isIntersecting);
      if (visible?.target?.id) setActiveNav(visible.target.id);
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  navSections.forEach((sec) => navObs.observe(sec));
}
