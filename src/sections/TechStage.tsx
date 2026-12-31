"use client";
import { useRef } from "react";
import LoopVideo from "@/components/LoopVideo";
import Mark from "@/components/Mark";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { gsap, ScrollTrigger, useMode, type SplitText } from "@/lib/gsap";
import { places } from "@/lib/mode";
import { addCurtain, Curtain } from "@/sections/Curtain";
import { addInitials, Initials } from "@/sections/Initials";
import { box, map, STAGE, TECH_AFTER, vh } from "@/lib/scroll-map";

const m = map.tech;
const t = content.tech;

// Positions on the track in vw. exact = where on the screen a card stands exactly in its place
const DESKTOP = { title: 73.3, cards: [117.3, 165.1, 212.9, 260.9], team: 339.2, exact: 60.7 };
const PHONE = { title: 100, cards: [196, 282, 368, 454], team: 551, exact: 11 };
const RISE_AT = 67; // a card rises when its left edge is here on the screen
const DRIFT = 0.178; // pixels up per pixel of travel

// First paint only. The script replaces it with the measured height.
const FIRST_HEIGHT = `calc(var(--track) - 100vw + ${TECH_AFTER + STAGE}svh)`;

const vw = (n = 1) => (innerWidth * n) / 100;

function SteppedTitle({ lines, className, at, size, children }: {
  lines: readonly string[]; className: string; at: "title" | "team"; size: string; children?: React.ReactNode;
}) {
  return (
    <div className={`${className} absolute left-(--at) phone:left-(--at-phone) motion-reduce:static!`} style={places(`${DESKTOP[at]}vw`, `${PHONE[at]}vw`)}>
      <h2 className={`headline cap whitespace-nowrap ${size}`}>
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

  useMode(({ phone, calm }) => {
    const pos = phone ? PHONE : DESKTOP;
    const q = gsap.utils.selector(wrapper);
    const section = wrapper.current!;
    const travel = () => track.current!.offsetWidth - innerWidth; // not scrollWidth, it counts the shifted lines too
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });

    let split: SplitText | undefined;

    // Reduced motion: a normal list. The initials are shown sewn on, and fade in instead of the curtain.
    if (calm) {
      const sewn = () => {
        split?.revert();
        split = addInitials(tl.clear(), q, phone, 0, vh(m.initials));
        tl.progress(1);
      };
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      ScrollTrigger.addEventListener("refreshInit", sewn);
      gsap.fromTo(q(".initials"), { opacity: 0 }, {
        opacity: 1, duration: 0.6, scrollTrigger: { trigger: q(".initials")[0], start: "top 60%" },
      });
      return () => ScrollTrigger.removeEventListener("refreshInit", sewn);
    }

    // Timeline time = pixels of scroll, so a new window size needs a new timeline.
    const build = () => {
      const T = travel();
      const shut = T + vh(m.curtainClose);
      const open = shut + vh(m.curtainHold);
      section.style.height = `${T + vh(TECH_AFTER + STAGE)}px`;
      tl.clear()
        .fromTo(track.current, { x: 0 }, { x: -T, duration: T }, 0)
        .to({}, { duration: vh(TECH_AFTER) }, T);
      addCurtain(tl, q(".curtain-row"), phone, T, vh(m.curtainClose), vh(m.curtainHold), vh(m.curtainOpen));
      // Swapped while the curtain is shut
      const swap = (shut + open) / 2;
      tl.fromTo(track.current, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1 }, swap)
        .fromTo(q(".initials"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, swap);
      split?.revert();
      split = addInitials(tl, q, phone, open + vh(m.initialsIntoOpen), vh(m.initials));
      // The wrapper of a card drifts, the card inside it rises, so the two never fight.
      q(".tech-drift").forEach((card, i) => {
        const y = DRIFT * vw(pos.cards[i] - pos.exact);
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
        slide.fromTo(line, { xPercent: phone ? 80 : 160 }, { xPercent: 0, duration: 1, ease: "power2.out" }, i * gap)
          .fromTo(line, { "--p": 0 }, { "--p": 1, duration: 0.65, ease: "none" }, i * gap + 0.34);
      });
    };
    steppedTitle(q(".tech-title")[0], () => vw(pos.title - 102.3), 0.265);

    q(".tech-card").forEach((card, i) => {
      gsap.timeline({
        scrollTrigger: {
          trigger: wrapper.current,
          start: () => `top+=${vw(pos.cards[i] - RISE_AT)} top`,
          toggleActions: "play none none reverse",
        },
      })
        .fromTo(card, { yPercent: 125 }, { yPercent: 0, duration: 0.95, ease: "expo.out" }, 0)
        .fromTo(card.querySelectorAll(".tech-text > *"), { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", stagger: 0.09 }, 0.5);
    });

    steppedTitle(q(".tech-team")[0], () => vw(pos.team - 104), 0.19);

    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      ScrollTrigger.removeEventListener("refreshInit", build);
      section.style.height = FIRST_HEIGHT;
    };
  }, wrapper);

  return (
    <section
      ref={wrapper}
      className="relative bg-tech [--track:var(--at)] phone:[--track:var(--at-phone)] motion-reduce:h-auto!"
      style={{ ...box(m), ...places(`${m.trackVw}vw`, `${m.trackVwPhone}vw`), height: FIRST_HEIGHT }}
    >
      <Mark id="tech" top={0} />
      <Mark id="team" bottom={`${m.teamMark}svh`} />
      {/* Here and not in the testimonials: they are sticky, so from below their top would be measured too low. */}
      <Mark id="testimonials" top="100%" />
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-auto">
        <div ref={track} className="moves relative h-full w-(--track) motion-reduce:flex motion-reduce:h-auto motion-reduce:w-full motion-reduce:flex-col motion-reduce:gap-[10svh] motion-reduce:px-(--margin) motion-reduce:py-[14svh]">
          {/* The floor of the hero, very dark, in the same place under the legs as there */}
          <div className="absolute inset-y-0 left-0 w-[56vw] overflow-hidden mask-r-from-45% mask-r-to-100% motion-reduce:hidden" aria-hidden>
            <div className="absolute inset-y-0 left-[-30vw] w-screen bg-[url(/media/hero-plate.webp)] bg-cover bg-center opacity-20" />
          </div>

          <SteppedTitle lines={t.title} className="tech-title top-[38svh] phone:top-[36svh]" at="title" size="text-[4.06vw] phone:text-[min(12.5vw,12svh)]">
            <p className="mt-[46px] font-mono text-[13px]/[1.9] tracking-[.2em] text-cream/60 phone:mt-6 uppercase">
              {t.note[0]}<br />{t.note[1]}
            </p>
          </SteppedTitle>

          {t.cards.map((card, i) => (
            <div key={card.name} className="tech-drift moves absolute top-[31.6svh] left-(--at) h-[65.7svh] w-[35.8vw] phone:top-[18svh] phone:left-(--at-phone) phone:h-[60svh] phone:w-[78vw] motion-reduce:static! motion-reduce:min-w-[min(100%,420px)]" style={places(`${DESKTOP.cards[i]}vw`, `${PHONE.cards[i]}vw`)}>
              <article className="tech-card relative size-full overflow-hidden border border-white/15">
                <LoopVideo name={`tech/${i + 1}`} className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-[56%] bg-linear-to-t from-black/90 via-black/70 via-65% to-transparent phone:h-[80%]" />
                <div className="tech-text absolute inset-x-[30px] bottom-[40px] phone:inset-x-5 phone:bottom-5">
                  <p className="label flex justify-between text-cream">
                    <span>{card.tag}</span>
                    <span>{`0${i + 1} / 0${t.cards.length}`}</span>
                  </p>
                  <div className="mt-4 h-px bg-cream/25" />
                  <h3 className="mt-5 font-mono text-[34px]/[1.2] font-bold uppercase phone:text-[26px]">{card.name}</h3>
                  <p className="mt-3 max-w-[72%] text-[16px]/[1.65] text-cream/85 phone:max-w-none phone:text-[15px]/[1.5]">{card.text}</p>
                </div>
              </article>
            </div>
          ))}

          <SteppedTitle lines={content.team} className="tech-team top-[37svh]" at="team" size="text-[5.64vw] phone:text-[min(13.4vw,12svh)]" />
        </div>
        <Initials />
        <Curtain />
      </div>
    </section>
  );
}
