// Fills public/media with stand-in images. Never overwrites a file that exists.
// Run: node scripts/make-placeholders.mjs
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../public/media");
const FRAMES = 72, FRAMES_PHONE = 36;
const times0 = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const BLEED = 160; // drawn around a picture and cut off, so that blurs do not fade out at its edges

// ---------- helpers ----------
let seed = 1;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((b - a) * seed) / 2147483647;
};
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const ramp = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;

const DEFS = `<defs>
  <linearGradient id="wall" x2="1" y2=".4"><stop stop-color="#171A14"/><stop offset=".6" stop-color="#3A3524"/><stop offset="1" stop-color="#7A5A2A"/></linearGradient>
  <linearGradient id="floor" x2="1"><stop stop-color="#4A2D14"/><stop offset=".6" stop-color="#A5662B"/><stop offset="1" stop-color="#D3913F"/></linearGradient>
  <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#FFD98A" stop-opacity=".75"/><stop offset="1" stop-color="#FFC866" stop-opacity="0"/></linearGradient>
  <linearGradient id="skin"><stop stop-color="#3B2114"/><stop offset=".65" stop-color="#83502F"/><stop offset="1" stop-color="#C98A52"/></linearGradient>
  <linearGradient id="knit"><stop stop-color="#8F8876"/><stop offset=".55" stop-color="#DDD6C4"/><stop offset="1" stop-color="#FBF5E4"/></linearGradient>
  <linearGradient id="shoe" x2="1" y2=".3"><stop stop-color="#8A8265"/><stop offset="1" stop-color="#D9CDA6"/></linearGradient>
</defs>`;

const label = (name, w, h, fill = "#F5F1E3") =>
  `<text x="${w * 0.04}" y="${h * 0.93}" font-family="monospace" font-size="${Math.max(12, w * 0.009)}" fill="${fill}" fill-opacity=".7">${name}</text>`;

const svg = (w, h, body, bleed = 0) => {
  const W = w + 2 * bleed, H = h + 2 * bleed;
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-bleed} ${-bleed} ${W} ${H}">${DEFS}${body}</svg>`))
    .extract({ left: bleed, top: bleed, width: w, height: h });
};

const blur = (id, px, body) =>
  `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${px}"/></filter><g filter="url(#${id})">${body}</g>`;

/** Dark olive wall, light shafts from the upper right, wooden floor in the bottom fifth. */
const gym = (w, h, floor = 0.8) => `
  <rect width="${w}" height="${h}" fill="url(#wall)"/>
  <rect y="${h * floor}" width="${w}" height="${h * (1 - floor)}" fill="url(#floor)"/>
  ${blur("soft", w * 0.012, times(4, (i) => {
    const x = w * (0.62 + i * 0.13);
    return `<path d="M${x},${-h * 0.1} h${w * 0.07} L${x - w * 0.42},${h} h${-w * 0.16}Z" fill="url(#beam)"/>`;
  }))}`;

// ---------- the jump ----------
// A front leg in 1600 x 900: toe to the left, ankle fixed on the floor, knee solved from hip and ankle.
const ANKLE = [1080, 620], HIP = [1030, -940], BALL = [860, 828], SHANK = 776, THIGH = 800;

