"""VO for "DIA NGGAK PERNAH CHAT DULUAN".

Text is the owner's naskah (brief.json `vo`) verbatim; only the ElevenLabs emotion tags
([tegas], [kesal], …) are removed, because arboTTS would read them aloud.

One WAV per SENTENCE (natural prosody) plus a subtitle track split to <= 6 words per line,
timed inside each sentence by character count. Lip sync cues are made per sentence from the
WAV with `toon lipsync` (Rhubarb, phonetic recogniser for Indonesian).

Usage: env -u PYTHONPATH /home/ubuntu/.venv-dl/bin/python tts_vo.py
Writes audio/seg/<id>.wav and audio/timing.json
"""
import json
import os
import re
import subprocess
import sys
import types

torch = types.ModuleType("torch")
torch.Tensor = type("Tensor", (), {})
torch.nn = types.SimpleNamespace(Module=object)
sys.modules["torch"] = torch
sys.modules["torch.nn"] = torch.nn
sys.modules["torchaudio"] = types.ModuleType("torchaudio")

from arbotts.synthesizer import ArboTTS  # noqa: E402

ROOT = os.path.dirname(os.path.abspath(__file__))
SEG = os.path.join(ROOT, "audio", "seg")
os.makedirs(SEG, exist_ok=True)

SPEED = 1.27
MAX_WORDS = 6
SENT_GAP = 0.22
LINE_GAP = 0.34

SCENES = [
    ("s1", "HOOK", [
        "Dia nggak pernah chat duluan.",
        "Itu bukan tanda dia nggak minat.",
        "Tapi lo udah baca begitu, kan?",
        "Terus lo berhenti mulai."]),
    ("s2", "GEJALA", [
        "Lo yang selalu ngetik duluan.",
        "Lo nanya, udah makan?",
        "Lo cari bahan obrolan tiap malam.",
        "Tapi tiap mau ngajak ketemu, lo mikir: kalau dia beneran minat, dia juga bakal mulai duluan.",
        "Jadi lo diem.",
        "Dan nggak ada yang terjadi."]),
    ("s3", "JANJI", [
        "Masalahnya bukan lo kurang berani.",
        "Lo cuma butuh satu pesan buat tahu dia nunggu atau nggak."]),
    ("s4", "ALAT", [
        "Kirim gini.",
        "Eh, yang lo cerita soal pindah tim itu, jadi lo ambil nggak?",
        "Satu pertanyaan, nyambung ke cerita dia sendiri."]),
    ("s5", "CARA BACA", [
        "Perhatiin jawabannya, ada tiga.",
        "Dia cerita panjang, dia nunggu diobrolin.",
        "Dia jawab iye doang, itu sopan, bukan nunggu.",
        "Dia balik nanya, lo gimana? Itu obrolan dua arah."]),
    ("s6", "LARANGAN", [
        "Dan jangan kirim pesan itu tiap hari.",
        "Kalau dia tetap jawab satu kata, itu jawabannya."]),
    ("s7", "INSIGHT", [
        "Yang nggak minat, bales pendek walau lagi senggang.",
        "Yang minat, nyambung walau lagi sibuk."]),
    ("s8", "CTA", [
        "Follow akun ini kalau lo pengen berhenti nebak-nebak tanda",
        "dan mulai tahu kapan harus lanjut."]),
]


def subtitle_lines(sentence):
    """Split a sentence into on-screen lines of <= MAX_WORDS, at clause boundaries first."""
    parts = [p for p in re.split(r"(?<=[,:?])\s+", sentence.strip()) if p]
    lines = []
    for part in parts:
        words = part.split()
        while len(words) > MAX_WORDS:
            # break at the last stopword before the limit to keep the phrase readable
            cut = MAX_WORDS
            for k in range(MAX_WORDS, 2, -1):
                if words[k - 1].lower() in {"yang", "dan", "itu", "di", "ke", "buat",
                                            "kalau", "sama", "lo", "dia", "atau"}:
                    cut = k
                    break
            lines.append(" ".join(words[:cut]))
            words = words[cut:]
        if words:
            lines.append(" ".join(words))
    # merge a stub line (<3 words) into its neighbour
    merged = []
    for line in lines:
        if merged and len(line.split()) < 3 and len(merged[-1].split()) + len(line.split()) <= MAX_WORDS + 1:
            merged[-1] = merged[-1] + " " + line
        else:
            merged.append(line)
    return merged


def dur(path):
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], text=True).strip())


model = ArboTTS(tier="omar-int8")
manifest = []
for sid, fungsi, sentences in SCENES:
    items = []
    for i, sentence in enumerate(sentences):
        key = f"{sid}_{chr(97 + i)}"
        wav = os.path.join(SEG, key + ".wav")
        model.speak(sentence, wav, lang="id", speaker="bimo", speed=SPEED)
        d = round(dur(wav), 3)
        lines = subtitle_lines(sentence)
        # distribute the sentence's spoken time across its subtitle lines by character count
        total_chars = sum(len(x) for x in lines) or 1
        t = 0.0
        subs = []
        for line in lines:
            share = d * (len(line) / total_chars)
            subs.append({"text": line, "at": round(t, 3), "dur": round(share, 3)})
            t += share
        items.append({"id": key, "text": sentence, "wav": f"audio/seg/{key}.wav",
                      "duration": d, "subs": subs})
        print(f"{key}: {d:5.2f}s  {sentence}")

    t = 0.0
    for it in items:
        it["at"] = round(t, 3)
        t += it["duration"] + SENT_GAP
    span = round(t - SENT_GAP + LINE_GAP, 3)
    manifest.append({"scene": sid, "fungsi": fungsi, "sentences": items, "span": span})
    print(f"  -> {sid} {fungsi}: {len(items)} sentences, span {span:.2f}s\n")

total = sum(m["span"] for m in manifest)
out = {"engine": "arbotTS omar-int8 (draft VO)", "speed": SPEED, "maxWords": MAX_WORDS,
       "sentenceGap": SENT_GAP, "lineGap": LINE_GAP,
       "total": round(total, 3), "scenes": manifest}
with open(os.path.join(ROOT, "audio", "timing.json"), "w") as f:
    json.dump(out, f, indent=2, ensure_ascii=False)
print(f"TOTAL {total:.2f}s, {sum(len(m['sentences']) for m in manifest)} sentences, "
      f"{sum(len(s['subs']) for m in manifest for s in m['sentences'])} subtitle lines")
