from pathlib import Path
import numpy as np, subprocess, sys, csv
from scipy.io import wavfile


def features(path):
    if path.suffix == ".wav":
        sr, x = wavfile.read(path)
        assert sr == 44100 and x.ndim == 1
        x = x / 32768.0
    else:
        x = np.frombuffer(
            subprocess.check_output(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-i",
                    str(path),
                    "-t",
                    "45",
                    "-ar",
                    "44100",
                    "-ac",
                    "1",
                    "-f",
                    "f32le",
                    "-",
                ]
            ),
            "<f4",
        )
    f = np.fft.rfftfreq(1024, 1 / 44100)
    mag = abs(
        np.fft.rfft(
            np.lib.stride_tricks.sliding_window_view(x, 1024)[::220] * np.hanning(1024)
        )
    )
    mag[:, f < 100] = 0
    power = (mag**2).sum(axis=1)
    mag = mag[power > power.max() * 0.04]
    assert len(mag), path
    bands = np.array(
        [np.sum(mag[:, (f >= a) & (f < b)] ** 2) for a, b in zip(edges, edges[1:])]
    )
    vec = np.sqrt(bands / bands.sum())
    return (
        vec,
        round(np.median(f[mag.argmax(axis=1)])),
        round(np.median(mag.max(axis=1) ** 2 / (mag**2).sum(axis=1)), 3),
    )


edges = [100, 250, 500, 800, 1200, 1700, 2300, 3000, 4000, 5500, 8000, 12000, 22051]


# Fix the closest reference to the baseline for each preset before evaluating
# the revision. This is an exploratory measure of timbre, not a listening test.
def compare(before, after, target):
    import json

    db = json.loads(Path("reports/references.json").read_text())
    files = sorted(before.glob("*.wav"))
    assert len(files) == 350
    with target.open("w") as output:
        w = csv.writer(output, lineterminator="\n")
        w.writerow(
            [
                "preset",
                "group",
                "reference",
                "before",
                "after",
                "delta",
                "old_peak_Hz",
                "new_peak_Hz",
                "reference_peak_share",
                "old_peak_share",
                "new_peak_share",
            ]
        )
        for path in files:
            name = path.stem
            group = name[:-2]
            if group == "parrot":
                group = "budgie" if int(name[-2:]) <= 25 else "cockatiel"
            x, h, a = features(path)
            y, k, b = features(after / path.name)
            ref = max(db[group], key=lambda key: x @ db[group][key][:-1])
            # Prefer call-specific examples where recordings identify the call.
            if group == "avian" and 11 <= int(name[-2:]) <= 15:
                ref = "1-34495-A-14.wav"
            if name.startswith("feline") and 41 <= int(name[-2:]) <= 45:
                ref = "Purr.ogg"
            if group == "guinea" and int(name[-2:]) <= 10:
                ref = "Guinea_Pig_Feeding_Wheek.ogg"
            if group == "capy" and (int(name[-2:]) <= 15 or 36 <= int(name[-2:]) <= 40):
                ref = "HydXC959839.mp3"
            v = db[group][ref]
            old, new = x @ v[:-1], y @ v[:-1]
            w.writerow(
                [
                    name,
                    group,
                    ref,
                    round(old, 5),
                    round(new, 5),
                    round(new - old, 5),
                    h,
                    k,
                    v[-1],
                    a,
                    b,
                ]
            )


if __name__ == "__main__":
    compare(*map(Path, sys.argv[1:]))
