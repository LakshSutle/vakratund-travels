import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

export function drawLogo(svgEl) {
  if (!svgEl) return null;
  const frame = svgEl.querySelector('[data-anim="logo-frame"]');
  const outer = svgEl.querySelector('[data-anim="logo-outer"]');
  const inner = svgEl.querySelector('[data-anim="logo-inner"]');
  const fStem = svgEl.querySelector('[data-anim="logo-f-stem"]');
  const fArm = svgEl.querySelector('[data-anim="logo-f-arm"]');
  const bronze = svgEl.querySelector('[data-anim="logo-bronze"]');

  const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
  if (frame) tl.fromTo(frame, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.5 }, 0);
  if (outer) tl.fromTo(outer, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.45 }, 0.25);
  if (inner) tl.fromTo(inner, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25 }, 0.5);
  if (fStem || fArm) {
    tl.fromTo([fStem, fArm].filter(Boolean), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.35 }, 0.65);
  }
  if (bronze) tl.fromTo(bronze, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.4 }, 0.85);
  return tl;
}

export function initPreloader(onComplete) {
  const preloader = document.querySelector('[data-anim="preloader"]');
  if (!preloader || sessionStorage.getItem("vt_seen_preloader")) {
    preloader?.remove();
    onComplete?.();
    return () => {};
  }

  sessionStorage.setItem("vt_seen_preloader", "1");
  const svg = preloader.querySelector("svg");
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    gsap.to(preloader, {
      clipPath: "inset(0 0 100% 0)",
      duration: 0.7,
      ease: "power3.inOut",
      onComplete: () => {
        preloader.remove();
        onComplete?.();
      },
    });
  };

  const failSafe = setTimeout(finish, 2500);
  const tl = drawLogo(svg);
  if (tl) {
    tl.eventCallback("onComplete", () => {
      clearTimeout(failSafe);
      setTimeout(finish, 200);
    });
  } else {
    clearTimeout(failSafe);
    finish();
  }

  return () => {
    clearTimeout(failSafe);
    tl?.kill();
  };
}

export function initFooterLogo() {
  const footerSvg = document.querySelector('[data-anim="footer-logo"]');
  if (!footerSvg) return () => {};

  const tl = drawLogo(footerSvg);
  tl?.pause();

  const st = gsap.ScrollTrigger?.create({
    trigger: footerSvg,
    start: "top 90%",
    once: true,
    onEnter: () => tl?.play(),
  });

  return () => {
    st?.kill();
    tl?.kill();
  };
}
