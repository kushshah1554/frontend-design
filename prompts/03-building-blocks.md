# Prompt 3 of 13: Building blocks

Reference: `reference/03-button-hover.jpg`

Build the small parts that every section uses. Put them on a temporary page `/lab` so I can check them alone. Use the code below as it is. It has been tested.

## 1. Sweep: a headline that lights up from left to right

One gradient, clipped to the text, slides across the line. A soft edge of the second color runs in front of the final color. This is one CSS variable per line, not one tween per letter.

```css
.sweep {
  --p: 0;                              /* 0 = dark, 1 = fully lit */
  --off: transparent;                  /* color of unlit letters */
  --x: calc(var(--p) * 170% - 70%);
  display: inline-block;
  color: transparent;
  background: linear-gradient(90deg,
    var(--final) var(--x),
    var(--mid) calc(var(--x) + 35%),
    var(--off) calc(var(--x) + 70%));
  -webkit-background-clip: text;
  background-clip: text;
}
.sweep-cream  { --final: var(--cream);  --mid: var(--orange); }
.sweep-orange { --final: var(--orange); --mid: var(--cream); }
.sweep-ink    { --final: var(--ink);    --mid: var(--orange); }
.sweep-ghost  { --off: var(--ghost); }
```

`<Sweep to="cream" | "orange" | "ink" ghost auto>` renders a real text span.

- With `auto`, it plays by itself: `--p` from 0 to 1 in 0.9 seconds, ease `power1.inOut`, when the line reaches 85% of the screen height. It reverses when the visitor scrolls back above it.
- Without `auto`, a section timeline drives `--p`.
- `ghost` is for scroll-driven headlines, where the unlit letters stay visible in dark gray.

## 2. Button

Mono label, letter-spacing .16em, 57px high, 4px corners. A dark 32px tile with an arrow sits at the right end.

On hover, 0.55 seconds, ease `cubic-bezier(.76,0,.24,1)`, all at once:

- An orange fill rises from the bottom. Its top edge is slanted: the left side is ahead of the right side, and the edge becomes level at the end.
- The label rolls up and out while a cream copy rolls in from below.
- The tile turns 90 degrees. The arrow does not turn. It slides out to the right while a second arrow slides in from the left.

Leaving plays the same thing backward.

```html
<a class="btn" href="#">
  <span class="btn-fill"></span>
  <span class="btn-label" data-text="GET A QUOTE"><span>GET A QUOTE</span></span>
  <span class="btn-tile"><span class="btn-arrows"><i>→</i><i>→</i></span></span>
</a>
```

```css
.btn {
  --d: .55s; --e: cubic-bezier(.76, 0, .24, 1);
  position: relative; flex: none; display: inline-flex; align-items: center; gap: 16px;
  height: 57px; padding: 0 13px 0 33px; border-radius: 4px; overflow: hidden; white-space: nowrap;
  background: var(--cream); color: var(--ink);
  font: 500 14px var(--font-geist-mono); letter-spacing: .16em; text-transform: uppercase;
}
.btn-fill {
  position: absolute; inset: 0; background: var(--orange);
  clip-path: polygon(0 100%, 100% 135%, 100% 200%, 0 200%);
  transition: clip-path var(--d) var(--e);
}
.btn-label { position: relative; flex: none; display: block; overflow: hidden; line-height: 1.5; }
.btn-label > span { display: block; transition: transform var(--d) var(--e); }
.btn-label::after {
  content: attr(data-text); position: absolute; inset: 0;
  transform: translateY(110%); color: var(--cream); transition: transform var(--d) var(--e);
}
.btn-tile { position: relative; flex: none; width: 32px; height: 32px; color: var(--cream); }
.btn-tile::before {
  content: ""; position: absolute; inset: 0; border-radius: 2px; background: var(--ink);
  transition: rotate var(--d) var(--e);
}
.btn-arrows { position: absolute; inset: 0; overflow: hidden; }
.btn-arrows i {
  position: absolute; inset: 0; display: grid; place-items: center;
  font-style: normal; letter-spacing: 0; transition: translate var(--d) var(--e);
}
.btn-arrows i:last-child { translate: -110% 0; }
@media (hover: hover) {
  .btn:hover .btn-fill { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
  .btn:hover .btn-label > span { transform: translateY(-110%); }
  .btn:hover .btn-label::after { transform: none; }
  .btn:hover .btn-tile::before { rotate: 90deg; }
  .btn:hover .btn-arrows i:first-child { translate: 110% 0; }
  .btn:hover .btn-arrows i:last-child { translate: 0 0; }
}
```

Variants:

- `ghost`: transparent, cream text, 1px cream border at 28% opacity, no tile.
- `dark`: ink background, cream text, cream tile with an orange arrow. Used on the light section.
- `large`: 65px high, 17px text, 36px tile. Used in the header.

Keyboard focus shows the same effect plus a 2px outline.

## 3. Scramble

Small mono labels change by scrambling. Use ScrambleTextPlugin: 0.65 seconds, characters `ABCDEFGHKLMNPRSTUVXYZ0123456789#/[]<>=*-`, letters lock in from left to right. Give the element a fixed width so nothing moves. Screen readers get the final text only.

## 4. FrameSequence: scroll-driven image frames on a canvas

```tsx
// src/components/FrameSequence.tsx
"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

export type SeqHandle = { draw: (progress: number) => void };
type Props = { count: number; url: (i: number) => string; className?: string; ref?: Ref<SeqHandle> };

/** Draws an image sequence to one canvas. Call draw(0..1) from any GSAP tween. */
export default function FrameSequence({ count, url, className, ref }: Props) {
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
    void Promise.all([worker(), worker(), worker(), worker()]);
    return () => { dead = true; frames.current.forEach((f) => f?.close()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return <canvas ref={canvas} className={className} aria-hidden />;
}
```

## 5. LoopVideo

Muted, looping, `playsInline`, `preload="none"`, with a poster. It loads when it is one and a half screens away, plays only while visible, and pauses when it leaves. If the file is missing, the poster stays.

## Done when

- On `/lab`, a headline lights up in each color version, and the button hover matches the reference sheet frame by frame.
- Dragging a slider from 0 to 1 plays the leg frames forward and backward with no flicker.
