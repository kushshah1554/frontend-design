# Sock site: all 13 prompts

Give these to your coding agent one at a time, in order. Check each result before you send the next. The pictures they mention are in the `reference` folder of the kit.


---

# Prompt 1 of 13: Setup and rules

You are a senior creative front-end developer. We are building a one-page, scroll-driven product site for a basketball sock brand. The work comes in 13 prompts. This first one sets the rules for all of them. Do only this step now, then stop and show me the result.

## What we are building

One long, dark, film-like page. Scrolling drives everything.

1. Intro: a counter from 00 to 100 is cut out of a black screen, and a film plays inside the digits. The camera then flies through the last zero into the hero.
2. Hero: low camera on a basketball court, a player's legs from the knees down. The big headline sits behind the front leg.
3. Court: the player jumps up out of the picture. A small 3D sock breaks into square gold particles, flies to the middle and re-forms. Video cards climb around it in a spiral.
4. Tech: the player lands from above. The page now moves sideways past four large cards.
5. Curtain and initials: fourteen knitted rows close over the screen, then open on a photo. A full name shrinks into two initials sewn on the sock.
6. Testimonials: a giant three-line headline, two portrait videos, handwritten quotes.
7. Product: beams of light wash the screen from dark to cream. Two pouches drop in.
8. Finale: an orange horizon glow, then a dark arena and the footer.

A scoreboard in the corner counts down from 24 to 0.0 as the visitor scrolls.

The images in `reference/` are frames from another company's website. Match their layout, sizes, timing and motion. Do not reuse that company's name, logo, product names, photos, people or quotes. All words come from `src/content.ts`. All pictures come from `public/media`.

## Stack

- Next.js, latest version, with App Router, TypeScript and Tailwind CSS. Create it with `npx create-next-app@latest`. If the new project has an `AGENTS.md` file, read it and the docs it points to before you write code, because the APIs may be newer than your training data.
- `gsap` and `@gsap/react`. Every GSAP plugin is free now and ships in the normal npm package.
- `lenis` for smooth scrolling. Do not use ScrollSmoother. It moves the page with a transform, which breaks `position: sticky` and `position: fixed`, and this design depends on both.
- `three` and `@react-three/fiber`, with one canvas for the whole page.
- Fonts from `next/font/google`: Anton, Geist, Geist Mono, Caveat.
- No other animation, slider or UI library.

## Colors (CSS variables)

- `--night: #0B0A08` page, court, testimonials, finale
- `--tech: #110F0B` tech section
- `--cream: #F5F1E3` main light text, light buttons
- `--cream-2: #EDE5D0` second line of the testimonials headline
- `--orange: #D2683C` accent
- `--peach: #FDBE7D` hero sub-headline
- `--ink: #1E1A10` dark text on light, arrow tile in buttons
- `--ghost: #2A2724` letters that are not lit yet in scroll-driven headlines
- `--knit-a: #201A10` and `--knit-b: #1C150E` curtain rows
- `--paper: #E6DEC9` and `--paper-floor: #D5CDB8` product section

## Type

Headlines: Anton, uppercase, line-height 1.04, letter-spacing -0.005em. Add `-webkit-text-stroke: .04em transparent` to make the letters heavier. This works because the headline color is a clipped gradient (Prompt 3). It is tested in Chrome, so check it in Safari and Firefox too. For a headline with a plain color, use a stroke of the same color.

- Intro digits: `min(37.8vw, 72.6vh)`
- Hero headline: about 9.25vw, one line, tuned so it runs exactly from the left margin to the right margin
- Hero sub-headline: 3.33vw
- Court headline: 5.95vw
- Tech headline: 4.06vw
- Team headline at the end of the track: 5.64vw
- Big word on the photo: 13.1vw
- Player name: 8.06vw
- Testimonials headline: 12.67vw
- Product headline: 6.55vw
- Finale headline: 4.85vw

Labels: Geist Mono, 13 to 15px, uppercase, letter-spacing .16em. Card titles: Geist Mono 700, 34px. Body text: Geist, 20px with line-height 1.7 in the hero, 16 to 17px with line-height 1.65 elsewhere, cream at 75% opacity. Quotes: Caveat 500, 38px.

## Layout base

All sizes were measured in a 1920 x 1000 browser window. Use vw for type, widths and horizontal positions. Use vh for vertical positions. The side margin is 64px (3.33vw).

## Scroll map

`T` is how far the tech track travels sideways, about 309vw. One pixel of scroll moves the track one pixel. Put these numbers in `src/lib/scroll-map.ts` and never repeat them inside components.

- Hero: 100vh tall, normal flow, z-index 20. It slides up like a curtain off the court stage behind it.
- Court: margin-top -100vh, 425vh tall, z 10, with a sticky 100vh stage. The stage already stands behind the hero at scroll 0. It is fully visible from 100vh to 225vh, then the next section covers it until 325vh.
- Tech, curtain and initials: margin-top -100vh, z 30, total height T + 600vh. All three share one sticky 100vh stage and one scrubbed timeline of T + 500vh: track moves T, curtain closes 80vh, stays shut 20vh, opens 80vh, initials 320vh. The initials part starts 44vh into the opening.
- Testimonials: 175vh tall, z 28, `position: sticky; top: -75vh`, so its last screen stays pinned while the product section washes over it.
- Product: margin-top -100vh, 360vh tall, z 29, with a sticky 100vh stage. Light wash 100vh, pouches and hold 160vh.
- Finale: 188vh tall, z 30. An 88vh glow band, then a 100vh scene.
- Fixed layers: WebGL canvas z 25, front leg canvas z 35, header z 50, scoreboard z 60, intro z 100.

## Rules for smooth motion (every step)

1. One clock. `gsap.ticker` drives Lenis, ScrollTrigger, every 2D canvas and the WebGL render. No other animation loop anywhere.
2. Scroll-linked tweens use `scrub: true`. Lenis already smooths the scroll, so a number in `scrub` would make it feel late. The one exception is the glow in Prompt 11.
3. Move things with transforms and opacity. Do not animate top, left, width, height, margin or font-size.
4. No React state changes on scroll or mouse move. Write to refs, or to one shared plain object in `src/lib/world.ts` that the canvases read.
5. Every distance is a function, for example `() => innerHeight * 1.25`, with `invalidateOnRefresh: true`, so that resizing works.
6. Put every tween inside `useGSAP` with a scope, so it cleans up after itself.
7. Stop work that nobody sees. Pause videos, canvases and loops when their section is off screen.
8. No `filter: blur()` or `backdrop-filter` on large moving layers. Blur the image file instead.
9. Create ScrollTriggers in page order. Call `ScrollTrigger.refresh()` after the fonts load.

## Files

```
src/app/            layout.tsx  page.tsx  globals.css
src/content.ts
src/lib/            gsap.ts  scroll-map.ts  world.ts
src/components/     SmoothScroll  Sweep  Button  Scramble  FrameSequence  LoopVideo
src/sections/       Intro  Hero  Court  TechStage  Testimonials  Product  Finale
src/fixed/          Stage3D  Legs  Header  SoundButton  Scoreboard  PlayPill
public/media/
```

## Code to use as it is

```ts
// src/lib/gsap.ts
"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin, CustomEase);
CustomEase.create("snap", "0.76,0,0.24,1");
ScrollTrigger.config({ ignoreMobileResize: true });
export { gsap, ScrollTrigger, useGSAP };
```

