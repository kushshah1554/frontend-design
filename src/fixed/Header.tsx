"use client";
import { useRef } from "react";
import Button from "@/components/Button";
import Logo from "@/components/Logo";
import { content } from "@/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { heroEnter } from "@/lib/intro";
import { layer, vh } from "@/lib/scroll-map";

export default function Header() {
  const root = useRef<HTMLElement>(null);

  useGSAP((_, contextSafe) => {
    let dead = false;
    const enter = contextSafe!(() => {
      if (!dead) gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
    });
    heroEnter.opened.then(enter);

    let hidden = false;
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const hide = self.direction === 1 && self.scroll() > vh(10);
        if (hide === hidden) return;
        hidden = hide;
        gsap.to(root.current, { yPercent: hide ? -100 : 0, duration: 0.45, ease: "power2.inOut", overwrite: "auto" });
      },
    });
    return () => { dead = true; };
  }, { scope: root });

  return (
    <header
      ref={root}
      className="pointer-events-none invisible fixed inset-x-0 top-0 flex items-start justify-between px-[3.33vw] pt-[51px] pb-4 *:pointer-events-auto"
      style={{ zIndex: layer.header }}
    >
      <a href="#hero" aria-label={content.brand}><Logo className="w-[77px]" /></a>
      <Button href="#finale" large>{content.cta}</Button>
    </header>
  );
}
