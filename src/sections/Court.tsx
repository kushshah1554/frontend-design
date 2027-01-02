"use client";
import { useRef } from "react";
import Mark from "@/components/Mark";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { gsap, ScrollTrigger, useMode } from "@/lib/gsap";
import { box, FAR, map, vh } from "@/lib/scroll-map";
import { START, world } from "@/lib/world";

const m = map.court;

export default function Court() {
  const root = useRef<HTMLElement>(null);

  useMode(({ phone, calm }) => {
    const stage3d = document.getElementById("stage3d")!; // fixed layers: canvas and the front copy of the rays
    const raysFront = stage3d.querySelector(".rays-front");

    world.far = false; // may be left over from the last visit
    ScrollTrigger.create({
      start: () => vh((calm ? m.calm.coverTo : m.coverTo) + FAR), end: "max",
      onToggle: (self) => { world.far = self.isActive; },
    });

    if (calm) {
      // The sock and three cards hold still. They fade in when the hero is gone.
      Object.assign(world, { court: 0.5, cover: 1, grow: 1 });
      gsap.set(".rays", { x: innerWidth * 0.7 });
      gsap.set(".court-title", { y: vh(11) });
      gsap.set(stage3d, { opacity: 0 });
      ScrollTrigger.create({
        start: () => vh(m.calm.showFrom), end: () => vh(m.calm.coverTo),
        onToggle: (self) => {
          world.cover = self.isActive ? 0 : 1; // 1 = the scene is not drawn
          gsap.to(stage3d, { opacity: self.isActive ? 1 : 0, duration: 0.3 });
        },
      });
      return;
    }
    Object.assign(world, START);

    // One timeline for the whole stage. Timeline time = vh of scroll.
    const tl = gsap.timeline({
      defaults: { ease: "none", immediateRender: false },
      scrollTrigger: { trigger: root.current, start: 0, end: () => vh(m.coverTo), scrub: true, invalidateOnRefresh: true },
    });
    type Vars = gsap.TweenVars;
    const over = (target: gsap.TweenTarget, [from, to]: readonly [number, number], a: Vars, b: Vars) =>
      tl.fromTo(target, a, { ...b, duration: to - from }, from);

    over(world, [m.visibleFrom, m.coverFrom], { court: 0 }, { court: 1 });
    over(world, [m.coverFrom, m.coverTo], { cover: 0 }, { cover: 1 });
    over(world, m.cards, { grow: 0 }, { grow: 1 });

    over(".floor", m.floor, { scale: 0.2 }, { scale: 1, immediateRender: true });
    over(".floor", m.floorRise, { y: () => vh(12) }, { y: () => vh(-2.6), immediateRender: true });
    over(".shade", m.shade, { scaleY: 1 }, { scaleY: 0, immediateRender: true }); // gone before it can cover the lamp
    over(".rays", m.rays, { opacity: 0.25 }, { opacity: 1, immediateRender: true });
    over([".rays", raysFront], [0, m.coverTo], { x: () => innerWidth * 0.838 }, { x: () => innerWidth * 0.652, immediateRender: true });
    // The front copy lies over the hero too, so it stays dark until the hero is nearly gone.
    over(raysFront, [85, m.rays[1]], { opacity: 0 }, { opacity: 0.35, immediateRender: true });

    over(".court-title", m.title,
      { rotateY: -26, rotateZ: -5, x: () => innerWidth * (phone ? 0.08 : 0.17) },
      { rotateY: 0, rotateZ: 0, x: () => innerWidth * (phone ? 0 : -0.03), immediateRender: true });
    over(".court-title", [m.title[0], m.coverTo], { y: () => vh(27) }, { y: () => vh(11), immediateRender: true });

    // Nothing to see once the court is covered.
    ScrollTrigger.create({
      start: -1, end: () => vh(m.coverTo),
      onToggle: (self) => { stage3d.style.visibility = self.isActive ? "" : "hidden"; },
    });
  }, root);

  return (
    <section ref={root} className="relative bg-night motion-reduce:h-(--calm)!" style={box(m)}>
      <Mark id="court" top={`${m.visibleFrom}svh`} />
      <div className="sticky top-0 h-svh overflow-hidden perspective-[1200px]">
        <div
          className="floor moves absolute bottom-[-8.5svh] left-[-4vw] h-[17svh] w-[104vw]"
          style={{ background: "radial-gradient(closest-side, #A29565, rgb(162 149 101 / .5) 42%, rgb(162 149 101 / .22) 67%, rgb(162 149 101 / .05) 90%, transparent)" }}
          aria-hidden
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/rays.webp" alt="" className="rays absolute top-0 left-[-92svh] h-svh w-[120svh] max-w-none" />
        <h2 className="court-title headline cap absolute inset-x-0 top-0 text-center text-[5.95vw] opacity-45 phone:text-[min(11vw,12svh)]">
          <Sweep to="cream" className="[--p:1]!">{content.court[0]}</Sweep>
          <br />
          <Sweep to="cream" className="[--p:1]!">{content.court[1]}</Sweep>
        </h2>
      </div>
      {/* The black of the hero runs out softly over the light instead of ending in a straight cut. */}
      <div
        className="shade moves pointer-events-none absolute inset-x-0 top-[100svh] h-[35svh] origin-top motion-reduce:h-[12svh]"
        style={{ background: "linear-gradient(var(--night), rgb(11 10 8 / .74) 25%, rgb(11 10 8 / .36) 55%, rgb(11 10 8 / .09) 82%, transparent)" }}
        aria-hidden
      />
    </section>
  );
}