```tsx
// src/components/SmoothScroll.tsx
"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export let lenis: Lenis | null = null;

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const l = (lenis = new Lenis({ lerp: 0.1, anchors: true }));
    l.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); l.destroy(); lenis = null; };
  }, []);
  return <>{children}</>;
}
```

```ts
// src/content.ts  (stand-in words with the right length for the layout; I will replace them)
export const content = {
  brand: "Your Brand",
  cta: "Get a quote",
  hero: {
    line: "Fast-break grip socks",
    sub: "Knitted for the final minute",
    body: "four knit zones shaped around how players move. Worn in real games. Measured on court, not in a slogan.",
    secondCta: "Explore the tech",
    rotating: ["Small things decide games.", "Made for the final quarter.", "Dry from first whistle to last.", "Grip you forget about."],
  },
  court: ["Chosen", "for every minute."],
  tech: {
    title: ["Two socks on.", "Four quarters", "without a slip."],
    note: ["Tested in real games", "First minute to last."],
    cards: [
      { tag: "Sole", name: "Holdfast", text: "Grips the insole when you plant and turn. No slide inside the shoe." },
      { tag: "Cushion", name: "Softdrop", text: "Two knit densities under heel and forefoot for every landing." },
      { tag: "Ankle", name: "Archband", text: "A firm wrap from arch to ankle that you notice on the first cut." },
      { tag: "Mesh", name: "Cooltop", text: "Open knit over the top of the foot. Dry feet late in the game." },
    ],
  },
  team: ["Make it yours", "with your", "team's initials"],
  initials: {
    word: "Sewn in.",
    name: "Adrian Wolfe",
    title: "Player initials",
    text: "Send the full roster. We sew two letters at the ankle, in thread, on every pair you order.",
    cta: "Try your initials",
  },
  testimonials: {
    title: ["Talk", "from the", "bench"],
    items: [
      { quote: "Put a real customer quote here, two short lines.", name: "Player name", role: "Team · Position" },
      { quote: "Put a second real quote here. Up to three short lines fit well.", name: "Player name", role: "Team · Number" },
    ],
  },
  product: { eyebrow: "New season", title: ["Game", "time."], cta: "Order the pair" },
  finale: { title: ["Played,", "not posed."] },
  footer: { links: ["Pause motion", "Privacy", "Terms", "Cookies", "Legal", "Accessibility", "FAQ"], contact: "Get in touch" },
  clock: ["Hero", "On the court", "The tech", "Initials", "Testimonials", "Game time", "Final whistle"],
} as const;
```

## Do now

1. Create the project, fonts, colors, the files above and `scroll-map.ts`.
2. Build every section as an empty box with its height, margin, sticky stage, z-index and background color from the scroll map. Write the section name in the middle of each.
3. Give the tech wrapper its height in JavaScript from the real track width, on load and on every ScrollTrigger refresh. Use an empty track that is 409vw wide for now, so that T is 309vw.

## Done when

- Scrolling from top to bottom is smooth, with no jump between sections.
- The hero slides up and the court already stands still behind it.
- The last screen of the testimonials stays pinned for one screen of scrolling while the product section comes over it.
- The page is about 2,140vh tall at 1920 x 1000.
- `npm run build` passes and the browser console is empty.

---

# Prompt 2 of 13: Media and stand-ins

All pictures and clips live in `public/media`. I will add the final ones later under exactly the names below. Make stand-ins now, so that every effect can be built and judged today.

## Stand-ins

- Write `scripts/make-placeholders.mjs` with `sharp`. It makes every missing image below at the right size: flat warm colors, soft light, and the file name in small type. It never overwrites a file that exists.
- For the leg frames, draw a simple leg: thigh, calf in a white sock, shoe. Bend it, then lift it out of the top of the frame across the 72 frames, as described below.
- `LoopVideo` (Prompt 3) shows the poster image when the mp4 is missing.
- For the 3D sock, use the fallback shape in Prompt 6.
- A missing file must never crash the page or leave an error in the console.

## One look for all media

Late sun in an old gym. Camera at ankle height. Warm gold light shafts against dark olive shadows. Fine film grain, soft background. No logos and no readable text on clothes or shoes.

## Files

Each entry has the file name, size, what it shows, and text that I can paste into an image or video generator.

1. `hero-plate.webp`, 2560 x 1440. The empty court. Nothing in it moves.
   Generator: Empty old basketball gym, camera at ankle height, late sun through high windows on the right, thick warm light shafts, dust in the air, dark olive wall, a blurred hoop far away left of center, glossy hardwood floor in the bottom fifth, film grain, no people, no text, 16:9.

2. `legs-back/000.webp` to `071.webp` and `legs-front/000.webp` to `071.webp`, 1600 x 900, transparent. One jump, cut out from its background. `legs-back` holds both legs. `legs-front` holds only the front leg, in exactly the same place. Frame 000 is standing. Around frame 26 the knees are bent and the shorts come into view. Around frame 45 the heels leave the floor. By frame 071 the feet are gone over the top edge.
   Generator: Basketball player from the thighs down on a plain green background, white crew socks, plain off-white high-top sneakers, standing slightly right of center, front leg close to the camera, second leg behind it to the right, warm light from the upper right, bends the knees, then jumps straight up out of the frame, locked camera, 3 seconds.

3. `intro.mp4`, 1920 x 1080, 5.7 seconds, no sound. Eight fast shots: empty gym, macro of the floor line, folded sock, macro of the knit, hands pulling the sock up, foot from the side, player standing by the hoop, foot stepping down. The last frame must be identical to `hero-plate` with leg frame 000 on top, because the intro cuts straight to the live hero.

4. `sock.glb`, under 1.5 MB, about 8,000 triangles, white knit with a normal map, hanging straight down with the toe pointing down and to the right.

5. `court/1.mp4` to `8.mp4`, 540 x 360, 4 seconds, silent loops, under 400 KB each, plus a `.webp` poster for each. Feet and socks in real play.

6. `tech/1.mp4` to `4.mp4`, 900 x 856, 5 seconds, silent loops, plus posters: a heel pressing dust off the floor, macro of thick knit, a flexing ankle from the side, toes on warm wood.
   Generator for the first one: Extreme close-up of a foot in a white ribbed crew sock pressing its heel on a dusty hardwood floor, fine dust rises, warm side light, dark background, shallow focus, slow motion.

7. `initials-bg.webp` and `initials-foot.webp`, 2560 x 1440. The first is a blurred court. The second is the cut-out foot, transparent: a leg lying sideways, sole of the shoe at the left, ankle in the middle, shin leaving the frame on the right. The sock must have an empty area at 60% from the left and 57% from the top for the initials.

8. `talk-bg.webp`, 1920 x 1000. Dark leather with thin chalk-like court lines, small plus signs and tiny dashes, a little warm light in the top left corner, everything else nearly black.

9. `talk/1.mp4` and `talk/2.mp4`, 720 x 1280. Portrait clips of your own customers who agreed to be shown, plus posters.

10. `pouch-light.webp` and `pouch-dark.webp`, 760 x 1180, transparent. A clear zip pouch with one white sock, and one with a black sock, seen from the front in soft light, no shadow.

11. `arena.webp`, `arena-lit.webp`, `arena-leg.webp`, 2560 x 1440. A dark arena with a blurred crowd, the same picture much brighter, and a cut-out standing leg in sock and dark shoe, right of center, its top fading to black.

