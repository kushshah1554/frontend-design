"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { heroEnter } from "@/lib/intro";
import { motion } from "@/lib/motion";

const AREA = 5800;                                               // one speck for this many square pixels
const SPEED = 28;                                                // pixels per second, to the upper left
type Speck = { x: number; y: number; vx: number; vy: number; size: number; light: number; age: number; life: number; phase: number };

/** Warm dust in the sunlight. Put it where the old dust canvas is: above the headline, behind the front leg. */
export default function HeroDust() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!, ctx = view.getContext("2d")!;
    const { random } = gsap.utils;
    let width = 0, height = 0, specks: Speck[] = [], flying = false;
    void heroEnter.opened.then(() => { flying = true; });        // until then it lies still behind the intro

    // one soft dot, drawn once and then only copied
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    const pen = dot.getContext("2d")!, fade = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
    for (const [at, a] of [[0, 1], [0.35, 0.95], [0.5, 0.5], [0.68, 0.12], [1, 0]]) fade.addColorStop(at, `rgb(255 239 198 / ${a})`);
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 32, 32);

    const born = (age: number): Speck => {
      const angle = random(-2.58, -2.16), speed = SPEED * Math.exp(random(-0.55, 0.5));
      // almost half of the dust is in the sunbeam left of the legs
      const x = Math.random() < 0.46 ? (0.42 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.3) * width : Math.random() * width;
      return {
        x: x + 50, y: Math.random() * height + 50, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: Math.random() < 0.04 ? random(4.5, 6) : random(2.2, 3.9), light: 0.4 + 0.6 * Math.random(),
        age, life: random(4.5, 7.5), phase: random(0, 6.28),
      };
    };
    const resize = () => {
      // the address bar of a phone also sends "resize", but the hero keeps its size: keep the specks
      if (view.clientWidth === width && view.clientHeight === height) return;
      const scale = Math.min(devicePixelRatio, 2);
      width = view.clientWidth;
      height = view.clientHeight;
      view.width = Math.round(width * scale);
      view.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      specks = Array.from({ length: Math.round((width * height) / AREA) }, () => born(random(0, 6)));
      draw(0);
    };
    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      specks.forEach((s, i) => {
        s.age += dt;
        if (s.age >= s.life) s = specks[i] = born(0);
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        // every speck glows up slowly and goes out again, with a little twinkle. It is brightest in the sunbeam.
        const sun = 0.32 + 0.68 * Math.exp(-(((s.x / width - 0.42) / 0.17) ** 2));
        ctx.globalAlpha = s.light * sun * Math.sin((Math.PI * s.age) / s.life) ** 1.3 * (0.9 + 0.1 * Math.sin(s.age * 5 + s.phase));
        ctx.drawImage(dot, s.x - s.size, s.y - s.size, s.size * 2, s.size * 2);
      });
    };
    const tick = (_: number, ms: number) => { if (flying && !motion.paused && scrollY < innerHeight) draw(Math.min(ms, 50) / 1000); };

    resize();
    addEventListener("resize", resize);
    gsap.ticker.add(tick);
    return () => {
      removeEventListener("resize", resize);
      gsap.ticker.remove(tick);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="dust pointer-events-none absolute inset-0 size-full" />;
}
