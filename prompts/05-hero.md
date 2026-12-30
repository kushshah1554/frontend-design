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