12. `rays.webp`, 1600 x 1000, transparent. A fan of six soft gold light beams that starts at the top edge, already blurred.

13. `paper-grain.webp`, 512 x 512, seamless fine paper grain.

14. `ambient.mp3`, optional, a quiet gym sound loop.

## Commands for me

```
# clip with transparency to 72 frames
ffmpeg -i legs-front.mov -vf "fps=24,scale=1600:-1" -frames:v 72 -start_number 0 -c:v libwebp -quality 78 public/media/legs-front/%03d.webp

# small silent loop
ffmpeg -i in.mp4 -an -vf "scale=900:-2" -c:v libx264 -crf 26 -preset slow -movflags +faststart out.mp4
```

## Size limits

Everything needed for the intro and the first screen: under 5 MB. The whole page: under 30 MB. Load the media of a section only when the visitor is about one and a half screens away from it.

## Done when

- `node scripts/make-placeholders.mjs` fills `public/media`, and running it twice changes nothing.
- The list of files matches this prompt exactly.

---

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

---

# Prompt 4 of 13: Intro

Reference: `reference/04-intro.jpg`

A full-screen cover, z 100, that turns into the hero without a cut.

## Layers, back to front

1. `intro.mp4`, full screen, `object-fit: cover`, muted.
2. A canvas painted solid black, with the counter punched out of it. The film is only visible through the digits.
3. Bottom left (64px from the left, 60px from the bottom): logo, brand name in mono 16px, then a line 240px wide and 1px high. An orange line fills it from left to right with the progress.
4. Top right (64px from the right, 48px from the top): a pill button `[ SKIP ]`, 150 x 52px, 1px border, mono 14px, 60% cream.

The digits are Anton, centered, `min(37.8vw, 72.6vh)`, always at least two of them: 00, 05, 13 and so on to 100. Every digit has a slot of the same width, so the number does not jump sideways while it counts. During the count the whole number grows slowly, from 94% to 100%.

## Timeline

- 0.0s: black screen with the brand line. Lock scrolling with `lenis.stop()` and start at the top of the page.
- As soon as Anton is loaded, show 00, start the film and count.
- 0.0s to 4.7s: count from 00 to 100 at an even speed. If the hero is not ready at 100, wait there until it is, at most 4 more seconds.
- Do not copy one flaw: in the recording the counter freezes at 14 for 0.7s and then jumps to 33, because the browser was busy. Decode images and compile shaders in small steps, so that ours never stops.
- 1.6s: the skip button fades in over 0.6s.
- At 100: hold for 0.15s.
- Zoom: scale the digits from 1 to 26 in 1.0s with `expo.in`. The center of the zoom is the middle of the left stroke of the last zero, so the camera flies through that stroke.
- In the last 0.25s of the zoom the canvas fades out. A piece of black is still at the left edge at that moment. It should dissolve, not pop.
- The film must be on its last frame now. It is the same picture as the hero, so nobody sees a cut. Remove the intro, start the hero entrance (Prompt 5), and unlock scrolling 0.6s later.
- The brand line fades out 0.3s after the zoom ends.

Skip jumps to the zoom at once. Escape does the same.

## Paint function (tested)

```ts
const state = { n: 0, zoom: 1 };                         // GSAP tweens these two numbers

function paint(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const fs = Math.min(W * 0.378, H * 0.726);
  const slot = fs * 0.56;                                // same width for every digit
  const grow = 0.943 + 0.057 * (state.n / 100);
  const digits = [...String(Math.floor(state.n)).padStart(2, "0")];
  const mid = (digits.length - 1) / 2;

  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  ctx.globalCompositeOperation = "destination-out";      // from here on, drawing cuts holes
  ctx.font = `${fs}px Anton`;                             // use the real family name from next/font
  ctx.textAlign = "center";
  ctx.lineWidth = fs * 0.03;                              // makes Anton as heavy as the reference
  ctx.miterLimit = 3;

  const ox = mid * slot - fs * 0.14;                      // left stroke of the last digit
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(grow, grow);
  ctx.translate(ox, 0);
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-ox, 0);
  digits.forEach((d, i) => {
    ctx.fillText(d, (i - mid) * slot, fs * 0.43);
    ctx.strokeText(d, (i - mid) * slot, fs * 0.43);
  });
  ctx.restore();
}
```

Call it from `gsap.ticker` while the intro is alive. Limit the canvas pixel ratio to 1.5. `next/font` gives Anton a generated family name, so read it from the font object (`anton.style.fontFamily`) and wait for `document.fonts.load()` before the first paint.

## Done when

- The film plays inside the digits, and everything around them is pure black.
- The zoom goes through the last zero, not through the middle of the number.
- There is no flash, jump or color change between the film and the hero.
- With reduced motion turned on, the intro is a 0.4s fade and nothing else.

---

# Prompt 5 of 13: Hero

Reference: `reference/05-hero.jpg` and the lower rows of `reference/12-fixed-ui.jpg`

## Layers, back to front

1. `hero-plate.webp`, cover. It never moves by itself.
2. `legs-back` frame sequence (both legs), same framing as the plate.
3. Headline, one line, top of the capitals at 19.2vh, from margin to margin, `mix-blend-mode: overlay`, Sweep cream. On the dark wall it looks like faint gray-green letters. On the light beams it burns bright yellow.
4. A second copy of the headline in exactly the same place, `aria-hidden`, normal blending, color `#E8D9AC` at 85% opacity, masked with `linear-gradient(90deg, transparent 55%, #000 78%)`. It makes the right end of the line solid, as in the reference.
5. Front leg: `legs-front`, in its own fixed layer (z 35) outside the hero. The headline must pass behind the front leg and in front of the back leg.
6. Dust: about 90 warm specks, 1 to 3px, opacity .2 to .9, slowly drifting up and to the left. One 2D canvas.
7. Text and widgets.

Put `isolation: isolate` on the hero so the overlay blending stays inside it.

## Text and widgets

- Sub-headline: top of the capitals at 39.4vh, 3.33vw, color `--peach`, Sweep with orange in front.
- Paragraph: left margin, first line centered at 51vh, 410px wide, Geist 20px / 1.7, 75% white. The brand name is white and semibold.
- Buttons: top at 68.2vh, 20px apart. "Get a quote" is the normal button. "Explore the tech" is the ghost button and scrolls to the tech section.
- One rotating line in mono 14px with a 7px orange dot in front. It changes text and place every 3.0s in a loop. The old one fades out in 0.25s while the new one scrambles in for 0.65s. The four places, measured to the dot: (42.1vw, 64.9vh), (38.8vw, 50.8vh), (33.3vw, 70vh), (38vw, 58.5vh).
- Scroll hint: at 137px from the left and 53px from the bottom, a short vertical line, "Scroll to explore" in mono 13px, then a 12px orange basketball that bounces on a tiny floor line. One bounce takes 1.45s: `power2.out` going up, `power2.in` coming down, squashed to 85% height for two frames on contact.
- Tracker box: 162 x 183px, 46px from the right, 37px from the bottom. Four white corner brackets, 19px long. Label `TRK·01` in orange at the top left, a blinking orange dot at the top right, a thin circle with a crosshair in the middle, `X 66.3  Y 39.7` and `CREW / 01` in small cream text at the bottom. The numbers change a little with the mouse. On hover the box gets a faint light fill, and an orange scan line travels from top to bottom in 1.7s. The 3D sock from Prompt 6 stands in this box.

