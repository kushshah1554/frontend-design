"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import type { RefObject } from "react";
import { CALM, PHONE } from "@/lib/mode";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin, SplitText, CustomEase);
CustomEase.create("snap", "0.76,0,0.24,1");
ScrollTrigger.config({ ignoreMobileResize: true });

type Mode = { phone: boolean; calm: boolean };
type Safe = <T extends (...args: never[]) => unknown>(fn: T) => T;

/**
 * Runs setup for the version of the page that is on the screen: desktop or phone, with or without motion.
 * When that changes, everything it made is removed and setup runs again.
 * Elements with the class "moves" get their own layer while the scope is on the screen.
 */
export function useMode(setup: (mode: Mode, safe: Safe) => void | (() => void), scope?: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const mm = gsap.matchMedia(scope);
    mm.add({ phone: PHONE, calm: CALM, all: "all" }, (context, safe) => {
      const mode = context.conditions as Mode;
      const end = setup(mode, safe as Safe);
      if (scope && !mode.calm) {
        ScrollTrigger.create({ trigger: scope.current, start: "top bottom", end: "bottom top", toggleClass: "moving" });
      }
      return end ?? undefined;
    });
    return () => mm.revert();
  }, { scope });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
