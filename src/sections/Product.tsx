"use client";
import { useRef } from "react";
import Button from "@/components/Button";
import { lenis } from "@/components/SmoothScroll";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { motion } from "@/lib/motion";
import { box, map, vh } from "@/lib/scroll-map";
import { world } from "@/lib/world";

const m = map.product;
const t = content.product;
const [FALL, REST] = m.fall;

// x and w in vw, y and h in vh. from = where it comes from: vw, vh, degrees. land = part of the fall
const POUCHES = [
  { name: "pouch-light", x: 25.6, y: 22.6, w: 19.5, h: 58.8, turn: -2.5, from: [-6, -70, -5], land: [0, 0.88] },
  { name: "pouch-dark", x: 55.5, y: 28.1, w: 19.5, h: 59.6, turn: 1.8, from: [9, -78, 6], land: [0.05, 1] },
];

export default function Product() {
  const section = useRef<HTMLElement>(null);

  useGSAP(() => {
    const q = gsap.utils.selector(section);
    const at = (part: number) => FALL + (REST - FALL) * part;

    // Time = vh of scroll
    const tl = gsap.timeline({ defaults: { ease: "none" } });
    // A sheet goes up by "way", its content goes down by the same.
    const rise = (sheet: string, still: string, from: number, way: number) => tl
      .fromTo(q(sheet), { y: () => vh(from) }, { y: () => vh(from - way), duration: m.wash }, 0)
      .fromTo(q(still), { y: () => -vh(from) }, { y: () => -vh(from - way), duration: m.wash }, 0);
    rise(".wash-shafts", ".shafts", 78, 150);
    rise(".wash-light", ".product-stage", 100, 160);
    tl.fromTo(q(".wash-shafts"), { autoAlpha: 1 }, { autoAlpha: 0, duration: m.wash, ease: "power1.in" }, 0);

    POUCHES.forEach(({ turn, from, land }, i) => {
      const start = at(land[0]), duration = at(land[1]) - start;
      tl.fromTo(q(".pouch")[i],
        { x: () => (innerWidth * from[0]) / 100, y: () => vh(from[1]), rotation: from[2] },
        { x: 0, y: 0, rotation: turn, duration, ease: "power2.out" }, start)
        .fromTo(q(".pouch-shadow")[i], { scale: 1.7 }, { scale: 1, duration, ease: "power2.out" }, start)
        .fromTo(q(".pouch-shadow")[i], { opacity: 0 }, { opacity: 0.8, duration, ease: "power1.in" }, start); // gets dark late
    });
    const [first, second] = q(".sweep");
    tl.fromTo(first, { "--p": 0 }, { "--p": 1, duration: 32 }, at(0.35))
      .fromTo(second, { "--p": 0 }, { "--p": 1, duration: 32 }, at(0.45))
      .fromTo(q(".product-button"), { y: () => vh(16) }, { y: 0, duration: 25, ease: "power2.out" }, REST - 25)
      .to({}, { duration: m.wash + m.pouches - REST }, REST); // holds still

    // Floating, not in step, and tilting toward the mouse
    const floats = q(".pouch-float");
    const idle = floats.map((el, i) => gsap.fromTo(el, { y: -3 }, { y: 3, duration: 2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }).time(i * 1.3));
    const turnX = gsap.quickSetter(floats, "rotationX", "deg"), turnY = gsap.quickSetter(floats, "rotationY", "deg");
    gsap.set(floats, { transformPerspective: 900 });
    const tilt = () => { turnX(-3 * world.my); turnY(3 * world.mx); };

    let active = false;
    const float = () => idle.forEach((tween) => tween.paused(!active || motion.paused));
    const unwatch = motion.on(float);
    const watch = (self: ScrollTrigger) => {
      active = self.isActive;
      gsap.ticker.remove(tilt);
      if (active) gsap.ticker.add(tilt);
      float();
    };
    // Below half of the wash, clicks belong to the testimonials under it.
    const block = () => {
      section.current!.style.pointerEvents = tl.time() < m.wash / 2 ? "none" : "auto";
      section.current!.classList.toggle("washed", tl.time() >= m.wash);
    };

    ScrollTrigger.create({
      animation: tl,
      trigger: section.current,
      start: "top top",
      end: () => `+=${vh(m.wash + m.pouches)}`,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: block,
      onRefresh: block,
    });
    ScrollTrigger.create({ trigger: section.current, start: "top top", end: "bottom top", onToggle: watch, onRefresh: watch });

    return () => { gsap.ticker.remove(tilt); unwatch(); };
  }, { scope: section });

  return (
    <section
      ref={section}
      id="product"
      className="pointer-events-none relative"
      style={box(m)}
      // Reached with the keyboard, the button can still be covered by the wash. Go to where it is visible.
      onFocus={(e) => {
        if (!e.target.matches(":focus-visible")) return;
        requestAnimationFrame(() => lenis?.scrollTo(section.current!.offsetTop + vh(m.fall[1]), { duration: 1.2 }));
      }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="wash-shafts absolute inset-x-0 top-0 translate-y-full will-change-transform" aria-hidden>
          <div className="shafts h-screen will-change-transform" />
        </div>
        <div className="wash-light absolute inset-x-0 top-0 translate-y-full will-change-transform">
          <div className="product-stage relative h-screen overflow-hidden will-change-transform">
            <div className="paper absolute inset-0 will-change-transform" aria-hidden>
              <div className="absolute inset-0 bg-[url(/media/paper-grain.webp)] opacity-35 mix-blend-multiply" />
            </div>

            <p className="absolute inset-x-0 top-[11vh] text-center font-mono text-[15px]/none tracking-[.2em] text-orange uppercase">{t.eyebrow}</p>
            <h2 className="headline cap absolute inset-x-0 top-[14.1vh] text-center text-[6.55vw] whitespace-nowrap">
              <Sweep to="ink">{t.title[0]}</Sweep> <Sweep to="orange" className="[--mid:var(--ink)]!">{t.title[1]}</Sweep>
            </h2>

            {POUCHES.map(({ name, x, y, w, h }) => (
              // The floor is just under the pouch.
              <div key={name} className="pouch-shadow absolute h-[4vh] will-change-transform" style={{ left: `${x + 1}vw`, top: `${y + h - 1}vh`, width: `${w - 2}vw` }} />
            ))}
            {POUCHES.map(({ name, x, y, w, h }) => (
              <div key={name} className="pouch absolute will-change-transform" style={{ left: `${x}vw`, top: `${y}vh`, width: `${w}vw`, height: `${h}vh` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/media/${name}.webp`} alt="" className="pouch-float size-full object-contain object-bottom" />
              </div>
            ))}

            <div className="product-button absolute inset-x-0 bottom-[5vh] flex justify-center">
              <Button href="#finale" variant="dark">{t.cta}</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