## Entrance, right after the intro

- 0.0s: headline sweep, 0.95s, linear. Logo and header button fade in over 0.4s.
- 0.9s: sub-headline sweep, 0.6s.
- 1.6s: paragraph fades in and rises 14px, 0.5s.
- 1.8s: buttons, the same, 0.12s apart.
- 2.3s: rotating line, tracker box and scroll hint fade in.

## Always alive

- Light sweep, every 4 seconds, 1.1s long: a soft diagonal band of gold light (`#F2B84B`) passes from left to right. The headline letters under it turn gold one after another, and the legs get a faint pale haze as it crosses them. Do it with one extra gradient layer on the headline and one large pre-blurred light image that moves with a transform.
- Mouse light: a very soft warm glow, 45vw wide, `mix-blend-mode: screen`, about 16% strength, follows the cursor with `gsap.quickTo`, 0.9s.
- Mouse parallax: both leg layers move together against the mouse, at most 7px sideways and 5px up or down, 0.8s smoothing. The plate and the text do not move.

## Scrolling away

- The hero scrolls up normally. Its bottom edge is not a straight cut. It fades into black through a soft, uneven, wavy edge about 12vh high. Use one pre-blurred image at the bottom of the hero.
- From 34vh to 72vh of scroll, drive both leg sequences from frame 0 to 71. The player bends the knees, and by 72vh the feet have left through the top of the picture.
- The front leg layer is fixed, so move it up with `y` from 0 to -100vh over the same 100vh of scroll. It must stay locked to the hero.
- The scroll hint is gone by 25vh.
- The header slides away while scrolling down (Prompt 12).

## Done when

- The headline is behind the front leg and in front of the back leg, at rest and during the jump.
- The front leg never drifts from the back leg by even one pixel while scrolling.
- Stopping the scroll halfway freezes the player halfway through the jump. Scrolling back plays it backward.

---

# Prompt 6 of 13: Court, 3D sock and spiral of cards

Reference: `reference/06-court.jpg`

The court stage stands still behind the hero from scroll 0. As the hero slides away, the small sock from the tracker box breaks into square gold particles, flies to the middle, and becomes a large sock. Then cards climb around it.

## Stage in the DOM (sticky, z 10), back to front

1. Night background.
2. Floor light: a flat ellipse of warm light at the bottom edge, 130vw wide, 26vh high, `#9A8C5C` in the middle fading to nothing. It grows from 20% size to full size between 25vh and 60vh of scroll.
3. `rays.webp`: a fan of gold beams from the top edge. The source sits at 78vw and slides left to 67vw by the end of the section. It fades in from 25% to 100% between 40vh and 130vh.
4. Headline: two centered lines, 5.95vw, cream at 45% opacity, on a plane with `perspective: 1200px`.

Put a second copy of the rays above the 3D canvas (fixed, z 26), 35% opacity, `mix-blend-mode: screen`. The beams then fall over the cards and the headline too.

## Canvas

One fixed React Three Fiber canvas for the whole page, z 25, transparent, long lens: `fov: 18`, camera at `[0, 0, 20]`, pixel ratio limited to 1.5.

Two traps:

- R3F sets `pointer-events: auto` on its own wrapper, so the canvas silently blocks every button under it. Pass `style={{ pointerEvents: "none" }}` to `<Canvas>`.
- Use `frameloop="never"` and let GSAP render it, so that the 3D picture and the page move in the same frame:

```tsx
function OneClock() {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    const tick = (t: number) => { if (world.cover < 1) advance(t); };   // stops when the court is covered
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [advance]);
  return null;
}
```

GSAP writes these numbers from scroll, and `useFrame` reads them. Nothing here touches React state.

```ts
// src/lib/world.ts
export const world = { hero: 0, court: 0, cover: 0, burst: 0, travel: 0, mx: 0, my: 0 };
// hero  0..1 over scroll 0 to 100vh        court 0..1 over 100vh to 225vh
// cover 0..1 over 225vh to 325vh           mx, my = smoothed mouse, -1..1
```

## The sock by scroll position

- 0 to 34vh: small, 13vh tall, fixed on screen at 94vw / 87vh, inside the tracker box. The cuff leans to the right. It turns a little toward the mouse. The tracker box belongs to the hero, so it scrolls away and leaves the sock behind. From 25vh to 34vh the light on the sock drops to 35%.
- 34vh to 61vh: it breaks up. `burst` goes from 0 to 1, `power2.out`.
- 39vh to 100vh: the cloud travels to the center on a slightly sagging curve and grows. `travel` goes from 0 to 1, `power1.inOut`. At the end the sock is 48vh tall, its cuff is at 31vh, and its middle is at 49vw.
- 109vh to 132vh: it re-forms. `burst` goes back to 0, `power2.inOut`.
- After that it floats and turns about 50 degrees around its own axis until the section is covered.

Breaking up uses three layers on the same shape:

1. The solid knit mesh. A shader throws away small blocks as `burst` grows: `if (hash(floor(position * 26.0)) < burst * 2.2) discard;`, with a gold glow on blocks that are about to go.
2. A thin gold grid of the same shape, low detail (about 20 x 14 segments), visible only while the sock is open, at most 50% opacity.
3. 1,600 square points, sampled on the surface with `MeshSurfaceSampler`. No round sprites. The squares are part of the look.

```ts
// per point: home position, one random push direction, two random numbers
const push = new THREE.Vector3().randomDirection().multiplyScalar(0.35 + Math.pow(Math.random(), 2.2) * 2.6);
```

```glsl
// vertex shader of the points
attribute vec3 aDir; attribute vec2 aRnd;
uniform float uT, uTime, uPx;            // uT = burst
varying float vTone, vAlpha;
void main() {
  float k = smoothstep(aRnd.x * .25, .75 + aRnd.x * .25, uT);
  vec3 p = position + aDir * k;
  p.y += sin(uTime * .8 + aRnd.y * 6.28) * .05 * k;
  vTone = aRnd.y;
  vAlpha = smoothstep(0., .08, uT);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  gl_PointSize = mix(4., 13., aRnd.x * aRnd.x) * uPx;
}
// fragment: vTone < .5 ? vec3(1., .965, .86) : vec3(.84, .74, .47)
```

Until `sock.glb` exists, sweep an ellipse along this curve (x, y): (0, 1.75) (0, 1.1) (-0.03, 0.45) (0.02, -0.15) (0.35, -0.72) (0.82, -1.15) (1.22, -1.48). Radii at positions along the curve (position: side radius, depth radius): 0: .42 .40, .12: .40 .38, .40: .36 .33, .55: .43 .34, .68: .40 .33, .86: .30 .30, .95: .22 .24, 1: .02 .02. Leave the cuff open.

Lighting: soft warm ambient, one gold key light from the upper right, one weak cool light from the left.

## Spiral of cards

Ten cards on a rising spiral, five per turn. Each is a 2.9 x 1.96 plane, bent along the cylinder it travels on. A card comes in at the bottom left, passes in front at the bottom, large, moves to the right, goes behind the sock while rising, and leaves at the top left.

```ts
const STEP = (Math.PI * 2) / 5, R = 3.2;
const turn = (world.court * 6.3 + world.cover * 3.2) * STEP;
cards.forEach((card, i) => {
  const a = turn - i * STEP + 0.6;                          // 0 = front, grows to the right
  card.position.set(Math.sin(a) * R, H * (-0.3 + 0.9 * a / (Math.PI * 2)), Math.cos(a) * R);
  card.rotation.y = a;                                      // H = visible height at z 0
});
```

