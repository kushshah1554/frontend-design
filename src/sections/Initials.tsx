import Button from "@/components/Button";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { gsap, SplitText } from "@/lib/gsap";
import { vh } from "@/lib/scroll-map";

const t = content.initials;
const NAME = t.name;
const keep = [0, NAME.indexOf(" ") + 1];

// Way of the needle through each letter: one line without a break, going back over sewn parts.
// Pairs of digits, x and y from 0 to 4.
const NEEDLE: Record<string, string> = {
  A: "0420443313", B: "04003041320232433404", C: "4130100103143443", D: "04003041433404", E: "40000232020444",
  F: "400002320204", G: "41301001031434434222", H: "000402424044", I: "2024", J: "4043341403", K: "000402400244",
  L: "000444", M: "0400224044", N: "04004440", O: "100103143443413010", P: "040030413202", Q: "34140301103041433444",
  R: "0400304132022244", S: "41301001123243341403", T: "00402024", U: "000314344340", V: "002440", W: "0014213440",
  X: "0044224004", Y: "0022402224", Z: "00400444",
};
const ANY = "00400141024203430444"; // zigzag for every other sign

// The thread is drawn in hundredths of the font size. Anton is too heavy to sew this small, so the sewn letters
// are Geist Bold, in the middle of the line like the flat ones.
const SEWN = 108, GAP = -6, CAP_TOP = 12, BASELINE = 88.7;
const PATH = 1000; // length every needle path counts as. GSAP rounds the dash offset to whole numbers.
const HALF_STROKE = 9.5; // half the width of a letter stroke

// Where the name ends, and how small it gets there. Vw / vh.
const TO = [61, 52], SMALL = 0.38;
// The same place on a phone, as parts of the photo: middle of the initials, size of the letters.
const SOCK = { x: 0.626, y: 0.546, letter: 0.031 }, PHOTO_LEFT = 0.64; // PHOTO_LEFT = object-position
const zoom = (part: number) => 1.02 + 0.12 * part; // photo, part = 0 to 1

