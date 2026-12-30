"use client";
// Temporary page to look at the building blocks alone. Delete before launch.
import { useRef } from "react";
import Button from "@/components/Button";
import FrameSequence, { type SeqHandle } from "@/components/FrameSequence";
import LoopVideo from "@/components/LoopVideo";
import Scramble, { type ScrambleHandle } from "@/components/Scramble";
import SmoothScroll from "@/components/SmoothScroll";
import Sweep from "@/components/Sweep";
import { content } from "@/content";

const frame = (dir: string) => (i: number) => `/media/${dir}/${String(i).padStart(3, "0")}.webp`;
const back = frame("legs-back");
const front = frame("legs-front");
const longest = Math.max(...content.clock.map((name) => name.length));

export default function Lab() {
  const lines = useRef<HTMLDivElement>(null);
  const backLeg = useRef<SeqHandle>(null);
  const frontLeg = useRef<SeqHandle>(null);
  const label = useRef<ScrambleHandle>(null);
  const step = useRef(0);

  return (
    <SmoothScroll>
      <main className="space-y-[12vh] p-[3.33vw]">
        <section>
          <h2 className="label mb-6">Sweep, driven by the slider</h2>
          <div ref={lines} className="headline text-[4.06vw]">
            <div><Sweep to="cream">{content.tech.title[0]}</Sweep></div>
            <div><Sweep to="orange">{content.tech.title[1]}</Sweep></div>
            <div><Sweep to="cream" ghost>{content.team[0]}</Sweep></div>
            <div><Sweep to="orange" ghost>{content.team[2]}</Sweep></div>
            <div className="bg-paper"><Sweep to="ink">{content.product.title[0]}</Sweep></div>
          </div>
          <input
            type="range" min="0" max="1" step="0.001" defaultValue="0" aria-label="Sweep" id="sweep" className="mt-6 w-full"
            onInput={(e) => lines.current!.querySelectorAll<HTMLElement>(".sweep").forEach((l) => l.style.setProperty("--p", e.currentTarget.value))}
          />
        </section>

        <section>
          <h2 className="label mb-6">Button: normal, large, ghost, dark</h2>
          <div className="flex flex-wrap items-center gap-5">
            <Button href="#sweep">{content.cta}</Button>
            <Button href="#sweep" large>{content.cta}</Button>
            <Button href="#sweep" variant="ghost">{content.hero.secondCta}</Button>
            <div className="bg-paper p-5"><Button href="#sweep" variant="dark">{content.product.cta}</Button></div>
          </div>
        </section>

        <section>
          <h2 className="label mb-6">Scramble</h2>
          <Scramble ref={label} text={content.clock[0]} chars={longest} className="outline outline-ghost" />
          <button
            className="label ml-8 cursor-pointer underline"
            onClick={() => label.current!.to(content.clock[++step.current % content.clock.length])}
          >
            Next
          </button>
        </section>

        <section>
          <h2 className="label mb-6">Leg frames</h2>
          <div className="relative aspect-video w-[70vw] bg-[url(/media/hero-plate.webp)] bg-cover">
            <FrameSequence ref={backLeg} count={72} url={back} className="absolute inset-0 size-full" />
            <FrameSequence ref={frontLeg} count={72} url={front} className="absolute inset-0 size-full" />
          </div>
          <input
            type="range" min="0" max="1" step="0.001" defaultValue="0" aria-label="Leg frames" id="legs" className="mt-6 w-[70vw]"
            onInput={(e) => {
              backLeg.current!.draw(+e.currentTarget.value);
              frontLeg.current!.draw(+e.currentTarget.value);
            }}
          />
        </section>

        <section className="h-screen">
          <h2 className="label mb-6">Loop video, poster while the file is missing</h2>
          <LoopVideo name="tech/1" className="w-[35.8vw]" />
        </section>

        <section className="headline h-screen text-[5.64vw]">
          <h2 className="label mb-6">Sweep auto, scroll up and down</h2>
          <div><Sweep to="cream" auto>{content.team[0]}</Sweep></div>
          <div><Sweep to="orange" auto>{content.team[1]}</Sweep></div>
          <div className="bg-paper"><Sweep to="ink" auto>{content.product.title[1]}</Sweep></div>
        </section>
      </main>
    </SmoothScroll>
  );
}
