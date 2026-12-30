"use client";
import { useRef } from "react";
import Scramble, { type ScrambleHandle } from "@/components/Scramble";
import { lenis } from "@/components/SmoothScroll";
import { content } from "@/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { lightWhile } from "@/lib/light";
import { isCalm } from "@/lib/mode";
import { motion } from "@/lib/motion";
import { layer, map, STAGE, TECH_AFTER, vh } from "@/lib/scroll-map";

const NAMES = content.clock;
const LONGEST = Math.max(...NAMES.map((name) => name.length));
const SECONDS = 24;
const two = (n: number) => String(n).padStart(2, "0");

// 5 x 7 dots, one number per row, highest bit = left column
const DIGITS: Record<string, number[]> = {
  0: [14, 17, 17, 17, 17, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14],   2: [14, 17, 1, 6, 8, 16, 31],
  3: [30, 1, 1, 14, 1, 1, 30],     4: [2, 6, 10, 18, 31, 2, 2],  5: [31, 16, 30, 1, 1, 17, 14],
  6: [14, 16, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],    8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
};
const PITCH = 5.2, DOT = 4.2, PAD = 6; // px, PAD = room for the glow
const WIDTH = 12 * PITCH + 2 * PAD, HEIGHT = 7 * PITCH + 2 * PAD;

/** 70 dots of two digits, then the point between them. 1 = lit */
const pattern = (text: string) => {
  const [a, b] = text.replace(".", "");
  return [a, b].flatMap((d) => DIGITS[d].flatMap((row) => [16, 8, 4, 2, 1].map((bit) => (row & bit ? 1 : 0))))
    .concat(text.includes(".") ? 1 : 0);
};

function led(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const sharp = Math.min(2, devicePixelRatio);
  canvas.width = WIDTH * sharp;
  canvas.height = HEIGHT * sharp;
  ctx.scale(sharp, sharp);
  let from: number[] = Array(71).fill(0), to = from;
  const fade = { t: 1 };
  const level = (i: number) => from[i] + (to[i] - from[i]) * fade.t;

  const draw = () => {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    for (let i = 0; i < 71; i++) {
      const point = i === 70, digit = Math.floor(i / 35);
      const x = PAD + (point ? 5.5 : digit * 7 + (i % 5)) * PITCH;
      const y = PAD + (point ? 6 : Math.floor((i % 35) / 5)) * PITCH;
      const lit = level(i);
      if (!point) {
        ctx.fillStyle = "rgb(210 104 60 / .13)";
        ctx.fillRect(x, y, DOT, DOT);
      }
      if (!lit) continue;
      ctx.fillStyle = `rgb(226 104 58 / ${lit})`;
      ctx.shadowColor = `rgb(226 104 58 / ${lit * 0.7})`;
      ctx.shadowBlur = 5 * sharp;
      ctx.fillRect(x, y, DOT, DOT);
      ctx.shadowBlur = 0;
    }
  };
  return (text: string) => {
    from = from.map((_, i) => level(i));
    to = pattern(text);
    fade.t = 0;
    gsap.to(fade, { t: 1, duration: 0.25, ease: "none", overwrite: true, onUpdate: draw });
  };
}

