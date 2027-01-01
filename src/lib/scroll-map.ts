import type { CSSProperties } from "react";

// Every scroll distance and z-index of the page. All numbers are vh unless the name says vw.
// vh means svh here: on a phone, the height of the screen with the address bar in place.
export const STAGE = 100; // height of a sticky stage

export const map = {
  hero: { height: 100, z: 20, edge: 12, hintGone: 25 },
  court: {
    height: 425, overlap: 100, z: 10, visibleFrom: 100, coverFrom: 225, coverTo: 325,
    // from, to
    floor: [25, 60], floorRise: [0, 175], shade: [60, 112], rays: [40, 130], title: [90, 240],
    calm: { height: 300, showFrom: 95, coverTo: 200 }, // reduced motion: one picture that holds still
    cards: [110, 132], // the sock has its own numbers in sock-path.ts, the jump in leg-frames.ts
  },
  // The height of tech is travel + 600vh. TechStage sets it from the real track width.
  tech: {
    overlap: 100, z: 30, trackVw: 409, trackVwPhone: 645,
    // The player lands while the top edge of the section moves from 45% to 10% of the screen.
    landFrom: 280, landTo: 315,
    curtainClose: 80, curtainHold: 20, curtainOpen: 80,
    initials: 320, initialsIntoOpen: 44,
    teamMark: 456, // above the end of the section: the curtain is half open. 420 = fully open
  },
  testimonials: { height: 175, z: 28, stickyTop: -75 },
  product: { calm: { height: 100 }, height: 360, overlap: 100, z: 29, wash: 100, pouches: 160, fall: [75, 190] },
  finale: { height: 188, z: 30, glow: 88, scene: 100 },
} as const;

/** Scroll after the track has stopped, while the tech stage is still pinned: 500svh. */
export const TECH_AFTER =
  map.tech.curtainClose + map.tech.curtainHold + map.tech.curtainOpen + map.tech.initials;

/** Leg frames: "legs-back" and "legs-front", for phones "legs-back-small" and "legs-front-small". */
export const LEG_FRAMES = { desktop: 72, phone: 36 };

export const FAR = 300; // so far below the court, its textures are given back

/** Fixed layers. */
export const layer = { stage3d: 25, rays: 26, legs: 35, header: 50, scoreboard: 60, pill: 70, intro: 100 } as const;

let stage = 0; // pixels of 100svh
if (typeof window !== "undefined") addEventListener("resize", () => { stage = 0; });
export const vh = (n: number) => {
  if (!stage) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;height:100svh";
    document.body.append(probe);
    stage = probe.offsetHeight;
    probe.remove();
  }
  return (stage * n) / 100;
};

/** --calm = height with reduced motion, for the class motion-reduce:h-(--calm)! */
export const box = (s: { height?: number; overlap?: number; z: number; calm?: { height: number } }): CSSProperties => ({
  ...(s.calm && { "--calm": `${s.calm.height}svh` }),
  height: s.height && `${s.height}svh`,
  marginTop: s.overlap && `${-s.overlap}svh`,
  zIndex: s.z,
});
