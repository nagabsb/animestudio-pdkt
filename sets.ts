/**
 * Sets (cenários) for "DIA NGGAK PERNAH CHAT DULUAN" — bright daylight only, per the brief.
 *
 * Every set returns the layers, props and lighting for one location, drawn in 1080x1920 scene
 * space with the floor line at FLOOR. Art is plain SVG (skills/animestudio-sets). Sets are drawn
 * past the frame on both sides so camera moves never show an edge.
 */
import type { LayerDef, PropDef, LightingDef } from "@anime-studio/core";

export const W = 1080;
export const H = 1920;

const ink = "#2a2233";

/** helper: a soft drop shadow under a furniture item */
const shadow = (cx: number, cy: number, rx: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.22}" fill="#2a2233" opacity="0.13"/>`;

// ---------------------------------------------------------------- bedroom (kamar)
export function kamar(floor: number): {
  layers: LayerDef[]; props: PropDef[]; lighting: LightingDef; marks: Record<string, number>;
} {
  const wall = `<defs>
    <linearGradient id="kmWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fdf3e2"/><stop offset="1" stop-color="#f3e2c8"/>
    </linearGradient>
    <linearGradient id="kmWin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#cdeeff"/><stop offset="0.6" stop-color="#eaf8ff"/>
      <stop offset="1" stop-color="#fdfbe8"/>
    </linearGradient>
    <linearGradient id="kmFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c99a6d"/><stop offset="1" stop-color="#a9784f"/>
    </linearGradient>
  </defs>
  <rect x="-300" y="-300" width="1700" height="${floor + 320}" fill="url(#kmWall)"/>
  <g stroke="#e6d2b4" stroke-width="3" opacity="0.7">
    <path d="M-300 520 H1400"/><path d="M-300 560 H1400"/>
  </g>`;

  // big bright window with a soft sunbeam on the floor
  const windowLayer = `<g>
    <rect x="620" y="330" width="360" height="470" rx="12" fill="#ffffff"/>
    <rect x="632" y="342" width="336" height="446" rx="8" fill="url(#kmWin)"/>
    <g fill="#ffffff" opacity="0.85">
      <ellipse cx="760" cy="470" rx="86" ry="30"/><ellipse cx="812" cy="452" rx="54" ry="30"/>
      <ellipse cx="900" cy="600" rx="70" ry="24"/>
    </g>
    <rect x="792" y="342" width="14" height="446" fill="#ffffff"/>
    <rect x="632" y="552" width="336" height="14" fill="#ffffff"/>
    <rect x="608" y="316" width="384" height="18" rx="8" fill="#e8d3b4"/>
    <rect x="608" y="792" width="384" height="20" rx="8" fill="#e8d3b4"/>
    <path d="M700 812 L520 ${floor + 40} L900 ${floor + 40} L940 812 Z" fill="#fff4cf" opacity="0.42"/>
  </g>`;

  const floorLayer = `<rect x="-300" y="${floor}" width="1700" height="600" fill="url(#kmFloor)"/>
  <g stroke="#8f6340" stroke-width="3" opacity="0.45">
    <path d="M-300 ${floor + 90} H1400"/><path d="M-300 ${floor + 200} H1400"/>
    <path d="M-300 ${floor + 330} H1400"/><path d="M-300 ${floor + 480} H1400"/>
  </g>
  <rect x="-300" y="${floor - 12}" width="1700" height="14" fill="#e0c9a6"/>`;

  // poster + shelf on the wall (behind the bed)
  const decor = `<g>
    <rect x="150" y="360" width="180" height="230" rx="8" fill="#ffffff" stroke="#dcc4a2" stroke-width="5"/>
    <rect x="166" y="376" width="148" height="150" fill="#8fc7d8"/>
    <circle cx="238" cy="430" r="30" fill="#ffd98a"/>
    <path d="M166 526 L214 470 L262 512 L314 462 L314 526 Z" fill="#5f9e7a"/>
    <rect x="166" y="540" width="148" height="34" fill="#f0e2cb"/>
    <rect x="380" y="470" width="200" height="14" rx="4" fill="#c9a97f"/>
    <g>
      <rect x="396" y="404" width="22" height="66" rx="3" fill="#d95f52"/>
      <rect x="424" y="414" width="20" height="56" rx="3" fill="#5f8fd9"/>
      <rect x="450" y="398" width="24" height="72" rx="3" fill="#e0b23c"/>
      <rect x="480" y="420" width="18" height="50" rx="3" fill="#7a5fa8"/>
    </g>
  </g>`;

  const bed = `<g>${shadow(300, floor + 12, 300)}
    <rect x="20" y="${floor - 300}" width="560" height="300" rx="14" fill="#e8eef4"/>
    <rect x="20" y="${floor - 150}" width="560" height="150" rx="14" fill="#9fb8d4"/>
    <rect x="20" y="${floor - 320}" width="120" height="180" rx="16" fill="#f2f6fa"/>
    <rect x="20" y="${floor - 320}" width="120" height="180" rx="16" fill="none" stroke="#d6e0ea" stroke-width="4"/>
    <rect x="150" y="${floor - 196}" width="150" height="76" rx="20" fill="#ffffff" stroke="#e2e8ef" stroke-width="4"/>
    <path d="M20 ${floor - 90} q140 -26 280 0 q140 24 280 0 L580 ${floor} L20 ${floor} Z" fill="#8aa8c8"/>
  </g>`;

  return {
    layers: [
      { id: "wall", z: -100, parallax: 0, art: wall },
      { id: "decor", z: -90, parallax: 0.25, art: decor },
      { id: "window", z: -80, parallax: 0.3, art: windowLayer },
      { id: "floor", z: -60, parallax: 1, art: floorLayer },
      { id: "bed", z: -20, parallax: 1, art: bed },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [
        { id: "day", type: "point", x: 800, y: 520, radius: 1200, glow: 0.34,
          color: "#FFF3CC", intensity: 0.9, parallax: 0.2 },
        { id: "key", type: "directional", angle: 34, glow: 0, color: "#FFF8E8", intensity: 1 },
      ],
      shading: { light: "key", color: "#7a5f96", opacity: 0.16, rim: "#FFF4D6", rimOpacity: 0.4 },
      grade: { color: "#FFE0B0", opacity: 0.06, blend: "soft-light" },
    } as LightingDef,
    marks: { kasur: 320, tengah: 560, kanan: 780 },
  };
}

