/**
 * Renders stills (and a contact sheet) of the scene without the CLI's `guardOpacity` resvg
 * workaround, which panics on resvg-js 2.6.2 for this scene. The engine work is the same:
 * prepareScene -> evaluateScene -> frameToSVG, then resvg rasterises the SVG.
 *
 * Run: npx tsx still.ts 1.0 3.0 5.3 ...
 *      npx tsx still.ts sheet        (the beat list below, into out/contact-sheet.png)
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { evaluateScene, frameToSVG, type LipsyncDoc, type SceneDoc, type ToonDoc } from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";

mkdirSync("out", { recursive: true });

const scene = JSON.parse(readFileSync("scenes/pdkt.scene.json", "utf8")) as SceneDoc;
const characters: Record<string, ToonDoc> = {
  raka: JSON.parse(readFileSync("characters/raka.toon.json", "utf8")),
  naya: JSON.parse(readFileSync("characters/naya.toon.json", "utf8")),
};
const lipsync: Record<string, LipsyncDoc> = {
  l1: JSON.parse(readFileSync("audio/l1.cues.json", "utf8")),
  l2: JSON.parse(readFileSync("audio/l2.cues.json", "utf8")),
  l3: JSON.parse(readFileSync("audio/l3.cues.json", "utf8")),
};

const prepared = await prepareScene(scene, { characters, lipsync });

function renderAt(t: number, width: number): Buffer {
  const svg = frameToSVG(evaluateScene(prepared, t));
  return Buffer.from(new Resvg(svg, { fitTo: { mode: "width", value: width }, font: { loadSystemFonts: true } }).render().asPng());
}

const SHEET = [0.8, 3.0, 5.3, 5.9, 8.9, 10.4, 11.5, 14.6];
const arg = process.argv[2];

if (arg === "sheet") {
  const cellW = 360;
  for (const t of SHEET) writeFileSync(`out/beat-${t}.png`, renderAt(t, cellW));
  console.log("stills written:", SHEET.map((t) => `out/beat-${t}.png`).join(" "));
} else {
  const times = process.argv.slice(2).map(Number);
  for (const t of times.length ? times : [3.0]) {
    const file = `out/still-${t}.png`;
    writeFileSync(file, renderAt(t, 720));
    console.log("wrote", file);
  }
}
