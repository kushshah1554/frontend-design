"use client";
import { useEffect, useRef, useState } from "react";
import LoopVideo from "@/components/LoopVideo";
import { lenis } from "@/components/SmoothScroll";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { gsap, ScrollTrigger, useMode } from "@/lib/gsap";
import { motion } from "@/lib/motion";
import { box, map, vh } from "@/lib/scroll-map";

const m = map.testimonials;
const t = content.testimonials;
const DRIFT = map.product.wash; // then the light wash climbs over it

// x and w in vw, y and h in vh from the top of the section
const LINES = [{ x: 6.2, y: 16 }, { x: 20.3, y: 38.4 }, { x: 28.4, y: 78.7 }];
const FRAMES = [
  { x: 63.3, y: 13.8, w: 20.6, h: 70.2, faster: 0.04, drift: 7 },
  { x: 20.8, y: 86.6, w: 18.1, h: 61.7, faster: -0.02, drift: 2 },
];
const QUOTES = [{ x: 45.8, y: 64.8 }, { x: 45.8, y: 115 }];

const CORNERS = ["-top-[3px] -left-[3px]", "-top-[3px] -right-[3px]", "-bottom-[3px] -left-[3px]", "-right-[3px] -bottom-[3px]"];
const EDGES = [
  "inset-x-0 top-0 h-px", "inset-y-0 right-0 w-px",
  "inset-x-0 bottom-0 h-px", "inset-y-0 left-0 w-px",
];

const SIZE = { height: `${m.height}svh`, top: `${m.stickyTop}svh` };
const place = ({ x, y }: { x: number; y: number }) => ({ left: `${x}vw`, top: `${y}svh` });
const two = (n: number) => String(Math.floor(n)).padStart(2, "0");