function leg(frame, name) {
  const bend = ease(ramp(frame, 1, 26)) - ease(ramp(frame, 28, 47));
  const heel = 35 * ease(ramp(frame, 43, 54)); // degrees, the heel comes up around the ball of the foot
  const a = (-heel * Math.PI) / 180;
  const [ox, oy] = [ANKLE[0] - BALL[0], ANKLE[1] - BALL[1]];
  const ax = BALL[0] + ox * Math.cos(a) - oy * Math.sin(a);
  const ay = BALL[1] + ox * Math.sin(a) + oy * Math.cos(a);
  const hx = HIP[0] + ax - ANKLE[0], hy = HIP[1] + ay - ANKLE[1] + bend * 480;

  const d = Math.hypot(hx - ax, hy - ay);
  const along = (SHANK ** 2 - THIGH ** 2 + d ** 2) / (2 * d);
  const out = Math.sqrt(SHANK ** 2 - along ** 2);
  const [ux, uy] = [(hx - ax) / d, (hy - ay) / d];
  const kx = ax + ux * along + uy * out, ky = ay + uy * along - ux * out; // the knee points to the toe side

  const turn = (x0, y0, x1, y1) => (Math.atan2(x1 - x0, y0 - y1) * 180) / Math.PI;
  return `
  <g transform="translate(${kx} ${ky}) rotate(${turn(kx, ky, hx, hy)})">
    <path d="M-112,0 C-125,-200 -150,-500 -160,-800 H160 C150,-500 130,-200 113,0Z" fill="url(#skin)"/>
    <circle r="112" fill="url(#skin)"/>
    <path d="M-172,-110 L182,-90 L230,-820 H-220Z" fill="#17181A"/>
    <path d="M-172,-110 L182,-90 L184,-122 L-174,-142Z" fill="#B5512A"/>
  </g>
  <g transform="translate(${ax} ${ay}) rotate(${turn(ax, ay, kx, ky)})">
    <path d="M-78,-300 C-118,-450 -125,-600 -111,-776 H112 C142,-600 120,-450 82,-300Z" fill="url(#skin)"/>
    <path d="M-92,-335 Q0,-352 92,-335 C82,-200 72,-100 78,30 H-84 C-70,-80 -76,-200 -92,-335Z" fill="url(#knit)"/>
    <path d="M-88,-275 Q0,-292 88,-275 ${times(9, (i) => `M${-72 + i * 18},-338 V-284 `)}" stroke="#6E6857" stroke-opacity=".45" stroke-width="3" fill="none"/>
  </g>
  <g transform="rotate(${-heel} ${BALL})">
    <path d="M1000,625 C960,700 900,715 850,745 C815,765 815,800 825,815 H1200 C1212,770 1192,690 1184,596 C1120,625 1050,635 1000,625Z" fill="url(#shoe)"/>
    <path d="M985,662 l62,26 M958,694 l62,28 M926,718 l58,30" stroke="#F1E8CB" stroke-width="9" stroke-linecap="round"/>
    <rect x="814" y="784" width="396" height="48" rx="22" fill="#C9BE9A"/>
    ${name ? `<text x="905" y="815" font-family="monospace" font-size="16" fill="#1E1A10">${name}</text>` : ""}
  </g>`;
}

function jump(folder, frame) {
  const name = `${folder}/${String(frame).padStart(3, "0")}.webp`;
  const lift = 900 * ramp(frame, 47, FRAMES - 1) ** 1.25;
  const both = folder === "legs-back";
  return [name, 1600, 900, () => svg(1600, 900, `<g transform="translate(0 ${-lift})">
    ${both ? `<g transform="translate(569 136) scale(.7)">${leg(frame, name)}</g>` : ""}
    ${leg(frame, both ? "" : name)}</g>`)];
}

// ---------- single pictures ----------
const heroPlate = (w, h) => gym(w, h) + blur("far", 14, `
  <rect x="${w * 0.3}" y="${h * 0.3}" width="${w * 0.1}" height="${h * 0.12}" fill="none" stroke="#8D8468" stroke-width="10"/>
  <ellipse cx="${w * 0.35}" cy="${h * 0.44}" rx="50" ry="12" fill="none" stroke="#B5512A" stroke-width="10"/>`);

const courtPoster = (i) => (w, h) => {
  const s = 0.42 + (i % 3) * 0.06;
  return gym(w, h, 0.72) + `<g transform="translate(${w * (0.3 + (i % 4) * 0.13) - 1000 * s} ${h * 0.95 - 830 * s}) scale(${s})">${leg((i * 5) % 30, "")}</g>`;
};

