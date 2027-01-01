import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { quality } from "@/lib/quality";
import { boxAt, burstAt, lightAt, sockAt } from "@/lib/sock-path";
import { world } from "@/lib/world";

const SQUARES = 1700, SQUARES_PHONE = 700, SQUARES_LOW = 800;
const SPOT = 0.082;                                              // radius of the gold spot, part of the screen height

const HEAD = /* glsl */ `
  varying vec2 vKnit;
  uniform float uBurst, uLight, uSpot, uPx;
  uniform vec2 uMouse;
  uniform float uBox;
  uniform sampler2D uLogo;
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
  } else if (gl_FrontFacing) {
    // small in the box: soft warm light from all sides. Big on the court: the scene lights.
    float soft = dot(diffuseColor.rgb, vec3(.333)) * (.62 + .38 * clamp(normal.z, 0., 1.) + .10 * normal.y);
    gl_FragColor.rgb = mix(gl_FragColor.rgb * uLight, vec3(.96, .865, .715) * soft, uBox);
  } else {
    gl_FragColor.rgb = mix(vec3(.13, .115, .10) * uLight, vec3(.32, .26, .21), uBox);   // the inside is dark
  }
`;

/** Loads the model once, every later call gets the same promise. It is 1 unit tall around 0, 0, 0, the toe points right. */
let model: Promise<THREE.Mesh> | null = null;
export const loadSock = () => (model ??= new GLTFLoader().loadAsync("/media/sock.glb").then((file) => file.scene.getObjectByName("Sock") as THREE.Mesh));

/** The logo on the cuff, as an SVG path in a box of 120 x 48. */
const LOGO = "M10 40 Q28 -16 46 40 Q59 2 72 40 Q81 18 90 40 M106 31 v9";

/** Black on transparent. */
function logoTexture() {
  const c = document.createElement("canvas"), ctx = c.getContext("2d")!;
  c.width = 512;
  c.height = 256;
  ctx.scale(512 / 120, 256 / 48);
  ctx.lineWidth = 9;
  ctx.stroke(new Path2D(LOGO));
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.anisotropy = 8;
  return t;
}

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

export function makeSock(source: THREE.Mesh, phone: boolean) {
  const shape = source.geometry, logo = logoTexture();
  const material = (source.material as THREE.MeshStandardMaterial).clone();
  for (const t of [material.map, material.normalMap]) if (t) t.anisotropy = 8;
  const knit = {
    uBurst: { value: 0 }, uLight: { value: 1 }, uBox: { value: 1 }, uSpot: { value: 1 }, uPx: { value: 1 },
    uMouse: { value: new THREE.Vector2(-9999, -9999) }, uLogo: { value: logo },
  };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, knit);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vKnit;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvKnit = uv;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>" + HEAD)
      .replace("#include <map_fragment>", `#include <map_fragment>
        vec2 mark = (vKnit - vec2(.440, .165)) / vec2(-.095, .030) + .5;      // place and size of the logo, minus = not mirrored
        if (all(greaterThan(mark, vec2(0.))) && all(lessThan(mark, vec2(1.)))) diffuseColor.rgb *= 1. - .93 * texture2D(uLogo, mark).a;`)
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>" + MAIN);
  };
  const mesh = new THREE.Mesh(shape, material);

  const dust = { uBurst: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 } };
  const points = new THREE.Points(squares(shape, phone ? SQUARES_PHONE : SQUARES), new THREE.ShaderMaterial({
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

  const object = new THREE.Group().add(mesh, points);
  object.rotation.order = "ZXY";                                 // turn first, then tilt, then lean
  let spot: { x: number; y: number } | null = null;

  return {
    object,
    /** Returns whether the next picture will be different, even if nothing else changes. */
    update(f: Frame) {
      const burst = burstAt(f.scroll), [vw, y, height, turn, lean, tilt] = sockAt(f.scroll), px = f.pixelRatio;
      const x = Math.min(vw, 100 - (height * 0.34 * f.height) / f.width);   // stays inside narrow screens
      const calm = Math.max(0, 1 - f.scroll / 60);               // turns a little toward the mouse, only at the start

      object.position.set((x / 100 - 0.5) * f.worldHeight * (f.width / f.height), (0.5 - y / 100) * f.worldHeight, 0);
      object.scale.setScalar((height / 100) * f.worldHeight);
      object.rotation.set(tilt + world.my * 0.1 * calm, turn + world.mx * 0.25 * calm, lean);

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
      knit.uBox.value = boxAt(f.scroll);

      dust.uBurst.value = burst;
      dust.uTime.value = f.time;
      dust.uPx.value = px * (0.28 + (0.72 * height) / 48) * (f.height / 998);
      points.visible = burst > 0.004;
      if (quality.low) points.geometry.setDrawRange(0, SQUARES_LOW); // they are in random order
      return !!f.mouse && !!spot && Math.hypot(f.mouse.x - spot.x, f.mouse.y - spot.y) > 0.2;
    },
    /** The model itself stays loaded for the next time. */
    dispose() {
      material.dispose();
      logo.dispose();
      points.geometry.dispose();
      points.material.dispose();
    },
  };
}
