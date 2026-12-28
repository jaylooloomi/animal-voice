"""Compare paired renders with fixed references from the calibration report."""

from pathlib import Path
import csv, sys
import numpy as np
from functools import lru_cache
import subprocess
from scipy.io import wavfile
from scipy.signal import resample_poly

root, base, revised = map(Path, sys.argv[1:4])
rate = 22050


def read(path):
    if path.suffix == ".wav":
        sr, x = wavfile.read(path)
        return (
            resample_poly(x.astype(float), rate, sr) if sr != rate else x.astype(float)
        )
    return np.frombuffer(
        subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                str(path),
                "-ac",
                "1",
                "-ar",
                str(rate),
                "-f",
                "f32le",
                "-",
            ]
        ),
        "<f4",
    )


@lru_cache(maxsize=None)
def reference(key):
    if "@" not in key:
        return read(root / "ref30" / key)
    file, loc = key.split("@")
    if loc.endswith("h"):
        start = int(loc[:-1]) * 110
        ms = next(
            l.split()[1]
            for l in Path("catalog.txt").read_text().splitlines()
            if l.split()[5:] == [file, loc[:-1]]
        )
        return read(root / "ref" / file)[start : start + round(float(ms) * 22.05)]
    i, n = map(int, loc.split("+"))
    return read(root / "real" / file)[i : i + n]


def metrics(x):
    x = x - x.mean()
    w = np.lib.stride_tricks.sliding_window_view(x, 660)[::110]
    p = abs(np.fft.rfft(w * np.hanning(660), 1320)) ** 2
    e = np.sqrt(p.sum(1))
    active = e > e.max() * 0.15
    attack = (np.argmax(e > 0.8 * e.max()) - np.argmax(active)) * 110000 / rate
    a = np.fft.irfft(p[active])
    periodic = (a[:, 17:220].max(1) / a[:, 0]).mean()
    q = p / p.sum(1, keepdims=True).clip(min=1e-25)
    flux = np.linalg.norm(np.diff(np.sqrt(q), axis=0), axis=1)
    valid = active[1:] & active[:-1]
    return [
        attack,
        periodic,
        np.mean(flux[valid]) if valid.any() else 0,
        np.median((q[active] * np.arange(q.shape[1])).sum(1) * rate / 1320),
        np.median(p[active].argmax(1) * rate / 1320),
    ]


if sys.argv[4] == "--external":
    used = {
        r["reference"].split("@")[0]
        for r in csv.DictReader(open("reports/acoustics.csv"))
    }
    print("group,file,periodicity,flux,centroid,peak_hz")
    for group, paths in [
        ("dog", (root / "barks").glob("*-0.wav")),
        ("feline", (root / "ref").glob("*-5.wav")),
    ]:
        for path in sorted(paths):
            if path.name in used or "161303" in path.name:
                continue
            print(group, path.name, *np.round(metrics(read(path))[1:], 4), sep=",")
    sys.exit()

with open(sys.argv[4], "w") as out:
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(
        ["id", "reference"]
        + [
            k + "_" + f
            for k in ["real", "old", "new"]
            for f in ["rise_ms", "periodicity", "flux", "centroid", "peak_hz"]
        ]
    )
    for row in csv.DictReader(open("reports/acoustics.csv")):
        key = row["reference"]
        name = row["preset"]
        values = np.array(
            [
                metrics(x)
                for x in [
                    reference(key),
                    read(base / (name + ".wav")),
                    read(revised / (name + ".wav")),
                ]
            ]
        )
        assert np.isfinite(values).all()
        writer.writerow([name, key, *values.round(4).ravel()])
