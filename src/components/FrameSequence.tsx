"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

export type SeqHandle = { draw: (progress: number) => void };
type Props = { count: number; url: (i: number) => string; className?: string; onReady?: () => void; ref?: Ref<SeqHandle> };

/** Draws an image sequence to one canvas. Call draw(0..1) from any GSAP tween. */
export default function FrameSequence({ count, url, className, onReady, ref }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<(ImageBitmap | null)[]>([]);
  const last = useRef(-1);
  const want = useRef(0);

  const draw = (p: number) => {
    want.current = p;
    const i = Math.min(count - 1, Math.max(0, Math.round(p * (count - 1))));
    // nearest decoded frame, so fast scrolling never shows an empty canvas
    let k = -1;
    for (let d = 0; d < count && k < 0; d++) {
      if (frames.current[i - d]) k = i - d;
      else if (frames.current[i + d]) k = i + d;
    }
    const c = canvas.current;
    if (!c || k < 0 || k === last.current) return;
    last.current = k;
    const bmp = frames.current[k]!;
    const ctx = c.getContext("2d")!;
    if (c.width !== bmp.width) { c.width = bmp.width; c.height = bmp.height; }
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0);
  };
  useImperativeHandle(ref, () => ({ draw }));

  useEffect(() => {
    let dead = false;
    frames.current = Array(count).fill(null);
    // every 8th frame first, then every 4th, 2nd, and the rest
    const all = Array.from({ length: count }, (_, i) => i);
    const queue = [...new Set([8, 4, 2, 1].flatMap((s) => all.filter((i) => i % s === 0)))];
    const worker = async () => {
      while (queue.length && !dead) {
        const i = queue.shift()!;
        const res = await fetch(url(i));
        if (!res.ok) continue;
        const bmp = await createImageBitmap(await res.blob());
        if (dead) return bmp.close();
        frames.current[i] = bmp;
        last.current = -1;
        draw(want.current);
      }
    };
    void Promise.all([worker(), worker(), worker(), worker()]).then(() => { if (!dead) onReady?.(); });
    return () => { dead = true; frames.current.forEach((f) => f?.close()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return <canvas ref={canvas} className={className} aria-hidden />;
}
