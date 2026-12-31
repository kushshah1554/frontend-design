import type { CSSProperties } from "react";

/** An empty point where a link or the scoreboard stops. First child of a positioned element. */
export default function Mark({ id, ...style }: { id: string } & CSSProperties) {
  return <span id={id} className="absolute size-0" style={style} aria-hidden />;
}
