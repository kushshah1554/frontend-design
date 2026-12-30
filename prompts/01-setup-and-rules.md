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
