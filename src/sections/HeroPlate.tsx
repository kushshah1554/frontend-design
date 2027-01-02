"use client";
import { useEffect, useRef } from "react";
import { gsap, useMode } from "@/lib/gsap";
import { createPlateLight } from "./plate-light";

/** The court picture. The <img> is always there. The canvas with the light lies exactly on top of it.
 *  Both have the class hero-picture: phones show another crop, see globals.css. */
export default function HeroPlate({ src }: { src: string }) {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const lit = useRef(false);
  // The visitor leaves the home page: give the WebGL context back, browsers only allow a few of them.
  // React also runs this while the canvas stays (Strict Mode, hot reload), and a canvas without its context is white. So look later.
  useEffect(() => {
    const view = canvas.current!;
    return () => {
      setTimeout(() => { if (lit.current && !view.isConnected) view.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext(); }, 1000);
    };
  }, []);

  useMode(({ phone, calm }) => {
    const img = image.current!, view = canvas.current!;
    // phones and reduced motion get the same light as a still picture
    const follow = !phone && !calm && matchMedia("(hover: hover) and (pointer: fine)").matches;

    let stop = () => {}, alive = true;
    void img.decode().then(() => {
      if (!alive) return;
      const light = createPlateLight(view, img);
      if (!light) return;                                        // no WebGL: the plain picture stays
      lit.current = true;

      let mouse: { x: number; y: number } | null = null;
      const resize = () => {
        light.resize(view.clientWidth, view.clientHeight, Math.min(devicePixelRatio, 1.5));
        light.update(null, 0);                                   // draws once
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const box = view.getBoundingClientRect();
        const next = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
        if (!mouse) light.jump(next);
        mouse = next;
      };
      const tick = (_: number, ms: number) => { if (scrollY < innerHeight) light.update(mouse, ms / 1000); };
      const lost = (e: Event) => { e.preventDefault(); view.style.opacity = "0"; gsap.ticker.remove(tick); };

      resize();
      view.style.opacity = "1";
      addEventListener("resize", resize);
      view.addEventListener("webglcontextlost", lost);
      if (follow) {
        addEventListener("pointermove", move, { passive: true });   // on the window, the text lies above the canvas
        gsap.ticker.add(tick);
      }
      stop = () => {
        removeEventListener("resize", resize);
        removeEventListener("pointermove", move);
        view.removeEventListener("webglcontextlost", lost);
        gsap.ticker.remove(tick);
        view.style.opacity = "0";                                // the plain picture shows until the light is back
      };
    }).catch(() => {});
    return () => { alive = false; stop(); };
  });

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={image} src={src} alt="" className="hero-picture" />
      <canvas ref={canvas} aria-hidden className="hero-picture pointer-events-none opacity-0" />
    </>
  );
}
