/**
 * Lip-sync cues for every VO sentence, with Rhubarb (phonetic recogniser for Indonesian).
 *
 * Writes audio/seg/<id>.cues.json for each WAV listed in audio/timing.json.
 * Run after tts_vo.py:  npx tsx cues.ts
 */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

interface Timing {
  scenes: { scene: string; sentences: { id: string; wav: string; text: string }[] }[];
}

const timing = JSON.parse(readFileSync("audio/timing.json", "utf8")) as Timing;
let n = 0;
for (const scene of timing.scenes) {
  for (const s of scene.sentences) {
    const out = `audio/seg/${s.id}.cues.json`;
    execFileSync("npx", ["toon", "lipsync", s.wav, "--text", s.text, "--lang", "id", "-o", out], {
      stdio: ["ignore", "ignore", "inherit"],
    });
    n++;
    process.stdout.write(`\r${n} cues written`);
  }
}
console.log(`\ndone: ${n} cue files`);
