import gsap from "gsap";

let stampTl = null;

export function playStamp() {
  const stamp = document.querySelector('[data-anim="stamp"]');
  const panel = document.querySelector('[data-anim="enquiry-panel"]');
  const live = document.getElementById("vt-stamp-live");

  if (live) {
    live.textContent = "Sending you to our desk. Continue in WhatsApp.";
  }

  if (!stamp) return;
  stampTl?.kill();

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    gsap.set(stamp, { autoAlpha: 1, scale: 1, rotation: -8 });
    stampTl = gsap.delayedCall(2.2, () => gsap.set(stamp, { autoAlpha: 0 }));
    return;
  }

  stampTl = gsap.timeline();
  stampTl
    .fromTo(
      stamp,
      { scale: 1.6, rotation: -16, autoAlpha: 0 },
      { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.35, ease: "power4.in" }
    )
    .to(stamp, { scale: 1.03, duration: 0.09, ease: "power2.out" })
    .to(stamp, { scale: 1, duration: 0.09, ease: "power2.in" });

  if (panel) {
    stampTl
      .to(panel, { y: 4, duration: 0.075, ease: "power2.out" }, "<")
      .to(panel, { y: 0, duration: 0.075, ease: "power2.in" });
  }

  stampTl.to(stamp, { autoAlpha: 0, duration: 0.5, delay: 2.2 });
}
