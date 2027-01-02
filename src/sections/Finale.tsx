"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import Mark from "@/components/Mark";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { gsap, ScrollTrigger, useMode } from "@/lib/gsap";
import { motion } from "@/lib/motion";
import { box, map } from "@/lib/scroll-map";
import { world } from "@/lib/world";

const m = map.finale;
const t = content.finale;

// In % of the width: lamp = where the beam hangs, from / to = where it points on the floor
const BEAMS = [{ lamp: 30, from: 10, to: 44 }, { lamp: 74, from: 92, to: 60 }];
const SPOT = { w: 0.34, h: 0.84, y: 0.64 }; // window onto the bright picture, parts of the canvas, y = its center
const PHONE_LEFT = 0.62; // object-position of the arena on phones, so that the leg is in the picture
const LAMP_Y = -0.15, FLOOR_Y = 0.7;

function layer(width: number, height: number) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  return [canvas, canvas.getContext("2d")!] as const;
}

/** Draws a picture like object-fit: cover. left = object-position, 0..1 */
function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, left: number) {
  const { width: W, height: H } = ctx.canvas;
  const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k;
  ctx.drawImage(img, (W - w) * left, (H - h) / 2, w, h);
}

/** The two beams and what they light up. One small canvas, because moving masks in CSS dropped frames. */
function spotlights(canvas: HTMLCanvasElement, lit: HTMLImageElement, left: number) {
  const ctx = canvas.getContext("2d")!;
  let W = 0, H = 0, picture: HTMLCanvasElement, window: HTMLCanvasElement, cone: HTMLCanvasElement;

  const fit = () => {
    const small = Math.min(1, 1280 / canvas.offsetWidth); // the picture is blurred anyway
    W = canvas.width = Math.round(canvas.offsetWidth * small);
    H = canvas.height = Math.round(canvas.offsetHeight * small);

    const [p, pc] = layer(W, H);
    cover(pc, lit, left);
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
    <button className="foot-link uppercase motion-reduce:hidden" onClick={() => motion.set(!paused)}>
      {paused ? content.footer.play : content.footer.pause}
    </button>
  );
}

