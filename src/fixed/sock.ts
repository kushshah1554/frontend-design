import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { gsap } from "@/lib/gsap";
import { quality } from "@/lib/quality";
import { world } from "@/lib/world";

const { lerp, smoothstep } = THREE.MathUtils;
const POINTS = 1600, POINTS_PHONE = 700, POINTS_LOW = 800;

// Stand-in shape until sock.glb exists: an ellipse swept along a curve.
const PATH = [[0, 1.75], [0, 1.1], [-0.03, 0.45], [0.02, -0.15], [0.35, -0.72], [0.82, -1.15], [1.22, -1.48]];
// position along the curve, side radius, depth radius
const RADII = [
  [0, 0.42, 0.4], [0.12, 0.4, 0.38], [0.4, 0.36, 0.33], [0.55, 0.43, 0.34],
  [0.68, 0.4, 0.33], [0.86, 0.3, 0.3], [0.95, 0.22, 0.24], [1, 0.02, 0.02],
];

function radiusAt(u: number, side: 1 | 2) {
  const i = Math.min(RADII.length - 2, RADII.findLastIndex((r) => r[0] <= u));
  const a = RADII[i], b = RADII[i + 1];
  const t = (u - a[0]) / (b[0] - a[0]);
  // The last piece closes in a quarter circle, so the toe is round.
  if (i === RADII.length - 2) return b[side] + (a[side] - b[side]) * Math.sqrt(1 - t * t);
  return lerp(a[side], b[side], t * t * (3 - 2 * t));
}

/** rows along the sock, cols around it. The cuff stays open. */
function sweep(rows: number, cols: number) {
  const curve = new THREE.CatmullRomCurve3(PATH.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const position: number[] = [], uv: number[] = [], faces: number[] = [], lines: number[] = [];
  for (let r = 0; r <= rows; r++) {
    const u = r / rows;
    const p = curve.getPointAt(u), t = curve.getTangentAt(u);
    for (let c = 0; c <= cols; c++) {
      const angle = (c / cols) * Math.PI * 2;
      const side = Math.cos(angle) * radiusAt(u, 1), depth = Math.sin(angle) * radiusAt(u, 2);
      position.push(p.x - t.y * side, p.y + t.x * side, depth);
      uv.push(c / cols, 1 - u);
      const here = r * (cols + 1) + c, below = here + cols + 1;
      if (c < cols) lines.push(here, here + 1);
      if (r < rows) lines.push(here, below);
      if (r < rows && c < cols) faces.push(here, below, here + 1, here + 1, below, below + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  // First and last column are the same line. Give both the same normal, or a seam shows.
  const n = geometry.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let r = 0; r <= rows; r++) {
    const first = r * (cols + 1), last = first + cols;
    a.fromBufferAttribute(n, first).add(b.fromBufferAttribute(n, last)).normalize();
    n.setXYZ(first, a.x, a.y, a.z);
    n.setXYZ(last, a.x, a.y, a.z);
  }
  geometry.center();
  return { geometry, lines };
}

const heightOf = (g: THREE.BufferGeometry) => {
  g.computeBoundingBox();
  return g.boundingBox!.max.y - g.boundingBox!.min.y;
};

/** Small tile of knit stitches, used as a bump map. */
function knit() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  x.fillStyle = "#555";
  x.fillRect(0, 0, 64, 64);
  x.strokeStyle = "#fff";
  x.lineWidth = 15;
  x.lineCap = "round";
  for (const y of [-64, 0, 64]) {
    x.beginPath();
    x.moveTo(8, y + 8); x.lineTo(28, y + 52);
    x.moveTo(56, y + 8); x.lineTo(36, y + 52);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(56, 80);
  t.anisotropy = 4;
  return t;
}

/** Points on the surface, each with a push direction and two random numbers. */
function cloud(shape: THREE.BufferGeometry, POINTS: number) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(shape)).build();
  const home = new Float32Array(POINTS * 3), dir = new Float32Array(POINTS * 3), rnd = new Float32Array(POINTS * 2);
  const v = new THREE.Vector3();
  for (let i = 0; i < POINTS; i++) {
    sampler.sample(v);
    v.toArray(home, i * 3);
    v.randomDirection().multiplyScalar(0.35 + Math.pow(Math.random(), 2.2) * 2.6).toArray(dir, i * 3);
    rnd[i * 2] = Math.random();
    rnd[i * 2 + 1] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(home, 3));
  g.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
  g.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 2));
  return g;
}

