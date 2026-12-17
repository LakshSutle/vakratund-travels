import gsap from "gsap";

export function initTabs() {
  const tablists = document.querySelectorAll('[role="tablist"]');
  if (!tablists.length) return () => {};

  const cleanups = [];

  tablists.forEach((tablist) => {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    let bar = tablist.querySelector('[data-anim="tab-indicator"]');
    if (!bar) {
      bar = document.createElement("span");
      bar.setAttribute("data-anim", "tab-indicator");
      bar.className = "vt-tab-indicator";
      bar.setAttribute("aria-hidden", "true");
      tablist.appendChild(bar);
    }

    let activeTween = null;
    const positionBar = (tab, animate = true) => {
      if (!tab) return;
      activeTween?.kill();
      const props = { x: tab.offsetLeft, width: tab.offsetWidth };
      if (animate) {
        activeTween = gsap.to(bar, { ...props, duration: 0.4, ease: "expo.out" });
      } else {
        gsap.set(bar, props);
      }
    };

    const selected = tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
    positionBar(selected, false);

    tabs.forEach((tab) => {
      const onClick = () => {
        tabs.forEach((t) => {
          const isSel = t === tab;
          t.setAttribute("aria-selected", String(isSel));
          t.tabIndex = isSel ? 0 : -1;
        });
        positionBar(tab, true);
      };
      tab.addEventListener("click", onClick);
      cleanups.push(() => tab.removeEventListener("click", onClick));
    });

    const onResize = () => {
      const current = tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
      positionBar(current, false);
    };
    window.addEventListener("resize", onResize);
    cleanups.push(() => {
      window.removeEventListener("resize", onResize);
      activeTween?.kill();
    });
  });

  return () => cleanups.forEach((fn) => fn());
}
