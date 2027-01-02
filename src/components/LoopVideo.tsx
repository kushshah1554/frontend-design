"use client";
import { useEffect, useRef } from "react";
import { motion } from "@/lib/motion";

type Props = {
  /** Path in public/media without the ending. "tech/1" plays tech/1.mp4 over the poster tech/1.webp. */
  name: string;
  className?: string;
};

export default function LoopVideo({ name, className }: Props) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current!;
    // rootMargin does not reach into stages with overflow: hidden. Use one of them only, they add up.
    const margin = "scrollMargin" in IntersectionObserver.prototype ? "scrollMargin" : "rootMargin";
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      v.poster = `/media/${name}.webp`;
      v.preload = "auto";
      v.src = `/media/${name}.mp4`;
      sync(); // after a jump the clip is already on screen, and the new src has cancelled its play()
    }, { [margin]: "150%" });
    let onScreen = false;
    const sync = () => {
      // play() rejects when the file is missing or the clip leaves again at once. The poster stays.
      if (onScreen && !motion.paused) v.play().catch(() => {});
      else v.pause();
    };
    const visible = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    const unwatch = motion.on(sync);
    near.observe(v);
    visible.observe(v);
    return () => { near.disconnect(); visible.disconnect(); unwatch(); v.pause(); };
  }, [name]);

  return <video ref={video} className={className} muted loop playsInline preload="none" aria-hidden />;
}
