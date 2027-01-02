import type { ElementType, MouseEvent } from "react";
import DoorLink from "@/components/DoorLink";

type Props = { href?: string; onClick?: (e: MouseEvent) => void; variant?: "ghost" | "dark"; large?: boolean; children: string };

export default function Button({ href, onClick, variant, large, children }: Props) {
  // "/..." = another page, through the doors. No href: it acts on this page, or sends the form around it
  const Tag: ElementType = !href ? "button" : href.startsWith("/") ? DoorLink : "a";
  return (
    // aria-label: without it, screen readers also read the rolling copy and the arrows
    <Tag
      className={`btn ${variant ? `btn-${variant}` : ""} ${large ? "btn-large" : ""}`}
      href={href}
      onClick={onClick}
      aria-label={children}
    >
      <span className="btn-fill" />
      <span className="btn-label" data-text={children}><span>{children}</span></span>
      {variant !== "ghost" && (
        <span className="btn-tile"><span className="btn-arrows"><i>→</i><i>→</i></span></span>
      )}
    </Tag>
  );
}
