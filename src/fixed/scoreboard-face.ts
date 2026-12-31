import { gsap } from "@/lib/gsap";
import { sections } from "@/lib/jump";

export const two = (n: number) => String(n).padStart(2, "0");

// 5 x 7 dots, one number per row, highest bit = left column
const DIGITS: Record<string, number[]> = {
  0: [14, 17, 17, 17, 17, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14],   2: [14, 17, 1, 6, 8, 16, 31],
  3: [30, 1, 1, 14, 1, 1, 30],     4: [2, 6, 10, 18, 31, 2, 2],  5: [31, 16, 30, 1, 1, 17, 14],
  6: [14, 16, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],    8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
};
const PITCH = 5.2, DOT = 4.2, PAD = 6; // px, PAD = room for the glow
export const WIDTH = 12 * PITCH + 2 * PAD, HEIGHT = 7 * PITCH + 2 * PAD;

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

/** Draws what the scoreboard shows. rename = scrambles the name to a new one */
export function createFace(root: HTMLElement, rename: (name: string) => void) {
  const show = led(root.querySelector("canvas")!);
  const ticks = root.querySelectorAll(".tick"), number = root.querySelector(".number")!;
  let text = "", lit = -1;
  return {
    /** left = seconds, 24 to 0 */
    clock(left: number) {
      const now = left >= 5 ? two(Math.ceil(left)) : left.toFixed(1);
      if (now !== text) show((text = now));
      const count = Math.ceil(left);
      if (count !== lit) {
        lit = count;
        ticks.forEach((tick, i) => tick.classList.toggle("on", i < count));
      }
      root.classList.toggle("low", left < 5);
    },
    /** 0 = the first section */
    section(i: number) {
      rename(sections[i].name);
      number.textContent = `${two(i + 1)} / ${two(sections.length)}`;
    },
  };
}