const ribs = (n, step, len) => times(n, (i) => `M${i * step},0 v${len} `);
const TECH = [
  // heel on the floor, thick knit, flexing ankle, toes on wood
  `<path d="M330,-20 H620 C610,250 680,430 690,640 C690,720 600,750 520,735 C430,720 430,600 410,430Z" fill="url(#knit)"/>`,
  `<path d="M0,856 C120,420 420,140 900,60 V856Z" fill="url(#knit)"/><clipPath id="sock"><path d="M0,856 C120,420 420,140 900,60 V856Z"/></clipPath><g clip-path="url(#sock)"><path transform="translate(60 160) rotate(-32 400 400)" d="${ribs(34, 26, 900)}" stroke="#5F5846" stroke-opacity=".45" stroke-width="8" stroke-dasharray="16 10"/></g>`,
  `<path d="M380,-20 H700 C690,200 700,330 780,470 C840,580 860,640 900,680 V856 H120 C110,760 260,640 330,520 C390,400 390,200 380,-20Z" fill="url(#knit)"/>`,
  `<path d="M900,190 C700,330 420,430 200,560 C80,630 90,730 220,745 C480,770 700,720 900,690Z" fill="url(#knit)"/>`,
];
const techPoster = (i) => (w, h) => gym(w, h, 0.78) + TECH[i - 1];

const talkPoster = (i) => (w, h) => gym(w, h, 0.85) + `
  <g transform="translate(${i === 1 ? 0 : 30} ${i === 1 ? 0 : 60})">
    <path d="M90,1280 C90,900 190,760 360,740 C530,760 630,900 630,1280Z" fill="${i === 1 ? "#D8D0BC" : "#2A2F36"}"/>
    <rect x="305" y="600" width="110" height="180" rx="50" fill="url(#skin)"/><ellipse cx="360" cy="500" rx="120" ry="155" fill="url(#skin)"/>
  </g>`;

const initialsBg = (w, h) => blur("bg", 40, `
  <rect x="-200" y="-200" width="${w + 400}" height="${h + 400}" fill="#16211C"/>
  <rect x="-200" y="${h * 0.42}" width="${w + 400}" height="${h}" fill="#B26A22"/>
  <rect x="-200" y="${h * 0.38}" width="${w + 400}" height="60" fill="#5B5A78"/>
  <rect x="${w * 0.25}" y="60" width="160" height="380" fill="#0B0F10"/><rect x="0" y="-50" width="130" height="850" fill="#0D1018"/>
  <path d="M${w * 0.55},${h} L${w},${h * 0.86}" stroke="#EFE6D0" stroke-width="40"/>`);

// The sock stays empty around 60% / 57%, where the initials are sewn on.
const initialsFoot = () => `
  <g transform="rotate(6 1700 780)"><rect x="1660" y="575" width="1200" height="430" fill="url(#lying)"/></g>
  <path d="M900,470 C1100,590 1400,600 1760,575 L1720,1035 C1500,985 1220,985 980,1060Z" fill="url(#lying2)"/>
  <path d="M1640,583 L1604,1008" stroke="#6E6857" stroke-opacity=".5" stroke-width="5"/>
  <path d="M560,300 C720,250 900,330 960,470 C1010,640 1040,860 1010,1060 C960,1200 930,1300 920,1460 H560Z" fill="url(#shoe)"/>
  <path d="M1000,1090 l-130,-30 M975,1170 l-130,-30 M950,1250 l-130,-30" stroke="#F1E8CB" stroke-width="20" stroke-linecap="round"/>
  <path d="M430,360 C450,290 560,270 620,310 C590,700 600,1100 660,1460 H500 C420,1100 400,700 430,360Z" fill="#EDE5D0"/>
  <defs><linearGradient id="lying" x2="0" y2="1"><stop stop-color="#C98A52"/><stop offset="1" stop-color="#4A2A18"/></linearGradient>
  <linearGradient id="lying2" x2="0" y2="1"><stop stop-color="#FBF5E4"/><stop offset="1" stop-color="#9A9280"/></linearGradient></defs>`;

