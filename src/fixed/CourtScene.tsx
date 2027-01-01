"use client";
import { useEffect } from "react";
import type { PerspectiveCamera } from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { makeCards } from "@/fixed/cards";
import { makeSock } from "@/fixed/sock";
import { gsap } from "@/lib/gsap";
import { heroEnter, stageReady } from "@/lib/intro";
import { useScreen } from "@/lib/mode";
import { motion } from "@/lib/motion";
import { quality } from "@/lib/quality";
import { vh } from "@/lib/scroll-map";
import { burstAt } from "@/lib/sock-path";
import { world } from "@/lib/world";

const FOV = 18, DISTANCE = 20;
/** Height of the picture at z 0. */
const H = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360);

/** Lets the browser draw a few frames. */
const breathe = () => new Promise((resolve) => setTimeout(resolve, 50));

function Scene() {
  const get = useThree((s) => s.get);
  const { phone, calm } = useScreen();

  useEffect(() => {
    let dead = false;
    let stop = () => {};

    // Built in small steps with frames in between, so the counter of the intro never stops.
    const build = async () => {
      const { scene, gl, camera } = get();
      await breathe();
      if (dead) return;
      const sock = makeSock(phone);
      void sock.load(); // now, so that the sock is finished behind the intro
      await breathe();
      if (dead) return;
      const cards = makeCards(phone, calm, camera as PerspectiveCamera, () => { gl.compile(cards.object, camera, scene); }); // or it compiles while scrolling
      scene.add(sock.object, cards.object);
      await gl.compileAsync(scene, camera);
      if (dead) return;
      // One hidden picture with everything in it, so that nothing has to be uploaded later.
      gl.domElement.style.visibility = "hidden";
      get().advance(0);
      await breathe();
      gl.domElement.style.visibility = "";
      stageReady.open();
      if (dead) return;

      // GSAP renders the scene, so the 3D picture and the page move in the same frame.
      let running = false, freed = false, drawn = "";
      // The canvas lets every click through, so it never sees the mouse itself.
      let mouse: { x: number; y: number } | null = null;
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY }; };
      const leave = () => { mouse = null; };
      if (!calm) {
        addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", leave);
      }
      let floating = 0; // seconds, stands still while motion is paused
      const tick = (t: number, delta: number) => {
        if (!motion.paused) floating += delta / 1000;
        const run = world.cover < 1; // stops when the court is covered
        if (run) {
          if (quality.low && get().viewport.dpr > 1) get().setDpr(1);
          const { size, viewport, advance } = get();
          const alive = cards.update(size.width / size.height); // a clip is playing
          const scroll = calm ? 150 : scrollY / vh(1); // 150: the whole sock in the middle
          const sliding = sock.update({
            scroll, time: floating, delta: delta / 1000, mouse,
            width: size.width, height: size.height, pixelRatio: viewport.dpr, worldHeight: H,
          });
          const now = [...Object.values(world), scroll, burstAt(scroll) > 0 && floating, mouse?.x, mouse?.y, size.width, size.height, viewport.dpr, quality.low].join();
          if (alive || sliding || now !== drawn) {
            drawn = now;
            advance(t);
          }
        } else if (running) cards.pause();
        running = run;
        // Far away, the pictures leave the graphics card. On the way back they return one by one, before the court shows.
        if (!world.far) cards.warm(gl);
        else if (!freed) cards.free();
        freed = world.far;
      };
      gsap.ticker.add(tick);
      stop = () => {
        gsap.ticker.remove(tick);
        removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
        cards.pause();
        cards.free();
        scene.remove(sock.object, cards.object);
        sock.dispose();
      };
      await heroEnter.opened;
      if (dead) return;
      cards.load();
    };
    build();
    return () => { dead = true; stop(); };
  }, [get, phone, calm]);

  return null;
}

export default function CourtScene() {
  return (
    // pointerEvents: the wrapper of R3F would otherwise block every button under it
    <Canvas flat frameloop="never" dpr={[1, 1.5]} camera={{ fov: FOV, position: [0, 0, DISTANCE] }} style={{ pointerEvents: "none" }}>
      <Scene />
    </Canvas>
  );
}
