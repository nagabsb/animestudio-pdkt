/**
 * Renders stills of the production through the engine (prepareScene -> evaluateScene ->
 * frameToSVG -> resvg), because the CLI's resvg path panics on this dependency set
 * (`guardOpacity` + resvg-js). Same engine, same SVG, just rasterised here.
 *
 * Run: npx tsx stills.ts                 (default beat list, 8 cells)
 *      npx tsx stills.ts 3.2 9.5 20      (specific global times, seconds)
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import {
  compileSequence, evaluateSequence, frameToSVG, sequenceAudio,
  type LipsyncDoc, type SceneDoc, type SequenceDoc, type ToonDoc,
} from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";

mkdirSync("out", { recursive: true });

const seqDoc = JSON.parse(readFileSync("scenes/film.sequence.json", "utf8")) as SequenceDoc;

const characters: Record<string, ToonDoc> = {};
for (const id of ["raka", "bima", "dimas", "arya", "sinta", "nadia", "laras"]) {
  characters[id] = JSON.parse(readFileSync(`characters/${id}.toon.json`, "utf8"));
}

// every scene's lipsync assets, merged
const lipsync: Record<string, LipsyncDoc> = {};
const timing = JSON.parse(readFileSync("audio/timing.json", "utf8")) as {
  scenes: { sentences: { id: string }[] }[];
};
for (const s of timing.scenes) {
  for (const x of s.sentences) {
    lipsync[x.id] = JSON.parse(readFileSync(`audio/seg/${x.id}.cues.json`, "utf8"));
  }
}

const scenes: Record<string, { doc: SceneDoc; assets: { characters: Record<string, ToonDoc>; lipsync: Record<string, LipsyncDoc> } }> = {};
for (const id of Object.keys(seqDoc.scenes)) {
  const doc = JSON.parse(readFileSync(`scenes/${id}.scene.json`, "utf8")) as SceneDoc;
  const prepared = await prepareScene(doc, { characters, lipsync });
  scenes[id] = { doc, assets: { characters, lipsync } };
  (scenes as never as Record<string, { compiled: unknown }>)[id].compiled = prepared;
}

// compile with already-prepared scenes
const compiled = {
  doc: seqDoc,
  width: seqDoc.width,
  height: seqDoc.height,
  fps: seqDoc.fps,
  duration: 0,
  shots: [] as unknown[],
} as never;

const seq = compileSequence(seqDoc, {
  scenes: Object.fromEntries(Object.entries(scenes).map(([k, v]) => [k, (v as never as { compiled: never }).compiled])),
} as never);

function renderAt(t: number, width = 540): Buffer {
  const svg = frameToSVG(evaluateSequence(seq, t));
  return Buffer.from(new Resvg(svg, { fitTo: { mode: "width", value: width },
    font: { loadSystemFonts: true } }).render().asPng());
}

const DEFAULT = [3.0, 9.0, 20.0, 27.0, 34.0, 45.0, 53.0, 59.0];
const args = process.argv.slice(2).map(Number).filter((n) => !Number.isNaN(n));
const times = args.length ? args : DEFAULT;
for (const t of times) {
  const f = `out/film-${t}.png`;
  writeFileSync(f, renderAt(t));
  console.log("wrote", f);
}
console.log("sequence duration", seq.duration.toFixed(2), "s; audio events", sequenceAudio(seq).length);