- Cards appear between 110vh and 132vh of scroll, growing from nothing one after another, the front ones first.
- Cards at the back are 50% darker. The back of a card shows the mirrored picture.
- Only scroll turns the spiral. When the visitor stops, it stops. The clips inside keep playing.
- Use video textures. Play at most five clips at a time: the ones nearest to the front.

## Headline

- It sits behind the sock and all cards.
- From 90vh to 240vh of scroll it turns from `rotateY -26deg, rotateZ -5deg, x +17vw` to `0, 0, -3vw`. It rises from 27vh to 11vh by 325vh.
- It lights up with a timed Sweep at 135vh, second line 0.1s after the first.

## Being covered

From 225vh to 325vh the tech section slides over the stage from below with a hard straight edge. The stage does not move.

## Done when

- The sock never jumps between the tracker box, the cloud and the center.
- Scrolling back plays the whole thing backward: the sock breaks up again and returns to its box.
- Buttons in the hero can be clicked.
- The spiral moves only with scroll and never shows two cards in the same place in front.

---

# Prompt 7 of 13: Landing and the sideways track

Reference: `reference/07-tech.jpg`

## Landing

The same 72 leg frames play backward. The player who jumped out of the hero now lands here.

- The fixed Legs layer (z 35) has two canvases, back leg and front leg. In the hero only the front one is visible here, because the back one lives inside the hero. For the landing, show both.
- Before the landing starts, set the layer to `y: 0` and shift it 30vw to the left. The toe of the shoe is then at about 21vw.
- While the top edge of the tech section moves from 45% to 10% of the screen height, play the frames from 71 to 0. The feet fall in from the top, touch down with bent knees, and the player stands up. The legs overlap the court above the section edge. That is intended.
- In this section the picture is darker: front leg at 80% brightness, back leg at 25%.
- Behind the legs, the first 56vw of the track show the hero floor, very dark, fading to `--tech` on the right.
- When the track starts to move, move the Legs layer left by the same distance, and hide it once it is off screen.

## Track

One sticky stage. The track is about 409vw wide and moves left by `track.offsetWidth - innerWidth`, linear, scrubbed, one pixel per pixel of scroll. Give the track this width in CSS. Do not measure `scrollWidth`: it also counts the headline lines while they are still shifted to the right, and the track becomes too long. All positions below are on the track:

- 73.3vw: headline of three lines, top at 38vh, 4.06vw
- 117.3vw, 165.1vw, 212.9vw, 260.9vw: four cards, each 35.8vw wide and 65.7vh high
- 339.2vw: second headline of three lines, top at 37vh, 5.64vw. The track stops when it is 30.6vw from the left edge of the screen.

## Stepped headlines

Both headlines work the same way. Everything is tied to scroll, not to time. The three lines start far apart on the right, slide in one after another like stairs, and end left-aligned.

- Slide: each line moves from 160% of its own width to 0 (`xPercent`), ease `power2.out`, over 52vw of scroll. Each next line starts a little later: 13.8vw later in the first headline, 9.9vw in the second.
- Light: the Sweep of a line starts one third into its slide and ends together with it, linear. Unlit letters are dark gray (`ghost`), not invisible.
- The first headline starts 29vw of scroll before the track begins to move, so it already slides in while the section is still coming up. The last line of the second headline is in place 2vw before the track stops.
- Line 1 ends cream. Lines 2 and 3 end orange.
- Under the first headline, 46px below: two short lines in mono 13px, letter-spacing .2em, 45% cream. They ride along with the track and do not animate.

## Cards

- Rise: when the left edge of a card reaches 67vw of the screen, the card shoots up from below the screen into its place. This is timed, not scrubbed: 0.95s, `expo.out`. It plays in reverse when the visitor scrolls back.
- Drift: on top of that, each card climbs slowly while it moves left, 0.178px up for every 1px of sideways travel. Its place is exactly 31.6vh from the top at the moment its left edge is at 60.7vw. Use a wrapper for the drift and an inner element for the rise, so the two never fight.
- Look: looping clip, 1px border in 15% white, no rounded corners, a dark gradient over the bottom 45% so the text is readable.
- Text, 30px from the sides and 40px from the bottom: a row with the tag on the left and `01 / 04` on the right (mono 14px, 50% cream), a hairline, the name (mono 700, 34px), and the description (16px, at most 72% wide).
- The text comes in 0.5s after the rise starts: row, line, name, description, each fading in and rising 16px over 0.45s, 0.09s apart.

## Code

```ts
const vw = () => innerWidth / 100;
const travel = () => track.offsetWidth - innerWidth;                      // not scrollWidth

// main timeline of the stage: timeline time = pixels of scroll
tl.to(track, { x: () => -travel(), duration: travel(), ease: "none" }, 0);

// the headlines get their own triggers, because the first one starts before the stage is pinned
// startAt = pixels after the track starts, gap = delay between two lines
function steppedTitle(title: HTMLElement, startAt: () => number, gap: number) {
  const lines = gsap.utils.toArray<HTMLElement>(title.querySelectorAll(".sweep"));
  const t = gsap.timeline({
    scrollTrigger: {
      trigger: wrapper, scrub: true, invalidateOnRefresh: true,
      start: () => `top+=${startAt()} top`,
      end: () => `+=${52 * (1 + 2 * gap) * vw()}`,
    },
  });
  lines.forEach((line, i) => {
    t.fromTo(line, { xPercent: 160 }, { xPercent: 0, duration: 1, ease: "power2.out" }, i * gap)
      .fromTo(line, { "--p": 0 }, { "--p": 1, duration: 0.65, ease: "none" }, i * gap + 0.34);
  });
}
steppedTitle(firstTitle, () => -29 * vw(), 0.265);
steppedTitle(secondTitle, () => travel() - 73.8 * vw(), 0.19);
```

The time of the main timeline is measured in pixels, so rebuild it when the window is resized.

## Done when

- The landing looks like the hero jump played backward, and the player stands still before the track moves.
- Cards shoot up quickly, then glide. Nothing in the track shakes while scrolling slowly.
- The first headline is already sliding in while the section comes up, and the light runs through each line while it slides.

---

# Prompt 8 of 13: Knitted curtain and initials

Reference: `reference/08-curtain-initials.jpg`

This happens in the same sticky stage and on the same scrubbed timeline as the track. Three layers are stacked in the stage: the track, the photo scene (hidden at first), and the curtain on top.

## Curtain

- 14 rows, each one fourteenth of the screen high. Odd rows `--knit-a`, even rows `--knit-b`.
- The bottom edge of every row is a zigzag, like knitted stitches: teeth 5.4vw wide and about 2vh deep. Each row is 1.4 times as high as its slot, so its teeth hang over the row below. Upper rows lie on top of lower rows.
- Closing, 80vh of scroll: odd rows come from the left, even rows from the right. The top row starts first, the bottom row last. One row takes 62% of the time, and the starts are spread over the other 38%.
- Shut for 20vh. In the middle of it, swap the layers: hide the track, show the photo scene.
- Opening, 80vh: every row keeps going in the same direction and leaves on the other side. Now the bottom row starts first.

```ts
const ROWS = 14, TOOTH = 5.4;
const n = Math.ceil(100 / TOOTH) * 2;
const pts = ["0% 0%", "100% 0%"];
for (let i = n; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% ${i % 2 ? 100 : 79}%`);
const teeth = `polygon(${pts.join(",")})`;                  // clip-path of every row

