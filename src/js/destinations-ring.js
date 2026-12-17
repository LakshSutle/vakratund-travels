import { setService } from "./enquiry.js";

export function initDestinationsRing() {
  const stage = document.getElementById("vt-dest-stage");
  const list = document.getElementById("vt-dest-list");
  const detail = document.getElementById("vt-dest-detail");
  const detailName = document.getElementById("vt-dest-detail-name");
  const detailDesc = document.getElementById("vt-dest-detail-desc");
  const enquireBtn = document.getElementById("vt-dest-enquire");
  const live = document.getElementById("vt-dest-live");
  const prevBtn = document.getElementById("vt-dest-prev");
  const nextBtn = document.getElementById("vt-dest-next");

  if (!stage || !list) return () => {};

  const origItems = Array.from(list.children);
  const n = origItems.length;
  if (!n) return () => {};

  // Clone items before and after for a seamless infinite loop
  const beforeClones = origItems.map((li) => {
    const clone = li.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
    return clone;
  });
  const afterClones = origItems.map((li) => {
    const clone = li.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
    return clone;
  });

  beforeClones.reverse().forEach((c) => list.prepend(c));
  afterClones.forEach((c) => list.append(c));

  const allCards = Array.from(list.querySelectorAll(".vt-dest-card"));
  const items = origItems.map((li, i) => {
    const el = li.querySelector(".vt-dest-card");
    return {
      index: i,
      name: el?.dataset.dest || el?.querySelector("h3")?.textContent || "",
      desc: el?.querySelector("p")?.textContent || "",
    };
  });

  let activeIndex = 0;
  let liveTimer = null;
  let fadeTimer = null;

  function updateDetail(idx, announce = false) {
    const nextIdx = ((idx % n) + n) % n;
    const changed = nextIdx !== activeIndex;
    activeIndex = nextIdx;
    const item = items[activeIndex];

    if (detailName && detailDesc && enquireBtn) {
      if (changed && detail) {
        clearTimeout(fadeTimer);
        detail.classList.add("is-fading");
        fadeTimer = setTimeout(() => {
          detailName.textContent = item.name;
          detailDesc.textContent = item.desc;
          detail.classList.remove("is-fading");
        }, 120);
      } else {
        detailName.textContent = item.name;
        detailDesc.textContent = item.desc;
      }
      enquireBtn.textContent = `Enquire about ${item.name}`;
      enquireBtn.dataset.dest = item.name;
    }

    if (announce && live) {
      clearTimeout(liveTimer);
      liveTimer = setTimeout(() => {
        live.textContent = `${item.name}: ${item.desc}`;
      }, 300);
    }
  }

  updateDetail(0, false);
  stage.classList.remove("is-webgl");

  const getSetWidth = () => list.scrollWidth / 3;

  // Start in the middle (original) set
  requestAnimationFrame(() => {
    list.scrollLeft = getSetWidth();
  });

  let isResetting = false;
  const onScroll = () => {
    if (isResetting) return;
    const setW = getSetWidth();
    if (!setW) return;
    if (list.scrollLeft < setW * 0.25) {
      isResetting = true;
      list.scrollLeft += setW;
      isResetting = false;
    } else if (list.scrollLeft > setW * 1.75) {
      isResetting = true;
      list.scrollLeft -= setW;
      isResetting = false;
    }
  };
  list.addEventListener("scroll", onScroll, { passive: true });

  const cardHandlers = allCards.map((c, i) => {
    const fn = (e) => {
      e.preventDefault();
      updateDetail(i % n, true);
    };
    c.addEventListener("click", fn);
    return [c, fn];
  });

  const onEnquireClick = () => {
    const dest = enquireBtn?.dataset.dest || items[activeIndex].name;
    setService("holiday", dest);
  };
  enquireBtn?.addEventListener("click", onEnquireClick);

  const onPrev = () => {
    list.scrollBy({ left: -340, behavior: "smooth" });
    updateDetail(activeIndex - 1, true);
  };
  const onNext = () => {
    list.scrollBy({ left: 340, behavior: "smooth" });
    updateDetail(activeIndex + 1, true);
  };
  prevBtn?.addEventListener("click", onPrev);
  nextBtn?.addEventListener("click", onNext);

  return () => {
    clearTimeout(liveTimer);
    clearTimeout(fadeTimer);
    list.removeEventListener("scroll", onScroll);
    enquireBtn?.removeEventListener("click", onEnquireClick);
    prevBtn?.removeEventListener("click", onPrev);
    nextBtn?.removeEventListener("click", onNext);
    cardHandlers.forEach(([c, fn]) => c.removeEventListener("click", fn));
  };
}
