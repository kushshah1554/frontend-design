/** Light yarn gets dark thread, dark yarn gets light thread. */
const isDark = (hex: string) => {
  const [r, g, b] = hex.match(/\w\w/g)!.map((c) => parseInt(c, 16));
  return r * 0.3 + g * 0.59 + b * 0.11 < 110;
};

/** The photo of the legs in the chosen yarn, with the initials on the front sock. */
export default function KitPreview({ color, initials, label }: { color: string; initials: string; label: string }) {
  return (
    <svg viewBox="0 0 2048 2048" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full isolate" role="img" aria-label={label}>
      {/* white where the socks are, it belongs to this one photo */}
      <mask id="kit-socks"><image href="/media/kit-legs-mask.webp" width="2048" height="2048" /></mask>
      <image href="/media/kit-legs.webp" width="2048" height="2048" />
      <g mask="url(#kit-socks)" className="mix-blend-multiply">
        <rect width="2048" height="2048" fill={color} className="transition-[fill] duration-300" />
      </g>
      <text
        x="1048" y="712" textAnchor="middle" transform="rotate(4 1048 712)" fill={isDark(color) ? "#EDE5D0" : "#1E1A10"}
        className="font-sans text-[76px] font-bold opacity-90"
      >{initials}</text>
    </svg>
  );
}
