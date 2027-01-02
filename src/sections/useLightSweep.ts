"use client";
import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { motion } from "@/lib/motion";

/** One light passes from left to right: first over the headline, then over the front sock, then over the back sock. */
export function useLightSweep(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    let next: gsap.core.Tween, sweep: gsap.core.Timeline | undefined;
    const parts = gsap.utils.toArray<HTMLElement>(".hero-gold, .sock-glow");

    const play = () => {
      // the mask is the standing leg, so never start while the player bends or jumps
      if (scrollY < innerHeight * 0.08 && !document.hidden && !motion.paused) {
        sweep = gsap.timeline({ onComplete: () => { gsap.set(parts, { visibility: "hidden" }); } })
          .set(parts, { visibility: "visible" })
          .fromTo(".hero-gold", { backgroundPositionX: "-70vw" }, { backgroundPositionX: "100vw", duration: 1.7, ease: "none" }, 0);
        // the middle of the band reaches the front sock after 1s and the back sock after 1.25s
        for (const glow of gsap.utils.toArray<HTMLElement>(".sock-glow")) {
          const middle = (parseFloat(glow.style.getPropertyValue("--l")) + parseFloat(glow.style.getPropertyValue("--r"))) / 2;
          const at = (percent: number) => ((percent - 19) / 38) * 100;  // the band is 38% wide
          sweep.fromTo(glow.firstElementChild, { xPercent: at(middle - 26), skewX: -24 }, { xPercent: at(middle + 26), skewX: -24, duration: 0.8, ease: "none" }, middle < 75 ? 0.62 : 0.85);
        }
      }
      next = gsap.delayedCall(gsap.utils.random(3.5, 9), play);
    };
    next = gsap.delayedCall(3.5, play);                         // the hero texts are in place by then

    const stop = () => {
      sweep?.kill();
      gsap.set(parts, { visibility: "hidden" });
    };
    const leave = () => { if (scrollY >= innerHeight * 0.1 && sweep?.isActive()) stop(); };
    const unwatch = motion.on(() => { if (motion.paused) stop(); });
    addEventListener("scroll", leave, { passive: true });
    return () => {
      removeEventListener("scroll", leave);
      unwatch();
      next.kill();
      stop();
    };
  }, [ready]);
}
