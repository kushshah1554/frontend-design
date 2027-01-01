import * as THREE from "three";

// Side view of the sock, 1 unit tall, from the cuff to the toe.
// Every line: point on the back (x, y), point on the front (x, y), half depth.
// In the heel the lines spread like a fan. That is what makes it look like a sock and not like a tube.
const RINGS = [
  [-0.126, 0.462, 0.090, 0.456, 0.104],                          // inside of the cuff, gives it thickness
  [-0.140, 0.499, 0.104, 0.491, 0.116],
  [-0.156, 0.490, 0.120, 0.482, 0.129],
  [-0.152, 0.440, 0.113, 0.430, 0.124],
  [-0.148, 0.350, 0.103, 0.342, 0.118],
  [-0.148, 0.240, 0.088, 0.236, 0.109],
  [-0.155, 0.130, 0.072, 0.134, 0.099],
  [-0.172, 0.045, 0.068, 0.062, 0.095],
  [-0.200, -0.030, 0.076, 0.012, 0.097],
  [-0.222, -0.105, 0.092, -0.030, 0.102],
  [-0.216, -0.172, 0.116, -0.074, 0.106],
  [-0.176, -0.222, 0.148, -0.120, 0.107],
  [-0.112, -0.262, 0.186, -0.172, 0.105],
  [-0.030, -0.312, 0.228, -0.226, 0.103],
  [0.062, -0.372, 0.276, -0.284, 0.101],
  [0.150, -0.426, 0.326, -0.340, 0.096],
  [0.232, -0.470, 0.374, -0.394, 0.082],
  [0.296, -0.494, 0.404, -0.436, 0.058],
  [0.346, -0.496, 0.412, -0.464, 0.030],
  [0.384, -0.488, 0.404, -0.480, 0.006],
];

export function sockGeometry(rows = 140, around = 72) {
  const last = RINGS.length - 1, position: number[] = [], uv: number[] = [], index: number[] = [];
  const mix = (n: number, t: number) => {                       // smooth curve through all lines
    const i = Math.min(last - 1, Math.floor(t * last)), f = t * last - i;
    const [p, a, b, q] = [i - 1, i, i + 1, i + 2].map((k) => RINGS[Math.min(last, Math.max(0, k))][n]);
    return a + 0.5 * f * (b - p + f * (2 * p - 5 * a + 4 * b - q + f * (3 * (a - b) + q - p)));
  };
  let length = 0, before: number[] | null = null;
  const along: number[] = [];
  for (let r = 0; r <= rows; r++) {
    const t = r / rows, [bx, by, fx, fy, depth] = [0, 1, 2, 3, 4].map((n) => mix(n, t));
    const x = (bx + fx) / 2, y = (by + fy) / 2;
    if (before) length += Math.hypot(x - before[0], y - before[1]);
    before = [x, y];
    along.push(length);
    for (let s = 0; s <= around; s++) {
      const a = (s / around) * Math.PI * 2, c = Math.cos(a);
      position.push(x + ((fx - bx) / 2) * c, y + ((fy - by) / 2) * c, Math.sin(a) * depth);
    }
  }
  for (let r = 0; r <= rows; r++) for (let s = 0; s <= around; s++) uv.push(s / around, along[r] / length);
  for (let r = 0; r < rows; r++) for (let s = 0; s < around; s++) {
    const a = r * (around + 1) + s, b = a + around + 1;
    index.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  const n = g.attributes.normal;                                 // no visible seam where the ring closes
  for (let r = 0; r <= rows; r++) {
    const a = r * (around + 1), b = a + around;
    const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}
