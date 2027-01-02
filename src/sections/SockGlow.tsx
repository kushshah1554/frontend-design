import type { CSSProperties } from "react";

type Props = { leg: string; left: number; right: number; top: number; bottom: number; ratio?: number };

/** Goes inside a leg layer, after the canvas of that leg. Lights only the sock: the leg picture is the mask.
 *  left, right, top, bottom: where the sock is, in percent of the leg picture. ratio: its width / height. */
export default function SockGlow({ leg, left, right, top, bottom, ratio = 16 / 9 }: Props) {
  const style = { "--leg": `url(${leg})`, "--l": `${left}%`, "--r": `${right}%`, "--t": `${top}%`, "--b": `${bottom}%`, "--ratio": ratio } as CSSProperties;
  return <div aria-hidden className="sock-glow" style={style}><i /></div>;
}