export default function Scoreboard() {
  const root = useRef<HTMLDivElement>(null);
  const name = useRef<ScrambleHandle>(null);
  const next = useRef(() => {});

  useGSAP(() => {
    const el = root.current!;
    const q = gsap.utils.selector(root);
    const show = led(q("canvas")[0] as HTMLCanvasElement);
    const ticks = q(".tick"), number = q(".number")[0];
    const [tech, product, finale] = ["tech", "product", "finale"].map((id) => document.getElementById(id)!);
    lightWhile(el, { wash: 0.5, dark: 24, y: 93 });

    // For every name of the clock: where it starts to show, and where the arrow goes.
    let starts: number[] = [], goals: number[] = [];
    const measure = () => {
      const m = map.tech;
      const techEnd = tech.offsetTop + tech.offsetHeight;
      const calm = isCalm(); // then the initials are a normal section at the end of the list
      const stop = techEnd - vh(TECH_AFTER + STAGE); // the track has stopped
      const sewn = calm ? techEnd - vh(STAGE) : stop + vh(m.curtainClose + m.curtainHold);
      starts = [0, vh(100), tech.offsetTop - vh(45), sewn - (calm ? vh(50) : 0), techEnd - vh(50), product.offsetTop, finale.offsetTop - vh(20)];
      goals = [0, vh(calm ? 100 : map.court.titleLight), tech.offsetTop, sewn + (calm ? 0 : vh(m.curtainOpen)),
        techEnd, product.offsetTop + (calm ? 0 : vh(map.product.fall[1])), ScrollTrigger.maxScroll(window)];
    };

    // 0.0: four blinks in one second, then it leaves, because the footer needs the space.
    const whistle = gsap.timeline({ paused: true })
      .fromTo(q("canvas"), { opacity: 1 }, { opacity: 0.1, duration: 0.125, ease: "steps(1)", repeat: 7, yoyo: true }, 0)
      .fromTo(q(".flash"), { opacity: 0 }, { opacity: 1, duration: 0.125, ease: "steps(1)", repeat: 7, yoyo: true }, 0)
      .to(q("canvas"), { opacity: 1, duration: 0.001 }, 1)
      .call(() => { gsap.to(el, { autoAlpha: 0, duration: 0.4, overwrite: true }); }, undefined, 1);

    let text = "", lit = -1, section = 0, state = "off";
    const update = (self: ScrollTrigger) => {
      const scroll = self.scroll();
      const left = SECONDS * (1 - self.progress);
      const now = left >= 5 ? two(Math.ceil(left)) : left.toFixed(1);
      if (now !== text) show((text = now));

      const count = Math.ceil(left);
      if (count !== lit) {
        lit = count;
        ticks.forEach((tick, i) => tick.classList.toggle("on", i < count));
      }
      el.classList.toggle("low", left < 5);

      const at = Math.max(1, starts.findLastIndex((start) => scroll >= start));
      if (at !== section) {
        section = at;
        name.current?.to(NAMES[at]);
        number.textContent = `${two(at + 1)} / ${two(NAMES.length)}`;
      }
      // Near the end it lies over the links of the footer. Clicks go through to them.
      el.style.pointerEvents = scroll < vh(map.court.visibleFrom) || goals[6] - scroll < vh(8) ? "none" : "auto";

      const was = state;
      state = scroll < vh(map.court.visibleFrom) ? "off" : now === "0.0" ? "over" : "on";
      if (state === was) return;
      if (was === "over") whistle.pause(0);
      if (state === "over") {
        gsap.to(el, { autoAlpha: 1, duration: 0.2, overwrite: true });
        whistle.play(motion.paused ? 1 : 0);
      } else gsap.to(el, { opacity: state === "on" ? 1 : 0, visibility: "visible", duration: 0.4, overwrite: true }); // "off" keeps the arrow in the Tab order
    };
    ScrollTrigger.create({
      start: () => vh(map.court.visibleFrom), end: "max",
      onUpdate: update, onLeaveBack: update,
      onRefresh: (self) => { measure(); update(self); },
    });

    next.current = () => {
      const at = starts.findLastIndex((start) => scrollY >= start); // 0 = hero, reached with the keyboard
      const goal = goals[Math.min(at + 1, NAMES.length - 1)];
      const screens = Math.abs(goal - scrollY) / vh(100);
      if (!lenis) scrollTo(0, goal); // reduced motion
      else lenis.scrollTo(goal, { duration: gsap.utils.clamp(1.2, 4, screens / 1.5), easing: gsap.parseEase("power2.inOut") });
    };
  }, { scope: root });

  return (
    <div ref={root} className="widget pointer-events-none fixed right-[64px] bottom-[27px] h-[82px] w-[288px] opacity-0 phone:right-(--margin) phone:bottom-5 phone:h-14 phone:w-[200px]" style={{ zIndex: layer.scoreboard }}>
      <i className="flash absolute -inset-px border border-orange opacity-0" />
      <i className="absolute -top-[3px] -left-[3px] size-[5px] bg-current" />
      <i className="absolute -right-[3px] -bottom-[3px] size-[5px] bg-current" />
      <canvas className="absolute top-[7px] left-[9px] phone:top-[3px] phone:left-1" style={{ width: WIDTH, height: HEIGHT }} aria-hidden />
      <div className="absolute top-[12px] left-[95px] phone:top-5 phone:left-[84px]">
        <Scramble ref={name} text={NAMES[1]} chars={LONGEST} className="block! text-[13px]/[1.4] phone:text-[10px]/[1.6]" />
        <p className="number label mt-[3px] text-[13px]/[1.4] opacity-70 phone:hidden">02 / {two(NAMES.length)}</p>
      </div>
      <button
        className="absolute top-[11px] right-0 grid h-[39px] w-[48px] phone:hidden cursor-pointer place-items-center border-l border-current/25 focus-visible:outline-2 focus-visible:outline-orange"
        onClick={() => next.current()}
        aria-label={content.next}
      >
        <svg width="9" height="12" viewBox="0 0 9 12" fill="var(--orange)" aria-hidden><path d="M0 0 9 6 0 12Z" /></svg>
      </button>
      <div className="absolute inset-x-[16px] bottom-[11px] flex justify-between phone:hidden" aria-hidden>
        {Array.from({ length: SECONDS }, (_, i) => <i key={i} className="tick h-[8px] w-px bg-current" />)}
      </div>
    </div>
  );
}
