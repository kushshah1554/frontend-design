import { gsap } from "@/lib/gsap";

const ROWS = 14, ROWS_PHONE = 10;

/** tooth width in vw */
function teeth(width: number) {
  const n = Math.ceil(100 / width) * 2;
  const pts = ["0% 0%", "100% 0%"];
  for (let i = n; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% ${i % 2 ? 100 : 79}%`);
  return `polygon(${pts.join(",")})`;
}
const TEETH = teeth(5.4), TEETH_PHONE = teeth(14);

/** Knitted rows that close and open over the stage. addCurtain() moves them. */
export function Curtain() {
  return (
    <div
      className="pointer-events-none absolute inset-0 [--rows:14] [--teeth:var(--wide)] phone:[--rows:10] phone:[--teeth:var(--narrow)] motion-reduce:hidden"
      style={{ "--wide": TEETH, "--narrow": TEETH_PHONE } as React.CSSProperties}
      aria-hidden
    >
      {Array.from({ length: ROWS }, (_, i) => (
        <div
          key={i}
          className={`curtain-row moves absolute inset-x-0 ${i % 2 ? "bg-knit-b translate-x-[101%]" : "bg-knit-a -translate-x-[101%]"} ${i < ROWS_PHONE ? "" : "phone:hidden"}`}
          // 1.4 slots high: the teeth hang over the row below
          style={{ top: `calc(${i * 100}% / var(--rows))`, height: "calc(140% / var(--rows))", zIndex: ROWS - i, clipPath: "var(--teeth)" }}
        />
      ))}
    </div>
  );
}

/** T = start, k = close, h = hold, o = open, all in pixels of scroll. */
export function addCurtain(tl: gsap.core.Timeline, all: Element[], phone: boolean, T: number, k: number, h: number, o: number) {
  const rows = phone ? all.slice(0, ROWS_PHONE) : all;
  const gap = 0.38 / (rows.length - 1);
  // translate: none switches off the classes for the first paint, or they would add up
  gsap.set(rows, { translate: "none", x: 0, xPercent: (i) => (i % 2 ? 101 : -101) });
  tl.to(rows, { xPercent: 0, duration: k * 0.62, stagger: { each: k * gap, from: "start" } }, T)
    .to(rows, { xPercent: (i) => (i % 2 ? -101 : 101), duration: o * 0.62, stagger: { each: o * gap, from: "end" } }, T + k + h);
}
