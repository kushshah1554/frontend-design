"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useScreen } from "@/lib/mode";
import { measureQuality } from "@/lib/quality";

export let lenis: Lenis | null = null; // null with reduced motion

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const { calm } = useScreen();
  useEffect(measureQuality, []);
  useEffect(() => {
    gsap.ticker.lagSmoothing(0);
    if (calm) return;
    const l = (lenis = new Lenis({ lerp: 0.1, anchors: true })); // touch scrolling stays native
    l.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(raf);
    return () => { gsap.ticker.remove(raf); l.destroy(); lenis = null; };
  }, [calm]);
  return <>{children}</>;
}
