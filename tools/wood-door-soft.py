"""Render the soft wooden-door cue used at the start of the leaf motion."""
from struct import pack
from math import exp, pi, sin
from pathlib import Path
from random import Random
from wave import open as wave_open

RATE = 24000
DURATION = 0.48
noise = Random(63030)
samples = []
fast, slow = 0.0, 0.0

def envelope(t, start, end):
    if not start <= t <= end:
        return 0.0
    return sin(pi * (t - start) / (end - start)) ** 2

for i in range(round(RATE * DURATION)):
    time = i / RATE
    source = noise.uniform(-1.0, 1.0)
    fast += .28 * (source - fast)
    slow += .045 * (source - slow)
    band = fast - slow
    latch_time = max(0.0, time - .018)
    attack = min(latch_time / .006, 1.0)
    latch = attack * exp(-66 * latch_time) * (.33 * band + .17 * sin(2 * pi * 272 * latch_time))
    wood = .12 * (slow + .29 * band) * envelope(time, .055, .43) * (1.0 + .26 * sin(2 * pi * 10 * time))
    samples.append(latch + wood)

gain = .20 / max(abs(value) for value in samples)
pcm = [round(32767 * gain * value) for value in samples]
target = Path(__file__).resolve().parent.parent / "docs/cozy-model-preview/entry-wood-soft-r30.wav"
with wave_open(str(target), "wb") as output:
    output.setparams((1, 2, RATE, len(pcm), "NONE", "not compressed"))
    output.writeframes(pack(f"<{len(pcm)}h", *pcm))
