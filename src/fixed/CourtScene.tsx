"use client";
import { useEffect } from "react";
import type { PerspectiveCamera } from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { makeCards } from "@/fixed/cards";
import { loadSock, makeSock } from "@/fixed/sock";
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
    const ready = stageReady.open;

    // Built in small steps with frames in between, so the counter of the intro never stops.
    const build = async () => {
      const { scene, gl, camera } = get();
      await breathe();
      if (dead) return;
      const model = await loadSock().catch(() => null); // without the file the page works, just without the sock
      if (dead) return;
      const sock = model && makeSock(model, phone);
      await breathe();
      if (dead) return;
      const cards = makeCards(phone, calm, camera as PerspectiveCamera, () => { gl.compile(cards.object, camera, scene); }); // or it compiles while scrolling
      if (sock) scene.add(sock.object);
      scene.add(cards.object);
      await gl.compileAsync(scene, camera);
      if (dead) return;
      // One hidden picture with everything in it, so that nothing has to be uploaded later.
      gl.domElement.style.visibility = "hidden";
      get().advance(0);
      await breathe();
      gl.domElement.style.visibility = "";
      ready();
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
          const sliding = sock?.update({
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
        cards.dispose();
        scene.remove(cards.object);
        if (!sock) return;
        scene.remove(sock.object);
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
    <Canvas frameloop="never" dpr={[1, 1.5]} camera={{ fov: FOV, position: [0, 0, DISTANCE] }} style={{ pointerEvents: "none" }}>
      {/* They only touch the sock, the cards have no lighting. */}
      <ambientLight intensity={0.27} color="#d9d3cb" />
      <directionalLight position={[6, 1.6, -2.4]} intensity={2.1} color="#fff3d0" />
      <directionalLight position={[-5, 1, -1]} intensity={0.20} color="#a3acc6" />
      <directionalLight position={[0.8, -3.5, 3]} intensity={0.24} color="#ffebbe" />
      <directionalLight position={[-1, 2, 6]} intensity={0.11} color="#d6cfc6" />
      <Scene />
    </Canvas>
  );
}
