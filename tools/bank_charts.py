"""Create display-only, non-invertible spectrogram thumbnails from evaluation files."""

from field_audio import reference, read, rate
from pathlib import Path
from multiprocessing import Pool
import sys, csv
from scipy.signal import stft
from PIL import Image
import numpy as np
from matplotlib import colormaps


def chart(job):
    row, root, old, new, out = job
    name = row["id"]
    xs = [
        reference(row["reference"], root),
        read(new / (name + ".wav")),
        read(old / (name + ".wav")),
    ]
    duration = max(map(len, xs)) / rate
    result = []
    for x in xs:
        x = x - x.mean()
        x = x * 0.08 / np.sqrt(np.mean(x * x))
        f, t, z = stft(x, rate, nperseg=640, noverlap=580, nfft=1024)
        db = 20 * np.log10(abs(z[f <= 8000]) + 1e-10)
        img = Image.fromarray(np.uint8(1 + 62 * np.clip((db[::-1] + 78) / 56, 0, 1)))
        result.append(
            np.array(
                img.resize(
                    (max(1, round(300 * len(x) / rate / duration)), 88),
                    Image.Resampling.BILINEAR,
                )
            )
        )
    data = np.zeros((3 * 90, 300), np.uint8)
    for j, a in enumerate(result):
        data[j * 90 : j * 90 + 88, : a.shape[1]] = a
    img = Image.fromarray(data)
    palette = np.uint8(255 * colormaps["magma"](np.linspace(0, 1, 64))[:, :3])
    palette[0] = [220, 226, 225]
    img.putpalette(palette.tobytes())
    img.save(out / (name + ".png"))
    return round(duration, 3)


if __name__ == "__main__":
    root, old, new, out = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    with open("reports/vocal.csv") as f:
        rows = list(csv.DictReader(f))
    with Pool(3) as pool:
        times = pool.map(chart, [(r, root, old, new, out) for r in rows], chunksize=5)
    (out / "time.txt").write_text("\n".join(map(str, times)))
