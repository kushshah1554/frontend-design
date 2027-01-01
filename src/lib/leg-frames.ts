// scroll in vh -> frame of the leg sequence (0 to 71)
const KEYS = [[11, 0], [33, 26], [45, 28], [56, 43], [60, 49], [72, 71]];

export function legFrameAt(scroll: number) {
  if (scroll <= KEYS[0][0]) return 0;
  const i = KEYS.findIndex((k) => k[0] > scroll);
  if (i < 0) return 71;
  const [s0, f0] = KEYS[i - 1], [s1, f1] = KEYS[i];
  return Math.round(f0 + ((scroll - s0) / (s1 - s0)) * (f1 - f0));
}
