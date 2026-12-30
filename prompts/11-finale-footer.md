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
