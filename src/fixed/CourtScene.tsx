"use client";
import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { makeCards } from "@/fixed/cards";
import { makeSock } from "@/fixed/sock";
import { gsap } from "@/lib/gsap";
import { heroEnter, stageReady } from "@/lib/intro";
import { motion } from "@/lib/motion";
import { world } from "@/lib/world";

const FOV = 18, DISTANCE = 20;
/** Height of the picture at z 0. */
const H = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360);

/** Lets the browser draw a few frames. */
const breathe = () => new Promise((resolve) => setTimeout(resolve, 50));

function Scene() {
  const get = useThree((s) => s.get);

  useEffect(() => {
    let dead = false;
    let stop = () => {};

    // Built in small steps with frames in between, so the counter of the intro never stops.
    const build = async () => {
      const { scene, gl, camera } = get();
      await breathe();
      if (dead) return;
      const sock = makeSock();
      await breathe();
      if (dead) return;
      const cards = makeCards();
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
      let running = false;
      let floating = 0; // seconds, stands still while motion is paused
      const tick = (t: number, delta: number) => {
        if (!motion.paused) floating += delta / 1000;
        const run = world.cover < 1; // stops when the court is covered
        if (run) {
          const { size, viewport, advance } = get();
          sock.update(floating, H, size.width, size.height, viewport.dpr);
          cards.update(H);
          advance(t);
        } else if (running) cards.pause();
        running = run;
      };
      gsap.ticker.add(tick);
      stop = () => {
        gsap.ticker.remove(tick);
        cards.pause();
        scene.remove(sock.object, cards.object);
      };
      await heroEnter.opened;
      if (dead) return;
      cards.load();
      await sock.show();
    };
    build();
    return () => { dead = true; stop(); };
  }, [get]);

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
