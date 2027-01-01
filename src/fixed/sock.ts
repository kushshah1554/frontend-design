import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { sockGeometry } from "@/fixed/sock-geometry";
import { quality } from "@/lib/quality";
import { burstAt, lightAt, sockAt } from "@/lib/sock-path";
import { world } from "@/lib/world";

const SQUARES = 1700, SQUARES_PHONE = 700, SQUARES_LOW = 800;
const SPOT = 0.082;                                              // radius of the gold spot, part of the screen height

const HEAD = /* glsl */ `
  varying vec2 vKnit;
  uniform float uBurst, uLight, uSpot, uPx;
  uniform vec2 uMouse;
  const vec2 THREADS = vec2(62., 98.);                           // gold threads around and along the sock
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`;
const MAIN = /* glsl */ `
  vec2 g = vKnit * THREADS, block = floor(g / 2.);               // the knit opens in blocks of 2 x 2 threads
  float n = hash(block), m = hash(block + 7.);
  // distance from the middle of this block to the mouse, in pixels
  vec2 dx = dFdx(g), dy = dFdy(g), d = (block + .5) * 2. - g;
  float det = dx.x * dy.y - dy.x * dx.y;
  vec2 mid = gl_FragCoord.xy + clamp(vec2(d.x * dy.y - d.y * dy.x, dx.x * d.y - dx.y * d.x) / (abs(det) < 1e-5 ? 1e-5 : det), -20. * uPx, 20. * uPx);
  float far = distance(mid, uMouse) / uSpot;

  // threads of the net, about 1.5px wide, thinner when the sock is small
  vec2 w = max(fwidth(g), vec2(1e-4)), line = abs(fract(g - .5) - .5) / w, reach = min(vec2(.68 * uPx), .14 / w);
  vec2 t = 1. - smoothstep(reach - .35, reach + .35, line);
  float thread = max(t.x, t.y);

  bool broken = n < smoothstep(.09, .38, uBurst) * 1.02;         // the knit falls away block by block
  bool hover = gl_FrontFacing && uBurst < .02 && far < .90 + .30 * (n - .5);
  if (broken) {
    if (thread < .5 || m < (uBurst - .45) * 1.25) discard;       // only the net is left, later in pieces
    gl_FragColor.rgb = mix(vec3(.72, .56, .27), vec3(.36, .26, .11), n) * smoothstep(.06, .7, uBurst);
  } else if (hover) {
    vec3 gold = mix(vec3(1., .95, .56), vec3(.78, .53, .24), clamp(far * .85 + (m - .5) * .35, 0., 1.));
    gl_FragColor.rgb = mix(vec3(.075, .058, .042), gold, thread);
  } else {
    gl_FragColor.rgb *= gl_FrontFacing ? uLight : .36 * uLight;  // the inside is dark
  }
`;

/** Squares on the surface, each with a push and two random numbers. */
function squares(shape: THREE.BufferGeometry, count: number) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(shape)).build(), p = new THREE.Vector3();
  const home = new Float32Array(count * 3), push = new Float32Array(count * 3), random = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    sampler.sample(p);
    p.toArray(home, i * 3);
    p.randomDirection().multiplyScalar(0.10 + Math.pow(Math.random(), 1.25) * 0.50).toArray(push, i * 3);
    random[i * 2] = Math.random();
    random[i * 2 + 1] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(home, 3));
  g.setAttribute("aPush", new THREE.BufferAttribute(push, 3));
  g.setAttribute("aRandom", new THREE.BufferAttribute(random, 2));
  return g;
}

export type Frame = {
  scroll: number;                                                // in vh
  time: number; delta: number;                                   // seconds
  width: number; height: number; pixelRatio: number;             // screen in CSS pixels
  worldHeight: number;                                           // visible height at z = 0
  mouse: { x: number; y: number } | null;                        // CSS pixels, null = no mouse
};

