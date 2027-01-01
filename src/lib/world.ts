// Shared scroll and mouse state. Sections write to it, the canvases read it on every tick.
// court 0..1 over 100vh to 225vh           cover 0..1 over 225vh to 325vh
// grow  0..1 while the cards appear        mx, my = smoothed mouse, -1..1
// The sock is not here: it reads the scroll position itself, see sock-path.ts.
export const START = { court: 0, cover: 0, grow: 0 };
export const world = {
  ...START, mx: 0, my: 0,
  far: false, // more than three screens below the court
  changed: 0, // counts up when a picture or model has arrived, so that the scene is drawn again
};
