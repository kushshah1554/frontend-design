import type { MouseEvent } from "react";
import { lenis } from "@/components/SmoothScroll";
import { content } from "@/content";
import { map, vh } from "@/lib/scroll-map";

// The ids of the marks, one per name in content.clock, in the same order
const ids = ["hero", "court", "tech", "team", "testimonials", "product", "finale"];
export const sections = ids.map((id, i) => ({ id, name: content.clock[i] }));
export const LAST = sections.length - 1;
export const SECONDS = 24;

/** Where a section starts, in pixels from the top of the page. */
export const topOf = (i: number) => document.getElementById(ids[i])!.getBoundingClientRect().top + scrollY;

/** What the clock shows when the page stands at y. end = the last scroll position */
export const clockAt = (y: number, end: number) => {
  const start = vh(map.court.visibleFrom);
  return SECONDS * (1 - Math.min(1, Math.max(0, (y - start) / (end - start))));
};

/** The same time for every distance: fast first, then a long soft stop. */
export const jumpTo = (i: number) => {
  if (lenis) lenis.scrollTo(topOf(i), { duration: 1.6, easing: (t) => 1 - (1 - t) ** 3 });
  else scrollTo(0, topOf(i)); // reduced motion
};

/** For a link to a section. Returns false when the browser opens it in a new tab instead. */
export const jumpOnClick = (e: MouseEvent, i: number) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return false;
  e.preventDefault();
  e.stopPropagation(); // or Lenis starts its own scroll to the link
  jumpTo(i);
  return true;
};
