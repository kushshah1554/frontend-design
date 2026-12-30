import * as THREE from "three";
import { motion } from "@/lib/motion";
import { quality } from "@/lib/quality";
import { world } from "@/lib/world";

const CLIPS = 8, PLAYING = 5;
const STEP = (Math.PI * 2) / 5;
const STILL = [-0.85, 0.85, Math.PI]; // reduced motion: left, right, behind the sock

/** A plane bent along the cylinder it travels on. */
function bentPlane(R: number, size: number) {
  const geometry = new THREE.PlaneGeometry(2.9 * size, 1.96 * size, 24, 1);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const angle = p.getX(i) / R;
    p.setX(i, Math.sin(angle) * R);
    p.setZ(i, Math.cos(angle) * R - R);
  }
  return geometry;
}

/** Cards on a rising spiral around the sock. Only scroll turns it. prepare() is called when a card has got a new picture. */
export function makeCards(phone: boolean, calm: boolean, prepare: () => void) {
  const COUNT = calm ? STILL.length : phone ? 6 : 10;
  const R = phone ? 3.2 * 0.6 : 3.2;
  const object = new THREE.Group();
  const geometry = bentPlane(R, phone ? 0.7 : 1);
  // The back side shows the mirrored picture. Clips repeat after eight cards.
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: 0 });
    const mesh = new THREE.Mesh(geometry, material);
    object.add(mesh);
    return { mesh, material, clip: i % CLIPS };
  });
  const used = Math.min(COUNT, CLIPS);
  // On phones the first and the last card only show their poster.
  const moves = (clip: number) => !calm && !quality.low && !(phone && (clip === 0 || clip === used - 1));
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

  const onlyPosters = () => {
    videos.forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); });
    videos.clear();
    waiting.length = 0;
    textures().forEach((texture) => { if (texture instanceof THREE.VideoTexture) texture.dispose(); });
    posters.forEach((poster, clip) => show(clip, poster));
  };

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
          if (!live || quality.low) show(clip, poster);
        });
        if (!moves(clip)) continue;
        const v = document.createElement("video");
        Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto" });
        v.addEventListener("loadeddata", () => {
          if (quality.low) return;
          live = true;
          show(clip, new THREE.VideoTexture(v));
        }, { once: true });
        v.src = `${url}.mp4`;
        videos.set(clip, v);
      }
    },
    pause: () => { play(new Set()); },
    /** Takes the pictures off the graphics card. */
    free() {
      textures().forEach((texture) => texture.dispose());
      waiting.splice(0, Infinity, ...textures());
    },
    /** Sends one picture to the graphics card. Called on every tick, so they never arrive all at once. */
    warm(gl: THREE.WebGLRenderer) {
      const next = waiting.shift();
      if (next) gl.initTexture(next);
    },
    /** Returns whether a clip is playing. */
    update(H: number) {
      if (quality.low && videos.size) onlyPosters();
      const turn = (world.court * 6.3 + world.cover * 3.2) * STEP * (COUNT / 10);
      const inFront: { clip: number; z: number }[] = [];
      cards.forEach(({ mesh, material, clip }, i) => {
        const a = calm ? STILL[i] : turn - i * STEP + 0.6; // 0 = front, grows to the right
        const y = -0.3 + (0.9 * a) / (Math.PI * 2);
        const size = 1 - (1 - THREE.MathUtils.clamp((world.grow - Math.min(i, 4) * 0.15) / 0.4, 0, 1)) ** 3;
        mesh.visible = size > 0 && !!material.map && Math.abs(y) < 0.75;
        if (!mesh.visible) return;
        mesh.position.set(Math.sin(a) * R, H * y, Math.cos(a) * R);
        mesh.rotation.y = a;
        mesh.scale.setScalar(size);
        material.color.setScalar(0.75 + 0.25 * Math.cos(a)); // half as bright at the back
        inFront.push({ clip, z: mesh.position.z });
      });
      inFront.sort((p, q) => q.z - p.z);
      return play(new Set(motion.paused ? [] : inFront.slice(0, PLAYING).map((c) => c.clip)));
    },
  };
}
