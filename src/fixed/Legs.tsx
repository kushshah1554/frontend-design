"use client";
import { createRef } from "react";
import FrameSequence, { type SeqHandle } from "@/components/FrameSequence";
import { frontLegReady } from "@/lib/intro";
import { layer, LEG_FRAMES } from "@/lib/scroll-map";

const url = (i: number) => `/media/legs-front/${String(i).padStart(3, "0")}.webp`;

/** The hero draws this leg together with its own back leg, so both always show the same frame. */
export const frontLeg = createRef<SeqHandle>();

export default function Legs() {
  return (
    <div id="legs" className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: layer.legs }} aria-hidden>
      <FrameSequence ref={frontLeg} count={LEG_FRAMES} url={url} onReady={frontLegReady.open} className="absolute inset-0 size-full object-cover" />
      {/* Light sweep of the hero. It has to lie over this leg, so it lives here. It fades out above the dark edge. */}
      <div className="light-band absolute -top-[20vh] left-0 h-[140vh] w-[36vw] bg-linear-to-r from-transparent via-[#FFE9B8]/15 to-transparent mask-b-from-60% mask-b-to-80% opacity-0" />
    </div>
  );
}
