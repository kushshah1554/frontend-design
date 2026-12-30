import { gsap } from "@/lib/gsap";

const ROWS = 14, TOOTH = 5.4; // tooth width in vw
const n = Math.ceil(100 / TOOTH) * 2;
const pts = ["0% 0%", "100% 0%"];
for (let i = n; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% ${i % 2 ? 100 : 79}%`);
const teeth = `polygon(${pts.join(",")})`;

/** Knitted rows that close and open over the stage. addCurtain() moves them. */
export function Curtain() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: ROWS }, (_, i) => (
        <div
          key={i}
          className={`curtain-row absolute inset-x-0 ${i % 2 ? "bg-knit-b translate-x-[101%]" : "bg-knit-a -translate-x-[101%]"}`}
          // 1.4 slots high: the teeth hang over the row below
          style={{ top: `${(i * 100) / ROWS}%`, height: `${140 / ROWS}%`, zIndex: ROWS - i, clipPath: teeth }}
        />
      ))}
    </div>
  );
}

/** T = start, k = close, h = hold, o = open, all in pixels of scroll. */
export function addCurtain(tl: gsap.core.Timeline, rows: Element[], T: number, k: number, h: number, o: number) {
  const gap = 0.38 / (ROWS - 1);
  // translate: none switches off the classes for the first paint, or they would add up
  gsap.set(rows, { translate: "none", x: 0, xPercent: (i) => (i % 2 ? 101 : -101) });
  tl.to(rows, { xPercent: 0, duration: k * 0.62, stagger: { each: k * gap, from: "start" } }, T)
    .to(rows, { xPercent: (i) => (i % 2 ? -101 : 101), duration: o * 0.62, stagger: { each: o * gap, from: "end" } }, T + k + h);
}