const talkBg = (w, h) => `
  <rect width="${w}" height="${h}" fill="#0B0A08"/>
  <radialGradient id="corner" cx="0" cy="0" r=".55"><stop stop-color="#5A4027" stop-opacity=".7"/><stop offset="1" stop-color="#5A4027" stop-opacity="0"/></radialGradient>
  <rect width="${w}" height="${h}" fill="url(#corner)"/>
  <g fill="none" stroke="#F5F1E3" stroke-opacity=".09" stroke-width="2">
    <circle cx="130" cy="500" r="215"/><path d="M130,0 V${h} M${w},120 A 520 520 0 0 0 ${w},900 M${w - 460},420 H${w} M${w - 460},660 H${w} M${w - 460},420 V660"/>
    ${times(14, () => { const x = rnd(60, w - 60), y = rnd(60, h - 60); return `<path stroke-opacity=".22" d="M${x - 9},${y} h18 M${x},${y - 9} v18"/>`; })}
    ${times(10, () => `<path stroke-opacity=".18" stroke-dasharray="7 6" d="M${rnd(60, w - 200)},${rnd(60, h - 60)} h90"/>`)}
  </g>`;

const pouch = (sock, line) => () => `
  <rect x="20" y="20" width="720" height="1140" rx="22" fill="#F3E2D3" fill-opacity=".55" stroke="#FFF8EE" stroke-opacity=".9" stroke-width="5"/>
  <path d="M20,120 H740 M20,142 H740" stroke="#B9A595" stroke-opacity=".7" stroke-width="4"/>
  <path d="M250,230 H530 V760 C530,850 520,960 470,1020 C400,1090 270,1090 215,1040 C180,1000 210,930 245,860Z" fill="${sock}"/>
  <path transform="translate(268 236)" d="${ribs(13, 20, 560)}" stroke="${line}" stroke-opacity=".5" stroke-width="4"/>
  <path d="M70,190 L190,180 L110,1100 H60Z M640,200 L690,200 L700,900 L660,1000Z" fill="#FFFFFF" fill-opacity=".28"/>`;

const arena = (w, h) => {
  seed = 11; // same crowd in the dark and the lit picture
  const colors = ["#8A5A3C", "#4C5A78", "#7C3A30", "#A08B6A", "#33445C", "#5A5046"];
  return `<rect width="${w}" height="${h}" fill="#0B0D0E"/>
  <rect y="${h * 0.68}" width="${w}" height="${h * 0.32}" fill="#5A3A1C"/>
  ${blur("crowd", 9, times(700, () => `<circle cx="${rnd(0, w)}" cy="${h * rnd(0.5, 0.68)}" r="${rnd(9, 20)}" fill="${colors[Math.floor(rnd(0, 6))]}" fill-opacity="${rnd(0.3, 0.9)}"/>`))}
  ${blur("hoop", 6, `<path d="M${w * 0.42},${h * 0.34} h${w * 0.1} v${h * 0.12} h${-w * 0.1}Z" fill="none" stroke="#9FB0AE" stroke-width="16"/>
    <rect x="${w * 0.462}" y="${h * 0.46}" width="${w * 0.016}" height="${h * 0.23}" fill="#1B2A40"/><ellipse cx="${w * 0.47}" cy="${h * 0.44}" rx="44" ry="10" fill="none" stroke="#C2502A" stroke-width="10"/>`)}
  <g fill="none" stroke="#CBB78F" stroke-opacity=".5" stroke-width="12"><ellipse cx="${w * 0.52}" cy="${h * 1.02}" rx="${w * 0.42}" ry="${h * 0.22}"/><path d="M0,${h * 0.76} H${w}"/></g>`;
};

const arenaLeg = () => `
  <linearGradient id="fade" x2="0" y2="1"><stop stop-color="#0B0A08" stop-opacity="0"/><stop offset=".6" stop-color="#0B0A08"/><stop offset="1" stop-color="#4A2A18"/></linearGradient>
  <path d="M1360,60 H1800 L1775,330 H1385Z" fill="url(#fade)"/>
  <path d="M1375,300 Q1580,265 1785,300 C1770,560 1700,800 1715,1080 H1420 C1450,800 1390,560 1375,300Z" fill="url(#knit)"/>
  <path d="M1385,410 Q1580,378 1775,410" stroke="#6E6857" stroke-opacity=".6" stroke-width="5" fill="none"/>
  <path d="M1400,900 C1350,980 1360,1080 1310,1180 C1270,1280 1270,1360 1280,1440 H1790 C1800,1280 1770,1130 1765,1010 C1760,960 1720,960 1700,1000 C1600,1060 1500,1040 1400,900Z" fill="#17140F"/>
  <path d="M1440,1090 L1690,1120 M1420,1170 L1710,1200 M1400,1250 L1730,1280" stroke="#3A342A" stroke-width="18" stroke-linecap="round"/>`;