// T = track travel, k = close, h = hold, o = open, all in pixels
gsap.set(rows, { xPercent: (i) => (i % 2 ? 101 : -101) });
tl.to(rows, { xPercent: 0, duration: k * 0.62, stagger: { each: (k * 0.38) / 13, from: "start" } }, T)
  .to(rows, { xPercent: (i) => (i % 2 ? -101 : 101), duration: o * 0.62, stagger: { each: (o * 0.38) / 13, from: "end" } }, T + k + h);
```

## Photo scene, back to front

1. `initials-bg.webp`, cover.
2. The big word, 13.1vw, top of the capitals at 6.4vh, 4.1vw from the left, orange.
3. `initials-foot.webp`, the cut-out foot, same framing as the background. It covers the lower part of the big word.
4. The full name, vertical, cream, 8.06vw, reading from top to bottom, at 91vw from the left and 2.7vh from the top. Use `writing-mode: vertical-rl` with one inline-block per letter.
5. The panel.

## Initials timeline, 320vh long

It starts 44vh into the opening of the curtain. Percentages are parts of the 320vh.

- 0 to 100%: background and foot grow together from scale 1.02 to 1.14. The big word drifts up by 3vh.
- 12 to 30%: the big word lights up from transparent to orange. No cream pass here, so set `--mid` to orange.
- 22 to 72%: the name moves to 61vw / 52vh and shrinks to 38% of its size, `power1.inOut`. It lands on the sock.
- 26 to 68%: letters fold away one at a time, starting from the end of the last name, until only the first letter of each name is left. A letter squashes to zero height and fades, and everything below it closes the gap.
- 50 to 62%: the panel opens from its top left corner.
- 60 to 75%: the panel text comes in, line by line. A 1px leader line draws itself from the left edge of the panel down to the initials (DrawSVGPlugin).
- 80 to 92%: sewing. The flat cream initials fade out, and a thread version is sewn in the same place, in the order a needle would go. A small glowing dot leads the thread.
- 92 to 100%: hold.

Fold the letters with transforms only. Measure once, then move:

```ts
const L = gsap.utils.toArray<HTMLElement>(".name > b");
const size = L.map((l) => l.offsetHeight);
const keep = [0, NAME.indexOf(" ") + 1];
const drop = L.map((_, i) => i).filter((i) => !keep.includes(i)).reverse();
const step = (part * 0.42) / drop.length;                    // part = 320vh in pixels, s0 = its start
drop.forEach((i, n) => {
  const at = s0 + part * 0.26 + step * n;
  tl.to(L[i], { scaleY: 0, opacity: 0, transformOrigin: "50% 0%", duration: step }, at);
  L.slice(i + 1).forEach((l) => tl.to(l, { y: `-=${size[i]}`, duration: step }, at));
});
```

Thread version: an SVG of the two letters in `#2A241B`, filled with a fine diagonal stitch pattern (lines 3px apart, 8 degrees off the letter stroke), edges a little rough, a soft 1px shadow, turned 90 degrees like the name. Reveal it with a mask path that follows the strokes.

## Panel

- 26.4vw wide, 69.6vw from the left, 10vh from the top, padding 34px. Dark glass: `rgb(30 26 16 / .45)` with 24px backdrop blur, 1px border in 25% white.
- An 8px square on each corner: three cream, the top right one orange.
- Title in mono 700, 34px. Text 17px / 1.7 in 65% cream. The normal button.

## Leaving

At the end, the stage scrolls up normally. The testimonials background already stands still behind it.

## Done when

- The curtain closes from the top and opens from the bottom, and no gap shows between rows when it is shut.
- The name ends exactly on the empty area of the sock at 1366, 1440 and 1920px width.
- Scrolling back unpicks the thread, unfolds the name, and closes the curtain again.

---

# Prompt 9 of 13: Testimonials

Reference: `reference/09-testimonials.jpg`

## Section

- 175vh tall, z 28, `position: sticky; top: -75vh`. It scrolls normally until its bottom reaches the bottom of the screen, then stays pinned while the product section comes over it.
- The background (`talk-bg.webp`) does not scroll. It is a fixed full-screen layer that is only visible inside this section. Use `clip-path: inset(0)` on the section and `position: fixed; inset: 0; z-index: -1` on the background. The photo scene above lifts off like a sheet, and the court drawing already stands behind it.

## Layout (vh measured from the top of the section)

- Headline in three steps, 12.67vw. Line 1 at 6.2vw / 16vh, cream. Line 2 at 20.3vw / 38.4vh, `--cream-2`. Line 3 at 28.4vw / 78.7vh, cream, followed by an orange square full stop. The positions are the top left corners of the capitals.
- The headline lies above the video frames. Line 2 overlaps the left edge of the first video, line 3 the top of the second.
- Video 1: 63.3vw / 13.8vh, 20.6vw wide, 70.2vh high.
- Video 2: 20.8vw / 86.6vh, 18.1vw wide, 61.7vh high.
- Quote 1 at 45.8vw / 64.8vh, quote 2 at 45.8vw / 115vh. Each starts with an orange line, 75 x 2px. Then the quote in Caveat 38px, line-height 1.2, cream, at most 24vw wide, turned -2 degrees. One key word may be orange.

## Video frame

- 1px border in 60% white. A 5px white square on each corner.
- Inside, in mono 13px: a blinking orange dot and `Rec` at the top left, a running timecode `00:04:00` at the top right, `Cam 01` at the bottom left, `9:16 · 60fps` at the bottom right in 60% white.
- Under the frame: name in mono 14px, and below it team and position in 50% cream.
- The clips loop silently as a preview. A click opens a dialog with the full clip, sound, play and pause, time, and a close button. Escape closes it. Stop Lenis while it is open.

## Motion

- Headline lines: timed Sweep when each line reaches 85% of the screen height. The full stop lights up last.
- Frames: first the four corner squares appear, then the border lines draw from corner to corner in 0.4s, then the picture opens from the bottom with `clip-path`, from `inset(50% 0 0 0)` to `inset(0)`, 0.9s, ease `snap`. The small labels fade in last.
- Quotes: the orange line draws from left to right in 0.3s, then the words appear one after another, 0.04s apart, as if written.
- Everything reverses when the visitor scrolls back above it.
- A very slight parallax: video 1 moves 4% faster than the page, video 2 2% slower.
- While the section is pinned and the light wash climbs over it (Prompt 10), the layers drift up a little, tied to scroll: background and headline 4vh, video 1 7vh, video 2 2vh. Make the background 4vh taller than the screen for this.

## Rule for the quotes

Only use quotes and faces of real customers who agreed to it. Until I send them, keep the stand-in text from `content.ts` visible. Do not invent quotes or names.

## Done when

- The background stands still while the headline and the videos scroll over it.
- The last screen of the section, with line 3, video 2 and quote 2, stays pinned and only drifts by the few vh above.
- Videos outside the screen are paused.

---

# Prompt 10 of 13: Light wash and product

Reference: `reference/10-product.jpg`

The only light section. The change from night to day is the main effect.

## Section

margin-top -100vh, 360vh tall, z 29, with a sticky 100vh stage. The first 100vh of its scroll are the light wash. The other 160vh are the pouches and a hold.

While the wash is below 50%, set `pointer-events: none` on the section. It is invisible at that point but lies over the testimonials and would block their videos.

