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
