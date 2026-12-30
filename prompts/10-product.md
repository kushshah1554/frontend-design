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
