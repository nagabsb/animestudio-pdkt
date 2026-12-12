"""Synthesizes the 3 demo lines with arboTTS (CPU, free) — draft VO.

Usage: /home/ubuntu/.venv-arbotts/bin/python tts.py
Writes audio/l1.wav, l2.wav, l3.wav (22.05 kHz mono).
"""
import sys
import types

# arbotts' package __init__ imports a torch-based clone module we do not need for plain speech.
torch = types.ModuleType("torch")
torch.Tensor = type("Tensor", (), {})
torch.nn = types.SimpleNamespace(Module=object)
sys.modules["torch"] = torch
sys.modules["torch.nn"] = torch.nn
sys.modules["torchaudio"] = types.ModuleType("torchaudio")

from arbotts.synthesizer import ArboTTS  # noqa: E402

LINES = [
    ("l1", "omar-int8", "bimo", "Naya... baca doang. Nggak pernah chat duluan."),
    ("l2", "nina-int8", "sita", "Loh, kamu juga nggak pernah mulai duluan."),
    ("l3", "omar-int8", "bimo", "Ya udah. Aku mulai duluan sekarang."),
]

models = {}
for name, tier, speaker, text in LINES:
    if tier not in models:
        models[tier] = ArboTTS(tier=tier)
    out = f"audio/{name}.wav"
    secs = models[tier].speak(text, out, lang="id", speaker=speaker, speed=0.96)
    print(f"{name}: {secs:.2f}s -> {out}")
