"use client";
import { useEffect, useRef, useState } from "react";
import Button from "@/components/Button";
import FrameSequence from "@/components/FrameSequence";
import Mark from "@/components/Mark";
import Scramble, { type ScrambleHandle } from "@/components/Scramble";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { backLeg, useLegFrames } from "@/fixed/Legs";
import { gsap, ScrollTrigger, useMode } from "@/lib/gsap";
import { frontLegReady, heroEnter, heroReady, stageReady } from "@/lib/intro";
import { jumpOnClick } from "@/lib/jump";
import { box, map, vh } from "@/lib/scroll-map";
import { motion } from "@/lib/motion";
import { world } from "@/lib/world";
import HeroDust from "./HeroDust";
import HeroPlate from "./HeroPlate";
import SockGlow from "./SockGlow";
import { useLightSweep } from "./useLightSweep";
import "./light-sweep.css";

const m = map.hero;
const t = content.hero;
const PLATE = "/media/hero-plate.webp";
const PLACES = [[42.1, 64.9], [38.8, 50.8], [33.3, 70], [38, 58.5]]; // vw, vh of the dot
const TURN = 3; // seconds per rotating line

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const lines = useRef<(ScrambleHandle | null)[]>([]);
  const backReady = useRef(() => {});
  const [introGone, setIntroGone] = useState(false);
  useEffect(() => { void heroEnter.opened.then(() => setIntroGone(true)); }, []);
  useLightSweep(introGone);

  useMode(({ phone, calm }, contextSafe) => {
    const hero = root.current!;
    const q = gsap.utils.selector(hero);
    const legs = document.getElementById("legs")!;
    let dead = false;

    // ---------- ready for the intro ----------
    const plate = new Image();
    plate.src = PLATE;
    const back = new Promise<void>((resolve) => { backReady.current = resolve; });
    const ready = heroReady.open;
    Promise.allSettled([plate.decode(), back, frontLegReady.opened, stageReady.opened]).then(() => ready());

    // ---------- headline from margin to margin. Two lines of a fixed size on phones ----------
    const group = q(".hero-line")[0] as HTMLElement;
    const fit = () => {
      if (phone) return;
      const width = q(".hero-burn .sweep")[0].getBoundingClientRect().width;
      const room = hero.clientWidth - 2 * group.offsetLeft;
      group.style.fontSize = `${(parseFloat(getComputedStyle(group).fontSize) * room) / width}px`;
    };
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit); // also runs once the fonts are there
    const unfit = () => {
      ScrollTrigger.removeEventListener("refreshInit", fit);
      group.style.fontSize = "";
    };

    if (calm) {
      gsap.set(q(".late, .late-hint, .hero-body, .hero-buttons > *"), { autoAlpha: 1 });
      gsap.set(q(".turn")[0], { opacity: 1 });
      return unfit;
    }

    // ---------- scrolling away ----------
    const scrubbed = (end: () => number, start: () => number = () => 0) =>
      ({ trigger: hero, start, end, scrub: true, invalidateOnRefresh: true });

    // The edge waits below the picture, so that nothing dark shows before the first scroll.
    gsap.fromTo(q(".edge"), { yPercent: 100 }, { yPercent: 0, ease: "none", scrollTrigger: scrubbed(() => vh(m.edge)) });
    gsap.fromTo(q(".hint"), { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: scrubbed(() => vh(m.hintGone), () => vh(5)) });

    // ---------- always alive, while the hero is on screen ----------
    const rotating = gsap.timeline({ repeat: -1 });
    const slots = q(".turn");
    slots.forEach((slot, i) => {
      rotating
        .set(slot, { opacity: 1 }, i * TURN)
        .call(() => lines.current[i]?.to(t.rotating[i]), undefined, i * TURN)
        .to(slot, { opacity: 0, duration: 0.25 }, ((i + 1) % slots.length) * TURN); // the last one fades at the start of the next round
    });
    rotating.set({}, {}, slots.length * TURN);

    const ball = gsap.timeline({ repeat: -1 })
      .fromTo(q(".ball"), { y: 0, scaleY: 0.85, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.001 }, 0.033)
      .to(q(".ball"), { y: -16, duration: 0.705, ease: "power2.out" }, 0.035)
      .to(q(".ball"), { y: 0, duration: 0.705, ease: "power2.in" }, 0.74)
      .set({}, {}, 1.45);

    const blink = gsap.fromTo(q(".trk-dot"), { opacity: 1 }, { opacity: 0.15, duration: 0.6, ease: "steps(1)", repeat: -1, yoyo: true });
    const loops = [ball, blink, ...(phone ? [] : [rotating])].map((l) => l.pause());
    if (phone) rotating.kill();

    let entered = false, onScreen = true;
    const wake = () => {
      const run = onScreen && !motion.paused;
      loops.forEach((l) => l.paused(!(run && entered)));
    };
    const unwatch = motion.on(() => { wake(); scanOff(); });
    ScrollTrigger.create({
      trigger: hero, start: "top bottom", end: "bottom top",
      onToggle: (self) => { onScreen = self.isActive; wake(); },
    });

    // ---------- mouse ----------
    const leg = { x: 0, y: 0 };
    const all = [q(".leg-move")[0], legs.querySelector(".leg-move")];
    const setX = gsap.quickSetter(all, "x", "px"), setY = gsap.quickSetter(all, "y", "px");
    const place = () => { setX(leg.x); setY(leg.y); }; // one value for both layers, so they cannot drift apart
    const legX = gsap.quickTo(leg, "x", { duration: 0.9, ease: "power3", onUpdate: place });
    const legY = gsap.quickTo(leg, "y", { duration: 0.9, ease: "power3", onUpdate: place });
    const worldX = gsap.quickTo(world, "mx", { duration: 0.8, ease: "power2.out" });
    const worldY = gsap.quickTo(world, "my", { duration: 0.8, ease: "power2.out" });
    const coords = q(".coords")[0];
    const onMove = (e: PointerEvent) => {
      if (phone || e.pointerType !== "mouse") return;
      const mx = (e.clientX / innerWidth) * 2 - 1, my = (e.clientY / innerHeight) * 2 - 1;
      worldX(mx);
      worldY(my);
      if (!onScreen || !entered) return;
      // "cover" cuts this much off the top. The legs may only sink that far, or their cut upper end shows.
      // They rest on whole pixels, or the knit gets blurry.
      const spare = Math.max(0, ((innerWidth * 9) / 16 - innerHeight) / 2);
      legX(Math.round(-9 * mx));
      legY(Math.round(Math.min(-5.5 * my, Math.floor(spare))));
      coords.textContent = `X ${(66.3 + mx * 2).toFixed(1)}  Y ${(39.7 + my * 2).toFixed(1)}`;
    };
    addEventListener("pointermove", onMove);

    const scan = gsap.fromTo(q(".scan"), { y: -40, opacity: 1 }, { y: 183, duration: 1.7, ease: "none", repeat: -1, paused: true });
    const tracker = document.getElementById("tracker")!;
    const scanOn = () => { if (!motion.paused) scan.restart(); };
    const scanOff = () => scan.pause(0);
    tracker.addEventListener("pointerenter", scanOn);
    tracker.addEventListener("pointerleave", scanOff);

    // ---------- entrance ----------
    // Header and sound button fade in at the same moment, in their own files.
    const enter = contextSafe((exit: "full" | "skip" | "doors") => {
      if (dead) return;
      const rise = [{ autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0 }] as const;
      const tl = gsap.timeline({ defaults: { duration: 0.45, ease: "power1.out" } })
        .fromTo(q(".hero-sub .sweep"), { "--p": 0 }, { "--p": 1, duration: 0.65, ease: "none" }, 0.8)
        .fromTo(q(".hero-line .sweep"), { "--p": 0 }, { "--p": 1, duration: 1, ease: "none" }, exit === "skip" ? 1 : 0)
        .fromTo(q(".hero-body"), ...rise, 1.65)
        .fromTo(q(".hero-buttons > *"), rise[0], { ...rise[1], stagger: 0.1 }, 1.7)
        .call(() => { entered = true; wake(); }, undefined, 2)
        .fromTo(q(".late"), { autoAlpha: 0 }, { autoAlpha: 1 }, 2)
        .fromTo(q(".late-hint"), { autoAlpha: 0 }, { autoAlpha: 1 }, 2.3);
      if (exit === "doors") tl.progress(1); // back from another page: everything is already there
    });
    heroEnter.opened.then(enter);

    return () => {
      dead = true;
      unwatch();
      unfit();
      removeEventListener("pointermove", onMove);
      tracker.removeEventListener("pointerenter", scanOn);
      tracker.removeEventListener("pointerleave", scanOff);
    };
  }, root);

  return (
    <section
      ref={root}
      className="hero-plate relative isolate overflow-clip bg-night"
      style={box(m)}
    >
      <Mark id="hero" top={0} />
      <HeroPlate src={PLATE} />
      <div className="leg-move pointer-events-none absolute inset-0">
        <FrameSequence ref={backLeg} {...useLegFrames("legs-back")} onReady={() => backReady.current()} className="leg leg-frame" />
        <SockGlow leg="/media/legs-back/000.webp" left={81} right={86.5} top={23} bottom={59} />
      </div>
      {/* The floor out of focus, with the shadow of the shoe. <ShoeFade> lays the same picture over the front shoe. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/hero-floor.webp" alt="" className="hero-picture pointer-events-none" />

      <div className="hero-line headline absolute top-[19.2svh] left-(--margin) text-[9.25vw] phone:top-[max(14svh,84px)] phone:right-(--margin) phone:text-[min(19vw,13svh)]">
        <h1 className="hero-burn cap"><Sweep to="cream">{t.line}</Sweep></h1>
        <div className="hero-solid cap" aria-hidden><Sweep to="cream">{t.line}</Sweep></div>
        <div className="hero-gold hero-gold-wall cap" aria-hidden>{t.line}</div>
        <div className="hero-gold hero-gold-solid cap" aria-hidden>{t.line}</div>
      </div>

      <HeroDust />
      <div
        className="edge pointer-events-none absolute inset-x-0 bottom-0"
        style={{ height: `${m.edge}svh`, background: "url(/media/hero-edge.webp) 0 0 / 100% 100%" }}
        aria-hidden
      />

      {/* One block at the bottom on phones, single places on larger screens */}
      <div className="phone:absolute phone:inset-x-(--margin) phone:bottom-[88px]">
        <p className="hero-sub headline cap absolute top-[39.4svh] left-(--margin) text-[3.33vw] whitespace-nowrap phone:static phone:text-[min(7.4vw,5svh)]">
          <Sweep to="peach">{t.sub}</Sweep>
        </p>
        <p className="hero-body invisible absolute top-[calc(51svh-17px)] left-(--margin) w-[410px] text-[20px]/[1.7] text-white/75 phone:static phone:mt-2 phone:w-auto phone:max-w-[34em] phone:text-[15px]/[1.55]">
          <strong className="font-semibold text-white">{content.brand}</strong> — {t.body}
        </p>
        <div className="hero-buttons absolute top-[68.2svh] left-(--margin) flex gap-5 *:invisible phone:static phone:mt-5 phone:flex-wrap phone:gap-3">
          <Button href="/kit">{content.cta}</Button>
          <Button href="#court" variant="ghost" onClick={(e) => jumpOnClick(e, 1)}>{t.secondCta}</Button>
        </div>
      </div>

      <div className="late invisible phone:hidden">
        {t.rotating.map((text, i) => (
          <p key={text} className="turn absolute flex items-center gap-3 opacity-0" style={{ left: `${PLACES[i][0]}vw`, top: `${PLACES[i][1]}svh`, translate: "0 -50%" }}>
            <span className="size-[7px] rounded-full bg-orange" />
            <Scramble ref={(h) => { lines.current[i] = h; }} text={text} chars={text.length} className="text-cream/80" />
          </p>
        ))}
      </div>

      <div className="late-hint invisible absolute bottom-[53px] left-[137px] phone:bottom-8 phone:left-[88px]">
        <div className="hint label flex items-center text-[13px]">
          <span className="mr-4 h-6 w-px bg-cream/30" />
          {t.scroll}
          <span className="relative ml-4 h-7 w-4 border-b border-orange/60" aria-hidden>
            <svg viewBox="0 0 12 12" className="ball absolute bottom-0 left-[2px] size-3">
              <circle cx="6" cy="6" r="6" fill="var(--orange)" />
              <path d="M6 0V12M0 6H12M2 1.5Q5 6 2 10.5M10 1.5Q7 6 10 10.5" fill="none" stroke="var(--ink)" strokeWidth=".8" />
            </svg>
          </span>
        </div>
      </div>

      <div
        id="tracker"
        className="late invisible phone:hidden motion-reduce:hidden absolute right-[46px] bottom-[37px] h-[183px] w-[162px] overflow-hidden font-mono text-[11px] tracking-[.12em] transition-[background-color] duration-300 hover:bg-white/10"
        aria-hidden
      >
        <div className="scan absolute inset-x-0 top-0 h-10 border-b border-orange bg-linear-to-b from-transparent to-orange/30 opacity-0" />
        <svg viewBox="0 0 162 183" className="absolute inset-0" fill="none" stroke="#fff">
          <path d="M1 19V1H19M143 1H161V19M161 164V182H143M19 182H1V164" strokeWidth="2" />
          <path d="M22 88H140M81 40V136" strokeOpacity=".2" />
          <circle cx="81" cy="88" r="46" strokeOpacity=".25" />
        </svg>
        <span className="absolute top-[10px] left-[12px] text-orange">{t.tracker[0]}</span>
        <span className="trk-dot absolute top-[14px] right-[12px] size-[7px] rounded-full bg-orange" />
        <span className="coords absolute inset-x-0 bottom-[36px] text-center whitespace-pre text-cream/70">X 66.3  Y 39.7</span>
        <span className="absolute inset-x-0 bottom-[12px] text-center text-cream/70">{t.tracker[1]}</span>
      </div>
    </section>
  );
}
