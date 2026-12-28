"""Make a local listening page from the prior reference pairs and fresh solo WAVs.
Usage: python tools/solo_review.py Voice-AB exports Voice-Lab
"""

import sys, base64, io, csv, json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import stft, resample_poly
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.font_manager import FontProperties

pairs, renders, out = map(Path, sys.argv[1:4])
out.mkdir(exist_ok=True, parents=True)
rate = 22050
font = FontProperties(
    fname="/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", size=13
)


def norm(x):
    x = x.astype(float)
    x -= x.mean()
    env = np.sqrt(np.mean(x[: len(x) // 441 * 441].reshape(-1, 441) ** 2, axis=1))
    return x / np.sqrt(np.mean(env[env > 0.12 * env.max()] ** 2))


def encode(x):
    f = io.BytesIO()
    wavfile.write(f, rate, np.round(x * 32767).astype("int16"))
    return f.getvalue()


def uri(blob, kind="audio/wav"):
    return "data:" + kind + ";base64," + base64.b64encode(blob).decode()


def analyze(x):
    f, t, z = stft(x, rate, nperseg=660, noverlap=620, nfft=2048)
    p = abs(z) ** 2
    energy = p.sum(0)
    active = energy > energy.max() * 0.15**2
    v = p[:, active]
    peak = np.median(f[v.argmax(0)])
    center = np.median((v * f[:, None]).sum(0) / v.sum(0))
    # Distribution over relative time and frequency. Keep silence and absolute duration separately.
    loc = np.where(active)[0]
    block = p[:, loc[0] : loc[-1] + 1]
    bands = np.geomspace(70, 10000, 41)
    m = np.array(
        [
            [b[(f >= l) & (f < h)].sum() for l, h in zip(bands, bands[1:])]
            for b in np.array_split(block, 16, axis=1)
        ]
    )
    dist = np.sqrt(m / m.sum())
    return (
        f,
        t,
        z,
        dist,
        [
            round(active.sum() * 40000 / rate),
            round(peak),
            round(center),
            round(100 * p[f > 3000].sum() / p.sum(), 2),
        ],
    )


def plot(name, xs, stats):
    fig, axes = plt.subplots(3, 1, figsize=(9, 7.6), layout="constrained")
    for ax, label, x, (f, t, z, _, vals) in zip(
        axes, ["A   真實錄音", "B   新版 C++", "C   舊版 C++"], xs, stats
    ):
        mask = f < 5550
        im = ax.pcolormesh(
            t,
            f[mask],
            20 * np.log10(abs(z[mask]) + 1e-9),
            shading="auto",
            cmap="magma",
            vmin=-78,
            vmax=-22,
        )
        ax.set(
            xlim=(0, max(map(len, xs)) / rate),
            ylim=(0, 5500),
            facecolor="#e8ecee",
            ylabel="Hz",
        )
        ax.set_title(label, fontproperties=font, loc="left")
        ax.set_title(f"{len(x)/rate:.3f} s", loc="right", fontsize=10)
    axes[-1].set_xlabel("seconds")
    fig.colorbar(
        im,
        ax=axes,
        location="right",
        shrink=0.7,
        aspect=35,
        label="STFT magnitude (dB re 1.0)",
    )
    fig.savefig(out / (name + ".png"), dpi=155)
    fig.savefig("/tmp/" + name + "-preview.png", dpi=68)
    plt.close(fig)


data = []
rows = []
for name, key, n, title in [
    ("meow", "feline05", 20551, "貓咪的喵聲"),
    ("bark", "dog03", 11907, "狗狗的短吠"),
]:
    sr, y = wavfile.read(pairs / (key + ".wav"))
    assert sr == rate and not np.any(y[n : n + 13230])
    sr, x = wavfile.read(renders / (name + ".wav"))
    assert sr == 44100
    xs = [
        norm(v) for v in (y[:n], resample_poly(x.astype(float), 1, 2), y[n + 13230 :])
    ]
    gain = min(0.085, 0.88 / max(max(abs(v)) for v in xs))
    xs = [v * gain for v in xs]
    stats = [analyze(v) for v in xs]
    plot(name, xs, stats)
    values = []
    for tag, v, s in zip(["real", "new", "old"], xs, stats):
        err = round(float(np.linalg.norm(stats[0][3] - s[3]) / np.sqrt(2)), 4)
        values.append(s[4] + [err])
        rows.append([name, tag, *values[-1]])

    def pair(a, b):
        return encode(np.r_[a, np.zeros(13230), b])

    (out / (name + "-AB.wav")).write_bytes(pair(*xs[:2]))
    data.append(
        dict(
            key=key,
            title=title,
            values=values,
            clips=[uri(encode(v)) for v in xs] + [uri(pair(*xs[:2]))],
            image=uri((out / (name + ".png")).read_bytes(), "image/png"),
        )
    )
with open(out / "metrics.csv", "w") as file:
    w = csv.writer(file, lineterminator="\n")
    w.writerow(
        [
            "call",
            "version",
            "active_ms",
            "dominant_Hz",
            "centroid_Hz",
            "above_3k_percent",
            "time_band_distance",
        ]
    )
    w.writerows(rows)
(out / "listen.html").write_text(
    Path("web/solo.template.html")
    .read_text()
    .replace("__DATA__", json.dumps(data, ensure_ascii=False))
)
