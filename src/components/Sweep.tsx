"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type Props = {
  to: "cream" | "orange" | "ink" | "peach";
  /** Unlit letters stay visible in dark gray. */
  ghost?: boolean;
  /** Plays by itself. Without it, a section timeline drives --p from 0 to 1. */
  auto?: boolean;
  className?: string;
  children: ReactNode;
};

export default function Sweep({ to, ghost, auto, className = "", children }: Props) {
  const el = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    if (!auto) return;
    gsap.fromTo(el.current, { "--p": 0 }, {
      "--p": 1,
      duration: 0.9,
      ease: "power1.inOut",
      scrollTrigger: { trigger: el.current, start: "top 85%", toggleActions: "play none none reverse" },
    });
  }, [auto]);

  return (
    <span ref={el} className={`sweep sweep-${to} ${ghost ? "sweep-ghost" : ""} ${className}`}>
      {children}
    </span>
  );
}
