"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { lenis } from "@/components/SmoothScroll";
import { connectDoors, doorsOpen, doorsShut, markLeft, takeJobs } from "@/lib/doors";
import { doorNames } from "@/content";

const MAX_WAIT = 4000;                                           // ms. After that the doors open in any case.
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Waits until the browser draws smoothly again: 5 quick frames in a row, at most 1.5s. */
const calm = () => new Promise<void>((done) => {
  const start = performance.now();
  let last = start, quick = 0;
  const frame = (now: number) => {
    quick = now - last < 34 ? quick + 1 : 0;
    last = now;
    if (quick >= 5 || now - start > 1500) done();
    else requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
});

/** Pictures that are on the first screen of the new page. Next.js may keep the old page in the document, hidden. */
const firstPictures = () => Promise.all([...document.images]
  .filter((img) => !img.complete && img.loading !== "lazy" && img.getClientRects().length && img.getBoundingClientRect().top < innerHeight)
  .map((img) => img.decode().catch(() => {})));

/** Two doors over the whole site. Put it into the root layout, after {children}. */
export default function PageDoors() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const cover = useRef<(path: string) => void>(() => {});
  const arrive = useRef<() => void>(() => {});
  const router = useRouter();
  const path = usePathname();
  const shown = useRef(path);                                    // the page the visitor sees

  useEffect(() => {
    const box = root.current!, q = gsap.utils.selector(box), name = label.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const door = { gap: 1 };                                     // 1 = open, 0 = shut
    let phase: "open" | "closing" | "shut" | "opening" = "open";
    let move: gsap.core.Timeline | undefined, rescue = 0, run = 0, named = "";

    const place = () => {
      gsap.set(q(".door-left"), { xPercent: -100 * door.gap });
      gsap.set(q(".door-right"), { xPercent: 100 * door.gap });
      gsap.set(q(".doors-beam"), { scaleX: 0.006 + 1.5 * door.gap });
    };
    const write = (to: string) => {
      named = to;
      name.replaceChildren(...[...(doorNames[to] ?? "")].map((c) => {
        const letter = document.createElement("span");
        letter.textContent = c === " " ? "\u00a0" : c;
        return letter;
      }));
      gsap.set(name, { autoAlpha: 1, y: 0 });
    };
    const begin = () => {                                        // stops what runs, locks the page
      run++;
      doorsShut();
      move?.kill();
      clearTimeout(rescue);
      lenis?.stop();
      gsap.set(box, { visibility: "visible", pointerEvents: "auto" });
      gsap.set(q(".doors-front, .doors-seam"), { opacity: 0 });
    };

    const shut = () => { begin(); phase = "shut"; door.gap = 0; place(); };

    const go = (href: string) => {
      const to = new URL(href, location.href);
      if (phase === "closing" || phase === "shut" || to.pathname === location.pathname) return;
      markLeft();
      if (still.matches) return router.push(href);
      router.prefetch(href);
      begin();
      phase = "closing";
      write(to.pathname);
      place();                                                   // from here, also when the doors are still opening
      gsap.set(q(".doors-back .doors-glow"), { opacity: 1 });
      gsap.set(q(".doors-beam"), { opacity: 0.35 });
      const letters = name.children;
      move = gsap.timeline()
        .to(door, { gap: 0, duration: 0.87, ease: "expo.in", onUpdate: place }, 0)
        .fromTo(q(".doors-back"), { opacity: 0 }, { opacity: 1, duration: 0.87, ease: "power2.in" }, 0)
        .to(door, { gap: 0.007, duration: 0.1, ease: "power2.out", onUpdate: place }, 0.87)       // the doors bounce a little
        .to(door, { gap: 0, duration: 0.15, ease: "power2.in", onUpdate: place }, 0.97)
        .fromTo(letters, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, stagger: 0.04, ease: "power2.out" }, 0.87)
        .add(() => {                                             // everything stands still now, so nobody sees the page change
          phase = "shut";
          if (to.pathname === location.pathname) return arrive.current();
          router.push(href);
          rescue = window.setTimeout(() => location.assign(href), 8000);
        });
    };

    const open = () => {
      phase = "opening";
      move = gsap.timeline({ onComplete: () => { phase = "open"; gsap.set(box, { visibility: "hidden" }); doorsOpen(); } })
        .to(name, { autoAlpha: 0, y: -6, duration: 0.24, ease: "power2.in" }, 0.12)
        .to(q(".doors-seam"), { opacity: 1, duration: 0.2, ease: "power1.out" }, 0.42)            // light between the doors
        .set(q(".doors-back, .doors-beam"), { opacity: 1 }, 0.42)
        .set(q(".doors-back .doors-glow"), { opacity: 0 }, 0.42)
        .addLabel("open", 0.6)
        .to(door, { gap: 1, duration: 0.95, ease: "power4.inOut", onUpdate: place }, "open")
        .to(q(".doors-seam"), { opacity: 0, duration: 0.15 }, "open+=0.2")
        .to(q(".doors-front"), { opacity: 1, duration: 0.3, ease: "power2.out" }, "open+=0.08")   // light falls on the doors
        .to(q(".doors-back"), { opacity: 0, duration: 0.3, ease: "power1.inOut" }, "open+=0.38")
        .to(q(".doors-front"), { opacity: 0, duration: 0.5, ease: "power1.inOut" }, "open+=0.5")
        .add(() => { box.style.pointerEvents = "none"; lenis?.start(); }, "open+=0.6");
    };

    arrive.current = async () => {
      clearTimeout(rescue);
      lenis?.scrollTo(0, { immediate: true, force: true });
      scrollTo(0, 0);
      const list = takeJobs();
      if (phase !== "shut") return;                              // reduced motion: no doors
      const mine = ++run;
      lenis?.stop();                                             // the new page may have its own Lenis
      await Promise.race([Promise.all([...list, firstPictures(), document.fonts.ready]), wait(MAX_WAIT)]).catch(() => {});
      if (mine !== run) return;                                  // the visitor already went somewhere else
      ScrollTrigger.refresh();
      await calm();
      if (mine !== run) return;
      open();
    };

    // Back button of the browser or a normal link: the page has changed already, but it is not painted yet.
    // The doors are shut in the same moment and then open.
    cover.current = (to) => {
      markLeft();
      if (still.matches) return;
      if (phase !== "shut") shut();
      if (named !== to) write(to);                               // also when the visitor goes back while the doors are shut
    };

    connectDoors(go);
    return () => {
      connectDoors(null);
      begin();
      doorsOpen();
      lenis?.start();
      gsap.set(box, { visibility: "hidden" });
    };
  }, [router]);

  useLayoutEffect(() => { if (shown.current !== path) cover.current(path); }, [path]);

  // runs after the effects of the new page, so its holdDoors() calls are already in the list
  useEffect(() => {
    if (shown.current === path) return;
    shown.current = path;
    arrive.current();
  }, [path]);

  return (
    <div ref={root} aria-hidden className="doors">
      <div className="doors-back"><div className="doors-glow" /><div className="doors-beam" /></div>
      <div className="door door-left"><i /><b /></div>
      <div className="door door-right"><i /><b /></div>
      <div className="doors-seam" />
      <p ref={label} className="doors-name" />
      <div className="doors-front doors-glow" />
    </div>
  );
}