export function Initials() {
  return (
    <div className="initials invisible absolute inset-0 overflow-hidden bg-night motion-reduce:visible! motion-reduce:relative! motion-reduce:h-svh">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/initials-bg.webp" alt="" fetchPriority="low" className="initials-photo absolute inset-0 size-full object-cover moves" />
      <h2 className="initials-word headline cap absolute top-[6.4svh] left-[4.1vw] text-[13.1vw] whitespace-nowrap phone:left-(--margin) phone:text-[min(18vw,16svh)]">
        <Sweep to="orange" className="[--mid:var(--orange)]!">{t.word}</Sweep>
      </h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/initials-foot.webp" alt="" fetchPriority="low" className="initials-photo initials-scene phone:h-[60svh]! phone:object-[64%_50%] absolute inset-0 size-full object-cover moves" />

      <div className="initials-ride initials-scene phone:h-[60svh]! pointer-events-none absolute inset-0">
        <p className="sr-only">{NAME}</p>
        <div
          className="name headline absolute top-[2.7svh] left-[91vw] origin-top-left text-[8.06vw] phone:left-[calc(100vw-14.5svh)] phone:text-[13svh] whitespace-pre moves text-cream [-webkit-text-stroke-color:var(--cream)] [writing-mode:vertical-rl]"
          aria-hidden
        >
          {[...NAME].map((letter, i) => <b key={i} className="inline-block font-normal">{letter}</b>)}
          {/* Inside the name, so it moves and shrinks with it. Turned by 90 degrees like the letters. */}
          <svg
            className="absolute top-0 left-0 h-[1.04em] w-[1em] origin-top-left overflow-visible [writing-mode:horizontal-tb]"
            style={{ transform: "translateX(1.04em) rotate(90deg)" }}
            viewBox="0 0 100 104"
          >
            <defs>
              <pattern id="stitch" width="10" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
                <path d="M0 0H10V40H0Z" fill="#191517" />
                <path d="M2.5 3V31M7.5 -17V11M7.5 23V51" stroke="#39343A" strokeWidth="1.8" strokeLinecap="round" />
              </pattern>
              {/* Every thread ends a little higher or lower than the next one. sRGB, or the blacks turn green. */}
              <filter id="rough" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
                <feTurbulence baseFrequency=".2 .02" numOctaves="2" />
                <feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G" />
                <feDropShadow dx="1.5" dy="-1" stdDeviation="1.2" floodColor="#1E1A10" floodOpacity=".45" />
              </filter>
              {keep.map((k, i) => (
                <mask key={k} id={`sew-${i}`} maskUnits="userSpaceOnUse" x="-60" y="-20" width="380" height="150">
                  <path className="needle sew" pathLength={PATH} strokeDasharray={PATH} fill="none" stroke="#fff" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" />
                  <path className="sew-rest" d="M-60-20H320V130H-60Z" fill="#fff" />
                </mask>
              ))}
            </defs>
            {keep.map((k, i) => (
              <g key={k} mask={`url(#sew-${i})`}>
                <g filter="url(#rough)">
                  <text className="sewn-letter font-sans font-bold tracking-normal" y={BASELINE} fontSize={SEWN} fill="url(#stitch)" stroke="url(#stitch)" strokeWidth="3">
                    {NAME[k].toUpperCase()}
                  </text>
                </g>
              </g>
            ))}
            {/* A dash of length 0 with round ends is a dot. */}
            {keep.map((k) => (
              <g key={k} className="sew-dot" fill="none" stroke="#FFE9B8" strokeLinecap="round">
                <path className="needle" pathLength={PATH} strokeDasharray={`0 ${2 * PATH}`} strokeWidth="22" opacity=".35" />
                <path className="needle" pathLength={PATH} strokeDasharray={`0 ${2 * PATH}`} strokeWidth="9" />
              </g>
            ))}
          </svg>
        </div>
      </div>

      <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
        <path className="leader" fill="none" stroke="rgb(245 241 227 / .6)" />
      </svg>
      <div className="panel absolute top-[10svh] left-[69.6vw] w-[26.4vw] p-[34px] phone:inset-x-(--margin) phone:top-auto phone:bottom-[88px] phone:w-auto phone:p-5">
        <div className="panel-glass absolute inset-0 origin-top-left bg-[rgb(30_26_16/.45)] backdrop-blur-[24px]" />
        <div className="panel-frame absolute inset-0 border border-white/25">
          {["-top-1 -left-1", "-top-1 -right-1 bg-orange!", "-bottom-1 -left-1", "-right-1 -bottom-1"].map((corner) => (
            <i key={corner} className={`absolute size-2 bg-cream ${corner}`} />
          ))}
        </div>
        <h3 className="panel-line relative font-mono text-[34px]/[1.2] font-bold uppercase phone:text-[22px]">{t.title}</h3>
        <p className="panel-text relative mt-4 mb-7 text-[17px]/[1.7] text-cream/80 phone:mt-2 phone:mb-4 phone:text-[14px]/[1.5]">{t.text}</p>
        <div className="panel-line relative"><Button href="#finale">{t.cta}</Button></div>
      </div>
    </div>
  );
}

