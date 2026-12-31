"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Scramble, { type ScrambleHandle } from "@/components/Scramble";
import { content } from "@/content";
import { createFace, HEIGHT, two, WIDTH } from "@/fixed/scoreboard-face";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { clockAt, jumpTo, LAST, SECONDS, sections, topOf } from "@/lib/jump";
import { lightWhile } from "@/lib/light";
import { isCalm } from "@/lib/mode";
import { motion } from "@/lib/motion";
import { layer, map, vh } from "@/lib/scroll-map";

const LONGEST = Math.max(...sections.map(({ name }) => name.length));

export default function Scoreboard() {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const name = useRef<ScrambleHandle>(null);
  const peek = useRef<(i: number | null) => void>(() => {}); // shows another section, null = back to the real one
  const [open, setOpen] = useState(false);

  const close = useCallback(() => { setOpen(false); peek.current(null); }, []);

  useGSAP(() => {
    const el = root.current!;
    const q = gsap.utils.selector(root);
    const face = createFace(el, (text) => name.current?.to(text));
    const rows = q(".board-row");
    lightWhile(el, { wash: 0.5, dark: 24, y: 93 });

    // 0.0: four blinks in one second, then it leaves, because the footer needs the space.
    const whistle = gsap.timeline({ paused: true })
      .fromTo(q("canvas"), { opacity: 1 }, { opacity: 0.1, duration: 0.125, ease: "steps(1)", repeat: 7, yoyo: true }, 0)
      .fromTo(q(".flash"), { opacity: 0 }, { opacity: 1, duration: 0.125, ease: "steps(1)", repeat: 7, yoyo: true }, 0)
      .to(q("canvas"), { opacity: 1, duration: 0.001 }, 1)
      .call(() => { close(); gsap.to(el, { autoAlpha: 0, duration: 0.4, overwrite: true }); }, undefined, 1);

    let tops: number[] = [], end = 0;
    let real = SECONDS, section = -1, state = "off";        // where the page is
    let peeked: number | null = null, shown = real, from = real; // what the scoreboard shows
    const mix = { k: 1 };

    const paint = () => {
      const goal = peeked === null ? real : peeked === LAST ? 0 : clockAt(tops[peeked], end);
      shown = from + (goal - from) * mix.k;
      face.clock(shown);
    };
    peek.current = (i) => {
      if (i === peeked) return;
      peeked = i;
      from = shown;
      face.section(i ?? section);
      gsap.fromTo(mix, { k: 0 }, { k: 1, duration: isCalm() ? 0 : 0.5, ease: "power1.inOut", overwrite: true, onUpdate: paint });
    };

    const update = (self: ScrollTrigger) => {
      const scroll = self.scroll();
      real = clockAt(scroll, end);
      if (peeked === null) paint();

      const at = Math.max(0, tops.findLastIndex((top) => top <= scroll + vh(45)));
      if (at !== section) {
        section = at;
        if (peeked === null) face.section(at);
        rows.forEach((row, i) => { row.ariaCurrent = i === at ? "location" : null; });
      }
      // Near the end it lies over the links of the footer. Clicks go through to them.
      const off = scroll < vh(map.court.visibleFrom);
      el.style.pointerEvents = off || end - scroll < vh(8) ? "none" : "auto";

      const was = state;
      state = off ? "off" : real < 0.05 ? "over" : "on";
      if (state === was) return;
      if (was === "over") whistle.pause(0);
      if (state === "over") {
        gsap.to(el, { autoAlpha: 1, duration: 0.2, overwrite: true });
        whistle.play(motion.paused ? 1 : 0);
      } else gsap.to(el, { opacity: state === "on" ? 1 : 0, visibility: "visible", duration: 0.4, overwrite: true }); // "off" keeps it in the Tab order
      if (off) close();
    };
    ScrollTrigger.create({
      start: 0, end: "max", onUpdate: update,
      onRefresh: (self) => { end = self.end; tops = sections.map((_, i) => topOf(i)); update(self); },
    });
  }, { scope: root });

  // While the list is open, Escape, a click outside or scrolling by hand closes it.
  useEffect(() => {
    if (!open) return;
    const opened = performance.now();
    const outside = (e: Event) => { if (!(e.target as Element).closest(".board-face, .board-row")) close(); };
    const wheel = () => { if (performance.now() - opened > 300) close(); }; // a trackpad may still be rolling
    const key = (e: KeyboardEvent) => {
      if (!/^(Escape|Page|Home|End|ArrowUp|ArrowDown)/.test(e.key)) return;
      close();
      if (e.key === "Escape") button.current!.focus();
    };
    addEventListener("pointerdown", outside);
    addEventListener("keydown", key);
    addEventListener("wheel", wheel, { passive: true });
    addEventListener("touchmove", outside, { passive: true });
    return () => {
      removeEventListener("pointerdown", outside);
      removeEventListener("keydown", key);
      removeEventListener("wheel", wheel);
      removeEventListener("touchmove", outside);
    };
  }, [open, close]);

  const go = (e: MouseEvent, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab still works
    e.preventDefault();
    e.stopPropagation(); // or Lenis starts its own scroll to the link
    if (!e.detail) button.current!.focus(); // chosen with the keyboard: the row disappears, the focus must not
    close();
    jumpTo(i);
  };

  return (
    <div
      ref={root} data-open={open || undefined} style={{ zIndex: layer.scoreboard }}
      className="board pointer-events-none fixed right-[64px] bottom-[27px] h-[82px] w-[288px] opacity-0 phone:right-(--margin) phone:bottom-5 phone:h-14 phone:w-[200px]"
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(); }}
    >
      <button
        ref={button} type="button" onClick={() => (open ? close() : setOpen(true))}
        className="board-face widget absolute inset-0 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-orange"
        aria-expanded={open} aria-controls="board-list" aria-label={content.sections.open}
      >
        <i className="flash absolute -inset-px border border-orange opacity-0" />
        <i className="board-corner -top-[3px] -left-[3px]" />
        <i className="board-corner -right-[3px] -bottom-[3px]" />
        <canvas className="absolute top-[7px] left-[9px] phone:top-[3px] phone:left-1" style={{ width: WIDTH, height: HEIGHT }} aria-hidden />
        <span className="absolute top-[12px] left-[95px] phone:top-5 phone:left-[84px]">
          <Scramble ref={name} text={sections[0].name} chars={LONGEST} className="block! text-[13px]/[1.4] phone:text-[10px]/[1.6]" />
          <span className="number label mt-[3px] block text-[13px]/[1.4] opacity-70 phone:hidden">01 / {two(sections.length)}</span>
        </span>
        <span className="absolute top-[11px] right-[47px] h-[39px] border-l border-current/25 phone:hidden" />
        <span className="board-tile phone:hidden"><svg width="9" height="12" viewBox="0 0 9 12" aria-hidden><path d="M0 0 9 6 0 12Z" /></svg></span>
        <span className="absolute inset-x-[16px] bottom-[11px] flex justify-between phone:hidden" aria-hidden>
          {Array.from({ length: SECONDS }, (_, i) => <i key={i} className="tick h-[8px] w-px bg-current" />)}
        </span>
      </button>
      <nav id="board-list" className="board-list" aria-label={content.sections.list} onPointerLeave={() => peek.current(null)} onBlur={() => peek.current(null)}>
        {sections.map((s, i) => (
          <a
            key={s.id} href={`#${s.id}`} className="board-row widget" style={{ "--i": LAST - i } as CSSProperties}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") peek.current(i); }}
            onFocus={(e) => { if (e.target.matches(":focus-visible")) peek.current(i); }}
            onClick={(e) => go(e, i)}
          >
            <span>{two(i + 1)}</span>{s.name}
          </a>
        ))}
      </nav>
    </div>
  );
}
