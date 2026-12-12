/**
 * Builds the animeStudio documents for the PDKT demo "DIA NGGAK PERNAH CHAT DULUAN".
 *
 *  - characters/raka.toon.json  (male, custom look, anime register "tv")
 *  - characters/naya.toon.json  (female, custom look, anime register "tv")
 *
 * Run: npx tsx build.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type ToonDoc, parseToon } from "@anime-studio/core";
import { type CartoonLook, cartoonCharacter, cartoonInfo } from "@anime-studio/kit";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "characters");
mkdirSync(out, { recursive: true });

const write = (path: string, data: unknown) => {
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
  console.log("wrote", path);
};

// --- Cast design -------------------------------------------------------------
// Silhouette contrast: Raka is tall with short spiky hair and a boxy jacket;
// Naya is shorter with a high ponytail and a light blouse + skirt.
// One dominant hue each: Raka teal/cream, Naya coral/plum.

export const LOOKS: Record<string, CartoonLook> = {
  raka: {
    name: "Raka",
    build: "teen",
    tall: 1.08,
    skin: "#e8b48c",
    hair: "animeSpiky",
    hairColor: "#232135",
    eyeColor: "#3f6fa8",
    top: "jacket",
    topColor: "#fdf6e8",
    top2: "#2f6f7a",
    bottom: "pants",
    bottomColor: "#2b3a4a",
    shoes: "sneakers",
    shoeColor: "#f2f2f2",
    socks: "#ffffff",
    jaw: "square",
    nose: "button",
    watch: "#3d4a5c",
    backpack: { shape: "pack", color: "#3d4a5c", trim: "#e8e2d4" },
  },
  naya: {
    name: "Naya",
    build: "teen",
    female: true,
    tall: 0.97,
    skin: "#f3cfae",
    hair: "animePonytail",
    hairColor: "#5b2f2a",
    eyeColor: "#7a4a8f",
    top: "blouse",
    topColor: "#f7a08a",
    bottom: "skirt",
    bottomColor: "#4a3358",
    shoes: "dress",
    shoeColor: "#8c3a4a",
    jaw: "pointy",
    nose: "button",
    earrings: true,
    lipstick: "#b8343c",
    hairLine: true,
  },
};

const docs: Record<string, ToonDoc> = {};
for (const [id, look] of Object.entries(LOOKS)) {
  const doc = parseToon(cartoonCharacter(look, { style: "anime" }));
  docs[id] = doc;
  write(join(out, `${id}.toon.json`), doc);
  const info = cartoonInfo(doc, look, { style: "anime" });
  const issues = (doc.meta as { anatomyIssues?: unknown[] }).anatomyIssues ?? [];
  console.log(
    `${id.padEnd(5)} height ${info.height.toFixed(0).padStart(4)}  extent ${info.extent.front.toFixed(0)}/${info.extent.back.toFixed(0)}  ` +
      `arm ${JSON.stringify(info.armLength)}  anatomy issues ${issues.length}`,
  );
  if (issues.length) console.log("   ", JSON.stringify(issues));
}