## Light wash

A cream light climbs from the bottom to the top of the screen, with soft slanted beams running ahead of it, like sun through tall windows. The testimonials stay pinned underneath, drift a little (Prompt 9), and disappear in it.

```css
.product { --w: 0; margin-top: -100vh; }        /* GSAP scrubs --w from 0 to 1 over the first 100vh */

.product-stage {
  background: linear-gradient(var(--paper) 60%, var(--paper-floor) 88%, #E1D9C4);
  mask: linear-gradient(to top, #000 calc(var(--w) * 160% - 60%), transparent calc(var(--w) * 160%));
}

.shafts {                                        /* sits before the stage in the DOM */
  position: sticky; top: 0; height: 100vh; margin-bottom: -100vh; pointer-events: none;
  opacity: calc(1 - var(--w) * var(--w)); filter: blur(14px);
  background: repeating-linear-gradient(68deg,
    rgb(245 235 205 / .85) 0 2.2%, transparent 5% 9%,
    rgb(245 235 205 / .5) 11% 12%, transparent 15% 21%);
  mask: linear-gradient(to top, #000 calc(var(--w) * 150% - 30%), transparent calc(var(--w) * 150% + 22%));
}
```

This CSS works and is a good start. If it drops frames, draw the same thing in a small WebGL shader on one full-screen quad, or replace the shafts with one pre-blurred image that moves up.

Lay `paper-grain.webp` over the stage at about 35% with `mix-blend-mode: multiply`.

## Layout

- Small line: "New season", centered, 11vh, mono 15px, letter-spacing .2em, orange.
- Headline, one line, centered, top of the capitals at 14.1vh, 6.55vw. First word ink, second word orange.
- Left pouch: 25.6vw / 22.6vh, 19.5vw wide, 58.8vh high, turned -2.5 degrees.
- Right pouch: 55.5vw / 28.1vh, 19.5vw wide, 59.6vh high, turned 1.8 degrees.
- The pouches hang in front of the headline and cover its lower edge.
- Dark button, centered, 5vh from the bottom.

## Motion, scrubbed from 75vh to 190vh of the section's scroll

- The pouches come down from above the screen while the wash is still ending. Left: from 6vw further left, 70vh higher, -5 degrees. Right: from 9vw further right, 78vh higher, 6 degrees. The right one lands a little later. They fall slowly and land softly.
- Each has a shadow on the floor: a flat blurred ellipse. It is large, pale and soft while the pouch is high, and small, dark and sharp when it lands. Animate only its scale and opacity.
- The headline lights up behind the falling pouches. First word orange, then ink. Second word ink, then orange.
- The button rises 16vh into place at the end.
- Then everything holds still for the last 70vh of the section's scroll.
- At rest, each pouch floats 6px up and down in 4 seconds, not in step with the other, and tilts up to 3 degrees toward the mouse.

## Done when

- There is no visible line between dark and light at any point of the wash.
- The testimonials' videos can be clicked before the wash begins, and the product button after it.
- The header, sound button and scoreboard have switched to their light versions (Prompt 12).

---

# Prompt 11 of 13: Horizon, finale and footer

Reference: `reference/11-finale.jpg`

## Horizon

188vh tall, z 30. The top 88vh hold a glow band, the last 100vh hold the arena scene.

The band looks like a planet's edge at sunrise. When it comes in, it is flat and has almost no color: cream fades to black through gray. Then it bends into a big curve, moves down a little, and turns deep orange. One number `--g` (0 to 1) drives all of it.

```css
.horizon {
  --g: 0;                                              /* 0 = gray and flat, 1 = orange and bent */
  --m: calc(var(--g) * 100%);
  --s: calc(4vh + var(--g) * 1vh);                     /* distance between two colors */
  --r: calc(240vw / max(var(--g), .1));                /* circle radius: large = flat */
  position: absolute; inset: 0 0 auto; height: 88vh;
  background: radial-gradient(circle at 50% calc(var(--g) * var(--g) * 26vh - var(--r)),
    #E1D9C4 calc(var(--r) - var(--g) * 14vh),
    color-mix(in srgb, #E4D0AA var(--m), #E1D9C4) var(--r),
    color-mix(in srgb, #E1BD93 var(--m), #D6C8B2) calc(var(--r) + var(--s)),
    color-mix(in srgb, #D79369 var(--m), #C2B19A) calc(var(--r) + 2 * var(--s)),
    color-mix(in srgb, #D26B41 var(--m), #A6957F) calc(var(--r) + 3 * var(--s)),
    color-mix(in srgb, #BA4920 var(--m), #837665) calc(var(--r) + 4 * var(--s)),
    color-mix(in srgb, #8A3A19 var(--m), #5D584E) calc(var(--r) + 5 * var(--s)),
    color-mix(in srgb, #5B2B14 var(--m), #434039) calc(var(--r) + 6 * var(--s)),
    color-mix(in srgb, #371D10 var(--m), #2C2A23) calc(var(--r) + 7 * var(--s)),
    color-mix(in srgb, #180F0A var(--m), #15130F) calc(var(--r) + 8 * var(--s)),
    #0B0A08 calc(var(--r) + 9 * var(--s)));
}
```

```ts
gsap.to(".horizon", {
  "--g": 1, ease: "none",
  scrollTrigger: { trigger: finale, start: "top 70%", end: "top 20%", scrub: 0.4 },
});
```

This is the only place where `scrub` gets a number. The glow should trail a little behind the scroll: when the visitor scrolls back up quickly, the band is still orange while it leaves at the bottom.

Put fine film grain over the band so the gradient shows no stripes. If this repaint drops frames, draw the same gradient in a small WebGL shader.

## Arena scene, the last 100vh

1. `arena.webp`, cover: blurred crowd, hoop, glossy floor.
2. Two spotlight beams from above. They swing left and right, out of step with each other. One swing from side to side takes about 2.5 seconds, `sine.inOut`, with a short rest at the end. (The recording shows only a part of the loop, so adjust this by eye.) Where a beam points, the crowd and the floor become bright and warm. Do this with `arena-lit.webp` on top of the dark picture, visible only through two soft round masks that move with the beams.
3. `arena-leg.webp`, right of center. The sock is brightly lit when the scene comes in and dims to about half within one second, when the beams take over. It moves at most 10px against the mouse.
4. Headline, one line, centered, top of the capitals at 9.2vh, 4.85vw. The first word ends cream, the rest ends orange. Timed Sweep: first word at once, the rest 0.35s later.

## Footer, inside the same scene

- A hairline in 12% white across the full width, 85vh from the top of the scene.
- Left, 85px from the edge: `© <current year> <brand>` in mono 14px, 45% cream. A small credit line may go under it.
- Right, 85px from the edge: the links from `content.ts` in one row, mono 14px, uppercase, 34px apart, 65% cream. The last one, "Get in touch →", is orange. On hover the text turns cream, and a 1px line draws under it from the left.
- "Pause motion" is a button, not a link. It stops every looping and automatic animation and all preview clips, and its label changes to "Play motion". Scrolling still works. Remember the choice.

## Done when

- The glow has no hard edge at the top, left or right, at any scroll position.
- The page ends exactly with the arena scene. Nothing can be scrolled below it.
- "Pause motion" really stops everything that moves on its own.

---

# Prompt 12 of 13: Header, sound, scoreboard, play pill

Reference: `reference/12-fixed-ui.jpg`

