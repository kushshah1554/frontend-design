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
