/**
 * Builds the 8 scenes and the sequence for "DIA NGGAK PERNAH CHAT DULUAN".
 *
 * 1080x1920, 30 fps, one scene per brief segment (brief.json `adegan`), each timed from the
 * measured VO (audio/timing.json). Bright daylight sets only, per the brief's catatan_visual.
 *
 * Layout (skills/animestudio-sets + the profile's safe zones):
 *   y < 280          : nothing important (Instagram top chrome)
 *   y 280-1700       : stage — actors' feet on FLOOR=1620
 *   y 1720-1830      : subtitles (below the character bodies, above the watermark)
 *   y 1870           : watermark
 *   right 230 px     : kept clear of text
 *
 * Run: npx tsx scenes.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ActionDef, LayerDef, SceneDoc, SequenceDoc } from "@anime-studio/core";
import { HOLD, holdFit } from "@anime-studio/kit";
import { atap, cermin, halte, kafe, kamar, taman, W, H } from "./sets.js";

const root = dirname(fileURLToPath(import.meta.url));
const FLOOR = 1620;
const SCALE = 1.34;

// ---------------------------------------------------------------- timing
interface Timing {
  total: number;
  scenes: {
    scene: string;
    fungsi: string;
    span: number;
    sentences: {
      id: string; text: string; wav: string; duration: number; at: number;
      subs: { text: string; at: number; dur: number }[];
    }[];
  }[];
}
const timing = JSON.parse(readFileSync(join(root, "audio/timing.json"), "utf8")) as Timing;

// Each scene starts where the previous one ended (a clean cut between segments).
const starts: number[] = [];
let acc = 0;
for (const s of timing.scenes) {
  starts.push(acc);
  acc += s.span;
}
const TOTAL = acc;

// ---------------------------------------------------------------- text helpers
const FONT = "DejaVu Sans";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Subtitle line. Auto-shrinks so the text never leaves the frame (Instagram safe area: nothing
 * within 60 px of the side edges, nothing under the right 230 px column, band y 1720-1830).
 * DejaVu Sans Bold averages ~0.62 em per character, so width ≈ len * size * 0.62.
 */
function subtitleArt(lines: string[]): string {
  const maxW = 940;               // 1080 - 2*70, keeps clear of the right column
  const longest = Math.max(...lines.map((l) => l.length));
  let size = 54;
  while (size > 30 && longest * size * 0.62 > maxW) size -= 2;
  const lh = Math.round(size * 1.16);
  const y0 = 1804 - (lines.length - 1) * lh;
  const rows = lines.map((line, i) =>
    `<text x="540" y="${y0 + i * lh}" text-anchor="middle" font-family="${FONT}" font-size="${size}"
       font-weight="bold" fill="#ffffff" stroke="#241f33" stroke-width="9" paint-order="stroke"
       >${esc(line)}</text>`).join("");
  return rows;
}

/** A short on-screen title (max 6 words), placed above the subtitle band. */
function titleArt(text: string, y = 1500): string {
  return `<g>
    <rect x="120" y="${y - 54}" width="840" height="76" rx="18" fill="#241f33" opacity="0.82"/>
    <text x="540" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="40"
      font-weight="bold" fill="#FFD84D">${esc(text)}</text>
  </g>`;
}

const watermark = `<text x="540" y="1880" text-anchor="middle" font-family="${FONT}"
  font-size="26" fill="#ffffff" opacity="0.72" letter-spacing="3">nagabook.id</text>`;

