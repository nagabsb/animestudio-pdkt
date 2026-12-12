/**
 * Remotion entry point for the animeStudio PDKT demo.
 *
 * The composition is animeStudio's own `ToonComposition` (@anime-studio/remotion): the scene JSON
 * and the character documents are the same files the `toon` CLI validates and the engine
 * evaluates, so what Remotion renders is what the stills showed.
 *
 * `resolveAudio` is supplied by a wrapper component rather than `defaultProps`, because Remotion
 * serialises props for the CLI renderer and would drop the function.
 */
import { type LipsyncDoc, type SceneDoc, type ToonDoc } from "@anime-studio/core";
import { ToonComposition, toonMetadata } from "@anime-studio/remotion";
import { Composition } from "remotion";

import nayaDoc from "../characters/naya.toon.json";
import rakaDoc from "../characters/raka.toon.json";
import sceneDoc from "../scenes/pdkt.scene.json";
import l1 from "../audio/l1.cues.json";
import l2 from "../audio/l2.cues.json";
import l3 from "../audio/l3.cues.json";

const scene = sceneDoc as unknown as SceneDoc;
const characters: Record<string, ToonDoc> = {
  raka: rakaDoc as unknown as ToonDoc,
  naya: nayaDoc as unknown as ToonDoc,
};
const lipsync = { l1, l2, l3 } as unknown as Record<string, LipsyncDoc>;

// The scene's audio paths are "../audio/l1.wav" (relative to scenes/pdkt.scene.json). The same
// WAVs are copied to public/audio/, and Remotion's staticFile() wants a public/-relative name.
const resolveAudio = (src: string) => src.replace(/^\.\.\//, "");

const Pdkt = () => (
  <ToonComposition scene={scene} assets={{ characters, lipsync }} resolveAudio={resolveAudio} />
);

export const RemotionRoot = () => (
  <Composition id="Pdkt" component={Pdkt} {...toonMetadata(scene)} />
);