/** s0 = start, part = length, both in pixels of scroll. Revert the result before the next call. */
export function addInitials(tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, phone: boolean, s0: number, part: number) {
  const at = (n: number) => s0 + part * n;
  const vw = innerWidth / 100;
  const name = q(".name")[0] as HTMLElement, scene = q(".initials-scene")[0] as HTMLElement;

  // Measured once, moved with transforms only.
  const L = q(".name > b") as HTMLElement[];
  gsap.set(L, { y: 0, scaleY: 1, opacity: 1 });
  const size = L.map((l) => l.offsetHeight);
  const em = parseFloat(getComputedStyle(name).fontSize);

  // The initials end on the sock.
  let small = SMALL, toX = TO[0] * vw, toY = vh(TO[1]);
  if (phone) {
    const W = innerWidth, H = scene.offsetHeight;
    const photoW = Math.max(W, (H * 16) / 9), photoH = (photoW * 9) / 16; // object-fit: cover
    small = (SOCK.letter * photoW) / em;
    toX = (W - photoW) * PHOTO_LEFT + SOCK.x * photoW - 0.52 * small * em;
    toY = (H - photoH) / 2 + SOCK.y * photoH - (small * (size[keep[0]] + size[keep[1]])) / 2;
  }

  tl.fromTo(q(".initials-photo"), { scale: zoom(0) }, { scale: zoom(1), duration: part }, s0)
    .fromTo(q(".initials-word"), { y: 0 }, { y: -vh(3), duration: part }, s0)
    .fromTo(q(".initials-word .sweep"), { "--p": 0 }, { "--p": 1, duration: part * 0.18 }, at(0.12))
    .fromTo(name, { x: 0, y: 0, scale: 1 }, {
      x: toX - name.offsetLeft, y: toY - name.offsetTop, scale: small, duration: part * 0.5, ease: "power1.inOut",
    }, at(0.22))
    // From here on the initials belong to the sock, so they grow with the photo.
    .fromTo(q(".initials-ride"), { scale: 1 }, { scale: zoom(1) / zoom(0.72), duration: part * 0.28 }, at(0.72));

  // Letters fold away.
  const drop = L.map((_, i) => i).filter((i) => !keep.includes(i)).reverse();
  const step = (part * 0.42) / drop.length;
  drop.forEach((i, n) => {
    const start = at(0.26) + step * n;
    tl.to(L[i], { scaleY: 0, opacity: 0, transformOrigin: "50% 0%", duration: step }, start);
    L.slice(i + 1).forEach((l) => tl.to(l, { y: `-=${size[i]}`, duration: step }, start));
  });

  // Panel
  const split = SplitText.create(q(".panel-text"), { type: "lines" });
  const [title, button] = q(".panel-line");
  const panel = q(".panel")[0] as HTMLElement;
  const initialsHeight = small * (size[keep[0]] + size[keep[1]]);
  const startY = panel.offsetTop + panel.offsetHeight * 0.75;
  q(".leader")[0].setAttribute("d", phone
    ? `M${toX + 0.52 * small * em} ${panel.offsetTop}V${toY + initialsHeight + 10}`
    : `M${panel.offsetLeft} ${startY}H${67.4 * vw}V${toY + initialsHeight / 2}H${toX + 1.04 * small * em + 0.8 * vw}`);
  tl.fromTo(q(".panel-frame"), { opacity: 0 }, { opacity: 1, duration: part * 0.03 }, at(0.5))
    .fromTo(q(".panel-glass"), { scale: 0 }, { scale: 1, duration: part * 0.12, ease: "power2.out" }, at(0.5))
    .fromTo(q(".leader"), { drawSVG: "0%" }, { drawSVG: "100%", duration: part * 0.15 }, at(0.6));
  // One tween each: with a stagger, GSAP would hide only the first one before the start.
  const lines = [title, ...split.lines, button];
  lines.forEach((line, i) => tl.fromTo(line, { autoAlpha: 0, y: 16 },
    { autoAlpha: 1, y: 0, duration: part * 0.06, ease: "power2.out" }, at(0.6 + (0.09 * i) / (lines.length - 1))));

  // Sewing: the flat letters fade, then the needle goes through one letter after the other.
  tl.to(keep.map((k) => L[k]), { opacity: 0, duration: part * 0.02 }, at(0.8));
  const sew = (part * 0.1) / keep.length;
  const sewn = gsap.utils.toArray<SVGTextElement>(q(".sewn-letter")), widths = sewn.map((l) => l.getComputedTextLength());
  // Wider than the flat letters, around the same middle.
  const first = ((size[keep[0]] + size[keep[1]]) / em) * 50 - (widths[0] + GAP + widths[1]) / 2;
  keep.forEach((k, i) => {
    const left = i ? first + widths[0] + GAP : first, width = widths[i];
    const inset = Math.min(HALF_STROKE, width / 2);
    const digits = NEEDLE[NAME[k].normalize("NFD")[0].toUpperCase()] ?? ANY;
    const d = "M" + digits.match(/../g)!.map(([x, y]) => [
      left + inset + (Number(x) / 4) * (width - 2 * inset),
      CAP_TOP + HALF_STROKE + (Number(y) / 4) * (BASELINE - CAP_TOP - 2 * HALF_STROKE),
    ].map((v) => v.toFixed(1)).join(" ")).join("L");

    const start = at(0.82) + sew * i;
    const thread = q(`#sew-${i} .needle`), dot = q(".sew-dot")[i];
    sewn[i].setAttribute("x", String(left));
    [...thread, ...dot.children].forEach((path) => path.setAttribute("d", d));
    tl.fromTo(thread, { opacity: 0 }, { opacity: 1, duration: 1 }, start) // hides the round end before the start
      .fromTo(thread, { strokeDashoffset: PATH }, { strokeDashoffset: 0, duration: sew }, start)
      .fromTo(q(`#sew-${i} .sew-rest`), { opacity: 0 }, { opacity: 1, duration: sew * 0.1 }, start + sew * 0.9) // last loose fibres
      .fromTo(dot.children, { strokeDashoffset: 0 }, { strokeDashoffset: -PATH, duration: sew }, start)
      .fromTo(dot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, start)
      .to(dot, { autoAlpha: 0, duration: 1 }, start + sew);
  });
  return split;
}