/** A realistic DM card: header + bubbles + read receipt. `bubbles` alternate mine/theirs. */
function chatCard(o: {
  name: string; status: string; w: number; x: number; y: number;
  bubbles: { text: string; from: "aku" | "dia"; time?: string }[];
  read?: string; typing?: boolean;
}): string {
  const pad = 26;
  const bubbleH = 78;
  const gap = 12;
  const headH = 108;
  const h = headH + o.bubbles.length * (bubbleH + gap) + 44;
  let y = o.y + headH + 14;
  const rows = o.bubbles.map((b) => {
    const mine = b.from === "aku";
    const bw = Math.min(o.w - pad * 2 - 60, 30 + b.text.length * 17);
    const bx = mine ? o.x + o.w - pad - bw : o.x + pad;
    const fill = mine ? "#4E7FD4" : "#EFEAF4";
    const color = mine ? "#ffffff" : "#2B2740";
    const r = `<g>
      <rect x="${bx}" y="${y}" width="${bw}" height="${bubbleH - 16}" rx="24" fill="${fill}"/>
      <text x="${bx + 22}" y="${y + 42}" font-family="${FONT}" font-size="30" fill="${color}">${esc(b.text)}</text>
      ${b.time ? `<text x="${mine ? bx + bw - 14 : bx + bw - 14}" y="${y + 62}" text-anchor="end"
        font-family="${FONT}" font-size="17" fill="${mine ? "#CBDDFB" : "#8B87A0"}">${b.time}</text>` : ""}
    </g>`;
    y += bubbleH + gap;
    return r;
  }).join("");
  return `<g>
    <rect x="${o.x + 8}" y="${o.y + 12}" width="${o.w}" height="${h}" rx="34" fill="#2B2740" opacity="0.16"/>
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${h}" rx="34" fill="#ffffff" opacity="0.98"/>
    <circle cx="${o.x + 54}" cy="${o.y + 54}" r="26" fill="#F2A98E"/>
    <path d="M${o.x + 54} ${o.y + 36} a18 18 0 0 1 0 36 a18 18 0 0 1 0 -36" fill="#F7C7B0"/>
    <text x="${o.x + 94}" y="${o.y + 50}" font-family="${FONT}" font-size="30" fill="#2B2740">${esc(o.name)}</text>
    <text x="${o.x + 94}" y="${o.y + 76}" font-family="${FONT}" font-size="19" fill="#8B87A0">${esc(o.status)}</text>
    <path d="M${o.x} ${o.y + 100} H${o.x + o.w}" stroke="#EDEAF4" stroke-width="2"/>
    ${rows}
    ${o.read ? `<text x="${o.x + o.w - pad}" y="${o.y + h - 16}" text-anchor="end"
      font-family="${FONT}" font-size="19" fill="#9A96AC">${esc(o.read)}</text>` : ""}
    ${o.typing ? `<g fill="#C9C5D8">
      <circle cx="${o.x + pad + 22}" cy="${o.y + h - 26}" r="7"/>
      <circle cx="${o.x + pad + 48}" cy="${o.y + h - 26}" r="7"/>
      <circle cx="${o.x + pad + 74}" cy="${o.y + h - 26}" r="7"/></g>` : ""}
  </g>`;
}

/** Three answer chips (scene 5). */
function chipsArt(items: string[], x: number, y: number): string {
  let cy = y;
  return items.map((t) => {
    const w = 60 + t.length * 20;
    const r = `<g>
      <rect x="${x}" y="${cy}" width="${w}" height="66" rx="33" fill="#ffffff" opacity="0.97"/>
      <rect x="${x}" y="${cy}" width="${w}" height="66" rx="33" fill="none" stroke="#4E7FD4" stroke-width="4"/>
      <text x="${x + 30}" y="${cy + 44}" font-family="${FONT}" font-size="30" fill="#2B2740">${esc(t)}</text>
    </g>`;
    cy += 84;
    return r;
  }).join("");
}

// ---------------------------------------------------------------- phone prop
const phone = `<rect x="-26" y="-112" width="52" height="120" rx="10" fill="#22202B"/>
<rect x="-20" y="-104" width="40" height="100" rx="5" fill="#CFEBFA"/>
<rect x="-14" y="-96" width="28" height="7" rx="3" fill="#9FC6DA"/>
<rect x="-14" y="-84" width="22" height="7" rx="3" fill="#9FC6DA"/>
<rect x="-14" y="-72" width="26" height="7" rx="3" fill="#9FC6DA"/>`;
const phoneBack = `<rect x="-26" y="-112" width="52" height="120" rx="10" fill="#4A3F6B"
  stroke="#22202B" stroke-width="2.4"/>`;
// the phone lying face down on a surface: drawn flat, origin at its centre
const phoneDown = `<g>
  <rect x="-62" y="-26" width="124" height="52" rx="12" fill="#3a3350" stroke="#22202B" stroke-width="3"/>
  <rect x="-46" y="-16" width="46" height="32" rx="7" fill="#4a4266"/>
  <circle cx="40" cy="0" r="9" fill="#22202B"/>
</g>`;

// ---------------------------------------------------------------- scene builder
type Cast = { id: string; x: number; scale?: number; flip?: boolean; z?: number; y?: number };

interface SceneSpec {
  key: string; set: string; floor: number;
  layers: LayerDef[];
  lighting: unknown;
  cast: Cast[];
  props?: SceneDoc["props"];
  script: ActionDef[];
  tracks?: SceneDoc["tracks"];
  camera: { x: number; y: number; zoom: number };
  background: string;
  duration: number;
}

function buildScene(s: SceneSpec): SceneDoc {
  return {
    format: "toon-scene",
    version: 1,
    width: W,
    height: H,
    fps: 30,
    duration: s.duration,
    background: s.background,
    characters: Object.fromEntries(s.cast.map((c) => [c.id, `../characters/${c.id}.toon.json`])),
    lighting: s.lighting,
    layers: s.layers,
    props: s.props ?? [],
    actors: s.cast.map((c) => ({
      id: c.id, character: c.id, x: c.x, y: c.y ?? s.floor,
      scale: c.scale ?? SCALE, z: c.z ?? 1, flip: c.flip ?? false,
    })),
    camera: { ...s.camera, bounds: [-200, 0, W + 200, H] },
    tracks: s.tracks,
    script: s.script,
  } as unknown as SceneDoc;
}

/** Base actions every actor needs. */
function base(ids: string[]): ActionDef[] {
  return ids.flatMap((id) => [
    { at: 0, actor: id, action: "play", clip: "idle", loop: true, layer: -1, fadeIn: 0 } as ActionDef,
    { at: 0, actor: id, action: "pose", control: "view", value: "profile", duration: 0 } as ActionDef,
  ]);
}

/** `say` + audio + cues for one VO sentence, local time. */
function say(actor: string, sentence: { id: string; at: number; duration: number }): ActionDef[] {
  return [
    { at: sentence.at, actor, action: "say", audio: sentence.id,
      lipsync: sentence.id, volume: 1 } as ActionDef,
    // talking hands while the line plays
    { at: sentence.at, actor, action: "play", clip: "talk", loop: true, layer: 0.5,
      fadeIn: 0.22, fadeOut: 0.3, duration: sentence.duration + 0.1 } as ActionDef,
  ];
}

const SCENES: SceneDoc[] = [];
const files: Record<string, string> = {};
const audio: Record<string, string> = {};
const lipsync: Record<string, string> = {};
const subsByScene: Record<string, string> = {};

for (const sc of timing.scenes) {
  for (const s of sc.sentences) {
    audio[s.id] = `../${s.wav}`;
    lipsync[s.id] = `../audio/seg/${s.id}.cues.json`;
  }
}

// ================================================================ S1 HOOK — kamar
{
  const set = kamar(FLOOR);
  const t = timing.scenes[0];
  const [a, b, c, d] = t.sentences;
  const card = chatCard({
    name: "Sinta", status: "terakhir aktif 2 hari lalu", w: 860, x: 110, y: 300,
    bubbles: [
      { text: "udah makan?", from: "aku", time: "09:12" },
      { text: "lagi di kampus?", from: "aku", time: "09:40" },
      { text: "sinta?", from: "aku", time: "10:05" },
    ],
    read: "Dibaca 10:06", typing: true,
  });
  const script: ActionDef[] = [
    ...base(["raka"]),
    { at: 0, actor: "raka", action: "pose", control: "emotion", value: "nervous", duration: 0 },
    { at: 0, actor: "raka", action: "grab", prop: "phone", anchor: "hand",
      fit: holdFit("phone", [0, 0], [0, -110]) },
    { at: 0, actor: "raka", action: "play", clip: HOLD.phone.clip, loop: true, layer: 1,
      fadeIn: 0, duration: t.span - 0.4, fadeOut: 0.35 },
    { at: 0, actor: "raka", action: "lookAt", target: "phone" },
    { at: 0.5, actor: "raka", action: "fx", type: "sweat", anchor: "head" },
    ...say("raka", a),
    { at: b.at - 0.1, actor: "raka", action: "pose", control: "emotion", value: "sad", duration: 0.35 },
    ...say("raka", b),
    { at: c.at, actor: "raka", action: "lookAt", target: null },
    ...say("raka", c),
    { at: c.at + 0.4, actor: "raka", action: "fx", type: "gloom", anchor: "head", duration: 1.8 },
    { at: d.at, actor: "raka", action: "pose", control: "view", value: "q64", duration: 0.4 },
    ...say("raka", d),
    { at: d.at + 0.3, actor: "raka", action: "fx", type: "question", anchor: "head" },
    { at: 0, action: "camera", x: 540, y: 1040, zoom: 1.08, duration: 0 },
    { at: 1.6, action: "camera", x: 520, y: 1000, zoom: 1.16, duration: 2.2 },
    { at: 4.2, action: "camera", x: 560, y: 1020, zoom: 1.1, duration: 2.6 },
  ];
  const subArt = `<g id="subs-s1">${t.sentences.map((s) =>
    s.subs.map((sub) => subtitleArt([sub.text])).join("")).join("")}</g>`;
  SCENES.push(buildScene({
    key: "s1", set: "kamar", floor: FLOOR, layers: [
      ...set.layers,
      { id: "chat", z: 150, parallax: 0, art: card } as LayerDef,
    ], lighting: set.lighting,
    cast: [{ id: "raka", x: 640, flip: true }],
    props: [{ id: "phone", art: phone, back: phoneBack, x: 0, y: 0,
      scale: HOLD.phone.scale * SCALE, z: 3 }],
    script,
    tracks: {
      "layers.chat.opacity": [[0, 0], [0.2, 1], [4.6, 1], [5.0, 0], [t.span, 0]],
    },
    camera: { x: 540, y: 1040, zoom: 1.08 },
    background: "#fdf3e2", duration: t.span,
  }));
  files.s1 = "scenes/s1.scene.json";
  subsByScene.s1 = subArt;
}

// ================================================================ S2 GEJALA — kafe
{
  const set = kafe(FLOOR);
  const t = timing.scenes[1];
  const [a, b, c, d, e, f] = t.sentences;
  const card = chatCard({
    name: "Sinta", status: "online", w: 640, x: 300, y: 300,
    bubbles: [{ text: "udah", from: "dia", time: "10:31" }],
    read: "Dibaca 10:32",
  });
  const script: ActionDef[] = [
    ...base(["bima", "sinta"]),
    { at: 0, actor: "bima", action: "pose", control: "emotion", value: "sad", duration: 0 },
    { at: 0, actor: "bima", action: "grab", prop: "phone", anchor: "hand",
      fit: holdFit("phone", [0, 0], [0, -110]) },
    { at: 0, actor: "bima", action: "play", clip: HOLD.phone.clip, loop: true, layer: 1,
      fadeIn: 0, duration: t.span - 1.2, fadeOut: 0.4 },
    { at: 0, actor: "bima", action: "lookAt", target: "phone" },
    { at: 0, actor: "sinta", action: "pose", control: "view", value: "q64", duration: 0 },
    { at: 0, actor: "sinta", action: "lookAt", target: null },
    // Sinta walks past behind him, carrying a tray — she does not see him. She travels on the
    // far side (z: -2, drawn behind Bima) so she never crosses his body.
    { at: 0.3, actor: "sinta", action: "walkTo", x: 1040, duration: 5.2 },
    { at: 0, actor: "sinta", action: "play", clip: "carry", loop: true, layer: 1,
      fadeIn: 0.2, duration: 5.4, fadeOut: 0.4 },
    ...say("bima", a),
    { at: b.at, actor: "bima", action: "lookAt", target: null },
    ...say("bima", b),
    ...say("bima", c),
    { at: d.at - 0.1, actor: "bima", action: "pose", control: "emotion", value: "annoyed", duration: 0.3 },
    ...say("bima", d),
    { at: d.at + 0.6, actor: "bima", action: "fx", type: "question", anchor: "head" },
    { at: e.at, actor: "bima", action: "pose", control: "emotion", value: "blank", duration: 0.3 },
    ...say("bima", e),
    { at: f.at - 0.1, actor: "bima", action: "pose", control: "emotion", value: "sad", duration: 0.4 },
    ...say("bima", f),
    { at: f.at + 0.2, actor: "bima", action: "fx", type: "gloom", anchor: "head", duration: 1.6 },
    { at: 0, action: "camera", x: 540, y: 1030, zoom: 1.02, duration: 0 },
    { at: 2.0, action: "camera", x: 470, y: 1010, zoom: 1.14, duration: 2.4 },
    { at: 7.5, action: "camera", x: 560, y: 1030, zoom: 1.08, duration: 3.0 },
  ];
  SCENES.push(buildScene({
    key: "s2", set: "kafe", floor: FLOOR, layers: [
      ...set.layers,
      { id: "chat", z: 150, parallax: 0, art: card } as LayerDef,
    ], lighting: set.lighting,
    cast: [{ id: "bima", x: 430, flip: true }, { id: "sinta", x: -200, z: -2 }],
    props: [{ id: "phone", art: phone, back: phoneBack, x: 0, y: 0,
      scale: HOLD.phone.scale * SCALE, z: 3 }],
    script,
    tracks: {
      "layers.chat.opacity": [[0, 0], [0.25, 1], [3.4, 1], [3.9, 0], [t.span, 0]],
    },
    camera: { x: 540, y: 1030, zoom: 1.02 },
    background: "#fbeedd", duration: t.span,
  }));
  files.s2 = "scenes/s2.scene.json";
}

// ================================================================ S3 JANJI — cermin
{
  const set = cermin(FLOOR);
  const t = timing.scenes[2];
  const [a, b] = t.sentences;
  const script: ActionDef[] = [
    ...base(["dimas"]),
    { at: 0, actor: "dimas", action: "pose", control: "emotion", value: "calm", duration: 0 },
    { at: 0, actor: "dimas", action: "pose", control: "view", value: "q24", duration: 0 },
    { at: 0, actor: "dimas", action: "lookAt", target: [540, 620] },
    ...say("dimas", a),
    { at: b.at - 0.1, actor: "dimas", action: "pose", control: "emotion", value: "happy", duration: 0.3 },
    { at: b.at, actor: "dimas", action: "play", clip: "pointUp", loop: true, layer: 0.6,
      fadeIn: 0.25, duration: 2.4, fadeOut: 0.35 },
    ...say("dimas", b),
    { at: b.at + 0.5, actor: "dimas", action: "fx", type: "lightbulb", anchor: "head" },
    { at: b.at + 0.2, actor: "dimas", action: "pose", control: "view", value: "q64", duration: 0.45 },
    { at: 0, action: "camera", x: 540, y: 1040, zoom: 1.0, duration: 0 },
    { at: 0.8, action: "camera", x: 540, y: 1010, zoom: 1.18, duration: 2.4 },
    { at: 4.4, action: "camera", x: 560, y: 1030, zoom: 1.1, duration: 1.4 },
  ];
  SCENES.push(buildScene({
    key: "s3", set: "cermin", floor: FLOOR, layers: set.layers, lighting: set.lighting,
    cast: [{ id: "dimas", x: 560 }],
    script,
    camera: { x: 540, y: 1040, zoom: 1.0 },
    background: "#eaf4f6", duration: t.span,
  }));
  files.s3 = "scenes/s3.scene.json";
}

// ================================================================ S4 ALAT — taman
{
  const set = taman(FLOOR);
  const t = timing.scenes[3];
  const [a, b, c] = t.sentences;
  const draft = `<g>
    <rect x="60" y="290" width="960" height="200" rx="26" fill="#ffffff" opacity="0.97"/>
    <rect x="60" y="290" width="960" height="200" rx="26" fill="none" stroke="#4E7FD4" stroke-width="4"/>
    <text x="96" y="344" font-family="${FONT}" font-size="26" fill="#8B87A0">DRAFT PESAN</text>
    <text x="96" y="398" font-family="${FONT}" font-size="33" fill="#2B2740">Eh, yang lo cerita soal pindah tim itu,</text>
    <text x="96" y="444" font-family="${FONT}" font-size="33" fill="#2B2740">jadi lo ambil nggak?</text>
  </g>`;
  const script: ActionDef[] = [
    ...base(["raka", "nadia"]),
    { at: 0, actor: "raka", action: "pose", control: "emotion", value: "calm", duration: 0 },
    { at: 0, actor: "raka", action: "grab", prop: "phone", anchor: "hand",
      fit: holdFit("phone", [0, 0], [0, -110]) },
    { at: 0, actor: "raka", action: "play", clip: "textingTwo", loop: true, layer: 1,
      fadeIn: 0, duration: 3.4, fadeOut: 0.35 },
    { at: 0, actor: "raka", action: "lookAt", target: "phone" },
    // Nadia sits on the bench with a book, glancing over
    { at: 0, actor: "nadia", action: "pose", control: "emotion", value: "calm", duration: 0 },
    { at: 0, actor: "nadia", action: "pose", control: "view", value: "q64", duration: 0 },
    { at: 0, actor: "nadia", action: "play", clip: "read", loop: true, layer: 1,
      fadeIn: 0, duration: t.span - 1.0, fadeOut: 0.4 },
    { at: 0, actor: "nadia", action: "lookAt", target: [0, 0] },
    ...say("raka", a),
    { at: b.at, actor: "raka", action: "lookAt", target: "phone" },
    ...say("raka", b),
    { at: b.at + 0.6, actor: "raka", action: "fx", type: "sparkle", anchor: "head" },
    { at: b.at + 1.0, actor: "nadia", action: "lookAt", target: "raka" },
    { at: b.at + 1.0, actor: "nadia", action: "pose", control: "emotion", value: "smug", duration: 0.35 },
    { at: c.at - 0.1, actor: "raka", action: "pose", control: "emotion", value: "happy", duration: 0.3 },
    ...say("raka", c),
    { at: 0, action: "camera", x: 540, y: 1020, zoom: 1.02, duration: 0 },
    { at: 1.0, action: "camera", x: 430, y: 1000, zoom: 1.16, duration: 2.2 },
    { at: 5.2, action: "camera", x: 620, y: 1020, zoom: 1.06, duration: 2.0 },
  ];
  SCENES.push(buildScene({
    key: "s4", set: "taman", floor: FLOOR, layers: [
      ...set.layers,
      { id: "draft", z: 150, parallax: 0, art: draft } as LayerDef,
    ], lighting: set.lighting,
    cast: [{ id: "raka", x: 360 }, { id: "nadia", x: 800, z: 0 }],
    props: [{ id: "phone", art: phone, back: phoneBack, x: 0, y: 0,
      scale: HOLD.phone.scale * SCALE, z: 3 }],
    script,
    tracks: {
      "layers.draft.opacity": [[0, 0], [0.9, 1], [5.0, 1], [5.4, 0], [t.span, 0]],
    },
    camera: { x: 540, y: 1020, zoom: 1.02 },
    background: "#8ed3f5", duration: t.span,
  }));
  files.s4 = "scenes/s4.scene.json";
}

// ================================================================ S5 CARA BACA — halte
{
  const set = halte(FLOOR);
  const t = timing.scenes[4];
  const [a, b, c, d] = t.sentences;
  const chipCard = chipsArt(["cerita panjang", '"iye" doang', "balik nanya"], 120, 300);
  const script: ActionDef[] = [
    ...base(["arya", "laras"]),
    { at: 0, actor: "arya", action: "pose", control: "emotion", value: "smug", duration: 0 },
    { at: 0, actor: "arya", action: "grab", prop: "phone", anchor: "hand",
      fit: holdFit("phone", [0, 0], [0, -110]) },
    { at: 0, actor: "arya", action: "play", clip: "read", loop: true, layer: 1,
      fadeIn: 0, duration: t.span - 0.8, fadeOut: 0.4 },
    { at: 0, actor: "arya", action: "lookAt", target: "phone" },
    { at: 0, actor: "laras", action: "pose", control: "view", value: "q64", duration: 0 },
    { at: 0, actor: "laras", action: "pose", control: "emotion", value: "calm", duration: 0 },
    { at: 0, actor: "laras", action: "lookAt", target: "arya" },
    ...say("arya", a),
    { at: a.at + 0.8, actor: "arya", action: "play", clip: "pointUp", loop: true, layer: 0.6,
      fadeIn: 0.25, duration: 1.4, fadeOut: 0.3 },
    { at: b.at - 0.1, actor: "arya", action: "pose", control: "emotion", value: "happy", duration: 0.3 },
    ...say("arya", b),
    { at: b.at + 0.4, actor: "laras", action: "pose", control: "emotion", value: "happy", duration: 0.35 },
    { at: c.at - 0.1, actor: "arya", action: "pose", control: "emotion", value: "blank", duration: 0.3 },
    ...say("arya", c),
    { at: c.at + 0.3, actor: "laras", action: "pose", control: "emotion", value: "annoyed", duration: 0.3 },
    { at: d.at - 0.1, actor: "arya", action: "pose", control: "emotion", value: "determined", duration: 0.3 },
    ...say("arya", d),
    { at: d.at + 0.4, actor: "laras", action: "pose", control: "emotion", value: "smug", duration: 0.35 },
    { at: d.at + 0.4, actor: "laras", action: "fx", type: "hearts", anchor: "head" },
    { at: 0, action: "camera", x: 540, y: 1030, zoom: 1.06, duration: 0 },
    { at: 1.2, action: "camera", x: 470, y: 1010, zoom: 1.18, duration: 2.4 },
    { at: 8.0, action: "camera", x: 600, y: 1030, zoom: 1.1, duration: 2.4 },
  ];
  SCENES.push(buildScene({
    key: "s5", set: "halte", floor: FLOOR, layers: [
      ...set.layers,
      { id: "chips", z: 150, parallax: 0, art: chipCard } as LayerDef,
    ], lighting: set.lighting,
    cast: [{ id: "arya", x: 420, flip: true }, { id: "laras", x: 660, z: 2 }],
    props: [{ id: "phone", art: phone, back: phoneBack, x: 0, y: 0,
      scale: HOLD.phone.scale * SCALE, z: 3 }],
    script,
    tracks: {
      "layers.chips.opacity": [[0, 0], [0.3, 1], [t.span - 0.3, 1], [t.span, 0]],
    },
    camera: { x: 540, y: 1030, zoom: 1.06 },
    background: "#a8dcf5", duration: t.span,
  }));
  files.s5 = "scenes/s5.scene.json";
}

// ================================================================ S6 LARANGAN — atap
{
  const set = atap(FLOOR);
  const t = timing.scenes[5];
  const [a, b] = t.sentences;
  const script: ActionDef[] = [
    ...base(["bima"]),
    { at: 0, actor: "bima", action: "pose", control: "emotion", value: "determined", duration: 0 },
    { at: 0, actor: "bima", action: "pose", control: "view", value: "front", duration: 0 },
    { at: 0, actor: "bima", action: "lookAt", target: null },
    { at: 0, actor: "bima", action: "grab", prop: "phone", anchor: "handB",
      fit: holdFit("phone", [0, 0], [0, -110]) },
    ...say("bima", a),
    { at: a.at + 0.6, actor: "bima", action: "play", clip: "present", loop: true, layer: 0.6,
      fadeIn: 0.3, duration: 1.8, fadeOut: 0.35 },
    { at: b.at - 0.1, actor: "bima", action: "pose", control: "emotion", value: "calm", duration: 0.35 },
    ...say("bima", b),
    { at: 0, action: "camera", x: 540, y: 1030, zoom: 1.0, duration: 0 },
    { at: 0.6, action: "camera", x: 540, y: 1000, zoom: 1.2, duration: 2.6 },
    { at: 4.6, action: "camera", x: 540, y: 1020, zoom: 1.12, duration: 1.6 },
  ];
  SCENES.push(buildScene({
    key: "s6", set: "atap", floor: FLOOR, layers: set.layers, lighting: set.lighting,
    cast: [{ id: "bima", x: 540 }],
    props: [{ id: "phone", art: phone, back: phoneBack, x: 0, y: 0,
      scale: HOLD.phone.scale * SCALE, z: 3 }],
    script,
    camera: { x: 540, y: 1030, zoom: 1.0 },
    background: "#ffd9a0", duration: t.span,
  }));
  files.s6 = "scenes/s6.scene.json";
}

// ================================================================ S7 INSIGHT — kamar
{
  const set = kamar(FLOOR);
  const t = timing.scenes[6];
  const [a, b] = t.sentences;
  const script: ActionDef[] = [
    ...base(["raka"]),
    { at: 0, actor: "raka", action: "pose", control: "emotion", value: "happy", duration: 0 },
    { at: 0, actor: "raka", action: "lookAt", target: null },
    // phone face-down on the bed: the prop is released at t=0 and stays where it lies
    { at: 0, actor: "raka", action: "play", clip: "shrug", duration: 1.4, fadeIn: 0.2, fadeOut: 0.3 },
    ...say("raka", a),
    { at: b.at - 0.1, actor: "raka", action: "pose", control: "emotion", value: "joy", duration: 0.35 },
    ...say("raka", b),
    { at: b.at + 0.4, actor: "raka", action: "play", clip: "present", loop: true, layer: 0.6,
      fadeIn: 0.3, duration: 2.0, fadeOut: 0.4 },
    { at: b.at + 0.6, actor: "raka", action: "fx", type: "sparkle", anchor: "head" },
    { at: 0, action: "camera", x: 540, y: 1040, zoom: 1.1, duration: 0 },
    { at: 1.0, action: "camera", x: 540, y: 1000, zoom: 1.22, duration: 2.4 },
    { at: 4.4, action: "camera", x: 540, y: 1030, zoom: 1.14, duration: 1.4 },
  ];
  SCENES.push(buildScene({
    key: "s7", set: "kamar", floor: FLOOR, layers: set.layers, lighting: set.lighting,
    cast: [{ id: "raka", x: 620, flip: true }],
    props: [{ id: "phone", art: phoneDown, x: 320, y: FLOOR - 286,
      scale: SCALE * 0.9, z: 0 }],
    script,
    camera: { x: 540, y: 1040, zoom: 1.1 },
    background: "#fdf3e2", duration: t.span,
  }));
  files.s7 = "scenes/s7.scene.json";
}

// ================================================================ S8 CTA — cermin
{
  const set = cermin(FLOOR);
  const t = timing.scenes[7];
  const [a, b] = t.sentences;
  const endCard = `<g>
    <rect x="110" y="1330" width="860" height="150" rx="26" fill="#241F33" opacity="0.9"/>
    <text x="540" y="1400" text-anchor="middle" font-family="${FONT}" font-size="52"
      font-weight="bold" fill="#FFD84D">MULAI DULUAN</text>
    <text x="540" y="1448" text-anchor="middle" font-family="${FONT}" font-size="30"
      fill="#CFC8E4">dia juga nunggu, kok</text>
  </g>`;
  const script: ActionDef[] = [
    ...base(["nadia"]),
    { at: 0, actor: "nadia", action: "pose", control: "emotion", value: "happy", duration: 0 },
    { at: 0, actor: "nadia", action: "pose", control: "view", value: "q24", duration: 0 },
    { at: 0, actor: "nadia", action: "lookAt", target: [540, 620] },
    { at: 0, actor: "nadia", action: "grab", prop: "phone", anchor: "hand",
      fit: holdFit("phone", [0, 0], [0, -110]) },
    { at: 0, actor: "nadia", action: "play", clip: HOLD.phone.clip, loop: true, layer: 1,
      fadeIn: 0, duration: 1.5, fadeOut: 0.3 },
    ...say("nadia", a),
    { at: 1.4, actor: "nadia", action: "release", prop: "phone", keep: true },
    { at: 1.6, actor: "nadia", action: "play", clip: "wave", loop: true, layer: 0.6,
      fadeIn: 0.25, duration: 2.4, fadeOut: 0.4 },
    { at: b.at - 0.1, actor: "nadia", action: "pose", control: "emotion", value: "joy", duration: 0.3 },
    ...say("nadia", b),
    { at: b.at + 0.6, actor: "nadia", action: "fx", type: "hearts", anchor: "head" },
    { at: 0, action: "camera", x: 540, y: 1040, zoom: 1.02, duration: 0 },
    { at: 1.0, action: "camera", x: 540, y: 1010, zoom: 1.16, duration: 2.2 },
    { at: 4.2, action: "camera", x: 540, y: 1030, zoom: 1.08, duration: 1.4 },
  ];
  SCENES.push(buildScene({
    key: "s8", set: "cermin", floor: FLOOR, layers: [
      ...set.layers,
      { id: "endcard", z: 160, parallax: 0, art: endCard } as LayerDef,
    ], lighting: set.lighting,
    cast: [{ id: "nadia", x: 600 }],
    props: [{ id: "phone", art: phone, back: phoneBack, x: 0, y: 0,
      scale: HOLD.phone.scale * SCALE, z: 3 }],
    script,
    tracks: {
      "layers.endcard.opacity": [[0, 0], [2.0, 0], [2.5, 1], [t.span, 1]],
      "props.phone.opacity": [[0, 1], [1.38, 1], [1.5, 0], [t.span, 0]],
    },
    camera: { x: 540, y: 1040, zoom: 1.02 },
    background: "#eaf4f6", duration: t.span,
  }));
  files.s8 = "scenes/s8.scene.json";
}

// ================================================================ write
mkdirSync(join(root, "scenes"), { recursive: true });

// subtitles as screen-fixed layers on top of every scene, one layer per subtitle line, keyed
// by opacity so only the line that is playing shows.
for (const [i, scene] of SCENES.entries()) {
  const key = `s${i + 1}`;
  const t = timing.scenes[i];
  const layers: LayerDef[] = [];
  const tracks: Record<string, [number, number][]> = { ...(scene.tracks ?? {}) } as never;
  let n = 0;
  for (const s of t.sentences) {
    for (const sub of s.subs) {
      const id = `sub${n}`;
      const from = s.at + sub.at;
      const to = from + sub.dur;
      layers.push({ id, z: 190, parallax: 0, art: subtitleArt([sub.text]) } as LayerDef);
      tracks[`layers.${id}.opacity`] = [
        [0, 0], [Math.max(0, from - 0.02), 0], [from + 0.04, 1],
        [to, 1], [to + 0.06, 0], [scene.duration, 0],
      ];
      n++;
    }
  }
  layers.push({ id: "wm", z: 195, parallax: 0, art: watermark } as LayerDef);
  scene.layers = [...(scene.layers ?? []), ...layers];
  scene.tracks = tracks as never;
  writeFileSync(join(root, "scenes", `${key}.scene.json`), JSON.stringify(scene, null, 2) + "\n");
  console.log(`wrote scenes/${key}.scene.json  ${scene.duration.toFixed(2)}s  ${n} subtitle lines`);
}

// sequence: one shot per scene, hard cuts between segments (each scene is a different place)
const seq: SequenceDoc = {
  format: "toon-sequence",
  version: 1,
  width: W,
  height: H,
  fps: 30,
  scenes: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, `./${k}.scene.json`])),
  shots: Object.keys(files).map((k) => ({ scene: k, transition: { type: "fade", duration: 0.24 } })),
} as unknown as SequenceDoc;

writeFileSync(join(root, "scenes", "film.sequence.json"), JSON.stringify(seq, null, 2) + "\n");
writeFileSync(join(root, "audio", "manifest.json"),
  JSON.stringify({ audio, lipsync, total: TOTAL }, null, 2));

// scenes reference audio relative to scenes/, so patch the audio/lipsync maps in
for (const [i, scene] of SCENES.entries()) {
  const key = `s${i + 1}`;
  const doc = JSON.parse(readFileSync(join(root, "scenes", `${key}.scene.json`), "utf8"));
  doc.audio = audio;
  doc.lipsync = lipsync;
  writeFileSync(join(root, "scenes", `${key}.scene.json`), JSON.stringify(doc, null, 2) + "\n");
}

console.log(`\nsequence scenes/film.sequence.json  ${TOTAL.toFixed(2)}s  8 shots`);
