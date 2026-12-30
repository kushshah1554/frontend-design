"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { motion } from "@/lib/motion";
import { box, map } from "@/lib/scroll-map";
import { world } from "@/lib/world";

const m = map.finale;
const t = content.finale;

// In % of the width: lamp = where the beam hangs, from / to = where it points on the floor
const BEAMS = [{ lamp: 30, from: 10, to: 44 }, { lamp: 74, from: 92, to: 60 }];
const SPOT = { w: 0.34, h: 0.84, y: 0.64 }; // window onto the bright picture, parts of the canvas, y = its center
const LAMP_Y = -0.15, FLOOR_Y = 0.7;

function layer(width: number, height: number) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  return [canvas, canvas.getContext("2d")!] as const;
}

/** Draws a picture like object-fit: cover. */
function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const { width: W, height: H } = ctx.canvas;
  const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

/** The two beams and what they light up. One small canvas, because moving masks in CSS dropped frames. */
function spotlights(canvas: HTMLCanvasElement, lit: HTMLImageElement) {
  const ctx = canvas.getContext("2d")!;
  let W = 0, H = 0, picture: HTMLCanvasElement, window: HTMLCanvasElement, cone: HTMLCanvasElement;

  const fit = () => {
    const small = Math.min(1, 1280 / canvas.offsetWidth); // the picture is blurred anyway
    W = canvas.width = Math.round(canvas.offsetWidth * small);
    H = canvas.height = Math.round(canvas.offsetHeight * small);

    const [p, pc] = layer(W, H);
    cover(pc, lit);
    picture = p;

    const [w, wc] = layer(256, 256);
    const round = wc.createRadialGradient(128, 128, 0, 128, 128, 128);
    round.addColorStop(0, "rgb(0 0 0 / .9)");
    round.addColorStop(0.45, "rgb(0 0 0 / .6)");
    round.addColorStop(1, "transparent");
    wc.fillStyle = round;
    wc.fillRect(0, 0, 256, 256);
    window = w;

    const long = Math.round(H * 1.1), wide = Math.round(long * 0.36);
    const [c, cc] = layer(wide, long);
    const half = Math.PI / 18; // the cone is 20 degrees wide
    const light = cc.createConicGradient(Math.PI / 2 - half, wide / 2, 0);
    light.addColorStop(0, "rgb(255 206 110 / 0)");
    light.addColorStop(1 / 36, "rgb(255 206 110 / .3)");
    light.addColorStop(2 / 36, "rgb(255 206 110 / 0)");
    cc.fillStyle = light;
    cc.fillRect(0, 0, wide, long);
    const fade = cc.createLinearGradient(0, 0, 0, long);
    fade.addColorStop(0, "rgb(0 0 0 / .35)");
    fade.addColorStop(0.35, "#000");
    fade.addColorStop(0.8, "transparent");
    cc.globalCompositeOperation = "destination-in";
    cc.fillStyle = fade;
    cc.fillRect(0, 0, wide, long);
    cone = c;
  };

  /** at = where each beam points, in % of the width */
  const draw = (at: number[]) => {
    if (!W) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    at.forEach((x) => ctx.drawImage(window, (x / 100 - SPOT.w / 2) * W, (SPOT.y - SPOT.h / 2) * H, SPOT.w * W, SPOT.h * H));
    ctx.globalCompositeOperation = "source-in"; // the picture only inside the windows
    ctx.drawImage(picture, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    at.forEach((x, i) => {
      ctx.save();
      ctx.translate((BEAMS[i].lamp / 100) * W, LAMP_Y * H);
      ctx.rotate(-Math.atan2(((x - BEAMS[i].lamp) / 100) * W, (FLOOR_Y - LAMP_Y) * H));
      ctx.drawImage(cone, -cone.width / 2, 0);
      ctx.restore();
    });
  };
  return { fit, draw };
}

function PauseButton() {
  const paused = useSyncExternalStore(motion.on, () => motion.paused, () => false);
  useEffect(() => { document.documentElement.classList.toggle("motion-off", paused); }, [paused]); // for CSS animations
  return (
    <button className="foot-link uppercase" onClick={() => motion.set(!paused)}>
      {paused ? content.footer.play : content.footer.pause}
    </button>
  );
}

export default function Finale({ year }: { year: number }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const scene = q(".arena")[0] as HTMLElement;

    // The only scrub with a number: the glow trails a little behind the scroll.
    gsap.fromTo(q(".horizon"), { "--g": 0 }, {
      "--g": 1, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top 70%", end: "top 20%", scrub: 0.4 },
    });

    // The beams swing from side to side, out of step, with a short rest at each end.
    const aim = BEAMS.map(({ from }) => ({ x: from }));
    const swings = BEAMS.map(({ to }, i) => gsap.to(aim[i], {
      x: to, duration: 2.5, ease: "sine.inOut", yoyo: true, repeat: -1, repeatDelay: 0.35, paused: true,
    }).time(i * 1.4));
    const lit = new Image();
    lit.src = "/media/arena-lit.webp";
    const lights = spotlights(q(".lights")[0] as HTMLCanvasElement, lit);
    const draw = () => lights.draw(aim.map(({ x }) => x));
    const fit = () => { if (lit.naturalWidth) { lights.fit(); draw(); } };
    lit.decode().then(fit, () => {}); // without the picture, the scene just stays dark

    // The sock at half brightness, drawn once. A CSS filter would be computed in every frame.
    const sock = q(".leg-lit")[0] as HTMLImageElement;
    sock.decode().then(() => {
      const c = q(".leg-dim")[0] as HTMLCanvasElement, ctx = c.getContext("2d")!;
      c.width = sock.naturalWidth;
      c.height = sock.naturalHeight;
      ctx.drawImage(sock, 0, 0);
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgb(0 0 0 / .5)";
      ctx.fillRect(0, 0, c.width, c.height);
    }, () => {});

    const leg = q(".arena-leg")[0];
    const legX = gsap.quickSetter(leg, "x", "px"), legY = gsap.quickSetter(leg, "y", "px");
    const follow = () => { legX(-10 * world.mx); legY(-6 * world.my); };

    let active = false;
    const swing = () => {
      const run = active && !motion.paused;
      swings.forEach((s) => s.paused(!run));
      gsap.ticker.remove(draw);
      if (run) gsap.ticker.add(draw);
    };
    const unwatch = motion.on(swing);
    const watch = (self: ScrollTrigger) => {
      active = self.isActive;
      gsap.ticker.remove(follow);
      if (active) gsap.ticker.add(follow);
      swing();
    };
    ScrollTrigger.create({
      trigger: scene, start: "top bottom", end: "bottom top", onToggle: watch,
      onRefresh: (self) => { fit(); watch(self); },
    });

    const [first, rest] = q(".sweep");
    gsap.timeline({ scrollTrigger: { trigger: scene, start: "top 25%", toggleActions: "play none none reverse" } })
      .fromTo(first, { "--p": 0 }, { "--p": 1, duration: 0.9, ease: "power1.inOut" }, 0)
      .fromTo(rest, { "--p": 0 }, { "--p": 1, duration: 0.9, ease: "power1.inOut" }, 0.35)
      // The beams take over from the light on the sock.
      .fromTo(q(".leg-lit"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 1, ease: "sine.inOut" }, 0.9)
      .fromTo(q(".lights"), { opacity: 0 }, { opacity: 1, duration: 1, ease: "sine.inOut" }, 0.9);

    return () => { gsap.ticker.remove(follow); gsap.ticker.remove(draw); unwatch(); };
  }, { scope: root });

  return (
    <section
      ref={root}
      id="finale"
      className="relative bg-night"
      // Links to #finale stop at the arena, not at the glow above it.
      style={{ ...box(m), scrollMarginTop: `${-m.glow}vh` }}
    >
      <div className="horizon">
        {/* Same grain as on the paper above, so no seam shows. It also hides stripes in the gradient. */}
        <div className="absolute inset-0 bg-[url(/media/paper-grain-alpha.webp)] opacity-35 will-change-transform" aria-hidden />
      </div>

      <div className="arena absolute inset-x-0 bottom-0 overflow-hidden" style={{ height: `${m.scene}vh` }}>
        <div className="absolute inset-0" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/arena.webp" alt="" className="size-full object-cover" />
          <canvas className="lights absolute inset-0 size-full" />
          {/* 10px larger on every side, because it moves with the mouse */}
          <div className="arena-leg absolute -inset-2.5 will-change-transform">
            <canvas className="leg-dim absolute inset-0 size-full object-cover" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/arena-leg.webp" alt="" className="leg-lit absolute inset-0 size-full object-cover" />
          </div>
          <div className="absolute inset-x-0 top-0 h-[30vh] bg-linear-to-b from-night to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[22vh] bg-linear-to-t from-night/80 to-transparent" />
        </div>

        <h2 className="headline cap absolute inset-x-0 top-[9.2vh] text-center text-[4.85vw] whitespace-nowrap">
          <Sweep to="cream">{t.title[0]}</Sweep> <Sweep to="orange">{t.title[1]}</Sweep>
        </h2>

        <footer className="label absolute inset-x-0 top-[85vh] flex items-start justify-between border-t border-white/12 px-[85px] pt-[1.8vh]">
          <p className="text-cream/45">© {year} {content.brand}</p>
          <nav className="flex gap-[34px] pt-[3.7vh] text-cream/65">
            <PauseButton />
            {content.footer.links.map((link) => <a key={link} href="#finale" className="foot-link">{link}</a>)}
            <a href="#finale" className="foot-link text-orange">{content.footer.contact} →</a>
          </nav>
        </footer>
      </div>
    </section>
  );
}