// ---------------------------------------------------------------- café (kafe)
export function kafe(floor: number): {
  layers: LayerDef[]; props: PropDef[]; lighting: LightingDef; marks: Record<string, number>;
} {
  const back = `<defs>
    <linearGradient id="kfWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbeedd"/><stop offset="1" stop-color="#f0dcc2"/>
    </linearGradient>
    <linearGradient id="kfGlass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#cfe9f7"/><stop offset="0.65" stop-color="#eef7fb"/>
      <stop offset="1" stop-color="#fdf6e6"/>
    </linearGradient>
  </defs>
  <rect x="-300" y="-300" width="1700" height="${floor + 320}" fill="url(#kfWall)"/>`;

  // shopfront window with the street beyond (afternoon warm)
  const shop = `<g>
    <rect x="40" y="300" width="1000" height="640" rx="14" fill="#ffffff"/>
    <rect x="54" y="314" width="972" height="612" rx="8" fill="url(#kfGlass)"/>
    <g fill="#e8c79a" opacity="0.85">
      <rect x="120" y="470" width="150" height="456"/>
      <rect x="300" y="520" width="120" height="406"/>
      <rect x="720" y="440" width="170" height="486"/>
    </g>
    <g fill="#d8b48a" opacity="0.7">
      <rect x="130" y="500" width="42" height="60"/><rect x="196" y="500" width="42" height="60"/>
      <rect x="130" y="600" width="42" height="60"/><rect x="196" y="600" width="42" height="60"/>
      <rect x="736" y="480" width="52" height="66"/><rect x="808" y="480" width="52" height="66"/>
      <rect x="736" y="590" width="52" height="66"/><rect x="808" y="590" width="52" height="66"/>
    </g>
    <rect x="520" y="314" width="18" height="612" fill="#ffffff"/>
    <rect x="54" y="600" width="972" height="16" fill="#ffffff"/>
    <rect x="26" y="286" width="1028" height="22" rx="8" fill="#c9a97f"/>
  </g>`;

  // counter at the back-right, with a coffee machine silhouette
  const counter = `<g>${shadow(880, floor - 40, 210)}
    <rect x="720" y="${floor - 210}" width="420" height="210" rx="10" fill="#8f6a4a"/>
    <rect x="706" y="${floor - 226}" width="448" height="26" rx="10" fill="#f2e6d2"/>
    <rect x="760" y="${floor - 180}" width="90" height="52" rx="8" fill="#4a3a2e"/>
    <rect x="792" y="${floor - 208}" width="26" height="30" rx="4" fill="#6b5442"/>
    <g fill="#e8dcc8"><rect x="880" y="${floor - 172}" width="30" height="40" rx="6"/>
      <rect x="922" y="${floor - 172}" width="30" height="40" rx="6"/></g>
  </g>`;

  const floorLayer = `<rect x="-300" y="${floor}" width="1700" height="600" fill="#b98d62"/>
  <g stroke="#a0764f" stroke-width="3" opacity="0.5">
    <path d="M-300 ${floor + 80} H1400"/><path d="M-300 ${floor + 180} H1400"/>
    <path d="M-300 ${floor + 320} H1400"/><path d="M-300 ${floor + 470} H1400"/>
  </g>`;

  // a table with two chairs, near the window — the empty seat is the story beat
  const table = `<g>${shadow(520, floor + 10, 200)}
    <rect x="400" y="${floor - 230}" width="240" height="20" rx="8" fill="#f4e8d4"/>
    <rect x="400" y="${floor - 210}" width="240" height="14" fill="#dcc9ab"/>
    <rect x="508" y="${floor - 200}" width="24" height="200" fill="#b89a72"/>
    <rect x="452" y="${floor - 20}" width="136" height="16" rx="6" fill="#b89a72"/>
  </g>`;

  const chairs = `<g>
    <rect x="300" y="${floor - 190}" width="96" height="18" rx="8" fill="#c9a97f"/>
    <rect x="300" y="${floor - 300}" width="20" height="130" rx="8" fill="#c9a97f"/>
    <rect x="300" y="${floor - 172}" width="16" height="172" fill="#c9a97f"/>
    <rect x="382" y="${floor - 172}" width="16" height="172" fill="#c9a97f"/>
    <rect x="640" y="${floor - 190}" width="96" height="18" rx="8" fill="#c9a97f"/>
    <rect x="716" y="${floor - 300}" width="20" height="130" rx="8" fill="#c9a97f"/>
    <rect x="640" y="${floor - 172}" width="16" height="172" fill="#c9a97f"/>
    <rect x="722" y="${floor - 172}" width="16" height="172" fill="#c9a97f"/>
  </g>`;

  const plant = `<g>${shadow(120, floor + 6, 90)}
    <path d="M84 ${floor - 120} h96 l-14 120 h-68 Z" fill="#c9764f"/>
    <g fill="#5f9e6a">
      <ellipse cx="132" cy="${floor - 190}" rx="46" ry="76"/>
      <ellipse cx="78" cy="${floor - 160}" rx="34" ry="58"/>
      <ellipse cx="186" cy="${floor - 166}" rx="32" ry="54"/>
    </g>
  </g>`;

  return {
    layers: [
      { id: "wall", z: -100, parallax: 0, art: back },
      { id: "shop", z: -85, parallax: 0.22, art: shop },
      { id: "floor", z: -60, parallax: 1, art: floorLayer },
      { id: "counter", z: -30, parallax: 0.9, art: counter },
      { id: "plant", z: -25, parallax: 1, art: plant },
      { id: "chairs", z: -18, parallax: 1, art: chairs },
      { id: "table", z: -12, parallax: 1, art: table },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [
        { id: "win", type: "point", x: 540, y: 620, radius: 1400, glow: 0.3,
          color: "#FFE9C0", intensity: 0.95, parallax: 0.15 },
        { id: "key", type: "directional", angle: 28, glow: 0, color: "#FFF6E4", intensity: 1 },
      ],
      shading: { light: "key", color: "#8a6a4a", opacity: 0.15, rim: "#FFF2D8", rimOpacity: 0.35 },
      grade: { color: "#FFDCA8", opacity: 0.07, blend: "soft-light" },
    } as LightingDef,
    marks: { meja: 470, seberang: 700, pintu: 940 },
  };
}

