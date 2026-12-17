import gsap from "gsap";

export function initCards() {
  const cards = gsap.utils.toArray('[data-anim="dest-card"]');
  if (!cards.length) return () => {};

  const triggers = [];
  cards.forEach((card) => {
    const img = card.querySelector('[data-anim="dest-img"]');
    if (!img) return;
    const tween = gsap.fromTo(
      img,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: card,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
    if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
  });

  return () => {
    triggers.forEach((st) => st.kill());
  };
}
