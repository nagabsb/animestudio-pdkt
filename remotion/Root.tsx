/**
 * Remotion entry point for the animeStudio PDKT demo.
 *
 * The composition is animeStudio's own `ToonComposition` (@anime-studio/remotion): the scene JSON
 * and the character documents are the same files the `toon` CLI validates and the engine
 * evaluates, so what Remotion renders is what the stills showed.
 *
 * `resolveAudio` is supplied by a wrapper component rather than `defaultProps`, because Remotion
 * serialises props for the CLI renderer and would drop the function.
 *
 * The WAVs are inlined as data URLs instead of served from public/: Remotion's staticFile() 404s
 * for files under public/audio/ in CI (the public dir is not copied into the webpack bundle), and
 * a data URL needs no server at all. `audio.ts` is generated from the real WAVs by build.ts.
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
import { AUDIO } from "../audio/audio";

const scene = sceneDoc as unknown as SceneDoc;
const characters: Record<string, ToonDoc> = {
  raka: rakaDoc as unknown as ToonDoc,
  naya: nayaDoc as unknown as ToonDoc,
};
const lipsync = { l1, l2, l3 } as unknown as Record<string, LipsyncDoc>;

// Scene audio keys are "../audio/l1.wav"; the inlined map is keyed by file name.
const resolveAudio = (src: string) => AUDIO[src.replace(/^.*\//, "")];

const Pdkt = () => (
  <ToonComposition scene={scene} assets={{ characters, lipsync }} resolveAudio={resolveAudio} />
);

export const RemotionRoot = () => (
  <Composition id="Pdkt" component={Pdkt} {...toonMetadata(scene)} />
);
