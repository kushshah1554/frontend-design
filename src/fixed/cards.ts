import * as THREE from "three";
import { motion } from "@/lib/motion";
import { world } from "@/lib/world";

const COUNT = 10, CLIPS = 8, PLAYING = 5;
const STEP = (Math.PI * 2) / 5, R = 3.2;

/** A plane bent along the cylinder it travels on. */
function bentPlane() {
  const geometry = new THREE.PlaneGeometry(2.9, 1.96, 24, 1);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const angle = p.getX(i) / R;
    p.setX(i, Math.sin(angle) * R);
    p.setZ(i, Math.cos(angle) * R - R);
  }
  return geometry;
}

/** Ten cards on a rising spiral around the sock. Only scroll turns it. */
export function makeCards() {
  const object = new THREE.Group();
  const geometry = bentPlane();
  // The back side shows the mirrored picture. Clips repeat after eight cards.
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: 0 });
    const mesh = new THREE.Mesh(geometry, material);
    object.add(mesh);
    return { mesh, material, clip: i % CLIPS };
  });
  const videos: HTMLVideoElement[] = [];

  const show = (clip: number, texture: THREE.Texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    for (const card of cards) if (card.clip === clip) {
      card.material.map = texture;
      card.material.needsUpdate = true;
    }
  };

  const play = (wanted: Set<number>) => videos.forEach((v, clip) => {
    // A missing clip rejects. Its poster stays on the card.
    if (wanted.has(clip) && !v.error) { if (v.paused) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  });

  return {
    object,
    load() {
      if (videos.length) return;
      for (let clip = 0; clip < CLIPS; clip++) {
        const url = `/media/court/${clip + 1}`;
        const v = document.createElement("video");
        let live = false;
        Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto" });
        v.addEventListener("loadeddata", () => { live = true; show(clip, new THREE.VideoTexture(v)); }, { once: true });
        v.src = `${url}.mp4`;
        videos.push(v);
        new THREE.TextureLoader().load(`${url}.webp`, (poster) => { if (!live) show(clip, poster); });
      }
    },
    pause: () => play(new Set()),
    update(H: number) {
      const turn = (world.court * 6.3 + world.cover * 3.2) * STEP;
      const inFront: { clip: number; z: number }[] = [];
      cards.forEach(({ mesh, material, clip }, i) => {
        const a = turn - i * STEP + 0.6; // 0 = front, grows to the right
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
      play(new Set(motion.paused ? [] : inFront.slice(0, PLAYING).map((c) => c.clip)));
    },
  };
}
