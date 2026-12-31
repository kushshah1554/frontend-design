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

    ScrollTrigger.create({
      start: () => vh((calm ? m.calm.coverTo : m.coverTo) + FAR), end: "max",
      onToggle: (self) => { world.far = self.isActive; },
    });

    if (calm) {
      // The sock and three cards hold still. They fade in when the hero is gone.
      Object.assign(world, { hero: 1, court: 0.5, cover: 1, burst: 0, travel: 1, light: 1, grow: 1 });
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

    over(world, [0, m.visibleFrom], { hero: 0 }, { hero: 1 });
    over(world, [m.visibleFrom, m.coverFrom], { court: 0 }, { court: 1 });
    over(world, [m.coverFrom, m.coverTo], { cover: 0 }, { cover: 1 });

    over(world, m.dim, { light: 1 }, { light: 0.35 });
    over(world, m.burst, { burst: 0 }, { burst: 1, ease: "power2.out" });
    over(world, m.travel, { travel: 0, light: 0.35 }, { travel: 1, light: 1, ease: "power1.inOut" });
    over(world, m.reform, { burst: 1 }, { burst: 0, ease: "power2.inOut" });
    over(world, m.cards, { grow: 0 }, { grow: 1 });

    over(".floor", m.floor, { scale: 0.2 }, { scale: 1, immediateRender: true });
    over(".rays", m.rays, { opacity: 0.25 }, { opacity: 1, immediateRender: true });
    over([".rays", raysFront], [0, m.coverTo], { x: () => innerWidth * 0.78 }, { x: () => innerWidth * 0.67, immediateRender: true });
    // The front copy lies over the hero too, so it stays dark until the hero is nearly gone.
    over(raysFront, [85, m.rays[1]], { opacity: 0 }, { opacity: 0.35, immediateRender: true });

    over(".court-title", m.title,
      { rotateY: -26, rotateZ: -5, x: () => innerWidth * (phone ? 0.08 : 0.17) },
      { rotateY: 0, rotateZ: 0, x: () => innerWidth * (phone ? 0 : -0.03), immediateRender: true });
    over(".court-title", [m.title[0], m.coverTo], { y: () => vh(27) }, { y: () => vh(11), immediateRender: true });

    gsap.fromTo(".court-title .sweep", { "--p": 0 }, {
      "--p": 1, duration: 0.9, ease: "power1.inOut", stagger: 0.1,
      scrollTrigger: { start: () => vh(m.titleLight), toggleActions: "play none none reverse" },
    });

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
          className="floor absolute bottom-[-8svh] left-[-15vw] h-[26svh] w-[130vw]"
          style={{ background: "radial-gradient(closest-side, #9A8C5C, transparent)" }}
          aria-hidden
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/rays.webp" alt="" className="rays absolute top-0 left-[-25vw] h-svh w-[50vw] max-w-none" />
        <h2 className="court-title headline cap absolute inset-x-0 top-0 text-center text-[5.95vw] opacity-45 phone:text-[min(11vw,12svh)]">
          <Sweep to="cream">{content.court[0]}</Sweep>
          <br />
          <Sweep to="cream">{content.court[1]}</Sweep>
        </h2>
      </div>
    </section>
  );
}
