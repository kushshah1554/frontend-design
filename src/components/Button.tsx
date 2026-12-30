type Props = { href: string; variant?: "ghost" | "dark"; large?: boolean; children: string };

export default function Button({ href, variant, large, children }: Props) {
  return (
    // aria-label: without it, screen readers also read the rolling copy and the arrows
    <a
      className={`btn ${variant ? `btn-${variant}` : ""} ${large ? "btn-large" : ""}`}
      href={href}
      aria-label={children}
    >
      <span className="btn-fill" />
      <span className="btn-label" data-text={children}><span>{children}</span></span>
      {variant !== "ghost" && (
        <span className="btn-tile"><span className="btn-arrows"><i>→</i><i>→</i></span></span>
      )}
    </a>
  );
}