// Degrees from straight down (minus = left), strength, reach in px at a height of 1000, how the light fades with distance.
const LIGHT = [
  [-82, 0, 110, 1.5], [-72, 0.38, 170, 1.6], [-65, 0.8, 250, 1.8], [-58, 0.95, 350, 2], [-50, 1, 500, 2], [-42, 0.95, 640, 2.1],
  [-34, 0.93, 660, 2], [-26, 0.78, 520, 1.5], [-18, 0.72, 420, 1.2], [-10, 0.93, 440, 1.2], [-5, 0.84, 510, 1.3],
  [0, 0.72, 450, 1.3], [4, 0.6, 470, 1.3], [7, 0.36, 430, 1.3], [12, 0.06, 400, 1.3], [18, 0, 400, 1.3],
];

/** Not a stand-in: a fan of light from a lamp just above the screen. Gold to the left, paler to the right. */
function rays(w, h, lampX) {
  seed = 11;
  const waves = [0.45, 0.8, 1.5, 2.7].map((f) => [f, rnd(0, 7)]); // streaks inside the fan, wide and narrow
  const px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = x + 0.5 - lampX, dy = y + 8, r = Math.hypot(dx, dy);
    const deg = (Math.atan2(dx, dy) * 180) / Math.PI;
    const i = LIGHT.findIndex(([d]) => d > deg);
    let beam = 0;
    if (i > 0) {
      const t = ease(ramp(deg, LIGHT[i - 1][0], LIGHT[i][0]));
      const [, power, reach, fade] = LIGHT[i].map((v, k) => LIGHT[i - 1][k] * (1 - t) + v * t);
      const streaks = waves.reduce((sum, [f, at]) => sum + Math.sin(deg * f + at) / (1 + f), 0);
      beam = power * Math.exp(-((r / reach) ** fade)) * (1 + 0.22 * ramp(r, 20, 250) * (1 - 0.75 * ramp(r, 300, 800)) * streaks);
    }
    const haze = 0.1 * Math.exp(-(((dx + 250) / 350) ** 2) - ((dy - 430) / 300) ** 2);
    const gold = ramp(r, 60, 380) * (1 - 0.35 * ramp(deg, -30, -8));
    const edge = ramp(x, 0, 120) * ramp(w - x, 0, 60) * ramp(h - y, 0, 220); // dark before the picture ends
    // The bit of noise hides the steps in the darkest part.
    px.set([255, 236 - 42 * gold, 182 - 98 * gold, 255 * Math.min(1, (0.78 * beam + haze) * edge) + rnd(-0.5, 0.5)], (y * w + x) * 4);
  }
  return sharp(px, { raw: { width: w, height: h, channels: 4 } });
}

/** Not a stand-in: the soft wavy edge where the hero ends in black. sRGB, or the blur turns that black into grey. */
const heroEdge = (w, h) => `<g color-interpolation-filters="sRGB">${blur("edge", 20, `<path fill="#0B0A08" d="M-160,${h * 2} ${times(57, (i) => {
  const x = -160 + i * 40;
  return `L${x},${(h * (0.52 + 0.13 * Math.sin(x / 173) + 0.09 * Math.sin(x / 71 + 1) + 0.05 * Math.sin(x / 37 + 2))).toFixed(1)} `;
})} V${h * 2}Z"/>`)}</g>`;

/** Every pixel is averaged with its neighbours across the borders, so the tile has no seam. */
function paperGrain(n) {
  seed = 5;
  const noise = Float32Array.from({ length: n * n }, () => rnd(-1, 1));
  const px = Buffer.alloc(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const at = (dx, dy) => noise[((y + dy + n) % n) * n + ((x + dx + n) % n)];
    px[y * n + x] = 226 + 9 * at(0, 0) + 5 * (at(1, 0) + at(-1, 0) + at(0, 1) + at(0, -1));
  }
  return sharp(px, { raw: { width: n, height: n, channels: 1 } }).toColourspace("srgb");
}

