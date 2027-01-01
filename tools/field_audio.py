from pathlib import Path
from functools import lru_cache
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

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
def reference(key, root):
    if "@" not in key:
        return read(root / "ref30" / key)
    file, loc = key.split("@")
    if loc.endswith("h"):
        start = int(loc[:-1]) * 110
        ms = next(
            l.split()[1]
            for l in Path("legacy/data/catalog.txt").read_text().splitlines()
            if l.split()[5:] == [file, loc[:-1]]
        )
        return read(root / "ref" / file)[start : start + round(float(ms) * 22.05)]
    i, n = map(int, loc.split("+"))
    return read(root / "real" / file)[i : i + n]
