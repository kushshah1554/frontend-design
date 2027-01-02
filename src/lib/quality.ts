import { gsap } from "@/lib/gsap";

/** Goes down once if the computer is too slow, and never up again. The 3D court reads it. */
export const quality = { low: false };

/** Measures the frame time during the first two seconds of scrolling. Returns the function that ends it. */
export function measureQuality() {
  let time = 0, frames = 0, moved = -Infinity;
  const onScroll = () => { moved = performance.now(); };
  const tick = (_: number, delta: number) => {
    if (performance.now() - moved > 150 || delta > 500) return; // standing still, or the tab was in the background
    time += delta;
    frames++;
    if (time < 2000) return;
    quality.low ||= time / frames > 20;
    stop();
  };
  const stop = () => {
    removeEventListener("scroll", onScroll);
    gsap.ticker.remove(tick);
  };
  addEventListener("scroll", onScroll, { passive: true });
  gsap.ticker.add(tick);
  return stop;
}
