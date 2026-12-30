"use client";
import { useRef } from "react";
import Button from "@/components/Button";
import FrameSequence, { type SeqHandle } from "@/components/FrameSequence";
import Scramble, { type ScrambleHandle } from "@/components/Scramble";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { frontLeg } from "@/fixed/Legs";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { frontLegReady, heroEnter, heroReady } from "@/lib/intro";
import { box, LEG_FRAMES, map, vh } from "@/lib/scroll-map";
import { world } from "@/lib/world";

const m = map.hero;
const t = content.hero;
const PLATE = "/media/hero-plate.webp";
const backUrl = (i: number) => `/media/legs-back/${String(i).padStart(3, "0")}.webp`;
const PLACES = [[42.1, 64.9], [38.8, 50.8], [33.3, 70], [38, 58.5]]; // vw, vh of the dot
const TURN = 3; // seconds per rotating line

/** About 90 warm specks that drift up and to the left. Returns the function that draws one frame. */
function dust(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const specks = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random(), r: gsap.utils.random(0.5, 1.5), a: gsap.utils.random(0.2, 0.9),
    vx: gsap.utils.random(4, 14), vy: gsap.utils.random(5, 18), // pixels per second
  }));
  return (_time: number, delta: number) => {
    const W = canvas.clientWidth, H = canvas.clientHeight, ratio = Math.min(devicePixelRatio, 1.5);
    const w = Math.round(W * ratio), h = Math.round(H * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFE3A6";
    for (const s of specks) {
      s.x = (s.x - (s.vx * delta) / 1000 / W + 1) % 1;
      s.y = (s.y - (s.vy * delta) / 1000 / H + 1) % 1;
      ctx.globalAlpha = s.a;
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, 7);
      ctx.fill();
    }
  };
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const backLeg = useRef<SeqHandle>(null);
  const lines = useRef<(ScrambleHandle | null)[]>([]);
  const backReady = useRef(() => {});

  useGSAP((_, contextSafe) => {
    const hero = root.current!;
    const q = gsap.utils.selector(hero);
    const legs = document.getElementById("legs")!;
    let dead = false;

    // ---------- ready for the intro ----------
    const plate = new Image();
    plate.src = PLATE;
    const back = new Promise<void>((resolve) => { backReady.current = resolve; });
    Promise.allSettled([plate.decode(), back, frontLegReady.opened]).then(heroReady.open);

    // ---------- headline from margin to margin ----------
    const fit = () => {
      const group = q(".hero-line")[0] as HTMLElement;
      const width = q(".hero-burn .sweep")[0].getBoundingClientRect().width;
      const room = hero.clientWidth - 2 * group.offsetLeft;
      group.style.fontSize = `${(parseFloat(getComputedStyle(group).fontSize) * room) / width}px`;
    };
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit); // also runs once the fonts are there

    // ---------- scrolling away ----------
    const scrubbed = (end: () => number, start: () => number = () => 0) =>
      ({ trigger: hero, start, end, scrub: true, invalidateOnRefresh: true });

    gsap.to(legs, { y: () => -innerHeight, ease: "none", scrollTrigger: scrubbed(() => innerHeight) });
    // The edge waits below the picture, so that nothing dark shows before the first scroll.
    gsap.fromTo(q(".edge"), { yPercent: 100 }, { yPercent: 0, ease: "none", scrollTrigger: scrubbed(() => vh(m.edge)) });
    gsap.fromTo(q(".hint"), { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: scrubbed(() => vh(m.hintGone), () => vh(5)) });

    const jump = (self: ScrollTrigger) => {
      backLeg.current?.draw(self.progress);
      frontLeg.current?.draw(self.progress);
    };
    ScrollTrigger.create({ trigger: hero, start: () => vh(m.jumpFrom), end: () => vh(m.jumpTo), onUpdate: jump, onRefresh: jump });

    // ---------- always alive, while the hero is on screen ----------
    const light = gsap.timeline({ repeat: -1, repeatDelay: 2.9, defaults: { duration: 1.1, ease: "sine.inOut" } })
      .fromTo(q(".hero-gold"), { "--g": -0.3 }, { "--g": 1.3 }, 0)
      .fromTo(legs.querySelector(".light-band"),
        { x: () => innerWidth * -0.43, skewX: -20, opacity: 1 }, { x: () => innerWidth * 1.07 }, 0);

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
    const loops = [light, rotating, ball, blink].map((l) => l.pause());
    const drift = dust(q("canvas.dust")[0] as HTMLCanvasElement);

    let entered = false, onScreen = true, running = false;
    const wake = () => {
      const run = onScreen && entered;
      legs.style.visibility = onScreen ? "visible" : "hidden";
      if (run === running) return;
      running = run;
      loops.forEach((l) => l.paused(!run));
      if (run) gsap.ticker.add(drift);
      else gsap.ticker.remove(drift);
    };
    ScrollTrigger.create({
      trigger: hero, start: "top bottom", end: "bottom top",
      onToggle: (self) => { onScreen = self.isActive; wake(); },
    });

    // ---------- mouse ----------
    const leg = { x: 0, y: 0 };
    const pair = [q("canvas.leg")[0], legs.querySelector("canvas")];
    const setX = gsap.quickSetter(pair, "x", "px"), setY = gsap.quickSetter(pair, "y", "px");
    const place = () => { setX(leg.x); setY(leg.y); }; // one value for both layers, so they cannot drift apart
    const legX = gsap.quickTo(leg, "x", { duration: 0.8, ease: "power2.out", onUpdate: place });
    const legY = gsap.quickTo(leg, "y", { duration: 0.8, ease: "power2.out", onUpdate: place });
    const glowX = gsap.quickTo(q(".glow"), "x", { duration: 0.9, ease: "power2.out" });
    const glowY = gsap.quickTo(q(".glow"), "y", { duration: 0.9, ease: "power2.out" });
    const worldX = gsap.quickTo(world, "mx", { duration: 0.8, ease: "power2.out" });
    const worldY = gsap.quickTo(world, "my", { duration: 0.8, ease: "power2.out" });
    const coords = q(".coords")[0];
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const mx = (e.clientX / innerWidth) * 2 - 1, my = (e.clientY / innerHeight) * 2 - 1;
      worldX(mx);
      worldY(my);
      if (!running) return;
      // "cover" cuts this much off the top. The legs may only sink that far, or their cut upper end shows.
      const spare = Math.max(0, ((innerWidth * 9) / 16 - innerHeight) / 2);
      legX(-7 * mx);
      legY(Math.min(-5 * my, spare));
      glowX(e.clientX);
      glowY(e.clientY + scrollY);
      coords.textContent = `X ${(66.3 + mx * 2).toFixed(1)}  Y ${(39.7 + my * 2).toFixed(1)}`;
    };
    addEventListener("pointermove", onMove);

    const scan = gsap.fromTo(q(".scan"), { y: -40, opacity: 1 }, { y: 183, duration: 1.7, ease: "none", repeat: -1, paused: true });
    const tracker = document.getElementById("tracker")!;
    const scanOn = () => scan.restart();
    const scanOff = () => scan.pause(0);
    tracker.addEventListener("pointerenter", scanOn);
    tracker.addEventListener("pointerleave", scanOff);

    // ---------- entrance ----------
    const enter = contextSafe!(() => {
      if (dead) return;
      const rise = [{ autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }] as const;
      gsap.timeline()
        .fromTo(q(".hero-line .sweep"), { "--p": 0 }, { "--p": 1, duration: 0.95, ease: "none" }, 0)
        .fromTo(q(".hero-sub .sweep"), { "--p": 0 }, { "--p": 1, duration: 0.6, ease: "none" }, 0.9)
        .fromTo(q(".hero-body"), ...rise, 1.6)
        .fromTo(q(".hero-buttons > *"), rise[0], { ...rise[1], stagger: 0.12 }, 1.8)
        .call(() => { entered = true; wake(); }, undefined, 2.3)
        .fromTo(q(".late"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 2.3);
    });
    heroEnter.opened.then(enter);

    return () => {
      dead = true;
      gsap.ticker.remove(drift);
      ScrollTrigger.removeEventListener("refreshInit", fit);
      removeEventListener("pointermove", onMove);
      tracker.removeEventListener("pointerenter", scanOn);
      tracker.removeEventListener("pointerleave", scanOff);
    };
  }, { scope: root });

  return (
    <section
      ref={root}
      id="hero"
      className="relative isolate overflow-clip bg-night bg-cover bg-center"
      style={{ ...box(m), backgroundImage: `url(${PLATE})` }}
    >
      <FrameSequence ref={backLeg} count={LEG_FRAMES} url={backUrl} onReady={() => backReady.current()} className="leg absolute inset-0 size-full object-cover" />

      <div className="hero-line headline absolute top-[19.2vh] left-[3.33vw] text-[9.25vw]">
        <h1 className="hero-burn cap"><Sweep to="cream">{t.line}</Sweep></h1>
        <div className="hero-solid cap" aria-hidden><Sweep to="cream">{t.line}</Sweep></div>
        <div className="hero-gold cap" aria-hidden>{t.line}</div>
      </div>

      <canvas className="dust late invisible pointer-events-none absolute inset-0 size-full" aria-hidden />
      <div
        className="glow pointer-events-none absolute top-[-22.5vw] left-[-22.5vw] size-[45vw] opacity-[.16] mix-blend-screen"
        style={{ background: "radial-gradient(closest-side, #FFC46B, transparent)" }}
        aria-hidden
      />
      <div
        className="edge pointer-events-none absolute inset-x-0 bottom-0"
        style={{ height: `${m.edge}vh`, background: "url(/media/hero-edge.webp) 0 0 / 100% 100%" }}
        aria-hidden
      />

      <p className="hero-sub headline cap absolute top-[39.4vh] left-[3.33vw] text-[3.33vw] whitespace-nowrap">
        <Sweep to="peach">{t.sub}</Sweep>
      </p>
      <p className="hero-body invisible absolute top-[calc(51vh-17px)] left-[3.33vw] w-[410px] text-[20px]/[1.7] text-white/75">
        <strong className="font-semibold text-white">{content.brand}</strong> — {t.body}
      </p>
      <div className="hero-buttons absolute top-[68.2vh] left-[3.33vw] flex gap-5 *:invisible">
        <Button href="#finale">{content.cta}</Button>
        <Button href="#tech" variant="ghost">{t.secondCta}</Button>
      </div>

      <div className="late invisible">
        {t.rotating.map((text, i) => (
          <p key={text} className="turn absolute flex items-center gap-3 opacity-0" style={{ left: `${PLACES[i][0]}vw`, top: `${PLACES[i][1]}vh`, translate: "0 -50%" }}>
            <span className="size-[7px] rounded-full bg-orange" />
            <Scramble ref={(h) => { lines.current[i] = h; }} text={text} chars={text.length} className="text-cream/80" />
          </p>
        ))}
      </div>

      <div className="late invisible absolute bottom-[53px] left-[137px]">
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
        className="late invisible absolute right-[46px] bottom-[37px] h-[183px] w-[162px] overflow-hidden font-mono text-[11px] tracking-[.12em] transition-[background-color] duration-300 hover:bg-white/10"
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