## Header (z 50)

- Logo at the left margin, 51px from the top, about 77px wide. Large button "Get a quote" at the right margin, 51px from the top.
- Scrolling down hides the header upward in 0.45s. Scrolling up brings it back. Within the first 10vh it is always visible.

## Sound button

- Circle, 53px, 64px from the left, 25px from the bottom. 1px border in 20% white, dark glass inside.
- Four thin bars in the middle. They grow and shrink in a wave, one after another, 1.65s per loop.
- Sound is off when the page opens. A click fades `ambient.mp3` in over 0.8s, another click fades it out. When sound is off, the bars are at 60% opacity. Add an `aria-label` and `aria-pressed`.

## Scoreboard (z 60)

- 288 x 82px, 64px from the right, 27px from the bottom. Dark glass, 1px border in 25% white, a 5px white square on the top left and the bottom right corner.
- It fades in when the court is fully visible (100vh of scroll), and out again above that point.
- Left: the clock as a red LED dot matrix on a small canvas. Unlit dots stay faintly visible, lit dots glow.
- Middle: the section name in mono 13px, and under it `03 / 07` in 50% cream. Names come from `content.clock`. The name scrambles when the section changes.
- Right: a hairline, then a small orange triangle. A click scrolls smoothly to the next section.
- Bottom: a ruler of 24 short lines. They go dim from the right as time runs out.

```ts
// progress = 0 at 100vh of scroll, 1 at the end of the page
const left = 24 * (1 - progress);
const text = left >= 5 ? String(Math.ceil(left)).padStart(2, "0") : left.toFixed(1);   // "24" … "05", "4.9" … "0.0"

// 5 x 7 dots, one number per row, highest bit = left column
const DIGITS: Record<string, number[]> = {
  0: [14, 17, 17, 17, 17, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14],   2: [14, 17, 1, 6, 8, 16, 31],
  3: [30, 1, 1, 14, 1, 1, 30],     4: [2, 6, 10, 18, 31, 2, 2],  5: [31, 16, 30, 1, 1, 17, 14],
  6: [14, 16, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],    8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
};
```

- Redraw the canvas only when the text changes. When a digit changes, the old dots fade out over 0.25s while the new ones light up.
- Under 5 seconds: tenths with a dot between the digits, and the ruler lines that are still lit turn orange.
- At 0.0: the digits blink four times in one second, the border flashes orange, and then the whole widget fades out, because the footer needs the space.

If the numbers of the scroll map are right, the clock shows about these values at 1920 x 1000: 22 when the player lands, 14 when the curtain starts to close, 12 when it opens, 11 when the big word lights up, 7 in the testimonials, about 5 during the light wash, 3.3 when the pouches land, 0.0 at the end. Use this as a check for the whole page.

## Light version

While the product section fills the screen (wash above 50%, until the horizon reaches the widget), the logo turns ink, the header button uses the dark variant, the sound button and the scoreboard switch to cream glass with ink text. All of it changes in 0.3s. The orange stays.

## Play pill

A small cream pill, 55 x 21px, with an orange dot and "PLAY" in mono 9px. It replaces the cursor over the testimonial videos and follows it with `gsap.quickTo`, 0.35s. It grows from scale 0 when the cursor enters and shrinks when it leaves.

The site in the recording has a bug here: when the page scrolls under a resting cursor, the pill stays on the screen until the mouse moves. Avoid it. On every scroll, check with `document.elementFromPoint` if the cursor is still over a video, and hide the pill if it is not. Touch devices get a small fixed play button on each video instead.

## Done when

- The scoreboard matches the check values above within one second.
- No fixed widget ever covers a link or button that the visitor needs.
- Everything can be reached and used with the keyboard.

---

# Prompt 13 of 13: Smoothness, phones, final check

The recording shows only the desktop version. The rules for phones below are new, not copied from it.

## 1. Make it smooth

Test a production build (`npm run build && npm start`), not the dev server. Use the Performance panel with 4x CPU slowdown.

- Target: 60 frames per second on a normal laptop while scrolling, with no single frame over 50ms. The recording shows dropped frames when the scroll is fast. Ours should not.
- Find every animation that causes layout or large repaints, and turn it into a transform or an opacity change.
- Draw a canvas only when something changed: frame index, clock text, scroll position.
- Stop the WebGL canvas when the court is covered. Give textures back (`dispose`) when the visitor is more than three screens away.
- At most five preview clips play at once on the whole page, and only inside the screen.
- `will-change: transform` only while a layer is moving.
- Adaptive quality: measure the frame time during the first two seconds of scrolling. If the average is above 20ms, lower the pixel ratio to 1, the points to 800, and show posters instead of clips in the spiral. Never raise it again in the same visit.
- Load in this order: fonts and intro film, hero, court, the rest. Keep three.js out of the first JavaScript bundle with `next/dynamic` and `ssr: false`.
- Animate with `gsap.matchMedia()`, so that desktop, phone and reduced-motion versions never mix.

## 2. Phones and small screens (below 900px)

- Use `svh` instead of `vh` for all sticky stages, so the browser bar does not make them jump.
- Side margin 20px. Header button at normal size. No tracker box, no rotating line, no mouse effects.
- Hero: headline on two lines, about 19vw, still behind the front leg. Text and buttons at the bottom.
- Leg frames: a second set at 800 x 1200 with 36 frames.
- Court: 700 points, six cards, radius 60%. Posters instead of clips on the outer cards.
- Tech: the track stays sideways. Cards are 78vw wide and 60svh high, with 8vw between them. The stepped headlines use half of the horizontal shift.
- Curtain: 10 rows, teeth 14vw wide.
- Initials: the panel sits at the bottom, full width. The name still runs from top to bottom on the right.
- Testimonials: one column. Headline 21vw, videos 78vw wide, quotes below each video.
- Product: pouches 44vw wide, side by side, headline above them.
- Scoreboard: 200 x 56px, only clock and section name.
- Leave touch scrolling native. Do not turn on `syncTouch`.

## 3. Reduced motion and accessibility

- With `prefers-reduced-motion: reduce`: no intro, no sweep loops, no parallax, no particles. The sock and three cards stand still. The track becomes a normal vertical list. The curtain becomes a fade. Everything can be read.
- One `h1`. A logical heading order. All text is real text in the HTML, also when it is split or drawn on a canvas.
- A skip link to the content, visible focus styles, alt text for every picture that carries meaning, `aria-hidden` for decoration.
- Text over pictures has at least 4.5:1 contrast.

## 4. Final check

Go through the page next to the reference sheets, section by section, at 1920 x 1000. Write a short table with three columns: section, difference, fix. Then fix everything you found. Check these points in particular:

- The headline passes behind the front leg and in front of the back leg.
- The sock goes tracker box, particles, center, solid, without a jump, forward and backward.
- The jump and the landing are the same movement.
- Three headline lines close up while they light up.
- Curtain: closes from the top, opens from the bottom.
- Name to initials to thread, ending exactly on the sock.
- The testimonials stay pinned under the light wash and only drift a few vh.
- The clock shows the values from Prompt 12.
- Resizing the window in the middle of the page breaks nothing. Reloading in the middle of the page works.
- Works in Chrome, Safari, Firefox and Edge.

## Done when

- The table is empty.
- Lighthouse on the production build: performance 80 or more on desktop, accessibility 95 or more.
- Scrolling slowly, quickly, and backward never shows a flash, an empty canvas or a jump.
