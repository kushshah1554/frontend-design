"use client";
import { useRef, useState } from "react";
import { content } from "@/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { heroEnter } from "@/lib/intro";
import { lightWhile } from "@/lib/light";
import { layer } from "@/lib/scroll-map";

export default function SoundButton() {
  const root = useRef<HTMLButtonElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);

  const { contextSafe } = useGSAP((_, contextSafe) => {
    let dead = false;
    heroEnter.opened.then(contextSafe!(() => {
      if (!dead) gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
    }));
    lightWhile(root.current!, { wash: 0.5, dark: 24, y: 95 });
    return () => { dead = true; audio.current?.pause(); };
  }, { scope: root });

  const toggle = contextSafe(() => {
    const a = (audio.current ??= Object.assign(new Audio("/media/ambient.mp3"), { loop: true, volume: 0 }));
    const next = !on;
    setOn(next);
    if (next) a.play().catch(() => setOn(false)); // no file yet
    gsap.to(a, { volume: next ? 1 : 0, duration: 0.8, ease: "none", overwrite: true, onComplete: () => { if (!next) a.pause(); } });
  });

  return (
    <button
      ref={root}
      className="widget invisible fixed bottom-[25px] left-[64px] phone:bottom-5 phone:left-(--margin) flex size-[53px] cursor-pointer items-center justify-center gap-[3px] rounded-full [--edge:.2] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-orange"
      style={{ zIndex: layer.header }}
      onClick={toggle}
      aria-label={content.sound}
      aria-pressed={on}
    >
      <span className={`flex gap-[3px] transition-opacity duration-300 ${on ? "" : "opacity-60"}`}>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className="sound-bar h-[18px] w-[3px] rounded-[1px] bg-current" style={{ animationDelay: `${i * 0.14 - 1.65}s` }} />
        ))}
      </span>
    </button>
  );
}
