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
