"use client";
import { useRef } from "react";
import { content } from "@/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { layer } from "@/lib/scroll-map";

export default function PlayPill() {
  const pill = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return; // touch: a fixed pill on each video
    gsap.set(pill.current, { xPercent: -50, yPercent: -50, scale: 0 });
    const x = gsap.quickTo(pill.current, "x", { duration: 0.35, ease: "power3.out" });
    const y = gsap.quickTo(pill.current, "y", { duration: 0.35, ease: "power3.out" });

    let shown = false, mx = -1, my = -1;
    const check = (under: Element | null) => {
      const over = !!under?.closest("[data-clip]");
      if (over && !shown) { x(mx, mx); y(my, my); } // starts at the cursor, does not fly in
      if (over !== shown) gsap.to(pill.current, { scale: over ? 1 : 0, duration: 0.25, ease: "power2.out", overwrite: "auto" });
      shown = over;
    };
    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      check(e.target as Element);
      if (shown) { x(mx); y(my); }
    };
    // The page can scroll away under a resting cursor.
    const scroll = () => { if (mx >= 0) check(document.elementFromPoint(mx, my)); };
    const leave = () => { mx = -1; check(null); };
    addEventListener("pointermove", move);
    addEventListener("scroll", scroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("scroll", scroll);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  });

  return (
    <div ref={pill} className="play-pill pointer-events-none fixed top-0 left-0 flex scale-0 pointer-coarse:hidden" style={{ zIndex: layer.pill }} aria-hidden>
      {content.testimonials.pill}
    </div>
  );
}
