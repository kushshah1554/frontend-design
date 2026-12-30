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
