"""Select one take per call type, favoring contrast and reference proximity."""

import csv, hashlib, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import stft
from scipy.ndimage import gaussian_filter1d

root = Path(sys.argv[1])
rows = list(csv.DictReader(open("reports/vocal.csv")))


def features(name):
    sr, x = wavfile.read(root / (name + ".wav"))
    f, t, z = stft(x.astype(float), sr, nperseg=1024, noverlap=924)
    p = abs(z) ** 2
    e = p.sum(0)
    active = np.flatnonzero(e > e.max() * 0.01)
    frames = p[:, np.linspace(active[0], active[-1], 40).round().astype(int)]
    edges = np.geomspace(60, 11000, 45)
    power = np.array(
        [frames[(f >= a) & (f < b)].sum(0) for a, b in zip(edges, edges[1:])]
    )
    spec = gaussian_filter1d(np.sqrt(power), 0.8, axis=0)
    return spec / np.linalg.norm(spec), hashlib.sha256(x.tobytes()).hexdigest()


pairs = [features(row["id"]) for row in rows]
assert len(set(h for _, h in pairs)) == 350
output = []
for g in range(7):
    base = g * 50
    spec = np.stack([a for a, _ in pairs[base : base + 50]])
    flat = spec.reshape(50, -1)
    sim = flat @ flat.T
    for offset in (1, 2, 3):
        corr = spec[:, offset:].reshape(50, -1) @ spec[:, :-offset].reshape(50, -1).T
        sim = np.maximum(sim, np.maximum(corr, corr.T) * (0.98**offset))
    loss = np.array(
        [(float(r["new42"]) + float(r["new187"])) / 2 for r in rows[base : base + 50]]
    )
    choices = 5 * np.arange(10) + loss.reshape(10, 5).argmin(1)
    anchors = {0: 4, 1: 5, 2: 2}
    if g in anchors:
        choices[anchors[g] // 5] = anchors[g]

    def penalty(ids):
        m = sim[np.ix_(ids, ids)] - np.eye(10)
        return loss[ids].sum() + 2.5 * np.maximum(m - 0.58, 0).sum()

    for _ in range(10):
        prior = choices.copy()
        for j in range(10):
            if g in anchors and j == anchors[g] // 5:
                continue

            def cost(i):
                ids = choices.copy()
                ids[j] = i
                return penalty(ids)

            choices[j] = min(range(j * 5, j * 5 + 5), key=cost)
        if np.array_equal(prior, choices):
            break
    print(g, choices + 1, round((sim[np.ix_(choices, choices)] - np.eye(10)).max(), 3))
    for i in range(50):
        output.append(
            [
                rows[base + i]["id"],
                rows[base + choices[i // 5]]["id"],
                round(sim[i, choices[i // 5]], 4),
                pairs[base + i][1],
            ]
        )
with open("reports/curation.csv", "w") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["preset", "representative", "spectral_similarity", "pcm_sha256"])
    w.writerows(output)
