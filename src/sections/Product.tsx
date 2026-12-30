"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { box, map, vh } from "@/lib/scroll-map";

export default function Product() {
  const section = useRef<HTMLElement>(null);

  // Stand-in for the light wash of prompt 10. The stage must start empty,
  // because it already lies over the pinned last screen of the testimonials.
  useGSAP(() => {
    gsap.fromTo(".wash", { y: 0, yPercent: 100 }, {
      yPercent: 0,
      ease: "none",
      scrollTrigger: {
        trigger: section.current,
        start: "top top",
        end: () => `+=${vh(map.product.wash)}`,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  }, { scope: section });

  return (
    <section ref={section} id="product" className="pointer-events-none relative" style={box(map.product)}>
      {/* The empty stage lies over the pinned testimonials and must let clicks through. */}
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="wash placeholder pointer-events-auto h-full translate-y-full bg-paper text-ink">Product</div>
      </div>
    </section>
  );
}
