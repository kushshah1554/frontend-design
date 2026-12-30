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
const within = (ms: number, gate: Promise<void>) => Promise.race([gate, new Promise((resolve) => setTimeout(resolve, ms))]);
const calm = () => motion.paused; // also true with reduced motion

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
  const film = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (calm()) return;
    ScrollTrigger.clearScrollMemory("manual"); // a reload starts at the top again
    // Lenis is created in the effect of a parent, which runs after this one.
    queueMicrotask(() => {
      lenis?.scrollTo(0, { immediate: true, force: true });
      lenis?.stop();
    });
    return () => lenis?.start();
  }, []);

  useGSAP((_, contextSafe) => {
    if (calm()) {
      heroEnter.open();
      gsap.to(root.current, { opacity: 0, duration: 0.4, onComplete: () => setDone(true) });
      return;
    }

    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-anton"); // real name from next/font
    const state = { n: 0, zoom: 1 };
    let count: gsap.core.Timeline | undefined;
    let zooming = false;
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

    const leave = contextSafe!(() => {
      gsap.ticker.remove(tick);
      gsap.set([film.current, c, skip.current], { display: "none" });
      root.current!.style.pointerEvents = "none";
      heroEnter.open();
      gsap.delayedCall(0.6, () => lenis?.start());
      gsap.to(root.current, { opacity: 0, duration: 0.4, delay: 0.3, onComplete: () => setDone(true) });
    });

    const zoom = contextSafe!((hold: number) => {
      if (zooming || dead) return;
      zooming = true;
      count!.progress(1, true).kill(); // also after a skip: only the last zero has a stroke in the right place
      const v = film.current!;
      // Skipped or late: this film cannot reach its last frame in time. The live hero behind it is that frame.
      if (v.duration - v.currentTime > hold + ZOOM + 0.1) v.style.visibility = "hidden";
      gsap.timeline({ onComplete: leave })
        .to(state, { zoom: 26, duration: ZOOM, ease: "expo.in" }, hold)
        .to([c, skip.current], { opacity: 0, duration: 0.25, ease: "none" }, hold + ZOOM - 0.25);
    });

    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && count) zoom(0); };
    const onSkip = () => zoom(0);
    const button = skip.current!;
    addEventListener("keydown", onKey);
    button.addEventListener("click", onSkip);

    const start = () => {
      if (dead) return;
      gsap.ticker.add(tick); // shows 00
      // Building the 3D scene costs a few long frames. They pass here, not in the middle of the count.
      within(1000, stageReady.opened).then(run);
    };
    const run = contextSafe!(() => {
      if (dead) return;
      film.current!.play().catch(() => {}); // no film yet: the hero shows through the digits
      count = gsap.timeline({
        onComplete: () => {
          within(4000, heroReady.opened).then(() => zoom(HOLD));
        },
      })
        .to(state, { n: 100, duration: COUNT, ease: "none" }, 0)
        .fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: COUNT, ease: "none" }, 0)
        .to(button, { autoAlpha: 1, duration: 0.6 }, 1.6);
    });
    // Anton alone. The list ends with a fallback that rejects at once on systems without Arial.
    document.fonts.load(`100px ${family.split(",")[0]}`).then(start, start);

    return () => {
      dead = true;
      gsap.ticker.remove(tick);
      removeEventListener("keydown", onKey);
      button.removeEventListener("click", onSkip);
    };
  }, { scope: root });

  if (done) return null;
  return (
    <div ref={root} id="intro" className="fixed inset-0 motion-reduce:hidden" style={{ zIndex: layer.intro }}>
      <video ref={film} className="absolute inset-0 size-full object-cover" muted playsInline preload="auto" aria-hidden>
        <source src="/media/intro.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
      </video>
      {/* black until the first paint */}
      <canvas ref={canvas} className="absolute inset-0 size-full bg-black" aria-hidden />
      <div className="absolute bottom-[60px] left-[64px] flex items-center font-mono text-[16px] phone:bottom-10 phone:left-(--margin) phone:text-[12px] uppercase tracking-[.16em]">
        <Logo className="mr-3 w-[43px]" />
        {content.brand}
        <span className="ml-6 h-px w-[240px] phone:ml-4 phone:w-[28vw] bg-cream/15">
          <span ref={bar} className="block h-full origin-left scale-x-0 bg-orange" />
        </span>
      </div>
      <button
        ref={skip}
        type="button"
        className="label invisible absolute right-[64px] top-[48px] h-[52px] w-[150px] phone:top-5 phone:right-(--margin) phone:h-11 phone:w-28 cursor-pointer rounded-full border border-cream/20 text-cream/60 opacity-0"
      >
        [ {content.skip} ]
      </button>
    </div>
  );
}