export default function Finale({ year }: { year: number }) {
  const root = useRef<HTMLElement>(null);

  useMode(({ phone, calm }) => {
    const q = gsap.utils.selector(root);
    const scene = q(".arena")[0] as HTMLElement;

    // The only scrub with a number: the glow trails a little behind the scroll.
    if (!calm) gsap.fromTo(q(".horizon"), { "--g": 0 }, {
      "--g": 1, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top 70%", end: "top 20%", scrub: 0.4 },
    });

    // The beams swing from side to side, out of step, with a short rest at each end.
    const aim = BEAMS.map(({ from }) => ({ x: from }));
    const swings = BEAMS.map(({ to }, i) => gsap.to(aim[i], {
      x: to, duration: 2.5, ease: "sine.inOut", yoyo: true, repeat: -1, repeatDelay: 0.35, paused: true,
    }).time(i * 1.4));
    const lit = new Image();
    lit.fetchPriority = "low";
    lit.src = "/media/arena-lit.webp";
    const lights = spotlights(q(".lights")[0] as HTMLCanvasElement, lit, phone ? PHONE_LEFT : 0.5);
    let drawn = "";
    const draw = () => {
      const at = aim.map(({ x }) => x);
      if (at.join() === drawn) return; // resting at both ends
      drawn = at.join();
      lights.draw(at);
    };
    const fit = () => { if (lit.naturalWidth) { lights.fit(); drawn = ""; draw(); } };
    lit.decode().then(fit, () => {}); // without the picture, the scene just stays dark

    // The sock at half brightness, drawn once. A CSS filter would be computed in every frame.
    const sock = q(".leg-lit")[0] as HTMLImageElement;
    sock.decode().then(() => {
      if (!sock.isConnected) return; // the visitor has left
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
    if (calm) gsap.set(q(".leg-lit"), { autoAlpha: 0 }); // the light is already on the crowd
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
      if (active && !phone && !calm) gsap.ticker.add(follow);
      swing();
    };
    ScrollTrigger.create({
      trigger: scene, start: "top bottom", end: "bottom top", onToggle: watch,
      onRefresh: (self) => { fit(); watch(self); },
    });

    const [first, rest] = q(".sweep");
    if (!calm) gsap.timeline({ scrollTrigger: { trigger: scene, start: "top 25%", toggleActions: "play none none reverse" } })
      .fromTo(first, { "--p": 0 }, { "--p": 1, duration: 0.9, ease: "power1.inOut" }, 0)
      .fromTo(rest, { "--p": 0 }, { "--p": 1, duration: 0.9, ease: "power1.inOut" }, 0.35)
      // The beams take over from the light on the sock.
      .fromTo(q(".leg-lit"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 1, ease: "sine.inOut" }, 0.9)
      .fromTo(q(".lights"), { opacity: 0 }, { opacity: 1, duration: 1, ease: "sine.inOut" }, 0.9);

    return () => { gsap.ticker.remove(follow); gsap.ticker.remove(draw); unwatch(); };
  }, root);

  return (
    <section
      ref={root}
      className="relative bg-night"
      style={box(m)}
    >
      {/* Links to #finale stop at the arena, the scoreboard stops at the glow above it. */}
      <Mark id="finale" top={0} scrollMarginTop={`${-m.glow}svh`} />
      <div className="horizon">
        {/* Same grain as on the paper above, so no seam shows. It also hides stripes in the gradient. */}
        <div className="absolute inset-0 bg-[url(/media/paper-grain-alpha.webp)] opacity-35 moves" aria-hidden />
      </div>

      <div className="arena absolute inset-x-0 bottom-0 overflow-hidden" style={{ height: `${m.scene}svh` }}>
        <div className="absolute inset-0" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/arena.webp" alt="" fetchPriority="low" className="size-full object-cover phone:object-[62%_50%]" />
          <canvas className="lights absolute inset-0 size-full" />
          {/* 10px larger on every side, because it moves with the mouse */}
          <div className="arena-leg absolute -inset-2.5 moves">
            <canvas className="leg-dim absolute inset-0 size-full object-cover phone:object-[62%_50%]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/arena-leg.webp" alt="" fetchPriority="low" className="leg-lit absolute inset-0 size-full object-cover phone:object-[62%_50%]" />
          </div>
          <div className="absolute inset-x-0 top-0 h-[30svh] bg-linear-to-b from-night to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[22svh] bg-linear-to-t from-night/80 to-transparent" />
        </div>

        <h2 className="headline cap absolute inset-x-0 top-[9.2svh] text-center text-[4.85vw] whitespace-nowrap phone:text-[min(10.6vw,14svh)]">
          <Sweep to="cream">{t.title[0]}</Sweep> <Sweep to="orange">{t.title[1]}</Sweep>
        </h2>

        <footer className="label absolute inset-x-0 top-[85svh] flex items-start justify-between border-t border-white/12 px-[85px] pt-[1.8svh] phone:top-auto phone:bottom-0 phone:flex-col-reverse phone:bg-night/80 phone:px-(--margin) phone:pt-5 phone:text-[12px]">
          <p className="text-cream/65 phone:flex phone:h-[93px] phone:items-center phone:pl-[69px]">© {year} {content.brand}</p>
          <nav className="flex gap-[34px] pt-[3.7svh] text-cream/75 phone:flex-wrap phone:gap-x-6 phone:gap-y-4 phone:pt-0">
            <PauseButton />
            {content.footer.links.map((link) => <a key={link} href="#finale" className="foot-link">{link}</a>)}
            <a href="#finale" className="foot-link text-orange">{content.footer.contact} →</a>
          </nav>
        </footer>
      </div>
    </section>
  );
}
