/**
 * Builds out/contact-sheet.png: the beats of the demo in a grid, with time labels.
 * Run: npx tsx contact-sheet.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

mkdirSync("out", { recursive: true });

const BEATS: [number, string][] = [
  [0.8, "0.8s — chat, no reply"],
  [3.0, "3.0s — gloom"],
  [5.3, "5.3s — Naya arrives"],
  [5.9, "5.9s — she shrugs"],
  [8.9, "8.9s — he decides"],
  [10.4, "10.4s — he reaches out"],
  [11.5, "11.5s — hearts"],
  [14.6, "14.6s — title"],
];

const CELL_W = 300;
const CELL_H = 533;
const COLS = 4;
const PAD = 16;
const LABEL_H = 34;
const rows = Math.ceil(BEATS.length / COLS);
const W = COLS * CELL_W + (COLS + 1) * PAD;
const H = rows * (CELL_H + LABEL_H) + (rows + 1) * PAD;

const cells = BEATS.map(([t, label], i) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const x = PAD + col * (CELL_W + PAD);
  const y = PAD + row * (CELL_H + LABEL_H + PAD);
  const b64 = readFileSync(`out/beat-${t}.png`).toString("base64");
  return `<image x="${x}" y="${y}" width="${CELL_W}" height="${CELL_H}" href="data:image/png;base64,${b64}"/>
  <text x="${x + 6}" y="${y + CELL_H + 24}" font-family="DejaVu Sans" font-size="18" fill="#E8E4F2">${label}</text>`;
}).join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#1B1826"/>
  ${cells}
</svg>`;

writeFileSync("out/contact-sheet.svg", svg);
const png = new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng();
writeFileSync("out/contact-sheet.png", png);
console.log(`wrote out/contact-sheet.png (${W}x${H})`);
