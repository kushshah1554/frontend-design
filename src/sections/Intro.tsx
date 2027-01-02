"use client";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { lenis } from "@/components/SmoothScroll";
import { content } from "@/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { heroEnter, heroReady, stageReady } from "@/lib/intro";
import { motion } from "@/lib/motion";
import { layer } from "@/lib/scroll-map";

const COUNT = 4.7;
const HOLD = 0.15;
const ZOOM = 1;
const END = COUNT + HOLD + ZOOM;
const within = (ms: number, gate: Promise<void>) => Promise.race([gate, new Promise((resolve) => setTimeout(resolve, ms))]);
// layout.tsx adds #intro for the back arrow from another website: seen already, go straight to the hero. globals.css hides the intro before this code runs.
// Read once, because the hash is removed below while effects can still be waiting.
const seen = typeof location !== "undefined" && location.hash === "#intro";
const noIntro = () => motion.paused || seen; // paused is also true with reduced motion

/** Inert, because Tab would focus links under the intro and scroll to them. */
const covered = (on: boolean) => { document.getElementById("main")?.toggleAttribute("inert", on); }; // gone when the visitor has left
const unlock = () => { covered(false); lenis?.start(); };

/** Black screen with the number cut out of it. */
function paint(state: { n: number; zoom: number }, family: string, ctx: CanvasRenderingContext2D, W: number, H: number) {
  const fs = Math.min(W * 0.378, H * 0.726);
  const slot = fs * 0.56;                                // same width for every digit
  const grow = 0.943 + 0.057 * (state.n / 100);
  const digits = [...String(Math.floor(state.n)).padStart(2, "0")];
  const mid = (digits.length - 1) / 2;

  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  ctx.globalCompositeOperation = "destination-out";      // from here on, drawing cuts holes
  ctx.font = `${fs}px ${family}`;
  ctx.textAlign = "center";
  ctx.lineWidth = fs * 0.03;                              // makes Anton as heavy as the reference
  ctx.miterLimit = 3;

  const ox = mid * slot - fs * 0.14;                      // left stroke of the last digit
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(grow, grow);
  ctx.translate(ox, 0);
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-ox, 0);
  digits.forEach((d, i) => {
    ctx.fillText(d, (i - mid) * slot, fs * 0.43);
    ctx.strokeText(d, (i - mid) * slot, fs * 0.43);
  });
  ctx.restore();
}

