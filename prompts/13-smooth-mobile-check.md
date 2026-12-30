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