export function makeSock(phone: boolean) {
  const count = phone ? POINTS_PHONE : POINTS;
  const uBurst = { value: 0 }, uTime = { value: 0 }, uPx = { value: 1 };
  const shape = sweep(120, 56);
  const HEIGHT = heightOf(shape.geometry);

  // 1. The solid mesh. Small blocks disappear as burst grows, the next ones glow.
  const material = new THREE.MeshStandardMaterial({ color: "#E6E1D6", roughness: 0.95, side: THREE.DoubleSide, bumpMap: knit(), bumpScale: 0.8 });
  material.onBeforeCompile = (s) => {
    s.uniforms.uBurst = uBurst;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vHome;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvHome = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uBurst; varying vec3 vHome;
        float blockHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float cut = uBurst * 2.2, block = blockHash(floor(vHome * 26.0));
        if (block < cut) discard;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1., .72, .3) * 1.4 * step(.001, uBurst) * (1. - smoothstep(cut, cut + .15, block));`);
  };
  const solid = new THREE.Mesh(shape.geometry, material);

  // 2. A thin gold grid, only while the sock is open.
  const coarse = sweep(20, 14);
  coarse.geometry.setIndex(coarse.lines);
  const gridMaterial = new THREE.LineBasicMaterial({ color: "#D9BC6E", transparent: true, depthWrite: false });
  const grid = new THREE.LineSegments(coarse.geometry, gridMaterial);

  // 3. Square points. The squares are part of the look.
  const points = new THREE.Points(cloud(shape.geometry, count), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: uBurst, uTime, uPx },
    vertexShader: `
      attribute vec3 aDir; attribute vec2 aRnd;
      uniform float uT, uTime, uPx;
      varying float vTone, vAlpha;
      void main() {
        float k = smoothstep(aRnd.x * .25, .75 + aRnd.x * .25, uT);
        vec3 p = position + aDir * k;
        p.y += sin(uTime * .8 + aRnd.y * 6.28) * .05 * k;
        vTone = aRnd.y;
        vAlpha = smoothstep(0., .08, uT);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        gl_PointSize = mix(4., 13., aRnd.x * aRnd.x) * uPx;
      }`,
    fragmentShader: `
      varying float vTone, vAlpha;
      void main() { gl_FragColor = vec4(vTone < .5 ? vec3(1., .965, .86) : vec3(.84, .74, .47), vAlpha); }`,
  }));
  points.frustumCulled = false;

  const body = new THREE.Group();
  body.add(solid, grid, points);

  const lights: [THREE.Light, number][] = [
    [new THREE.AmbientLight("#FFF1DE"), 0.9],
    [new THREE.DirectionalLight("#FFDDAE"), 1.7],
    [new THREE.DirectionalLight("#A9C2FF"), 0.45],
  ];
  lights[1][0].position.set(4, 5, 6);
  lights[2][0].position.set(-6, 1, 3);

  const object = new THREE.Group();
  object.add(body, ...lights.map(([light]) => light));
  const shown = { v: 0 };

  return {
    object,
    /** Called when the intro has gone. Also swaps in the real model, if there is one. */
    async show() {
      gsap.to(shown, { v: 1, duration: 0.5, ease: "power2.out", onUpdate: () => { world.changed++; } });
      const res = await fetch("/media/sock.glb");
      if (res.status !== 200) return; // 204: not delivered yet
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const { scene } = await new GLTFLoader().parseAsync(await res.arrayBuffer(), "");
      scene.updateMatrixWorld(true);
      const real = scene.getObjectsByProperty("isMesh", true)[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | undefined;
      if (!real) return;
      // Same height as the stand-in, so that blocks, points and grid keep their scale.
      const g = real.geometry.applyMatrix4(real.matrixWorld).center();
      const k = HEIGHT / heightOf(g);
      solid.geometry = g.scale(k, k, k);
      points.geometry = cloud(g, count);
      material.bumpMap = null;
      material.map = real.material.map;
      material.normalMap = real.material.normalMap;
      material.color.copy(real.material.color);
      material.needsUpdate = true;
      world.changed++;
    },
    update(time: number, H: number, width: number, height: number, dpr: number) {
      const { burst, travel, light, court, cover, grow, mx, my } = world;
      uBurst.value = burst;
      uTime.value = time;
      uPx.value = dpr * (height / 1000) * lerp(0.6, 1, travel);

      const small = 0.13, big = 0.48; // share of the screen height
      const unit = H / height; // world units per pixel at z 0
      // Middle of the tracker box: 127px from the right, 128px from the bottom. Phones have no box: it comes from below the screen.
      const x0 = phone ? 0 : (width / 2 - 127) * unit, y0 = phone ? -0.65 * H : (128 - height / 2) * unit;
      const x1 = -0.01 * width * unit, y1 = (0.5 - 0.31 - big / 2) * H; // cuff at 31vh
      const still = travel * (1 - burst);
      body.position.set(
        lerp(x0, x1, travel),
        lerp(y0, y1, travel) - Math.sin(Math.PI * travel) * 0.04 * H + Math.sin(time * 0.9) * 0.008 * H * still,
        0,
      );
      body.scale.setScalar((lerp(small, big, travel) * H * shown.v) / HEIGHT);

      const own = (court * 125 + cover * 100 - 32) / 193; // 0 at 132vh, 1 when covered
      const turn = lerp(-0.35, 0.52, THREE.MathUtils.clamp(own, 0, 1)); // about 50 degrees
      const home = 1 - travel;
      body.rotation.set(my * 0.18 * home, lerp(-1.15 + mx * 0.35, turn, travel), lerp(-0.38, 0, travel));

      solid.visible = shown.v > 0 && burst < 0.46;
      points.visible = burst > 0;
      if (quality.low) points.geometry.setDrawRange(0, POINTS_LOW); // they are in random order
      grid.visible = burst > 0;
      gridMaterial.opacity = 0.5 * smoothstep(burst, 0.05, 0.4) * (1 - grow * 0.4);
      for (const [l, full] of lights) l.intensity = full * light;
    },
  };
}
