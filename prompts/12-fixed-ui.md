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
