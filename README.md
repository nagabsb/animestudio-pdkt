# animeStudio — "DIA NGGAK PERNAH CHAT DULUAN — ITU BUKAN TANDA NGGAK MINAT"

A 63-second vertical (1080×1920, 30 fps) cartoon built with
[animeStudio](https://github.com/denerFernandes/animeStudio) v0.6.2 — **not** stick-kacang.
The script is the owner's `naskah.md` verbatim, in 8 segments (hook → gejala → janji → alat →
cara baca → larangan → insight → CTA).

Rendered in GitHub Actions only (`render-animestudio.yml`); never on the production host.

## Cast — 7 custom cartoon humans

Built by `characters.ts` with `cartoonCharacter(look, { style: "anime" })` from `@anime-studio/kit`
(2.5D rigs: 12 drawn views, 48 clips, IK, springs). Zero anatomy issues.

| id | look | signature |
|---|---|---|
| `raka` | teen boy, `animeSpiky` hair, teal jacket + cream shirt, backpack, watch | spiky silhouette |
| `bima` | man, heavier, brown `mullet`, burnt-orange cardigan | glasses |
| `dimas` | teen, `curtains` fringe, maroon polo, sand trousers | flat cap |
| `arya` | man, `buzz` cut, blue shirt, grey trousers | sunglasses |
| `sinta` | woman, `animeLong` hair, mustard blouse + teal long skirt | pearls |
| `nadia` | woman, hair `bun`, green cardigan + jeans | the bun |
| `laras` | teen girl, `animeTwintails`, white tee + denim shorts | red twin ties |

`npx tsx lineup.ts` writes `out/lineup.png` (front / profile / face for all seven).

## Sets — bright daylight only

`sets.ts` draws six locations as SVG layers (skills/animestudio-sets), all daylight per the
brief's `catatan_visual`:

| set | used in |
|---|---|
| `kamar` — bedroom, window + sunbeam, bed | s1 (hook), s7 (insight) |
| `kafe` — café, shopfront window, table with an empty chair | s2 (gejala) |
| `cermin` — bathroom, mirror, sink, tiles | s3 (janji), s8 (CTA) |
| `taman` — park, treeline, bench, path | s4 (alat) |
| `halte` — bus stop, shelter, sign, road | s5 (cara baca) |
| `atap` — rooftop, golden hour skyline | s6 (larangan) |

## Layout (profile safe zones)

```
y < 280          Instagram top chrome — nothing important
y 280-1700       stage; actors' feet on FLOOR = 1620
y 1720-1830      subtitles (below the character bodies)
y 1870           watermark nagabook.id
right 230 px     no text
```

Subtitles auto-shrink to stay inside the frame. On-screen text is ≤ 6 words per line; the
`teks_layar` titles from the brief are carried by the end card and the chips, not stacked on top
of the subtitles.

## VO

**Draft VO with arboTTS** (`omar-int8`, CPU, Indonesian) — the ElevenLabs key on this machine is
out of credits (9997 / 10000 used this period), so a paid, tag-aware VO is still pending.
Text is the naskah verbatim with the `[tegas]`-style emotion tags removed (arboTTS would read
them aloud).

- `tts_vo.py` → one WAV per sentence, speed 1.27, `audio/seg/*.wav` + `audio/timing.json`
- `cues.ts` → Rhubarb lip sync per line (`--lang id`), `audio/seg/*.cues.json`
- Durations measured with ffprobe: total **62.97 s**

## Pipeline

```bash
pnpm install
npx tsx characters.ts && npx tsx scenes.ts
npx toon validate scenes/*.scene.json scenes/film.sequence.json
npx tsx stills.ts                     # stills at every beat -> out/film-*.png
npx tsx render.ts --out out/film.mp4  # frames -> resvg -> ffmpeg
```

## Why `render.ts` instead of `toon video`

`toon render` / `toon video` (the CLI's resvg raster path) **panics** on this scene:
`resvg-4b7e4ee ... geom.rs:27 called Option::unwrap() on a None value`, raised by the CLI's own
`guardOpacity` workaround in `@anime-studio/cli/dist/raster.js` with `@resvg/resvg-js` 2.6.2 and
2.7.0-alpha.2. The engine itself is fine — `evaluateScene` + `frameToSVG` produce correct SVG — so
`render.ts` runs the documented by-hand pipeline (rendering.md §2): evaluate → frameToSVG →
resvg → raw RGBA into ffmpeg, with the audio mixed by the engine's own `mixAudio`. Frames are pure
functions of time, so they render in parallel worker threads and are written in order.
