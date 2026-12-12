/**
 * Renders scenes/film.sequence.json to an MP4 without a browser.
 *
 * This is the "by hand" pipeline from skills/animestudio/references/rendering.md §2 — the same
 * work `toon video` does (prepareScene → evaluateSequence → frameToSVG → rasterise → ffmpeg),
 * written here because the CLI's raster path panics on this dependency set:
 *   resvg-4b7e4ee crates/resvg/src/geom.rs:27 Option::unwrap() on a None value
 * raised inside the CLI's own `guardOpacity` workaround with @resvg/resvg-js 2.6.2/2.7.0-alpha.2.
 * The engine output (frameToSVG) is correct, so this script rasterises it directly.
 *
 * Frames are pure functions of time, so they are rendered in parallel worker threads and written
 * in order to ffmpeg's stdin as raw RGBA.
 *
 * Run: npx tsx render.ts --out out/film.mp4
 *      npx tsx render.ts --out out/check.mp4 --frames 60     (first 60 frames: a pipeline check)
 *      npx tsx render.ts --out out/preview.mp4 --from 20 --to 26
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { Resvg } from "@resvg/resvg-js";
import {
  compileSequence, evaluateSequence, frameToSVG, sequenceAudio,
  type LipsyncDoc, type SceneDoc, type SequenceDoc, type ToonDoc,
} from "@anime-studio/core";
import { prepareScene } from "@anime-studio/rigid";
import { mixAudio, writeWav } from "@anime-studio/cli";

const W = 1080;
const H = 1920;

// ------------------------------------------------------------------ worker
if (!isMainThread) {
  const { scenes } = workerData as { scenes: string };
  // each worker compiles its own copy: CompiledScene holds functions, it cannot be structured-cloned
  const { seq } = await buildSequence();
  parentPort!.on("message", ({ i, t }: { i: number; t: number }) => {
    const svg = frameToSVG(evaluateSequence(seq, t));
    const png = new Resvg(svg, {
      fitTo: { mode: "width", value: W },
      font: { loadSystemFonts: true },
    }).render();
    // resvg gives premultiplied RGBA; ffmpeg wants straight RGBA — it is opaque here (a full-frame
    // background layer), so the two are the same.
    const px = png.pixels;
    // copy into a fresh ArrayBuffer: resvg may hand back a SharedArrayBuffer, which cannot be
    // transferred
    const out = new Uint8Array(px.byteLength);
    out.set(px);
    parentPort!.postMessage({ i, buf: out }, [out.buffer]);
  });
  parentPort!.postMessage({ ready: true });
} else {
  await main();
}

// ------------------------------------------------------------------ build
async function buildSequence() {
  const seqDoc = JSON.parse(readFileSync("scenes/film.sequence.json", "utf8")) as SequenceDoc;

  const characters: Record<string, ToonDoc> = {};
  for (const id of ["raka", "bima", "dimas", "arya", "sinta", "nadia", "laras"]) {
    characters[id] = JSON.parse(readFileSync(`characters/${id}.toon.json`, "utf8"));
  }

  const lipsync: Record<string, LipsyncDoc> = {};
  const timing = JSON.parse(readFileSync("audio/timing.json", "utf8")) as {
    scenes: { sentences: { id: string }[] }[];
  };
  for (const s of timing.scenes) {
    for (const x of s.sentences) {
      lipsync[x.id] = JSON.parse(readFileSync(`audio/seg/${x.id}.cues.json`, "utf8"));
    }
  }

  const prepared: Record<string, unknown> = {};
  for (const id of Object.keys(seqDoc.scenes)) {
    const doc = JSON.parse(readFileSync(`scenes/${id}.scene.json`, "utf8")) as SceneDoc;
    prepared[id] = await prepareScene(doc, { characters, lipsync });
  }

  const seq = compileSequence(seqDoc, { scenes: prepared } as never);
  return { seq, seqDoc, characters, lipsync };
}

// ------------------------------------------------------------------ main
async function main() {
  const arg = (name: string, dflt?: string) => {
    const i = process.argv.indexOf(`--${name}`);
    return i > 0 ? process.argv[i + 1] : dflt;
  };

  const out = arg("out", "out/film.mp4")!;
  const fps = Number(arg("fps", "30"));
  const onlyFrames = arg("frames") ? Number(arg("frames")) : undefined;
  mkdirSync(dirname(out) ?? ".", { recursive: true });

  const { seq } = await buildSequence();
  const from = Number(arg("from", "0"));
  const to = Math.min(Number(arg("to", String(seq.duration))), seq.duration);
  const duration = to - from;
  const total = onlyFrames ?? Math.ceil(duration * fps);
  const workers = Math.max(1, Math.min(Number(arg("workers", "0")) || availableParallelism() - 1, 8));

  console.log(`sequence ${seq.duration.toFixed(2)}s  rendering ${from}-${to}s  ` +
    `${total} frames at ${fps} fps  ${W}x${H}  workers ${workers}`);

  // ---- audio (before the video, so a silent mix fails fast)
  const wav = out.replace(/\.mp4$/, "") + "-audio.wav";
  const events = sequenceAudio(seq).map((e) => ({
    ...e,
    src: e.src.startsWith("../") ? e.src.slice(3) : e.src,
  }));
  const samples = await mixAudio(events as never, to, from);
  writeWav(wav, samples);
  console.log(`audio: ${events.length} events -> ${wav}`);

  // ---- video: ffmpeg reads raw RGBA from stdin
  const ff = spawn("ffmpeg", [
    "-y", "-hide_banner", "-loglevel", "error",
    "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-framerate", String(fps),
    "-i", "pipe:0",
    "-i", wav,
    "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16",
    "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.2",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
    "-shortest", "-movflags", "+faststart",
    out,
  ], { stdio: ["pipe", "inherit", "inherit"] });

  const done = new Promise<void>((res, rej) => {
    ff.on("error", rej);
    ff.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`))));
  });

  // ---- worker pool, frames written in order
  const pool = Array.from({ length: workers }, () =>
    new Worker(new URL(import.meta.url), { workerData: { scenes: "scenes" } }));
  await Promise.all(pool.map((w) => new Promise<void>((res) => {
    w.once("message", (m: { ready?: boolean }) => m.ready && res());
  })));

  const ready = new Map<number, Buffer>();
  let next = 0;         // next frame to write out
  let dispatched = 0;   // next frame to hand to a worker
  const inFlight = new Map<number, Worker>();  // worker -> frame it holds
  const free: Worker[] = [...pool];
  const t0 = Date.now();

  const flush = async () => {
    while (ready.has(next)) {
      const buf = ready.get(next)!;
      ready.delete(next);
      next++;
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
      if (next % 60 === 0 || next === total) {
        const el = (Date.now() - t0) / 1000;
        const rate = next / el;
        console.log(`  ${next}/${total}  ${el.toFixed(1)}s elapsed  ` +
          `~${((total - next) / rate).toFixed(0)}s left`);
      }
    }
  };

  await new Promise<void>((resolve, reject) => {
    const pump = () => {
      while (free.length && dispatched < total) {
        const w = free.pop()!;
        const i = dispatched++;
        inFlight.set(i, w);
        w.postMessage({ i, t: from + i / fps });
      }
      if (next >= total) resolve();
    };
    for (const w of pool) {
      w.on("message", async (m: { i: number; buf: Buffer }) => {
        ready.set(m.i, m.buf);
        inFlight.delete(m.i);
        free.push(w);
        try {
          await flush();
        } catch (e) { reject(e); return; }
        pump();
      });
      w.on("error", reject);
    }
    pump();
  });

  await Promise.all(pool.map((w) => w.terminate()));
  ff.stdin.end();
  await done;

  const size = readFileSync(out).length;
  console.log(`\nwrote ${out}  ${(size / 1e6).toFixed(1)} MB  ` +
    `${((Date.now() - t0) / 1000).toFixed(0)}s render time`);
}
