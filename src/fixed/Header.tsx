"use client";
import { useRef } from "react";
import Button from "@/components/Button";
import Logo from "@/components/Logo";
import { content } from "@/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { heroEnter } from "@/lib/intro";
import { isCalm } from "@/lib/mode";
import { lightWhile } from "@/lib/light";
import { layer, vh } from "@/lib/scroll-map";

export default function Header() {
  const root = useRef<HTMLElement>(null);

  useGSAP((_, contextSafe) => {
    let dead = false;
    const enter = contextSafe!(() => {
      if (!dead) gsap.fromTo(root.current, { autoAlpha: 0 }, {
        autoAlpha: 1, duration: 0.4,
        onComplete: () => root.current!.classList.add("ready"), // not earlier: a double click on Skip would open the link
      });
    });
    heroEnter.opened.then(enter);

    lightWhile(root.current!, { wash: 0.75, dark: 32, y: 8 });

    let hidden = false;
    const slide = (hide: boolean) => {
      if (hide === hidden) return;
      hidden = hide;
      gsap.to(root.current, { yPercent: hide ? -100 : 0, duration: isCalm() ? 0 : 0.45, ease: "power2.inOut", overwrite: "auto" });
    };
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => slide(self.direction === 1 && self.scroll() > vh(10)),
    });
    const el = root.current!;
    const show = contextSafe!((e: FocusEvent) => { if ((e.target as Element).matches(":focus-visible")) slide(false); }); // reached with the keyboard
    el.addEventListener("focusin", show);
    return () => { dead = true; el.removeEventListener("focusin", show); };
  }, { scope: root });

  return (
    <header
      ref={root}
      className="site-header pointer-events-none invisible fixed inset-x-0 top-0 flex items-start justify-between px-(--margin) pt-[51px] pb-4 phone:pt-5 [&.ready>*]:pointer-events-auto"
      style={{ zIndex: layer.header }}
    >
      <a href="#hero" aria-label={content.brand}><Logo className="w-[77px]" /></a>
      <Button href="#finale" large>{content.cta}</Button>
    </header>
  );
}
