import type { CSSProperties } from "react";

// Every scroll distance and z-index of the page. All numbers are vh unless the name says vw.
export const STAGE = 100; // height of a sticky stage

export const map = {
  hero: { height: 100, z: 20, edge: 12, hintGone: 25, jumpFrom: 34, jumpTo: 72 },
  court: {
    height: 425, overlap: 100, z: 10, visibleFrom: 100, coverFrom: 225, coverTo: 325,
    // from, to
    floor: [25, 60], rays: [40, 130], title: [90, 240], titleLight: 135,
    dim: [25, 34], burst: [34, 61], travel: [39, 100], reform: [109, 132], cards: [110, 132],
  },
  // The height of tech is travel + 600vh. TechStage sets it from the real track width.
  tech: {
    overlap: 100, z: 30, trackVw: 409,
    // The player lands while the top edge of the section moves from 45% to 10% of the screen.
    landFrom: 280, landTo: 315,
    curtainClose: 80, curtainHold: 20, curtainOpen: 80,
    initials: 320, initialsIntoOpen: 44,
  },
  testimonials: { height: 175, z: 28, stickyTop: -75 },
  product: { height: 360, overlap: 100, z: 29, wash: 100, pouches: 160, fall: [75, 190] },
  finale: { height: 188, z: 30, glow: 88, scene: 100 },
} as const;

/** Scroll after the track has stopped, while the tech stage is still pinned: 500vh. */
export const TECH_AFTER =
  map.tech.curtainClose + map.tech.curtainHold + map.tech.curtainOpen + map.tech.initials;

/** Leg frames: "legs-back" and "legs-front". */
export const LEG_FRAMES = 72;

/** Fixed layers. */
export const layer = { stage3d: 25, rays: 26, legs: 35, header: 50, scoreboard: 60, pill: 70, intro: 100 } as const;

export const vh = (n: number) => (innerHeight * n) / 100;

export const box = (s: { height?: number; overlap?: number; z: number }): CSSProperties => ({
  height: s.height && `${s.height}vh`,
  marginTop: s.overlap && `${-s.overlap}vh`,
  zIndex: s.z,
});
