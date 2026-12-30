"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { box, map, STAGE, TECH_AFTER, vh } from "@/lib/scroll-map";

const m = map.tech;

export default function TechStage() {
  const wrapper = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const initials = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const travel = () => track.current!.offsetWidth - innerWidth;
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });

    // Timeline time = pixels of scroll, so a new window size needs a new timeline.
    const build = () => {
      const T = travel();
      const shut = T + vh(m.curtainClose);
      const open = shut + vh(m.curtainHold);
      wrapper.current!.style.height = `${T + vh(TECH_AFTER + STAGE)}px`;
      tl.clear()
        .fromTo(track.current, { x: 0 }, { x: -T, duration: T }, 0)
        .fromTo(curtain.current, { y: 0, yPercent: -100 }, { yPercent: 0, duration: shut - T }, T)
        .fromTo(initials.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, shut)
        .to(curtain.current, { yPercent: 100, duration: vh(m.curtainOpen) }, open)
        .to({}, { duration: vh(m.initials) });
    };
    build();
    ScrollTrigger.addEventListener("refreshInit", build);

    ScrollTrigger.create({
      animation: tl,
      trigger: wrapper.current,
      start: "top top",
      end: () => `+=${travel() + vh(TECH_AFTER)}`,
      scrub: true,
      invalidateOnRefresh: true,
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => ScrollTrigger.removeEventListener("refreshInit", build);
  }, { scope: wrapper });

  return (
    <section
      ref={wrapper}
      id="tech"
      className="relative bg-tech"
      // First paint only. The script replaces it with the measured height.
      style={{ ...box(m), height: `calc(${m.trackVw - 100}vw + ${TECH_AFTER + STAGE}vh)` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div ref={track} className="placeholder h-full bg-tech" style={{ width: `${m.trackVw}vw` }}>
          Tech
        </div>
        <div ref={initials} className="placeholder invisible absolute inset-0 bg-night">Initials</div>
        <div ref={curtain} className="placeholder absolute inset-0 -translate-y-full bg-knit-a">Curtain</div>
      </div>
    </section>
  );
}
