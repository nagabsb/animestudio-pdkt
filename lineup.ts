/**
 * Line-up sheet: every character of the cast at the same scale, front and profile, plus one
 * close-up row for the faces. Rendered through the engine (prepareScene -> evaluateScene ->
 * frameToSVG) and rasterised with resvg, the same way the stills are.
 *
 * Run: npx tsx lineup.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { evaluateScene, frameToSVG, type SceneDoc, type ToonDoc } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";

const IDS = ["raka", "bima", "dimas", "arya", "sinta", "nadia", "laras"];
const CELL_W = 300;
const CELL_H = 560;
const CELLS_PER_ROW = IDS.length;

mkdirSync("out", { recursive: true });

const characters: Record<string, ToonDoc> = {};
for (const id of IDS) {
  characters[id] = JSON.parse(readFileSync(`characters/${id}.toon.json`, "utf8"));
}

const VIEWS: [string, string][] = [
  ["front", "front"],
  ["profile", "profile"],
];

const cells: string[] = [];
let idx = 0;
for (const [viewLabel, view] of VIEWS) {
  for (const id of IDS) {
    const doc: SceneDoc = {
      format: "toon-scene",
      version: 1,
      width: CELL_W,
      height: CELL_H,
      fps: 30,
      duration: 1,
      background: "#f2ede4",
      characters: { [id]: `characters/${id}.toon.json` },
      actors: [{ id, character: id, x: CELL_W / 2, y: CELL_H - 40, scale: 0.62 }],
      script: [
        { at: 0, actor: id, action: "play", clip: "idle", loop: true, layer: -1 },
        { at: 0, actor: id, action: "pose", control: "view", value: view, duration: 0 },
        { at: 0, actor: id, action: "pose", control: "emotion", value: "happy", duration: 0 },
      ],
    } as unknown as SceneDoc;
    const prepared = await prepareScene(doc, { characters });
    const svg = frameToSVG(evaluateScene(prepared, 0.5));
    const png = new Resvg(svg, { fitTo: { mode: "width", value: CELL_W },
      font: { loadSystemFonts: true } }).render().asPng();
    writeFileSync(`out/cell-${view}-${id}.png`, png);
    cells.push(`out/cell-${view}-${id}.png`);
    console.log("cell", view, id, idx++);
  }
}

// face close-ups
const faces: string[] = [];
for (const id of IDS) {
  const doc: SceneDoc = {
    format: "toon-scene", version: 1, width: 300, height: 300, fps: 30, duration: 1,
    background: "#f2ede4",
    characters: { [id]: `characters/${id}.toon.json` },
    actors: [{ id, character: id, x: 150, y: 300, scale: 1.0 }],
    camera: { x: 150, y: 210, zoom: 2.4 },
    script: [
      { at: 0, actor: id, action: "play", clip: "idle", loop: true, layer: -1 },
      { at: 0, actor: id, action: "pose", control: "view", value: "profile", duration: 0 },
      { at: 0, actor: id, action: "pose", control: "emotion", value: "happy", duration: 0 },
    ],
  } as unknown as SceneDoc;
  const prepared = await prepareScene(doc, { characters });
  const svg = frameToSVG(evaluateScene(prepared, 0.5));
  writeFileSync(`out/face-${id}.png`,
    new Resvg(svg, { fitTo: { mode: "width", value: 300 }, font: { loadSystemFonts: true } })
      .render().asPng());
  faces.push(`out/face-${id}.png`);
}

// assemble with an SVG grid
const b64 = (p: string) => readFileSync(p).toString("base64");
const COLS = 7;
const PAD = 12;
const W = COLS * CELL_W + (COLS + 1) * PAD;
const rowsY = [40, 40 + CELL_H + 40, 40 + 2 * (CELL_H + 40)];
let body = "";
IDS.forEach((id, i) => {
  const x = PAD + i * (CELL_W + PAD);
  body += `<text x="${x + 6}" y="30" font-family="DejaVu Sans" font-size="20" fill="#1b1826">${id}</text>`;
  body += `<image x="${x}" y="${rowsY[0]}" width="${CELL_W}" height="${CELL_H}" href="data:image/png;base64,${b64(`out/cell-front-${id}.png`)}"/>`;
  body += `<image x="${x}" y="${rowsY[1]}" width="${CELL_W}" height="${CELL_H}" href="data:image/png;base64,${b64(`out/cell-profile-${id}.png`)}"/>`;
  body += `<image x="${x}" y="${rowsY[2]}" width="300" height="300" href="data:image/png;base64,${b64(`out/face-${id}.png`)}"/>`;
});
const H = rowsY[2] + 300 + PAD;
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#ffffff"/>
<text x="${PAD}" y="${H - 6}" font-family="DejaVu Sans" font-size="16" fill="#555">front / profile / face — ${IDS.join(", ")}</text>
${body}</svg>`;
writeFileSync("out/lineup.png", new Resvg(sheet, { font: { loadSystemFonts: true } }).render().asPng());
console.log("wrote out/lineup.png", `${W}x${H}`);
