/**
 * Builds scenes/pdkt.scene.json — the "DIA NGGAK PERNAH CHAT DULUAN" vertical demo.
 *
 * 1080x1920, 30 fps. Two custom animeStudio characters (Raka, Naya) in a bright campus
 * courtyard at noon: Raka staring at a chat with no reply, Naya walking in, the punchline.
 *
 * Run: npx tsx scene.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ActionDef, SceneDoc } from "@anime-studio/core";
import { HOLD, holdFit } from "@anime-studio/kit";

const root = dirname(fileURLToPath(import.meta.url));

const W = 1080;
const H = 1920;
const FPS = 30;
const FLOOR = 1620;
const SCALE = 1.45;

// --- Set ---------------------------------------------------------------------
// Bright noon: pale blue sky, low distant school block, trees, warm concrete path.
const sky = `<defs>
  <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8ED3F5"/>
    <stop offset="0.62" stop-color="#C9EBFB"/>
    <stop offset="1" stop-color="#EAF7FD"/>
  </linearGradient>
  <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FBF3E4"/>
    <stop offset="1" stop-color="#EFE2CB"/>
  </linearGradient>
  <linearGradient id="pathG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#E9E0CE"/>
    <stop offset="1" stop-color="#D8CCB4"/>
  </linearGradient>
</defs>
<rect x="-200" y="-200" width="1480" height="2200" fill="url(#skyG)"/>`;

const sunGlow = `<circle cx="880" cy="210" r="150" fill="#FFF2B8" opacity="0.35"/>
<circle cx="880" cy="210" r="86" fill="#FFF6CC" opacity="0.85"/>`;

const clouds = `<g fill="#FFFFFF" opacity="0.92">
  <ellipse cx="230" cy="300" rx="130" ry="44"/>
  <ellipse cx="310" cy="272" rx="86" ry="52"/>
  <ellipse cx="150" cy="286" rx="70" ry="36"/>
  <ellipse cx="820" cy="470" rx="112" ry="36"/>
  <ellipse cx="742" cy="486" rx="70" ry="30"/>
  <ellipse cx="470" cy="150" rx="96" ry="30" opacity="0.7"/>
</g>`;

// Distant school block: flat silhouette, no ink (far = low contrast).
const building = `<g>
  <rect x="-100" y="900" width="1280" height="440" fill="#D9E3E8"/>
  <rect x="-100" y="880" width="1280" height="34" fill="#C6D3DA"/>
  <g fill="#B7C9D3">
    <rect x="60" y="960" width="92" height="120" rx="6"/>
    <rect x="200" y="960" width="92" height="120" rx="6"/>
    <rect x="340" y="960" width="92" height="120" rx="6"/>
    <rect x="640" y="960" width="92" height="120" rx="6"/>
    <rect x="780" y="960" width="92" height="120" rx="6"/>
    <rect x="920" y="960" width="92" height="120" rx="6"/>
  </g>
  <rect x="470" y="1080" width="150" height="260" fill="#BFD0D8"/>
  <g fill="#CBD9DF">
    <rect x="60" y="1180" width="92" height="110" rx="6"/>
    <rect x="200" y="1180" width="92" height="110" rx="6"/>
    <rect x="340" y="1180" width="92" height="110" rx="6"/>
    <rect x="640" y="1180" width="92" height="110" rx="6"/>
    <rect x="780" y="1180" width="92" height="110" rx="6"/>
    <rect x="920" y="1180" width="92" height="110" rx="6"/>
  </g>
</g>`;

// Trees: mid distance, simple inkless canopies.
const trees = `<g>
  <rect x="66" y="1290" width="26" height="250" rx="10" fill="#9E8264"/>
  <circle cx="79" cy="1250" r="118" fill="#8CCB77"/>
  <circle cx="150" cy="1300" r="78" fill="#7CC069"/>
  <circle cx="16" cy="1310" r="72" fill="#7CC069"/>
  <rect x="986" y="1300" width="26" height="240" rx="10" fill="#9E8264"/>
  <circle cx="999" cy="1262" r="110" fill="#8CCB77"/>
  <circle cx="930" cy="1312" r="70" fill="#7CC069"/>
  <circle cx="1064" cy="1320" r="66" fill="#7CC069"/>
</g>`;

// Hedge band just behind the characters.
const hedge = `<g fill="#79BE68">
  <path d="M-200 1560 q70 -70 150 -6 q60 -60 140 0 q70 -66 150 -4 q70 -58 150 2 q66 -60 150 -2 q70 -58 150 4 q70 -60 150 0 q70 -56 150 2 L1400 1700 L-200 1700 Z"/>
</g>`;

// The walkable ground: floor line at FLOOR.
const ground = `<rect x="-200" y="${FLOOR}" width="1480" height="500" fill="#A8D98C"/>
<path d="M-200 ${FLOOR + 4} q120 -18 240 0 q120 16 240 0 q120 -16 240 0 q120 16 240 0 q120 -16 240 0 q120 16 240 0 L1400 ${FLOOR + 4}"
  stroke="#8FC774" stroke-width="8" fill="none"/>`;

// The concrete path the characters stand on (in front of the grass line).
const path = `<path d="M-200 ${FLOOR + 40} q270 -34 540 -6 q270 28 540 -2 L1400 1980 L-200 1980 Z" fill="url(#pathG)"/>
<path d="M-200 ${FLOOR + 40} q270 -34 540 -6 q270 28 540 -2" stroke="#C9BCA2" stroke-width="6" fill="none"/>`;

// Foreground grass tufts (parallax > 1).
const fgGrass = `<g fill="#6FB45C">
  <path d="M-40 1900 q30 -110 12 -150 q34 60 22 150 Z"/>
  <path d="M40 1920 q26 -96 6 -132 q32 54 22 132 Z"/>
  <path d="M1040 1900 q30 -110 12 -150 q34 60 22 150 Z"/>
  <path d="M960 1920 q26 -96 6 -132 q32 54 22 132 Z"/>
</g>`;

// --- Props -------------------------------------------------------------------
// The phone: drawn upright, grip at [0, 0], top at [0, -100] (the kit's convention).
const phone = `<rect x="-24" y="-104" width="48" height="112" rx="9" fill="#22202B"/>
<rect x="-19" y="-96" width="38" height="92" rx="5" fill="#CFEBFA"/>
<rect x="-14" y="-90" width="28" height="7" rx="3" fill="#9FC6DA"/>
<rect x="-14" y="-78" width="20" height="7" rx="3" fill="#9FC6DA"/>`;
const phoneBack = `<rect x="-24" y="-104" width="48" height="112" rx="9" fill="#4A3F6B" stroke="#22202B" stroke-width="2.4"/>`;

// A screen-fixed chat card: Raka's messages, no reply.
const chatCard = (() => {
  const x0 = 120;
  const x1 = 960;
  const y0 = 150;
  const y1 = 640;
  const bubble = (bx: number, by: number, w: number, text: string, time: string) =>
    `<rect x="${bx}" y="${by}" width="${w}" height="86" rx="26" fill="#4E7FD4"/>
     <text x="${bx + 26}" y="${by + 38}" font-family="DejaVu Sans" font-size="30" fill="#FFFFFF">${text}</text>
     <text x="${bx + 26}" y="${by + 70}" font-family="DejaVu Sans" font-size="20" fill="#D6E3FB">${time}</text>`;
  return `<g>
    <rect x="${x0 + 8}" y="${y0 + 10}" width="${x1 - x0}" height="${y1 - y0}" rx="34" fill="#2B2740" opacity="0.16"/>
    <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="34" fill="#FFFFFF" opacity="0.97"/>
    <circle cx="${x0 + 52}" cy="${y0 + 56}" r="26" fill="#F2A98E"/>
    <path d="M${x0 + 52} ${y0 + 38} a18 18 0 0 1 0 36 a18 18 0 0 1 0 -36" fill="#F7C7B0"/>
    <text x="${x0 + 92}" y="${y0 + 52}" font-family="DejaVu Sans" font-size="32" fill="#2B2740">Naya</text>
    <text x="${x0 + 92}" y="${y0 + 78}" font-family="DejaVu Sans" font-size="20" fill="#8B87A0">terakhir aktif 2 hari lalu</text>
    <path d="M${x0} ${y0 + 104} H${x1}" stroke="#EDEAF4" stroke-width="2"/>
    ${bubble(x0 + 236, y0 + 132, 360, "udah makan?", "09:12")}
    ${bubble(x0 + 236, y0 + 236, 400, "lagi di kampus?", "09:40")}
    ${bubble(x0 + 276, y0 + 340, 320, "naya?", "10:05")}
    <text x="${x1 - 26}" y="${y0 + 462}" font-family="DejaVu Sans" font-size="20" fill="#9A96AC" text-anchor="end">Dibaca 10:06</text>
    <g fill="#C9C5D8">
      <circle cx="${x0 + 300}" cy="${y0 + 440}" r="7"/><circle cx="${x0 + 326}" cy="${y0 + 440}" r="7"/><circle cx="${x0 + 352}" cy="${y0 + 440}" r="7"/>
    </g>
  </g>`;
})();

// End title card.
const titleCard = `<g>
  <rect x="60" y="1720" width="960" height="150" rx="26" fill="#241F33" opacity="0.88"/>
  <text x="540" y="1806" font-family="DejaVu Sans" font-size="66" font-weight="bold" fill="#FFD84D" text-anchor="middle">MULAI DULUAN</text>
  <text x="540" y="1846" font-family="DejaVu Sans" font-size="28" fill="#CFC8E4" text-anchor="middle">dia juga nunggu, kok</text>
</g>`;

// --- Script ------------------------------------------------------------------
const D1 = 3.34; // l1 duration (measured, ffprobe)
const D2 = 2.48; // l2
const D3 = 2.66; // l3

const script: ActionDef[] = [
  // ---- base layers ----------------------------------------------------------
  { at: 0, actor: "raka", action: "play", clip: "idle", loop: true, layer: -1, fadeIn: 0 },
  { at: 0, actor: "naya", action: "play", clip: "idle", loop: true, layer: -1, fadeIn: 0 },
  { at: 0, actor: "raka", action: "pose", control: "view", value: "profile", duration: 0 },
  { at: 0, actor: "naya", action: "pose", control: "view", value: "profile", duration: 0 },

  // ---- beat 1: Raka alone with the chat ------------------------------------
  { at: 0, actor: "raka", action: "pose", control: "emotion", value: "nervous", duration: 0 },
  { at: 0, actor: "raka", action: "grab", prop: "phone", anchor: "hand", fit: holdFit("phone", [0, 0], [0, -100]) },
  { at: 0, actor: "raka", action: "play", clip: HOLD.phone.clip, loop: true, layer: 1, fadeIn: 0, duration: 4.9, fadeOut: 0.35 },
  { at: 0, actor: "raka", action: "lookAt", target: "phone" },
  { at: 0.7, actor: "raka", action: "fx", type: "sweat", anchor: "head" },
  { at: 1.4, actor: "raka", action: "say", audio: "l1", lipsync: "l1" },
  { at: 2.4, actor: "raka", action: "pose", control: "emotion", value: "sad", duration: 0.4 },
  { at: 2.6, actor: "raka", action: "fx", type: "gloom", anchor: "head", duration: 2.0 },
  { at: 2.7, actor: "raka", action: "fx", type: "speech", style: "think", text: "…", duration: 2.2 },

  // ---- beat 2: Naya walks in ------------------------------------------------
  { at: 2.6, actor: "naya", action: "walkTo", x: 336, duration: 2.4 },
  { at: 3.1, actor: "naya", action: "lookAt", target: "raka" },
  { at: 4.9, actor: "raka", action: "lookAt", target: "naya" },
  { at: 4.9, actor: "raka", action: "pose", control: "emotion", value: "surprised", duration: 0.22 },
  { at: 5.0, actor: "naya", action: "pose", control: "emotion", value: "surprised", duration: 0.2 },
  { at: 5.0, actor: "raka", action: "fx", type: "exclaim", anchor: "head" },

  // ---- beat 3: the reversal ------------------------------------------------
  { at: 5.4, actor: "naya", action: "say", audio: "l2", lipsync: "l2" },
  { at: 5.4, actor: "naya", action: "play", clip: "shrug", duration: 1.3, fadeIn: 0.25, fadeOut: 0.3 },
  { at: 5.6, actor: "naya", action: "lookAt", target: "raka" },
  { at: 6.9, actor: "raka", action: "pose", control: "emotion", value: "embarrassed", duration: 0.3 },
  { at: 7.0, actor: "raka", action: "pose", control: "faceFx", value: "blush", duration: 0.3 },
  { at: 7.9, actor: "naya", action: "pose", control: "emotion", value: "smug", duration: 0.3 },

  // ---- beat 4: he makes the move -------------------------------------------
  { at: 7.9, actor: "raka", action: "release", prop: "phone" },
  { at: 8.2, actor: "raka", action: "pose", control: "emotion", value: "determined", duration: 0.3 },
  { at: 8.3, actor: "raka", action: "say", audio: "l3", lipsync: "l3" },
  { at: 9.4, actor: "raka", action: "play", clip: "point", duration: 2.0, fadeIn: 0.35, fadeOut: 0.35 },
  { at: 10.9, actor: "raka", action: "pose", control: "emotion", value: "happy", duration: 0.3 },
  { at: 11.4, actor: "raka", action: "reach", chain: "handF", target: null, duration: 0.4 },
  { at: 10.9, actor: "raka", action: "pose", control: "faceFx", value: "none", duration: 0.3 },
  { at: 11.2, actor: "naya", action: "pose", control: "emotion", value: "happy", duration: 0.3 },
  { at: 11.3, actor: "naya", action: "fx", type: "hearts", anchor: "head" },
  { at: 11.8, actor: "naya", action: "play", clip: "laugh", duration: 1.2, fadeIn: 0.2, fadeOut: 0.3 },
  { at: 11.8, actor: "raka", action: "lookAt", target: "naya" },
  { at: 11.8, actor: "naya", action: "lookAt", target: "raka" },

  // ---- camera ---------------------------------------------------------------
  { at: 0, action: "camera", x: 540, y: 1010, zoom: 1.06, duration: 0 },
  { at: 2.2, action: "camera", x: 486, y: 1010, zoom: 1.06, duration: 1.6 },
  { at: 5.2, action: "camera", x: 540, y: 1000, zoom: 1.1, duration: 1.2 },
  { at: 9.5, action: "camera", punch: 0.07, duration: 0.5 },
  { at: 12.6, action: "camera", x: 540, y: 1024, zoom: 1.04, duration: 1.6 },
];

const scene: SceneDoc = {
  $schema: "../schemas/scene.schema.json",
  format: "toon-scene",
  version: 1,
  width: W,
  height: H,
  fps: FPS,
  duration: 15.2,
  background: "#CFEBFA",
  characters: { raka: "../characters/raka.toon.json", naya: "../characters/naya.toon.json" },
  audio: { l1: "../audio/l1.wav", l2: "../audio/l2.wav", l3: "../audio/l3.wav" },
  lipsync: { l1: "../audio/l1.cues.json", l2: "../audio/l2.cues.json", l3: "../audio/l3.cues.json" },
  world: { gravity: [0, 2000] },
  lighting: {
    lights: [
      { id: "sun", type: "point", x: 880, y: 210, radius: 1000, glow: 0.3, color: "#FFF3C4", intensity: 0.85, parallax: 0.08 },
      { id: "key", type: "directional", angle: 38, glow: 0, color: "#FFF8E6", intensity: 1 },
    ],
    shading: { light: "key", color: "#6E5A86", opacity: 0.17, rim: "#FFF4D6", rimOpacity: 0.38 },
    grade: { color: "#FFD9A8", opacity: 0.07, blend: "soft-light" },
  },
  layers: [
    { id: "sky", z: -100, parallax: 0, art: sky },
    { id: "sun", z: -95, parallax: 0.06, art: sunGlow },
    { id: "clouds", z: -90, parallax: 0.12, art: clouds },
    { id: "building", z: -80, parallax: 0.3, art: building },
    { id: "trees", z: -70, parallax: 0.5, art: trees },
    { id: "hedge", z: -60, parallax: 0.8, art: hedge },
    { id: "ground", z: -50, parallax: 1, art: ground },
    { id: "path", z: -40, parallax: 1, art: path },
    { id: "chat", z: 150, parallax: 0, art: chatCard },
    { id: "title", z: 160, parallax: 0, art: titleCard },
    { id: "fggrass", z: 60, parallax: 1.18, art: fgGrass },
  ],
  props: [
    { id: "phone", art: phone, back: phoneBack, x: 0, y: 0, scale: HOLD.phone.scale * SCALE, z: 3 },
  ],
  actors: [
    { id: "raka", character: "raka", x: 724, y: FLOOR, scale: SCALE, z: 2, flip: true },
    { id: "naya", character: "naya", x: -180, y: FLOOR, scale: SCALE, z: 1 },
  ],
  tracks: {
    "layers.chat.opacity": [[0, 0], [0.15, 1], [4.6, 1], [5.1, 0], [15.2, 0]],
    "layers.title.opacity": [[0, 0], [12.4, 0], [12.9, 1], [15.2, 1]],
    "props.phone.opacity": [[0, 1], [7.85, 1], [8.15, 0], [15.2, 0]],
  },
  script,
} as unknown as SceneDoc;

mkdirSync(join(root, "scenes"), { recursive: true });
const out = join(root, "scenes/pdkt.scene.json");
writeFileSync(out, JSON.stringify(scene, null, 2) + "\n");
console.log("wrote", out, `(${scene.duration}s, ${W}x${H}@${FPS})`);
