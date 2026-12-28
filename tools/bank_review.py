"""Usage: python tools/bank_review.py REFS OLD42 NEW42 OLD187 NEW187 REPORT"""

import csv, sys
from pathlib import Path
import numpy as np
from scipy.signal import stft
from field_audio import rate, read, reference
from functools import lru_cache
from multiprocessing import Pool


def measure(x):
    x = x - x.mean()
    f, t, z = stft(x, rate, nperseg=660, noverlap=620, nfft=2048)
    p = abs(z) ** 2
    e = p.sum(0)
    mask = e > e.max() * 0.15**2
    ix = np.flatnonzero(mask)
    assert ix.size
    v = p[:, mask]
    bounds = np.searchsorted(f, np.geomspace(70, 10000, 41))
    block = p[:, ix[0] : ix[-1] + 1]
    sums = np.array([b.sum(1) for b in np.array_split(block, 16, axis=1)])
    cells = np.diff(
        np.cumsum(np.pad(sums, ((0, 0), (1, 0))), axis=1)[:, bounds], axis=1
    )
    return np.sqrt(cells / cells.sum()), [
        round(len(ix) * 40000 / rate),
        round(np.median(f[v.argmax(0)])),
        round(np.median((v * f[:, None]).sum(0) / v.sum(0))),
        round(100 * p[f > 3000].sum() / p.sum(), 3),
    ]


@lru_cache(None)
def target(key, root):
    return measure(reference(key, root))


def review(args):
    row, root, dirs = args
    key, name = row["reference"], row["id"]
    dist, values = target(key, root)
    result = [name, key]
    scores = []
    for i, folder in enumerate(dirs):
        mat, measures = measure(read(folder / (name + ".wav")))
        scores.append(round(float(np.linalg.norm(mat - dist) / np.sqrt(2)), 6))
        if i < 2:
            values = values + measures
    return result + scores + values


if __name__ == "__main__":
    root, *dirs, out = map(Path, sys.argv[1:])
    assert len(dirs) == 4
    with open("reports/dynamics.csv") as f:
        rows = list(csv.DictReader(f))
    assert len({r["id"] for r in rows}) == len(rows) == 350
    with Pool(4) as pool:
        results = pool.map(review, [(r, root, dirs) for r in rows], chunksize=5)
    with open(out, "w") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(
            ["id", "reference", "old42", "new42", "old187", "new187"]
            + [
                tag + "_" + field
                for tag in ("real", "old", "new")
                for field in ("active_ms", "dominant_hz", "centroid_hz", "high_pct")
            ]
        )
        w.writerows(results)
