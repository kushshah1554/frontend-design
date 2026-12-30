// Shared scroll and mouse state. Sections write to it, the canvases read it on every tick.
// hero  0..1 over scroll 0 to 100vh        court 0..1 over 100vh to 225vh
// cover 0..1 over 225vh to 325vh           mx, my = smoothed mouse, -1..1
// burst 0 = solid sock, 1 = open cloud     travel 0 = tracker box, 1 = center
// light = light on the sock                grow 0..1 while the cards appear
export const world = { hero: 0, court: 0, cover: 0, burst: 0, travel: 0, light: 1, grow: 0, mx: 0, my: 0 };
