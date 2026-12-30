"use client";
import { useRef } from "react";
import LoopVideo from "@/components/LoopVideo";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { gsap, ScrollTrigger, useGSAP, type SplitText } from "@/lib/gsap";
import { addCurtain, Curtain } from "@/sections/Curtain";
import { addInitials, Initials } from "@/sections/Initials";
import { box, map, STAGE, TECH_AFTER, vh } from "@/lib/scroll-map";

const m = map.tech;
const t = content.tech;

// Positions on the track in vw
const TITLE = 73.3, TEAM = 339.2;
const CARDS = [117.3, 165.1, 212.9, 260.9];
const RISE_AT = 67; // a card rises when its left edge is here on the screen
const EXACT_AT = 60.7; // and stands exactly in its place here
const DRIFT = 0.178; // pixels up per pixel of travel

const vw = (n = 1) => (innerWidth * n) / 100;

function SteppedTitle({ lines, className, left, size, children }: {
  lines: readonly string[]; className: string; left: number; size: number; children?: React.ReactNode;
}) {
  return (
    <div className={`${className} absolute`} style={{ left: `${left}vw` }}>
      <h2 className="headline cap whitespace-nowrap" style={{ fontSize: `${size}vw` }}>
        {lines.map((line, i) => (
          <span key={line} className="block"><Sweep to={i ? "orange" : "cream"} ghost>{line}</Sweep> </span>
        ))}
      </h2>
      {children}
    </div>
  );
}

export default function TechStage() {
  const wrapper = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const q = gsap.utils.selector(wrapper);
    const travel = () => track.current!.offsetWidth - innerWidth; // not scrollWidth, it counts the shifted lines too
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });

    let split: SplitText | undefined;

    // Timeline time = pixels of scroll, so a new window size needs a new timeline.
    const build = () => {
      const T = travel();
      const shut = T + vh(m.curtainClose);
      const open = shut + vh(m.curtainHold);
      wrapper.current!.style.height = `${T + vh(TECH_AFTER + STAGE)}px`;
      tl.clear()
        .fromTo(track.current, { x: 0 }, { x: -T, duration: T }, 0)
        .to({}, { duration: vh(TECH_AFTER) }, T);
      addCurtain(tl, q(".curtain-row"), T, vh(m.curtainClose), vh(m.curtainHold), vh(m.curtainOpen));
      // Swapped while the curtain is shut
      const swap = (shut + open) / 2;
      tl.fromTo(track.current, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1 }, swap)
        .fromTo(q(".initials"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, swap);
      split?.revert();
      split = addInitials(tl, q, open + vh(m.initialsIntoOpen), vh(m.initials));
      // The wrapper of a card drifts, the card inside it rises, so the two never fight.
      q(".tech-drift").forEach((card, i) => {
        const y = DRIFT * vw(CARDS[i] - EXACT_AT);
        tl.fromTo(card, { y }, { y: y - DRIFT * T, duration: T }, 0);
      });
    };
    build();
    ScrollTrigger.addEventListener("refreshInit", build);

    ScrollTrigger.create({
      animation: tl,
      trigger: wrapper.current,
      start: "top top",
      end: () => `+=${travel() + vh(TECH_AFTER)}`,
      scrub: true,
      invalidateOnRefresh: true,
    });

    // The headlines get their own triggers, because the first one starts before the stage is pinned.
    // startAt = pixels after the track starts, gap = delay between two lines
    const steppedTitle = (title: Element, startAt: () => number, gap: number) => {
      const lines = gsap.utils.toArray<HTMLElement>(title.querySelectorAll(".sweep"));
      const slide = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper.current, scrub: true, invalidateOnRefresh: true,
          start: () => `top+=${startAt()} top`,
          end: () => `+=${52 * (1 + 2 * gap) * vw()}`,
        },
      });
      lines.forEach((line, i) => {
        slide.fromTo(line, { xPercent: 160 }, { xPercent: 0, duration: 1, ease: "power2.out" }, i * gap)
          .fromTo(line, { "--p": 0 }, { "--p": 1, duration: 0.65, ease: "none" }, i * gap + 0.34);
      });
    };
    steppedTitle(q(".tech-title")[0], () => -vw(29), 0.265);

    q(".tech-card").forEach((card, i) => {
      gsap.timeline({
        scrollTrigger: {
          trigger: wrapper.current,
          start: () => `top+=${vw(CARDS[i] - RISE_AT)} top`,
          toggleActions: "play none none reverse",
        },
      })
        .fromTo(card, { yPercent: 125 }, { yPercent: 0, duration: 0.95, ease: "expo.out" }, 0)
        .fromTo(card.querySelectorAll(".tech-text > *"), { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", stagger: 0.09 }, 0.5);
    });

    steppedTitle(q(".tech-team")[0], () => travel() - vw(73.8), 0.19);

    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => ScrollTrigger.removeEventListener("refreshInit", build);
  }, { scope: wrapper });

  return (
    <section
      ref={wrapper}
      id="tech"
      className="relative bg-tech"
      // First paint only. The script replaces it with the measured height.
      style={{ ...box(m), height: `calc(${m.trackVw - 100}vw + ${TECH_AFTER + STAGE}vh)` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div ref={track} className="relative h-full" style={{ width: `${m.trackVw}vw` }}>
          {/* The floor of the hero, very dark, in the same place under the legs as there */}
          <div className="absolute inset-y-0 left-0 w-[56vw] overflow-hidden mask-r-from-45% mask-r-to-100%" aria-hidden>
            <div className="absolute inset-y-0 left-[-30vw] w-screen bg-[url(/media/hero-plate.webp)] bg-cover bg-center opacity-20" />
          </div>

          <SteppedTitle lines={t.title} className="tech-title top-[38vh]" left={TITLE} size={4.06}>
            <p className="mt-[46px] font-mono text-[13px]/[1.9] tracking-[.2em] text-cream/45 uppercase">
              {t.note[0]}<br />{t.note[1]}
            </p>
          </SteppedTitle>

          {t.cards.map((card, i) => (
            <div key={card.name} className="tech-drift absolute top-[31.6vh] h-[65.7vh] w-[35.8vw]" style={{ left: `${CARDS[i]}vw` }}>
              <article className="tech-card relative size-full overflow-hidden border border-white/15">
                <LoopVideo name={`tech/${i + 1}`} className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-t from-black/85 to-transparent" />
                <div className="tech-text absolute inset-x-[30px] bottom-[40px]">
                  <p className="label flex justify-between text-cream/50">
                    <span>{card.tag}</span>
                    <span>{`0${i + 1} / 0${t.cards.length}`}</span>
                  </p>
                  <div className="mt-4 h-px bg-cream/25" />
                  <h3 className="mt-5 font-mono text-[34px]/[1.2] font-bold uppercase">{card.name}</h3>
                  <p className="mt-3 max-w-[72%] text-[16px]/[1.65] text-cream/75">{card.text}</p>
                </div>
              </article>
            </div>
          ))}

          <SteppedTitle lines={content.team} className="tech-team top-[37vh]" left={TEAM} size={5.64} />
        </div>
        <Initials />
        <Curtain />
      </div>
    </section>
  );
}
