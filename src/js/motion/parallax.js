import gsap from "gsap";

export function initParallax() {
  const hero = document.querySelector('[data-anim="hero"]');
  if (!hero) return () => {};

  const media = hero.querySelector('[data-anim="hero-media"]');
  const scriptEl = hero.querySelector('[data-anim="hero-script"]');
  const titleEl = hero.querySelector('[data-anim="hero-title"]');
  const cards = hero.querySelectorAll('[data-anim="hero-card"]');

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });

  if (media) tl.to(media, { yPercent: 15, ease: "none" }, 0);
  if (scriptEl) tl.to(scriptEl, { yPercent: -12, ease: "none" }, 0);
  if (titleEl) tl.to(titleEl, { yPercent: -6, ease: "none" }, 0);
  if (cards.length) tl.to(cards, { yPercent: -3, ease: "none" }, 0);

  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
  };
}
