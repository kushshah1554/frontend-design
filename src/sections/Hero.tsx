"use client";
import { useEffect } from "react";
import { heroReady } from "@/lib/intro";
import { box, map } from "@/lib/scroll-map";

// Still picture only, so that the intro has something to land on. Prompt 5 builds the real layers.
const layers = ["legs-front/000.webp", "legs-back/000.webp", "hero-plate.webp"].map((f) => `/media/${f}`);

export default function Hero() {
  useEffect(() => {
    const decoded = layers.map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode();
    });
    Promise.allSettled(decoded).then(heroReady.open);
  }, []);

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative bg-night bg-cover bg-center"
      style={{ ...box(map.hero), backgroundImage: layers.map((src) => `url(${src})`).join() }}
    />
  );
}
