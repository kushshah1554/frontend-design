"use client";
import { useRef, type CSSProperties } from "react";
import { gsap, useMode } from "@/lib/gsap";
import { vh } from "@/lib/scroll-map";

/** Goes inside the front leg layer, after the canvas and before <SockGlow>. The sole fades softly into the shadow on the floor. */
export default function ShoeFade({ leg, ratio = 16 / 9 }: { leg: string; ratio?: number }) {
  const box = useRef<HTMLDivElement>(null);

  useMode(({ calm }) => {
    if (calm) return;                                            // the leg never lifts
    // the mask is the standing leg, so the fade is gone before the heel lifts
    gsap.fromTo(box.current, { opacity: 1 }, {
      opacity: 0, ease: "none",
      scrollTrigger: { start: () => vh(11), end: () => vh(26), scrub: true, invalidateOnRefresh: true },
    });
  });

  return <div ref={box} aria-hidden className="shoe-fade" style={{ "--leg": `url(${leg})`, "--ratio": ratio } as CSSProperties} />;
}
