/**
 * The cast for "DIA NGGAK PERNAH CHAT DULUAN" — seven original cartoon humans built with
 * `cartoonCharacter(look, { style: "anime" })` from @anime-studio/kit.
 *
 * Design rules from skills/animestudio-characters/SKILL.md §3:
 *  - silhouette first: no two characters share build + hair outline
 *  - one dominant hue each, spread round the colour wheel, value contrast top vs bottom
 *  - one signature detail each (glasses, cap, earrings, watch) that survives a back view
 *  - the pairs that share scenes differ most (raka/nadia, arya/laras, bima/sinta)
 *
 * Run: npx tsx characters.ts   (writes characters/<id>.toon.json)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type ToonDoc, parseToon } from "@anime-studio/core";
import { type CartoonLook, cartoonCharacter, cartoonInfo } from "@anime-studio/kit";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "characters");
mkdirSync(out, { recursive: true });

export const LOOKS: Record<string, CartoonLook> = {
  // ---- male leads ---------------------------------------------------------
  // Raka: tall teen, short spiky dark hair, teal jacket over a cream shirt, backpack + watch.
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
  // Bima: broader, heavier, warm brown mullet, burnt-orange hoodie, glasses. Signature: glasses.
  bima: {
    name: "Bima",
    build: "man",
    heavy: 0.42,
    limbs: "thick",
    skin: "#c98d5f",
    hair: "mullet",
    hairColor: "#4a2c1b",
    eyeColor: "#6b4423",
    top: "cardigan",
    topColor: "#f5e7cf",
    top2: "#c4632b",
    bottom: "pants",
    bottomColor: "#4d4436",
    shoes: "canvas",
    shoeColor: "#2f2a24",
    jaw: "chubby",
    nose: "wide",
    stubble: true,
    glasses: true,
  },
  // Dimas: slim teen, long curtains fringe, maroon polo, sand trousers. Signature: a flat cap.
  dimas: {
    name: "Dimas",
    build: "teen",
    tall: 1.02,
    skin: "#f0c49c",
    hair: "curtains",
    hairColor: "#141018",
    eyeColor: "#3f2a55",
    top: "polo",
    topColor: "#8d2f4a",
    top2: "#f0e3cf",
    bottom: "pants",
    bottomColor: "#a89272",
    shoes: "canvas",
    shoeColor: "#efe7d8",
    jaw: "pointy",
    nose: "long",
    hat: "flatCap",
    hatColor: "#4a4a52",
  },
  // Arya: tall adult, buzz cut, blue shirt with a dark vest, grey trousers. Signature: sunglasses.
  arya: {
    name: "Arya",
    build: "man",
    tall: 1.06,
    skin: "#d9a074",
    hair: "buzz",
    hairColor: "#2b2b2b",
    eyeColor: "#2f4a6b",
    top: "shirt",
    topColor: "#4a7fb5",
    top2: "#2c3f5c",
    bottom: "pants",
    bottomColor: "#6b6f78",
    shoes: "dress",
    shoeColor: "#2a2622",
    jaw: "square",
    nose: "button",
    glasses: "sun",
    watch: "#8a8f98",
    tie: "#c9b48a",
  },

  // ---- female leads -------------------------------------------------------
  // Sinta: warm mustard blouse + teal long skirt, long dark hair. Signature: pearls.
  sinta: {
    name: "Sinta",
    build: "woman",
    tall: 1.03,
    skin: "#e6b58c",
    hair: "animeLong",
    hairColor: "#3a1f18",
    eyeColor: "#7a4a2a",
    top: "blouse",
    topColor: "#e0a63c",
    bottom: "longSkirt",
    bottomColor: "#245a58",
    shoes: "heels",
    shoeColor: "#8c5a3a",
    jaw: "round",
    nose: "button",
    earrings: true,
    necklace: { kind: "pearls", color: "#f4efe4" },
    lipstick: "#b8343c",
  },
  // Nadia: shorter, hair in a high bun, green cardigan over white tee, jeans. Signature: bun.
  nadia: {
    name: "Nadia",
    build: "woman",
    tall: 0.95,
    skin: "#f3cfae",
    hair: "bun",
    hairColor: "#241a2e",
    eyeColor: "#3d7a5c",
    top: "cardigan",
    topColor: "#fbfaf6",
    top2: "#5c8f5a",
    bottom: "pants",
    bottomColor: "#38506b",
    shoes: "sneakers",
    shoeColor: "#e8e3d6",
    jaw: "pointy",
    nose: "button",
    earrings: true,
    lipstick: "#a8434f",
  },
  // Laras: teen, twin tails with red ties, white tee + denim shorts. Signature: twintails.
  laras: {
    name: "Laras",
    build: "teen",
    female: true,
    tall: 0.93,
    skin: "#f7d7bb",
    hair: "animeTwintails",
    hairColor: "#7a3b2a",
    accent: "#d24a3f",
    eyeColor: "#2f6f8f",
    top: "tee",
    topColor: "#f7f4ec",
    bottom: "shorts",
    bottomColor: "#4a6f9c",
    shoes: "canvas",
    shoeColor: "#d94f3d",
    jaw: "round",
    nose: "button",
    freckles: true,
  },
};

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [id, look] of Object.entries(LOOKS)) {
    const doc: ToonDoc = parseToon(cartoonCharacter(look, { style: "anime" }));
    writeFileSync(join(out, `${id}.toon.json`), JSON.stringify(doc, null, 2) + "\n");
    const info = cartoonInfo(doc, look, { style: "anime" });
    const issues = (doc.meta as { anatomyIssues?: unknown[] }).anatomyIssues ?? [];
    console.log(
      `${id.padEnd(6)} h ${info.height.toFixed(0).padStart(4)}  ` +
        `extent ${info.extent.front.toFixed(0)}/${info.extent.back.toFixed(0)}  ` +
        `clips ${Object.keys(doc.clips ?? {}).length}  issues ${issues.length}`,
    );
    if (issues.length) console.log("   ", JSON.stringify(issues));
  }
}