/** The full clip in the dialog, with sound. Its time changes four times a second, so only this part renders again. */
function Player({ clip }: { clip: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState({ now: 0, all: 0 });
  const [paused, setPaused] = useState(false);
  const [caption, setCaption] = useState("");
  const { name, role } = t.items[clip - 1];
  const tick = () => setTime({ now: video.current!.currentTime, all: video.current!.duration || 0 });
  const clock = (s: number) => `${two(s / 60)}:${two(s % 60)}`;
  const toggle = () => {
    const v = video.current!;
    if (v.paused) v.play().catch(() => {}); // no file: the poster stays
    else v.pause();
  };

  useEffect(() => {
    const track = video.current!.textTracks[0];
    track.mode = "hidden"; // loaded, but drawn below: the browser would draw it under the fade
    const show = () => setCaption((track.activeCues?.[0] as VTTCue | undefined)?.text ?? "");
    track.addEventListener("cuechange", show);
    return () => track.removeEventListener("cuechange", show);
  }, []);

  return (
    <>
      <p className="label absolute bottom-full left-1/2 w-max max-w-[calc(100vw-40px)] min-w-full -translate-x-1/2 mb-[min(2svh,20px)] flex items-end justify-between gap-4 phone:text-[11px]">
        <span>{name}<span className="text-cream/50 phone:hidden"> — {role}</span></span>
        <span className="shrink-0 text-orange">{clock(time.now)} / {clock(time.all)}</span>
      </p>
      <button className="relative block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange" aria-label={paused ? t.play : t.pause} onClick={toggle}>
        <video
          ref={video} src={`/media/talk/${clip}.mp4`} poster={`/media/talk/${clip}.webp`}
          className="aspect-9/16 h-[min(86svh,(100vw-180px)*16/9)] object-cover phone:h-[min(86svh,(100vw-40px)*16/9)]" autoPlay playsInline
          onLoadedMetadata={tick} onTimeUpdate={tick} onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
        >
          <track kind="captions" src={`/media/talk/${clip}.vtt`} srcLang="en" label="English" />
        </video>
        <span className="absolute inset-x-0 bottom-0 min-h-[13%] bg-linear-to-t from-black/75 to-transparent px-6 pt-[60px] pb-[26px] text-center font-sans text-[20px]/[1.3] text-balance phone:px-4 phone:pb-4 phone:text-[16px]">{caption}</span>
        {paused && <span className="play-pill absolute top-1/2 left-1/2 flex -translate-1/2" aria-hidden>{t.pill}</span>}
      </button>
    </>
  );
}

export default function Testimonials() {
  const section = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [clip, setClip] = useState(0); // number of the clip in the dialog, 0 = closed

  useMode(({ phone, calm }) => {
    if (calm) return; // the normal page, nothing pinned
    const q = gsap.utils.selector(section);
    const el = section.current!;

    // On phones the column is as long as its text, so the height is measured.
    const fit = () => {
      inner.current!.classList.remove("hidden"); // hidden elements have no size
      if (!phone) return;
      el.style.height = `${inner.current!.offsetHeight}px`;
      el.style.top = `${vh(100) - inner.current!.offsetHeight}px`;
    };
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit);
    /** Scroll until the section is pinned, in vh. */
    const pinned = () => (el.offsetHeight / vh(100)) * 100 - 100;
    const PINNED = pinned();

    // Parallax while the section scrolls, then the drift while it is pinned. Time = vh of scroll.
    const move = gsap.timeline({ defaults: { ease: "none" } });
    move.fromTo(q(".talk-bg, .talk-title"), { y: 0 }, { y: () => -vh(4), duration: DRIFT }, 100 + PINNED);
    if (phone) move.to(q(".talk-frame, .talk-quote"), { y: () => -vh(4), duration: DRIFT }, 100 + PINNED);
    else FRAMES.forEach(({ faster, drift }, i) => {
      const y = -faster * PINNED;
      move.fromTo(q(".talk-frame")[i], { y: () => vh(faster * 100) }, { y: () => vh(y), duration: 100 + PINNED }, 0)
        .to(q(".talk-frame")[i], { y: () => vh(y - drift), duration: DRIFT }, 100 + PINNED);
    });

    const codes = q(".timecode");
    const run = (time: number) => {
      if (motion.paused) return;
      const s = time + 4;
      const text = `${two((s / 60) % 60)}:${two(s % 60)}:${two((s % 1) * 60)}`;
      codes.forEach((code) => { code.textContent = text; });
    };
    const watch = (self: ScrollTrigger) => {
      gsap.ticker.remove(run);
      if (self.isActive) gsap.ticker.add(run);
      // It stays pinned behind the product. Without this, its clip would play on unseen.
      inner.current!.classList.toggle("hidden", self.progress === 1);
    };
    ScrollTrigger.create({
      animation: move,
      trigger: section.current,
      start: "top bottom",
      end: () => `+=${vh(100 + pinned() + DRIFT)}`,
      scrub: true,
      invalidateOnRefresh: true,
      onToggle: watch,
      onRefresh: watch,
    });

    // Timed parts. The numbers of the layout are used, because the elements themselves may be shifted.
    const arrive = (part: HTMLElement, y: number) => gsap.timeline({
      scrollTrigger: { trigger: section.current, start: () => `top+=${phone ? part.offsetTop : vh(y)} 85%`, toggleActions: "play none none reverse" },
    });
    LINES.forEach(({ y }, i) => {
      const part = q(".talk-line")[i];
      const [line, stop] = part.querySelectorAll(".sweep");
      const tl = arrive(part, y).fromTo(line, { "--p": 0 }, { "--p": 1, duration: 0.9, ease: "power1.inOut" });
      if (stop) tl.fromTo(stop, { "--p": 0 }, { "--p": 1, duration: 0.3, ease: "none" });
    });
    QUOTES.forEach(({ y }, i) => {
      const part = q(".talk-quote")[i], f = gsap.utils.selector(part);
      arrive(part, y)
        .fromTo(f(".quote-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power1.inOut" })
        .fromTo(f(".word"), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.2, stagger: 0.04 });
    });

    return () => {
      gsap.ticker.remove(run);
      ScrollTrigger.removeEventListener("refreshInit", fit);
      inner.current?.classList.remove("hidden");
      Object.assign(el.style, SIZE);
    };
  }, section);

  const open = (n: number) => {
    setClip(n);
    lenis?.stop();
    dialog.current!.showModal();
  };

  return (
    <section
      ref={section}
      // clip-path cuts the fixed background to this section. No transform on it or on .inner, or the background scrolls.
      className="sticky bg-night [clip-path:inset(0)] motion-reduce:relative! motion-reduce:top-0! phone:motion-reduce:h-auto!"
      style={{ ...box(m), ...SIZE }}
    >
      <div ref={inner} className="phone:flex phone:flex-col phone:px-(--margin) phone:pt-[14svh] phone:pb-[24svh]">
        <div className="talk-bg moves fixed inset-x-0 top-0 -z-1 h-[104svh] motion-reduce:absolute motion-reduce:h-full bg-[url(/media/talk-bg.webp)] bg-cover bg-center" aria-hidden />

        <h2 className="talk-title headline pointer-events-none moves absolute inset-x-0 top-0 z-1 text-[12.67vw] whitespace-nowrap phone:static phone:text-[min(21vw,24svh)]">
          {t.title.map((line, i) => (
            <span key={line} className={`talk-line cap absolute phone:static phone:block ${i === 1 ? "phone:ml-[8vw]" : ""}`} style={place(LINES[i])}>
              <Sweep to="cream" className={i === 1 ? "[--final:var(--cream-2)]!" : ""}>{line}</Sweep>
              {i === t.title.length - 1 ? <Sweep to="orange">.</Sweep> : " "}
            </span>
          ))}
        </h2>

        {FRAMES.map((frame, i) => {
          const { name, role } = t.items[i];
          return (
            <figure key={i} className="talk-frame absolute moves phone:static phone:mt-16 phone:w-[min(78vw,75svh)]!" style={{ ...place(frame), width: `${frame.w}vw`, order: 2 * i + 1 }}>
              <button
                className="relative block w-full phone:aspect-2/3 phone:h-auto! cursor-pointer text-left font-mono text-[13px] tracking-[.06em] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-orange"
                style={{ height: `${frame.h}svh` }}
                onClick={() => open(i + 1)}
                data-clip // PlayPill follows the cursor over it
                aria-label={`${t.playClip} ${name}`}
              >
                <span className="absolute inset-0 block">
                  <LoopVideo name={`talk/${i + 1}`} className="size-full object-cover" />
                </span>
                {EDGES.map((edge) => (
                  <i key={edge} className={`absolute bg-white/60 ${edge}`} />
                ))}
                {CORNERS.map((corner) => <i key={corner} className={`absolute size-[5px] bg-white ${corner}`} />)}
                <span className="play-pill absolute top-1/2 left-1/2 hidden -translate-1/2 pointer-coarse:flex" aria-hidden>{t.pill}</span>
                <span className="absolute inset-3 block *:bg-black/65 *:px-1.5" aria-hidden>
                  <span className="absolute top-0 left-0 flex items-center gap-2">
                    <i className="rec-dot size-2 rounded-full bg-orange" />{t.camera.rec}
                  </span>
                  <span className="timecode absolute top-0 right-0">00:04:00</span>
                  <span className="absolute bottom-0 left-0">{t.camera.cam} {two(i + 1)}</span>
                  <span className="absolute right-0 bottom-0">{t.camera.format}</span>
                </span>
              </button>
              <figcaption className="label mt-4 leading-[1.7]">
                {name}<br /><span className="text-cream/60">{role}</span>
              </figcaption>
            </figure>
          );
        })}

        {t.items.map(({ quote }, i) => (
          <blockquote key={i} className="talk-quote moves absolute z-1 max-w-[24vw] -rotate-2 phone:static phone:mt-8 phone:max-w-[78vw]" style={{ ...place(QUOTES[i]), order: 2 * i + 2 }}>
            <i className="quote-line block h-0.5 w-[75px] origin-left bg-orange" />
            <p className="mt-5 font-hand text-[clamp(26px,1.98vw,38px)]/[1.2] font-medium">
              {`“${quote}”`.split(" ").map((word, n) => (
                <span key={n}>
                  <span className={`word inline-block ${word.includes("*") ? "text-orange" : ""}`}>{word.replaceAll("*", "")}</span>{" "}
                </span>
              ))}
            </p>
          </blockquote>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="m-auto max-h-none max-w-none overflow-visible bg-transparent text-cream backdrop:bg-black/88 backdrop:backdrop-blur-[14px]"
        aria-label={clip ? t.items[clip - 1].name : undefined}
        onClose={() => { setClip(0); lenis?.start(); }}
      >
        {clip > 0 && <Player clip={clip} />}
        <button
          className="absolute -top-2 left-[calc(100%+22px)] grid size-[47px] cursor-pointer place-items-center rounded-full border border-cream/25 bg-black/50 text-[22px] leading-none transition-colors hover:border-orange hover:text-orange focus-visible:outline-2 focus-visible:outline-orange phone:top-3 phone:right-3 phone:left-auto"
          aria-label={t.close} onClick={() => dialog.current!.close()}
        >
          ×
        </button>
      </dialog>
    </section>
  );
}
