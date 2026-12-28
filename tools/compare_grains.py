"""Compare two CLI renders with the input excerpts used by tools/grains.py."""

import csv
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from grains import sets


def describe(path):
    sr, x = wavfile.read(path)
    if sr == 44100:
        assert x[0] == 0 and x[-1] == 0
        x = resample_poly(x.astype(float) / 32768, 1, 2)
    else:
        assert sr == 22050
    assert np.isfinite(x).all() and 0.001 < np.sqrt(np.mean(x * x)) < 1
    frames = np.lib.stride_tricks.sliding_window_view(x, 512)[::110]
    power = np.abs(np.fft.rfft(frames * np.hanning(512))) ** 2
    bands = np.histogram(
        np.fft.rfftfreq(512, 1 / 22050),
        bins=np.geomspace(80, 10500, 33),
        weights=power.sum(axis=0),
    )[0]
    envelope = np.sqrt(power.sum(axis=1))
    smooth = np.convolve(envelope, np.ones(5) / 5, "same")
    trajectory = np.interp(
        np.linspace(0, len(smooth) - 1, 100), np.arange(len(smooth)), smooth
    )
    return np.sqrt(bands / bands.sum()), trajectory / np.linalg.norm(trajectory)


def evaluate(refs, old, new, dest):
    with dest.open("w") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(
            [
                "id",
                "call",
                "input",
                "start_s",
                "end_s",
                "old_spectrum",
                "new_spectrum",
                "old_envelope",
                "new_envelope",
            ]
        )
        for group, items in sets.items():
            for i, (label, source, start, end) in enumerate(items):
                target = describe(refs / f"{group}{i}.wav")
                for j in range(5):
                    id = f"{group}{5*i+j+1:02}"
                    a, b = [describe(folder / (id + ".wav")) for folder in [old, new]]
                    scores = [
                        round(float(v @ t), 5)
                        for v1, v2, t in zip(a, b, target)
                        for v in [v1, v2]
                    ]
                    name = (
                        f"{group}Live{source:02}.mp3"
                        if isinstance(source, int)
                        else source
                    )
                    out.writerow([id, label, name, start, end, *scores])


if __name__ == "__main__":
    evaluate(*map(Path, sys.argv[1:]))
