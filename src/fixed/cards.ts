import * as THREE from "three";
import { motion } from "@/lib/motion";
import { quality } from "@/lib/quality";
import { world } from "@/lib/world";

const CLIPS = 8, PLAYING = 5;
const ALWAYS = [2, 6]; // the 3rd and 7th card, two people talking: they stay videos on slow computers and play first
/** On slow computers the other cards only show their poster. */
const still = (clip: number) => quality.low && !ALWAYS.includes(clip);
// The path, measured on the reference: an oval around the sock, seen by a wide lens from a little below.
const STEP = 1.35, START = 1.8; // radians between two cards, and where the first one starts
const WIDE = 3.24, DEEP = 2.21, CLIMB = 6.42; // half width, half depth, height of one round
const FOV = 37.8, DISTANCE = 9.43, LOOK_UP = 0.158;
const STILL = [-0.55, 0.65, 3.95]; // reduced motion: front left, front right, behind the sock at the top left

/** Cards on a rising spiral around the sock. Only scroll turns it. prepare() is called when a card has got a new picture. */
export function makeCards(phone: boolean, calm: boolean, main: THREE.PerspectiveCamera, prepare: () => void) {
  const COUNT = calm ? STILL.length : phone ? 6 : 10;
  const narrow = phone ? 0.6 : 1, small = phone ? 0.7 : 1;
  const object = new THREE.Group();
  const geometry = new THREE.PlaneGeometry(2.94 * small, 1.96 * small); // 3:2 like the clips
  // The cards have their own lens, the sock keeps the long one of the scene. With near and far in the same
  // proportion as the distance, the depths still fit: cards pass in front of the sock and behind it.
  const scale = DISTANCE / main.position.z;
  const camera = new THREE.PerspectiveCamera(FOV, 1, main.near * scale, main.far * scale);
  camera.position.z = DISTANCE;
  camera.rotation.x = LOOK_UP;
  camera.updateMatrixWorld();
  const lens = { value: new THREE.Matrix4() };
  // The back side shows the mirrored picture. Clips repeat after eight cards.
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: 0, toneMapped: false }); // the tone mapping is for the sock
    material.onBeforeCompile = (shader) => {
      shader.uniforms.lens = lens;
      shader.vertexShader = "uniform mat4 lens;\n" + shader.vertexShader.replace("#include <project_vertex>",
        "vec4 mvPosition = modelMatrix * vec4(transformed, 1.); gl_Position = lens * mvPosition;");
    };
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false; // three would check against the camera of the sock
    object.add(mesh);
    return { mesh, material, clip: i % CLIPS };
  });
  const used = Math.min(COUNT, CLIPS);
  // On phones the first and the last card only show their poster.
  const moves = (clip: number) => !calm && !still(clip) && !(phone && (clip === 0 || clip === used - 1));
  const videos = new Map<number, HTMLVideoElement>();
  const posters: THREE.Texture[] = [];
  const waiting: THREE.Texture[] = []; // not on the graphics card yet
  let loaded = false;

  const show = (clip: number, texture: THREE.Texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    for (const card of cards) if (card.clip === clip) {
      card.material.map = texture;
      card.material.needsUpdate = true;
    }
    waiting.push(texture);
    prepare();
    world.changed++;
  };
  const film = (clip: number, v: HTMLVideoElement) => {
    const texture = new THREE.VideoTexture(v);
    texture.needsUpdate = true; // sends the first picture now. Three waits until the video plays, and the card would be black
    show(clip, texture);
  };
  const textures = () => cards.flatMap(({ material }) => material.map ?? []);

  /** Returns whether a clip is playing. */
  const play = (wanted: Set<number>) => {
    let playing = false;
    videos.forEach((v, clip) => {
      // A missing clip rejects. Its poster stays on the card.
      if (wanted.has(clip) && !v.error) { if (v.paused) v.play().catch(() => {}); }
      else if (!v.paused) v.pause();
      playing ||= !v.paused && v.readyState > 1;
    });
    return playing;
  };

  const dropVideos = () => videos.forEach((v, clip) => {
    if (!still(clip)) return;
    v.pause(); v.removeAttribute("src"); v.load();
    videos.delete(clip);
    const texture = cards.find((card) => card.clip === clip)!.material.map;
    if (texture instanceof THREE.VideoTexture) {
      texture.dispose();
      if (waiting.includes(texture)) waiting.splice(waiting.indexOf(texture), 1);
    }
    if (posters[clip]) show(clip, posters[clip]);
  });

  return {
    object,
    load() {
      if (loaded) return;
      loaded = true;
      for (let clip = 0; clip < used; clip++) {
        const url = `/media/court/${clip + 1}`;
        let live = false;
        new THREE.TextureLoader().load(`${url}.webp`, (poster) => {
          posters[clip] = poster;
          if (!live || still(clip)) show(clip, poster);
        });
        if (!moves(clip)) continue;
        const v = document.createElement("video");
        Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto" });
        v.addEventListener("loadeddata", () => {
          if (still(clip)) return;
          live = true;
          film(clip, v);
        }, { once: true });
        v.src = `${url}.mp4`;
        videos.set(clip, v);
      }
    },
    pause: () => { play(new Set()); },
    /** Takes the pictures off the graphics card. */
    free() {
      textures().forEach((texture) => texture.dispose());
      // A video texture never updates again after dispose(), so those clips need a new one.
      videos.forEach((v, clip) => {
        if (cards.find((card) => card.clip === clip)!.material.map instanceof THREE.VideoTexture) film(clip, v);
      });
      waiting.splice(0, Infinity, ...textures());
    },
    /** The scene is over: the clips stop loading, everything leaves the graphics card. */
    dispose() {
      videos.forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); });
      [...textures(), ...posters].forEach((texture) => texture?.dispose());
      cards.forEach(({ material }) => material.dispose());
      geometry.dispose();
    },
    /** Sends one picture to the graphics card. Called on every tick, so they never arrive all at once. */
    warm(gl: THREE.WebGLRenderer) {
      const next = waiting.shift();
      if (next) gl.initTexture(next);
    },
    /** Returns whether a clip is playing. */
    update(aspect: number) {
      if (quality.low) dropVideos();
      if (camera.aspect !== aspect) {
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
      }
      lens.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const turn = START + (world.court * 6.3 + world.cover * 3.2) * STEP * (COUNT / 10);
      const inFront: { clip: number; z: number }[] = [];
      cards.forEach(({ mesh, material, clip }, i) => {
        const a = calm ? STILL[i] : turn - i * STEP; // 0 = front, grows to the right
        const size = 1 - (1 - THREE.MathUtils.clamp((world.grow - Math.min(Math.abs(i - 3), 4) * 0.15) / 0.4, 0, 1)) ** 3; // the front ones first
        mesh.visible = size > 0 && !!material.map && a > -3.3 && a < 6.6; // outside of this it is above or below the screen
        if (!mesh.visible) return;
        mesh.position.set(Math.sin(a) * WIDE * narrow, (CLIMB * a) / (Math.PI * 2), Math.cos(a) * DEEP * narrow);
        mesh.rotation.y = Math.atan2(mesh.position.x, mesh.position.z); // flat, and turned away from the sock
        mesh.scale.setScalar(size);
        material.color.setScalar(0.75 + 0.25 * Math.cos(a)); // half as bright at the back
        inFront.push({ clip, z: mesh.position.z });
      });
      const first = (clip: number) => Number(ALWAYS.includes(clip));
      inFront.sort((p, q) => first(q.clip) - first(p.clip) || q.z - p.z);
      return play(new Set(motion.paused ? [] : inFront.slice(0, PLAYING).map((c) => c.clip)));
    },
  };
}
