import { Config } from "@remotion/cli/config";

// PNG frames: JPEG rings round a cartoon's hard lines and flat colours.
Config.setVideoImageFormat("png");
Config.setCrf(16);
Config.setX264Preset("medium");
Config.setOverwriteOutput(true);

// The scene's audio paths are "../audio/l1.wav" relative to scenes/pdkt.scene.json; Remotion
// serves static files from public/, so the same WAVs live in public/audio/ and resolveAudio in
// remotion/index.ts rewrites the path.
Config.setPublicDir("public");
