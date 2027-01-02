"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { whenDoorsOpen } from "@/lib/doors";

export type SeqHandle = { draw: (progress: number) => void };
type Props = { count: number; url: (i: number) => string; className?: string; /** The first frame is drawn. */ onReady?: () => void; ref?: Ref<SeqHandle> };

/** One frame without its transparent border: less memory and less to send to the graphics card. */
type Frame = { bmp: ImageBitmap; x: number; y: number; width: number; height: number };

const PROBE = 80; // width of the small copy that shows where the picture is

/** Pictures are cut straight from the file, because the browser does that outside the main thread. */
async function trim(file: Blob, { width, height }: { width: number; height: number }, probe: CanvasRenderingContext2D): Promise<Frame> {
  const small = await createImageBitmap(file, { resizeWidth: PROBE, resizeQuality: "low" });
  const w = small.width, h = small.height;
  probe.clearRect(0, 0, w, h);
  probe.drawImage(small, 0, 0);
  small.close();
  const { data } = probe.getImageData(0, 0, w, h);
  let left = w, top = h, right = 0, bottom = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!data[(y * w + x) * 4 + 3]) continue;
    left = Math.min(left, x); right = Math.max(right, x + 1);
    top = Math.min(top, y); bottom = Math.max(bottom, y + 1);
  }
  // one small pixel of room on every side. An empty frame keeps one corner.
  const kx = width / w, ky = height / h;
  const x = Math.floor(Math.max(0, Math.min(left, right) - 1) * kx), y = Math.floor(Math.max(0, Math.min(top, bottom) - 1) * ky);
  const x2 = Math.min(width, Math.ceil((right + 1) * kx)), y2 = Math.min(height, Math.ceil((bottom + 1) * ky));
  return { bmp: await createImageBitmap(file, x, y, x2 - x, y2 - y), x, y, width, height };
}

/** Draws an image sequence to one canvas. Call draw(0..1) from any GSAP tween. */
export default function FrameSequence({ count, url, className, onReady, ref }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<(Frame | null)[]>([]);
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
    const { bmp, x, y, width, height } = frames.current[k]!;
    const ctx = c.getContext("2d")!;
    if (c.width !== width) { c.width = width; c.height = height; }
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, x, y);
  };
  useImperativeHandle(ref, () => ({ draw }));

  useEffect(() => {
    let dead = false;
    frames.current = Array(count).fill(null);
    // every 8th frame first, then every 4th, 2nd, and the rest
    const all = Array.from({ length: count }, (_, i) => i);
    const queue = [...new Set([8, 4, 2, 1].flatMap((s) => all.filter((i) => i % s === 0)))];
    const probe = Object.assign(document.createElement("canvas"), { width: PROBE, height: PROBE * 2 }).getContext("2d", { willReadFrequently: true })!;
    // All frames of a set have the same size, so only the first one is opened in full.
    let size: Promise<{ width: number; height: number }> | undefined;
    const measure = async (file: Blob) => {
      const full = await createImageBitmap(file);
      const { width, height } = full;
      full.close();
      return { width, height };
    };
    const worker = async () => {
      while (queue.length && !dead) {
        const i = queue.shift()!;
        if (i) await whenDoorsOpen(); // decoding all frames would make the doors stutter
        if (dead) return;
        const res = await fetch(url(i));
        if (!res.ok) continue;
        const file = await res.blob();
        const frame = await trim(file, await (size ??= measure(file)), probe);
        if (dead) return frame.bmp.close();
        frames.current[i] = frame;
        last.current = -1;
        draw(want.current);
        if (i === 0) onReady?.();
      }
    };
    for (let n = 0; n < 4; n++) void worker();
    return () => { dead = true; frames.current.forEach((f) => f?.bmp.close()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return <canvas ref={canvas} className={className} aria-hidden />;
}
