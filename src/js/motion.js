import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

import { initHero } from "./motion/hero.js";
import { initPreloader, initFooterLogo } from "./motion/logo.js";
import { initParallax } from "./motion/parallax.js";
import { initCards } from "./motion/cards.js";
import { initTabs } from "./motion/tabs.js";

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

let lenisInstance = null;

export function getLenis() {
  return lenisInstance;
}

export function initMotion() {
  const mm = gsap.matchMedia();

  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 768px)",
    },
    (context) => {
      const { motion, desktop } = context.conditions;
      if (!motion) {
        document.documentElement.classList.remove("js-motion");
        return () => {};
      }

      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisInstance = lenis;

      lenis.on("scroll", ScrollTrigger.update);
      const onTick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      const anchorHandler = (e) => {
        const el = e.currentTarget;
        const target = el.getAttribute("data-scroll-to") || el.getAttribute("href");
        if (!target || !target.startsWith("#")) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72, duration: 1.6 });
      };

      const anchors = document.querySelectorAll('[data-scroll-to], a[href^="#"]');
      anchors.forEach((a) => a.addEventListener("click", anchorHandler));

      let cleanHero = () => {};
      const cleanPreloader = initPreloader(() => {
        cleanHero = initHero();
      });

      const cleanFooterLogo = initFooterLogo();
      const cleanTabs = initTabs();
      const cleanParallax = desktop ? initParallax() : () => {};
      const cleanCards = desktop ? initCards() : () => {};

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      window.addEventListener("pageshow", refresh);
      document.fonts?.ready.then(refresh);

      return () => {
        cleanPreloader();
        cleanHero();
        cleanFooterLogo();
        cleanTabs();
        cleanParallax();
        cleanCards();
        anchors.forEach((a) => a.removeEventListener("click", anchorHandler));
        window.removeEventListener("load", refresh);
        window.removeEventListener("pageshow", refresh);
        gsap.ticker.remove(onTick);
        lenis.destroy();
        lenisInstance = null;
      };
    }
  );

  return () => mm.revert();
}
