import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

export function initHero() {
  const title = document.querySelector('[data-anim="hero-title"]');
  const scriptEl = document.querySelector('[data-anim="hero-script"]');
  const mediaEl = document.querySelector('[data-anim="hero-media"]');
  const subEl = document.querySelector('[data-anim="hero-sub"]');
  const ctaEl = document.querySelector('[data-anim="hero-cta"]');
  const cardEls = document.querySelectorAll('[data-anim="hero-card"]');
  const navEl = document.querySelector('[data-anim="nav"]');

  let split = null;
  if (title) {
    title.setAttribute("aria-label", title.textContent.trim());
    split = new SplitText(title, { type: "lines", mask: "lines" });
  }

  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

  if (mediaEl) {
    tl.fromTo(mediaEl, { scale: 1.12 }, { scale: 1, duration: 2.2 }, 0);
  }
  if (scriptEl) {
    tl.fromTo(
      scriptEl,
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power3.out" },
      0.3
    );
  }
  if (split?.lines?.length) {
    tl.from(split.lines, { yPercent: 110, duration: 1.0, stagger: 0.09 }, 0.45);
  }
  if (subEl) {
    tl.from(subEl, { autoAlpha: 0, y: 12, duration: 0.8 }, 0.9);
  }
  if (ctaEl) {
    tl.from(ctaEl, { autoAlpha: 0, y: 12, duration: 0.8 }, 1.0);
  }
  if (cardEls.length) {
    tl.from(cardEls, { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.12 }, 1.1);
  }
  if (navEl) {
    tl.from(navEl, { autoAlpha: 0, duration: 0.8 }, 1.3);
  }

  return () => {
    tl.kill();
    split?.revert();
  };
}
