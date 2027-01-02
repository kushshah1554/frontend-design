"use client";
import { createRef, useRef } from "react";
import FrameSequence, { type SeqHandle } from "@/components/FrameSequence";
import { gsap, ScrollTrigger, useMode } from "@/lib/gsap";
import { frontLegReady } from "@/lib/intro";
import { legFrameAt } from "@/lib/leg-frames";
import { useScreen } from "@/lib/mode";
import { layer, LEG_FRAMES, map, vh } from "@/lib/scroll-map";
import ShoeFade from "@/sections/ShoeFade";
import SockGlow from "@/sections/SockGlow";

/** Frames of one leg set for this screen. */
export const useLegFrames = (set: "legs-back" | "legs-front") => {
  const { phone } = useScreen();
  return {
    count: phone ? LEG_FRAMES.phone : LEG_FRAMES.desktop,
    url: (i: number) => `/media/${set}${phone ? "-small" : ""}/${String(i).padStart(3, "0")}.webp`,
  };
};
const { court, tech } = map;

/** Both legs. This one stands inside the hero, behind its headline. */
export const backLeg = createRef<SeqHandle>();
/** Only the front leg, in this layer. */
const frontLeg = createRef<SeqHandle>();

export default function Legs() {
  const root = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLCanvasElement>(null);

  // One place moves and draws both legs, for the jump out of the hero and for the landing.
  useMode(({ calm }) => {
    const el = root.current!;
    const setX = gsap.quickSetter(el, "x", "px"), setY = gsap.quickSetter(el, "y", "px");
    const part = (scroll: number, from: number, to: number) => gsap.utils.clamp(0, 1, (scroll - vh(from)) / vh(to - from));
    let drawn = -1;

    const place = (self: ScrollTrigger) => {
      const scroll = self.scroll();
      const landing = !calm && scroll > vh(court.coverFrom); // nobody sees the switch, the layer is hidden there
      const x = landing ? innerWidth * -0.3 - Math.max(0, scroll - vh(court.coverTo)) : 0; // rides along with the track
      setX(x);
      setY(landing ? 0 : -scroll); // locked to the hero
      el.style.visibility = (landing ? scroll > vh(tech.landFrom) && x > -innerWidth : scroll < vh(100)) ? "" : "hidden";
      el.classList.toggle("legs-landing", landing);

      const progress = calm ? 0 : landing ? 1 - part(scroll, tech.landFrom, tech.landTo) : legFrameAt(scroll / vh(1)) / (LEG_FRAMES.desktop - 1);
      backLeg.current?.draw(progress);
      frontLeg.current?.draw(progress);
      if (!landing || progress === drawn) { drawn = progress; return; }
      drawn = progress;
      // A copy of the hero canvas, because a second set of decoded frames would cost a lot of memory.
      const c = copy.current!, from = document.querySelector<HTMLCanvasElement>(".hero-plate canvas.leg")!;
      if (c.width !== from.width) { c.width = from.width; c.height = from.height; }
      const ctx = c.getContext("2d")!;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(from, 0, 0);
    };
    ScrollTrigger.create({ start: 0, end: () => vh(court.coverTo) + innerWidth, onUpdate: place, onRefresh: place });
  }, root);

  return (
    <div ref={root} id="legs" className="pointer-events-none fixed inset-x-0 top-0 h-svh overflow-hidden" style={{ zIndex: layer.legs }} aria-hidden>
      {/* The hero moves .leg-move with the mouse, this layer itself moves with the scroll. */}
      <div className="leg-move absolute inset-0">
        <canvas ref={copy} className="leg-back leg-frame hidden [.legs-landing_&]:block" />
        <FrameSequence ref={frontLeg} {...useLegFrames("legs-front")} onReady={() => frontLegReady.open()} className="leg-front leg-frame" />
        <ShoeFade leg="/media/legs-front/000.webp" />
        <SockGlow leg="/media/legs-front/000.webp" left={63} right={71} top={27} bottom={56} />
      </div>
    </div>
  );
}