// ---------------------------------------------------------------- bathroom mirror (cermin)
export function cermin(floor: number): {
  layers: LayerDef[]; props: PropDef[]; lighting: LightingDef; marks: Record<string, number>;
} {
  const back = `<defs>
    <linearGradient id="cmWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#eaf4f6"/><stop offset="1" stop-color="#d6e8ec"/>
    </linearGradient>
    <linearGradient id="cmMirror" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f7fcff"/><stop offset="0.5" stop-color="#e6f3f9"/>
      <stop offset="1" stop-color="#f2fbff"/>
    </linearGradient>
  </defs>
  <rect x="-300" y="-300" width="1700" height="${floor + 320}" fill="url(#cmWall)"/>
  <g stroke="#c2d9de" stroke-width="2" opacity="0.8">
    ${Array.from({ length: 14 }, (_, i) => `<path d="M${-200 + i * 100} -300 V${floor}"/>`).join("")}
  </g>`;

  const mirror = `<g>
    <rect x="270" y="330" width="540" height="700" rx="18" fill="#ffffff"/>
    <rect x="286" y="346" width="508" height="668" rx="12" fill="url(#cmMirror)"/>
    <g fill="#ffffff" opacity="0.9">
      <path d="M340 400 L560 400 L340 620 Z"/>
      <path d="M420 900 L700 620 L740 660 L460 940 Z"/>
    </g>
    <rect x="250" y="310" width="580" height="20" rx="8" fill="#c8dde2"/>
    <rect x="250" y="1030" width="580" height="20" rx="8" fill="#c8dde2"/>
  </g>`;

  const sink = `<g>${shadow(540, floor + 6, 230)}
    <rect x="330" y="${floor - 250}" width="420" height="34" rx="12" fill="#ffffff"/>
    <rect x="330" y="${floor - 216}" width="420" height="216" fill="#e3eef1"/>
    <rect x="470" y="${floor - 244}" width="140" height="28" rx="12" fill="#d3e4e8"/>
    <rect x="528" y="${floor - 320}" width="24" height="80" rx="8" fill="#b9ccd2"/>
    <rect x="500" y="${floor - 330}" width="80" height="18" rx="8" fill="#b9ccd2"/>
  </g>`;

  const floorLayer = `<rect x="-300" y="${floor}" width="1700" height="600" fill="#cfdee2"/>
  <g stroke="#bccfd5" stroke-width="4">
    ${Array.from({ length: 9 }, (_, i) => `<path d="M-300 ${floor + 70 + i * 66} H1400"/>`).join("")}
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${-120 + i * 200} ${floor} V${floor + 600}"/>`).join("")}
  </g>`;

  const towel = `<g>
    <rect x="860" y="700" width="140" height="14" rx="6" fill="#c8dde2"/>
    <path d="M880 714 h100 v200 q-50 24 -100 0 Z" fill="#f6b8a8"/>
  </g>`;

  return {
    layers: [
      { id: "wall", z: -100, parallax: 0, art: back },
      { id: "mirror", z: -80, parallax: 0.25, art: mirror },
      { id: "towel", z: -70, parallax: 0.4, art: towel },
      { id: "floor", z: -60, parallax: 1, art: floorLayer },
      { id: "sink", z: -20, parallax: 1, art: sink },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [
        { id: "lamp", type: "point", x: 540, y: 250, radius: 900, glow: 0.28,
          color: "#EAF7FF", intensity: 0.9, parallax: 0.3 },
        { id: "key", type: "directional", angle: 80, glow: 0, color: "#FFFFFF", intensity: 0.95 },
      ],
      shading: { light: "key", color: "#6d8f9c", opacity: 0.14, rim: "#FFFFFF", rimOpacity: 0.3 },
    } as LightingDef,
    marks: { depan: 620, kiri: 400 },
  };
}

// ---------------------------------------------------------------- park (taman)
export function taman(floor: number): {
  layers: LayerDef[]; props: PropDef[]; lighting: LightingDef; marks: Record<string, number>;
} {
  const sky = `<defs>
    <linearGradient id="tmSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8ed3f5"/><stop offset="0.6" stop-color="#c9ebfb"/>
      <stop offset="1" stop-color="#eaf7fd"/>
    </linearGradient>
    <linearGradient id="tmGrass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9fd48c"/><stop offset="1" stop-color="#7cbb6a"/>
    </linearGradient>
  </defs>
  <rect x="-300" y="-300" width="1700" height="${floor + 320}" fill="url(#tmSky)"/>`;

  const clouds = `<g fill="#ffffff" opacity="0.94">
    <ellipse cx="240" cy="300" rx="130" ry="44"/><ellipse cx="318" cy="272" rx="86" ry="52"/>
    <ellipse cx="160" cy="288" rx="70" ry="36"/>
    <ellipse cx="820" cy="430" rx="112" ry="36"/><ellipse cx="744" cy="446" rx="70" ry="30"/>
  </g>`;

  const treeline = `<g>
    <g fill="#6fae5f" opacity="0.75">
      <circle cx="60" cy="${floor - 520}" r="150"/><circle cx="240" cy="${floor - 560}" r="120"/>
      <circle cx="430" cy="${floor - 510}" r="140"/><circle cx="660" cy="${floor - 570}" r="130"/>
      <circle cx="880" cy="${floor - 520}" r="150"/><circle cx="1040" cy="${floor - 560}" r="110"/>
    </g>
    <g fill="#5f9e50" opacity="0.9">
      <circle cx="140" cy="${floor - 470}" r="110"/><circle cx="520" cy="${floor - 480}" r="120"/>
      <circle cx="820" cy="${floor - 470}" r="115"/>
    </g>
  </g>`;

  const ground = `<rect x="-300" y="${floor}" width="1700" height="600" fill="url(#tmGrass)"/>
  <path d="M-300 ${floor + 3} q120 -16 240 0 q120 14 240 0 q120 -14 240 0 q120 14 240 0 q120 -14 240 0 L1400 ${floor + 3}"
    stroke="#6ea95c" stroke-width="7" fill="none"/>`;

  const pathLayer = `<path d="M-300 ${floor + 120} q300 -40 600 -8 q300 32 600 -4 L1400 2100 L-300 2100 Z" fill="#e6d9bf"/>
  <path d="M-300 ${floor + 120} q300 -40 600 -8 q300 32 600 -4" stroke="#cfbe9e" stroke-width="6" fill="none"/>`;

  const bench = `<g>${shadow(760, floor + 14, 220)}
    <rect x="600" y="${floor - 150}" width="340" height="22" rx="10" fill="#b07a4a"/>
    <rect x="600" y="${floor - 210}" width="340" height="20" rx="10" fill="#b07a4a"/>
    <rect x="600" y="${floor - 186}" width="340" height="16" rx="8" fill="#9c6a3e"/>
    <rect x="620" y="${floor - 128}" width="20" height="128" fill="#6d6a66"/>
    <rect x="900" y="${floor - 128}" width="20" height="128" fill="#6d6a66"/>
    <rect x="612" y="${floor - 230}" width="16" height="90" fill="#6d6a66"/>
    <rect x="912" y="${floor - 230}" width="16" height="90" fill="#6d6a66"/>
  </g>`;

  const lamp = `<g>
    <rect x="150" y="${floor - 620}" width="18" height="620" fill="#5b6b72"/>
    <path d="M96 ${floor - 620} h126 l-18 -54 h-90 Z" fill="#4d5c63"/>
    <ellipse cx="159" cy="${floor - 674}" rx="40" ry="12" fill="#ffe9a8" opacity="0.6"/>
  </g>`;

  return {
    layers: [
      { id: "sky", z: -100, parallax: 0, art: sky },
      { id: "clouds", z: -92, parallax: 0.1, art: clouds },
      { id: "trees", z: -80, parallax: 0.4, art: treeline },
      { id: "lamp", z: -70, parallax: 0.55, art: lamp },
      { id: "ground", z: -60, parallax: 1, art: ground },
      { id: "path", z: -50, parallax: 1, art: pathLayer },
      { id: "bench", z: -15, parallax: 1, art: bench },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [
        { id: "sun", type: "point", x: 880, y: 230, radius: 1200, glow: 0.3,
          color: "#FFF3C4", intensity: 0.9, parallax: 0.06 },
        { id: "key", type: "directional", angle: 40, glow: 0, color: "#FFF8E6", intensity: 1 },
      ],
      shading: { light: "key", color: "#6E5A86", opacity: 0.17, rim: "#FFF4D6", rimOpacity: 0.38 },
      grade: { color: "#FFD9A8", opacity: 0.06, blend: "soft-light" },
    } as LightingDef,
    marks: { setapak: 380, bangku: 780 },
  };
}

// ---------------------------------------------------------------- bus stop (halte)
export function halte(floor: number): {
  layers: LayerDef[]; props: PropDef[]; lighting: LightingDef; marks: Record<string, number>;
} {
  const sky = `<defs>
    <linearGradient id="hlSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a8dcf5"/><stop offset="0.65" stop-color="#d8f0fb"/>
      <stop offset="1" stop-color="#f2fbff"/>
    </linearGradient>
    <linearGradient id="hlRoad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9aa3ab"/><stop offset="1" stop-color="#7d868e"/>
    </linearGradient>
  </defs>
  <rect x="-300" y="-300" width="1700" height="${floor + 320}" fill="url(#hlSky)"/>`;

  const far = `<g>
    <g fill="#c4d8e0">
      <rect x="-100" y="${floor - 560}" width="240" height="560"/>
      <rect x="180" y="${floor - 460}" width="200" height="460"/>
      <rect x="640" y="${floor - 600}" width="260" height="600"/>
      <rect x="930" y="${floor - 480}" width="220" height="480"/>
    </g>
    <g fill="#a9c2ce">
      ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) =>
        `<rect x="${-70 + c * 56}" y="${floor - 520 + r * 90}" width="34" height="52"/>`).join("")).join("")}
      ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
        `<rect x="${660 + c * 70}" y="${floor - 560 + r * 100}" width="44" height="58"/>`).join("")).join("")}
    </g>
    <rect x="-300" y="${floor - 40}" width="1700" height="40" fill="#b9c8d0"/>
  </g>`;

  const road = `<rect x="-300" y="${floor}" width="1700" height="240" fill="url(#hlRoad)"/>
  <g stroke="#f4f1e4" stroke-width="10" stroke-dasharray="70 50">
    <path d="M-300 ${floor + 120} H1400"/>
  </g>`;

  const pavement = `<rect x="-300" y="${floor + 240}" width="1700" height="360" fill="#d9d2c4"/>
  <g stroke="#c4bcac" stroke-width="4">
    <path d="M-300 ${floor + 300} H1400"/><path d="M-300 ${floor + 400} H1400"/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M${-100 + i * 200} ${floor + 240} V${floor + 600}"/>`).join("")}
  </g>`;

  // the shelter: roof + back panel + bench
  const shelter = `<g>
    <rect x="120" y="${floor - 700}" width="760" height="26" rx="10" fill="#4f7f8a"/>
    <rect x="120" y="${floor - 680}" width="760" height="18" fill="#6ba0aa"/>
    <rect x="160" y="${floor - 660}" width="18" height="660" fill="#5b6b72"/>
    <rect x="820" y="${floor - 660}" width="18" height="660" fill="#5b6b72"/>
    <rect x="178" y="${floor - 620}" width="642" height="240" rx="8" fill="#eaf6fa" opacity="0.6"/>
    <rect x="178" y="${floor - 620}" width="642" height="240" rx="8" fill="none" stroke="#8fb6c0" stroke-width="6"/>
    <rect x="240" y="${floor - 200}" width="480" height="20" rx="8" fill="#c9a97f"/>
    <rect x="260" y="${floor - 180}" width="18" height="180" fill="#6d6a66"/>
    <rect x="682" y="${floor - 180}" width="18" height="180" fill="#6d6a66"/>
  </g>`;

  const sign = `<g>
    <rect x="900" y="${floor - 470}" width="16" height="470" fill="#5b6b72"/>
    <rect x="846" y="${floor - 530}" width="126" height="86" rx="10" fill="#3f7f9c"/>
    <rect x="862" y="${floor - 514}" width="94" height="20" rx="6" fill="#ffffff" opacity="0.9"/>
    <rect x="862" y="${floor - 484}" width="60" height="14" rx="5" fill="#ffffff" opacity="0.7"/>
  </g>`;

  return {
    layers: [
      { id: "sky", z: -100, parallax: 0, art: sky },
      { id: "far", z: -85, parallax: 0.3, art: far },
      { id: "road", z: -70, parallax: 0.85, art: road },
      { id: "pavement", z: -60, parallax: 1, art: pavement },
      { id: "sign", z: -40, parallax: 0.9, art: sign },
      { id: "shelter", z: -20, parallax: 1, art: shelter },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [
        { id: "sun", type: "point", x: 300, y: 200, radius: 1200, glow: 0.28,
          color: "#FFF6D8", intensity: 0.92, parallax: 0.08 },
        { id: "key", type: "directional", angle: 30, glow: 0, color: "#FFFFFF", intensity: 1 },
      ],
      shading: { light: "key", color: "#5f7f8f", opacity: 0.15, rim: "#FFF6DC", rimOpacity: 0.34 },
    } as LightingDef,
    marks: { bangku: 420, samping: 640 },
  };
}

// ---------------------------------------------------------------- rooftop (atap)
export function atap(floor: number): {
  layers: LayerDef[]; props: PropDef[]; lighting: LightingDef; marks: Record<string, number>;
} {
  const sky = `<defs>
    <linearGradient id="atSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd9a0"/><stop offset="0.45" stop-color="#ffe9c2"/>
      <stop offset="1" stop-color="#fff6e2"/>
    </linearGradient>
  </defs>
  <rect x="-300" y="-300" width="1700" height="${floor + 320}" fill="url(#atSky)"/>`;

  const sun = `<circle cx="760" cy="${floor - 640}" r="130" fill="#FFF0B0" opacity="0.45"/>
  <circle cx="760" cy="${floor - 640}" r="76" fill="#FFF8D8" opacity="0.95"/>`;

  const skyline = `<g fill="#c9a58f" opacity="0.85">
    <rect x="-120" y="${floor - 420}" width="200" height="420"/>
    <rect x="120" y="${floor - 330}" width="160" height="330"/>
    <rect x="320" y="${floor - 470}" width="190" height="470"/>
    <rect x="540" y="${floor - 380}" width="170" height="380"/>
    <rect x="740" y="${floor - 500}" width="210" height="500"/>
    <rect x="980" y="${floor - 360}" width="180" height="360"/>
  </g>
  <g fill="#b28d78" opacity="0.7">
    ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) =>
      `<rect x="${-90 + c * 230}" y="${floor - 380 + r * 96}" width="46" height="60"/>`).join("")).join("")}
  </g>`;

  const parapet = `<rect x="-300" y="${floor - 220}" width="1700" height="40" fill="#e8dcc8"/>
  <rect x="-300" y="${floor - 180}" width="1700" height="180" fill="#d8cbb2"/>
  <g stroke="#c4b59a" stroke-width="3">
    <path d="M-300 ${floor - 100} H1400"/><path d="M-300 ${floor - 20} H1400"/>
  </g>`;

  const floorLayer = `<rect x="-300" y="${floor}" width="1700" height="600" fill="#c4b7a0"/>
  <g stroke="#b0a189" stroke-width="4">
    <path d="M-300 ${floor + 90} H1400"/><path d="M-300 ${floor + 200} H1400"/>
    <path d="M-300 ${floor + 330} H1400"/>
  </g>`;

  const tank = `<g>${shadow(920, floor + 8, 120)}
    <rect x="850" y="${floor - 300}" width="140" height="300" rx="16" fill="#9aa7ad"/>
    <rect x="850" y="${floor - 320}" width="140" height="30" rx="10" fill="#7f8b91"/>
    <rect x="880" y="${floor - 60}" width="18" height="60" fill="#6d6a66"/>
    <rect x="942" y="${floor - 60}" width="18" height="60" fill="#6d6a66"/>
  </g>`;

  return {
    layers: [
      { id: "sky", z: -100, parallax: 0, art: sky },
      { id: "sun", z: -95, parallax: 0.05, art: sun },
      { id: "skyline", z: -80, parallax: 0.28, art: skyline },
      { id: "parapet", z: -65, parallax: 0.7, art: parapet },
      { id: "floor", z: -60, parallax: 1, art: floorLayer },
      { id: "tank", z: -20, parallax: 1, art: tank },
    ] as LayerDef[],
    props: [],
    lighting: {
      lights: [
        { id: "sun", type: "point", x: 760, y: 380, radius: 1500, glow: 0.36,
          color: "#FFE2A8", intensity: 0.95, parallax: 0.06 },
        { id: "key", type: "directional", angle: 24, glow: 0, color: "#FFEFD2", intensity: 1 },
      ],
      shading: { light: "key", color: "#8a6a86", opacity: 0.18, rim: "#FFE8BC", rimOpacity: 0.5 },
      grade: { color: "#FFC98A", opacity: 0.09, blend: "soft-light" },
    } as LightingDef,
    marks: { tengah: 540, kiri: 340 },
  };
}