export function makeSock(phone: boolean) {
  const count = phone ? SQUARES_PHONE : SQUARES;
  const shape = sockGeometry();
  const knit = { uBurst: { value: 0 }, uLight: { value: 1 }, uSpot: { value: 1 }, uPx: { value: 1 }, uMouse: { value: new THREE.Vector2(-9999, -9999) } };
  const material = new THREE.MeshStandardMaterial({ color: "#d6d0c8", roughness: 1, side: THREE.DoubleSide });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, knit);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vKnit;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvKnit = uv;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>" + HEAD)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        float rib = cos(vKnit.x * 6.2832 * 96.), fade = 1. - smoothstep(.2, .6, fwidth(vKnit.x * 96.));
        normal = normalize(normal + vec3(rib * .09 * fade, 0., 0.));`)
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>" + MAIN);
  };
  const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>(shape, material);

  const dust = { uBurst: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 } };
  const points = new THREE.Points(squares(shape, count), new THREE.ShaderMaterial({
    uniforms: dust, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec3 aPush; attribute vec2 aRandom;
      uniform float uBurst, uTime, uPx; varying float vTone, vAlpha;
      void main() {
        float k = smoothstep(aRandom.x * .12, .45 + aRandom.x * .3, uBurst);   // off the sock before the net falls apart
        vec3 p = position + aPush * k;
        p.y += sin(uTime * .8 + aRandom.y * 6.28) * .014 * k;
        vTone = aRandom.y;
        vAlpha = step(fract(aRandom.x * 7.13 + aRandom.y * 3.7), uBurst * uBurst * 3.6 + uBurst * .06);   // a few squares first, then all
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        gl_PointSize = mix(4.5, 13.5, aRandom.x * aRandom.x) * uPx;
      }`,
    fragmentShader: /* glsl */ `
      varying float vTone, vAlpha;
      void main() {
        if (vAlpha < .5) discard;
        gl_FragColor = vec4(vTone < .55 ? vec3(1., .965, .86) : vec3(.80, .71, .46), 1.);
      }`,
  }));
  points.frustumCulled = false;
  mesh.frustumCulled = false;

  const body = new THREE.Group().add(mesh, points);
  body.rotation.order = "ZXY";                                   // turn first, then tilt, then lean
  // Only the sock is lit, the cards have no lighting.
  const key = new THREE.DirectionalLight("#ffeabf", 1.7), fill = new THREE.DirectionalLight("#b9b6bf", 0.3);
  key.position.set(6, 3, 1.2);
  fill.position.set(-5, 1, 3);
  const object = new THREE.Group().add(body, new THREE.AmbientLight("#d8cfc8", 0.62), key, fill);
  let spot: { x: number; y: number } | null = null;

  return {
    object,
    /** Swaps in the real model, if there is one. Its UVs must run once around the sock (u) and from the cuff to the toe (v). */
    async load() {
      const res = await fetch("/media/sock.glb");
      if (res.status !== 200) return; // 204: not delivered yet
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const { scene } = await new GLTFLoader().parseAsync(await res.arrayBuffer(), "");
      scene.updateMatrixWorld(true);
      const real = scene.getObjectsByProperty("isMesh", true)[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | undefined;
      if (!real) return;
      // Same height and middle as our own shape, so that it stands in the same place.
      const box = (g: THREE.BufferGeometry) => { g.computeBoundingBox(); return g.boundingBox!; };
      const g = real.geometry.applyMatrix4(real.matrixWorld).center();
      const size = box(g).getSize(new THREE.Vector3()), ours = box(shape);
      const k = (ours.max.y - ours.min.y) / size.y, middle = ours.getCenter(new THREE.Vector3());
      mesh.geometry = g.scale(k, k, k).translate(middle.x, middle.y, middle.z);
      points.geometry = squares(g, count);
      material.map = real.material.map;
      material.normalMap = real.material.normalMap;
      material.color.copy(real.material.color);
      material.needsUpdate = true;
      world.changed++;
    },
    /** Returns whether the next picture will be different, even if nothing else changes. */
    update(f: Frame) {
      const burst = burstAt(f.scroll), [vw, y, height, turn, lean, tilt] = sockAt(f.scroll), px = f.pixelRatio;
      const x = Math.min(vw, 100 - (height * 0.34 * f.height) / f.width);   // stays inside narrow screens
      const calm = Math.max(0, 1 - f.scroll / 60);               // turns a little toward the mouse, only at the start

      body.position.set((x / 100 - 0.5) * f.worldHeight * (f.width / f.height), (0.5 - y / 100) * f.worldHeight, 0);
      body.scale.setScalar((height / 100) * f.worldHeight);
      body.rotation.set(tilt + world.my * 0.1 * calm, turn + world.mx * 0.25 * calm + Math.max(0, f.scroll - 132) * 0.0045, lean);

      // the gold spot follows the mouse with a small delay
      if (!f.mouse) spot = null;
      else if (!spot) spot = { ...f.mouse };
      else {
        const k = 1 - Math.exp(-f.delta / 0.11);
        spot.x += (f.mouse.x - spot.x) * k;
        spot.y += (f.mouse.y - spot.y) * k;
      }
      knit.uMouse.value.set(spot ? spot.x * px : -9999, spot ? (f.height - spot.y) * px : -9999);
      knit.uSpot.value = SPOT * f.height * px * Math.min(1, height / 40);
      knit.uPx.value = px;
      knit.uBurst.value = burst;
      knit.uLight.value = lightAt(f.scroll);

      dust.uBurst.value = burst;
      dust.uTime.value = f.time;
      dust.uPx.value = px * (0.28 + (0.72 * height) / 48) * (f.height / 998);
      points.visible = burst > 0.004;
      if (quality.low) points.geometry.setDrawRange(0, SQUARES_LOW); // they are in random order
      return !!f.mouse && !!spot && Math.hypot(f.mouse.x - spot.x, f.mouse.y - spot.y) > 0.2;
    },
    dispose() {
      for (const o of [mesh, points]) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    },
  };
}
