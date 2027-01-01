// Where the sock is at every scroll position. Measured frame by frame, going down and up.
// scroll in vh | middle of the sock: x in vw, y in vh | height in vh | turn, lean and tilt in radians
const KEYS = [
  [0, 93.8, 85.5, 11.9, -1.58, -0.22, 0.34],
  [10, 93.9, 84.9, 12.3, -1.50, -0.22, 0.33],
  [15.5, 94.5, 83.1, 13.2, -1.28, -0.22, 0.30],
  [21, 94.9, 81.4, 14.4, -1.15, -0.21, 0.26],
  [27, 95.3, 78.0, 16.9, -0.90, -0.19, 0.21],
  [31, 95.3, 74.5, 18.8, -0.72, -0.17, 0.18],
  [35.5, 94.4, 69.5, 21.5, -0.52, -0.15, 0.14],
  [42, 91.0, 59.0, 25.0, -0.32, -0.11, 0.09],
  [48.5, 87.0, 50.5, 28.5, -0.15, -0.07, 0.04],
  [55.5, 81.0, 44.5, 32.0, -0.07, -0.03, 0],
  [62, 75.0, 42.5, 35.0, -0.03, 0, -0.04],
  [70, 66.0, 43.0, 38.5, 0, 0, -0.12],
  [82, 56.5, 47.0, 43.0, 0, 0, -0.18],
  [92, 51.7, 51.5, 45.0, 0, 0, -0.23],
  [103, 49.2, 55.6, 45.5, 0, 0, -0.27],
  [132, 49.2, 55.7, 45.5, 0, 0, -0.27],
  [170, 49.2, 55.4, 47.8, 0.40, 0, -0.27],
  [212, 49.2, 54.5, 49.0, 0.78, 0, -0.27],
  [232, 49.2, 54.5, 49.0, 0.92, 0, -0.27],
  [330, 49.2, 54.5, 49.0, 1.50, 0, -0.27],
];

// smooth curve through all rows, no corner at the rows
export function sockAt(scroll: number) {
  const last = KEYS.length - 1;
  if (scroll <= KEYS[0][0]) return KEYS[0].slice(1);
  if (scroll >= KEYS[last][0]) return KEYS[last].slice(1);
  const i = KEYS.findIndex((k) => k[0] > scroll) - 1;
  const a = KEYS[i], b = KEYS[i + 1], p = KEYS[Math.max(0, i - 1)], q = KEYS[Math.min(last, i + 2)];
  const w = b[0] - a[0], t = (scroll - a[0]) / w, t2 = t * t, t3 = t2 * t;
  return a.slice(1).map((v, n) => {
    const c = n + 1, inn = ((b[c] - p[c]) / (b[0] - p[0])) * w, out = ((q[c] - a[c]) / (q[0] - a[0])) * w;
    return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * inn + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * out;
  });
}

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
// 0 = whole sock, 1 = cloud. Breaks at 18 to 50vh, closes again at 109 to 132vh.
export const burstAt = (scroll: number) => smooth(18, 50, scroll) * (1 - smooth(109, 132, scroll));
// the light on the big sock: dark just before it breaks, normal on the court
export const lightAt = (scroll: number) => 1 - 0.2 * smooth(12, 21, scroll) + 0.2 * smooth(60, 109, scroll);
// 1 = soft light in the tracker box, 0 = the lights of the scene
export const boxAt = (scroll: number) => 1 - smooth(11, 20, scroll);