// ---------- the list ----------
const pic = (name, w, h, draw, ink) => [name, w, h, () => svg(w, h, draw(w, h) + label(name, w, h, ink), BLEED)];
const series = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));

const images = [
  pic("hero-plate.webp", 2560, 1440, heroPlate),
  ...["legs-back", "legs-front"].flatMap((dir) => Array.from({ length: FRAMES }, (_, i) => jump(dir, i))),
  ...series(8, (i) => pic(`court/${i}.webp`, 540, 360, courtPoster(i))),
  ...series(4, (i) => pic(`tech/${i}.webp`, 900, 856, techPoster(i))),
  pic("initials-bg.webp", 2560, 1440, initialsBg),
  pic("initials-foot.webp", 2560, 1440, initialsFoot),
  pic("talk-bg.webp", 1920, 1000, talkBg),
  ...series(2, (i) => pic(`talk/${i}.webp`, 720, 1280, talkPoster(i))),
  pic("pouch-light.webp", 760, 1180, pouch("#EFEAE0", "#B9B2A4"), "#1E1A10"),
  pic("pouch-dark.webp", 760, 1180, pouch("#1D1B18", "#4A463F"), "#1E1A10"),
  pic("arena.webp", 2560, 1440, arena),
  pic("arena-lit.webp", 2560, 1440, arena),
  pic("arena-leg.webp", 2560, 1440, arenaLeg),
  ["rays.webp", 1200, 1000, () => rays(1200, 1000, 920)],
  ["hero-edge.webp", 1920, 200, () => svg(1920, 200, heroEdge(1920, 200), BLEED)],
  ["paper-grain.webp", 512, 512, () => paperGrain(512)], // no name on it: the tile repeats, so the text would too
];

// Real media only, there is no stand-in: the page falls back to a poster or a shape.
const yours = [
  "intro.mp4", "sock.glb", "ambient.mp3",
  ...series(8, (i) => `court/${i}.mp4`), ...series(4, (i) => `tech/${i}.mp4`), ...series(2, (i) => `talk/${i}.mp4`),
];

let made = 0;
async function make([name, , , draw]) {
  const file = join(OUT, name);
  if (existsSync(file)) return;
  let img = await draw();
  if (name === "arena.webp") img = img.linear(0.6, 0);
  if (name === "arena-lit.webp") img = img.linear([2.1, 1.8, 1.4], [12, 9, 4]);
  // Encode first, then write in one go: a stopped run leaves no half file that would be kept forever.
  const data = await img.webp({ quality: 80 }).toBuffer();
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data, { flag: "wx" });
  made++;
}
const queue = [...images];
await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await make(queue.shift()); }));
// Leg frames for phones: every second one, cut out around the legs.
for (const set of ["legs-back", "legs-front"]) {
  await Promise.all(times0(FRAMES_PHONE, (i) => {
    const big = Math.round((i * (FRAMES - 1)) / (FRAMES_PHONE - 1));
    return make([`${set}-small/${String(i).padStart(3, "0")}.webp`, 800, 1200, () =>
      sharp(join(OUT, `${set}/${String(big).padStart(3, "0")}.webp`)).resize(2133, 1200).extract({ left: 1067, top: 0, width: 800, height: 1200 })]);
  }));
}

// The paper grain as black with transparency. Laid over a color it looks like "multiply", but costs no blending.
await make(["paper-grain-alpha.webp", 512, 512, async () => sharp({ create: { width: 512, height: 512, channels: 3, background: "#000" } })
  .joinChannel(await sharp(join(OUT, "paper-grain.webp")).resize(512, 512).greyscale().negate().extractChannel(0).png().toBuffer())]);

console.log(`${made} images made, ${images.length + 2 * FRAMES_PHONE + 1 - made} already there.`);
const missing = yours.filter((name) => !existsSync(join(OUT, name)));
if (missing.length) console.log(`Still to come from you: ${missing.join(", ")}`);
