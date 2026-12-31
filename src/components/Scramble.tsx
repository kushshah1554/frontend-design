"use client";
import { useImperativeHandle, useRef, type Ref } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { isCalm } from "@/lib/mode";

export type ScrambleHandle = { to: (text: string) => void };
type Props = {
  /** First text. Later texts come through ref.current.to(), without a React render. */
  text: string;
  /** Length of the longest text it will show. Sets the fixed width. */
  chars: number;
  className?: string;
  ref?: Ref<ScrambleHandle>;
};

export default function Scramble({ text, chars, className = "", ref }: Props) {
  const shown = useRef<HTMLSpanElement>(null);
  const spoken = useRef<HTMLSpanElement>(null);
  const { contextSafe } = useGSAP();

  useImperativeHandle(ref, () => ({
    to: contextSafe((next: string) => {
      spoken.current!.textContent = next;
      gsap.to(shown.current, {
        duration: isCalm() ? 0 : 0.65,
        ease: "none",
        overwrite: true,
        // no < or >: they show up as pieces of code
        scrambleText: { text: next, chars: "ABCDEFGHKLMNPRSTUVXYZ0123456789#/[]‹›=*-" },
      });
    }),
  }));

  return (
    <span className={`label inline-block whitespace-pre ${className}`} style={{ width: `calc(${chars} * (1ch + .16em))` }}>
      <span ref={shown} aria-hidden>{text}</span>
      <span ref={spoken} className="sr-only">{text}</span>
    </span>
  );
}