export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (motion.paused && !seen) return;
    ScrollTrigger.clearScrollMemory("manual"); // a reload starts at the top again
    if (seen) { scrollTo(0, 0); return; }
    covered(true);
    // Lenis is created in the effect of a parent, which runs after this one.
    queueMicrotask(() => {
      lenis?.scrollTo(0, { immediate: true, force: true });
      lenis?.stop();
    });
    return unlock;
  }, []);

  useGSAP((_, contextSafe) => {
    if (noIntro()) {
      heroEnter.open("full");
      gsap.to(root.current, { opacity: 0, duration: 0.4, onComplete: () => {
        if (seen) history.replaceState(null, "", "/"); // a reload plays the intro again
        setDone(true);
      } });
      return;
    }

    const c = canvas.current!, v = film.current!, button = skipButton.current!;
    const ctx = c.getContext("2d")!;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-anton"); // real name from next/font
    const ui = gsap.utils.selector(root)(".intro-ui");
    const state = { n: 0, zoom: 1 };
    let main: gsap.core.Timeline | undefined;
    let leaving = false; // the first ending wins
    let dead = false;
    let painted = "";

    const tick = () => {
      const { clientWidth: W, clientHeight: H } = c;
      const key = [state.n, state.zoom, W, H].join();
      if (key === painted) return;
      painted = key;
      const ratio = Math.min(devicePixelRatio, 1.5);
      const w = Math.round(W * ratio), h = Math.round(H * ratio);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint(state, family, ctx, W, H);
      c.style.background = "none";
    };

    // ---------- ending 1: count, hold, zoom ----------
    const count = contextSafe!(() => {
      if (leaving) return;
      v.play().catch(() => {}); // no film yet: the hero shows through the digits
      const full = main = gsap.timeline()
        .to(state, { n: 100, duration: COUNT, ease: "none" }, 0)
        .fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: COUNT, ease: "none" }, 0)
        .to(button, { autoAlpha: 1, duration: 0.4 }, 1)
        .addPause(COUNT, () => { within(4000, heroReady.opened).then(() => { if (!leaving) full.play(); }); })
        .call(() => {
          leaving = true; // from here on, Skip does nothing
          // Late: this film cannot reach its last frame in time. The live hero behind it is that frame.
          if (v.duration - v.currentTime > ZOOM + 0.1) v.style.visibility = "hidden";
        }, undefined, COUNT + HOLD)
        .to(state, { zoom: 26, duration: ZOOM, ease: "expo.in" }, COUNT + HOLD)
        .to(cover.current, { autoAlpha: 0, duration: 0.25, ease: "none" }, END - 0.25)
        .call(() => heroEnter.open("full"), undefined, END - 0.1)
        .call(unlock, undefined, END)
        .to(ui, { autoAlpha: 0, duration: 0.35, ease: "none" }, END)
        .call(end);
    });

    // ---------- ending 2: Skip. No zoom, black and film fade as one layer ----------
    const dissolve = contextSafe!(() => {
      if (dead) return;
      gsap.timeline()
        .to(cover.current, { autoAlpha: 0, duration: 0.35, ease: "power2.out" }, 0)
        .call(() => heroEnter.open("skip"), undefined, 0.3)
        .to(ui, { autoAlpha: 0, duration: 0.35, ease: "none" }, 0.3)
        .call(unlock, undefined, 0.35)
        .call(end);
    });
    const skip = () => {
      if (leaving) return;
      leaving = true;
      main?.kill(); // the number stops
      root.current!.style.pointerEvents = "none";
      within(2000, heroReady.opened).then(dissolve);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skip(); };
    addEventListener("keydown", onKey);
    button.addEventListener("click", skip);

    const stop = () => {
      dead = leaving = true;
      gsap.ticker.remove(tick);
      removeEventListener("keydown", onKey);
      button.removeEventListener("click", skip);
      v.pause();
    };
    const end = () => { stop(); setDone(true); };

    const start = () => {
      if (leaving) return;
      gsap.ticker.add(tick); // shows 00
      // Building the 3D scene costs a few long frames. They pass here, not in the middle of the count.
      within(1000, stageReady.opened).then(count);
    };
    // Anton alone. The list ends with a fallback that rejects at once on systems without Arial.
    document.fonts.load(`100px ${family.split(",")[0]}`).then(start, start);

    return stop;
  }, { scope: root });

  if (done) return null;
  return (
    <div ref={root} id="intro" className="fixed inset-0 motion-reduce:hidden" style={{ zIndex: layer.intro }}>
      <div ref={cover} className="absolute inset-0" aria-hidden>
        <video ref={film} className="absolute inset-0 size-full object-cover" muted playsInline preload="auto">
          <source src="/media/intro.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
        </video>
        {/* Black until the first paint, so the film never shows alone */}
        <canvas ref={canvas} className="absolute inset-0 size-full bg-black" />
      </div>
      <div className="intro-ui absolute bottom-[60px] left-[64px] flex items-center font-mono text-[16px] phone:bottom-10 phone:left-(--margin) phone:text-[12px] uppercase tracking-[.16em]">
        <Logo className="mr-3 w-[43px]" />
        {content.brand}
        <span className="ml-6 h-px w-[240px] phone:ml-4 phone:w-[28vw] bg-cream/15">
          <span ref={bar} className="block h-full origin-left scale-x-0 bg-orange" />
        </span>
      </div>
      <button
        ref={skipButton}
        type="button"
        aria-label={content.skipLabel}
        className="intro-ui label invisible absolute right-[64px] top-[48px] h-[53px] w-[150px] phone:top-5 phone:right-(--margin) cursor-pointer rounded-full border border-white/21 text-white/54 opacity-0 transition-colors duration-250 hover:border-white/73 hover:text-white focus-visible:border-white/73 focus-visible:text-white"
      >
        [ {content.skip} ]
      </button>
    </div>
  );
}
