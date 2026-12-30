"""Run from repository root. Reference data are descriptors, never sound sources."""

import csv, subprocess, json, pathlib, hashlib
import numpy as np
from scipy.signal import find_peaks
from scipy.spatial.distance import cdist


def audit(wild=False):
    if wild:
        script = """const fs = require('fs');
        const {render, data, memory} = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('web/wild.wasm'))).exports;
        const animals = 'owl goose rooster frog sheep cow horse pig fox monkey elephant lion'.split(' ');
        for (const [k, animal] of animals.entries()) {
            for (let n=1; n<=50; n++) {
                const count = render(k,n);
                if (!count) throw new Error(animal+n);
                const pcm = Buffer.from(memory.buffer, data(), count * 4);
                console.log(animal + String(n).padStart(2, '0'), pcm.toString('base64'));
            }
        }"""
    else:
        ref = {
            r["id"]
            .replace("feline", "cat")
            .replace("avian", "bird"): float(r["real_centroid_hz"])
            for r in csv.DictReader(open("reports/bank.csv"))
        }
        ref.update(
            {
                r["animal"]: float(r["centroid_hz"])
                for r in csv.DictReader(open("reports/companions-spectrum.csv"))
                if r["source"] == "reference"
            }
        )
        script = """const fs=require('fs');new Function('fs',fs.readFileSync('pets.js','utf8')+
        ';for(const [id,i] of petIndex){let x=petSamples(i);fs.writeSync(1,id+" "+Buffer.from(x.buffer,x.byteOffset,x.byteLength).toString("base64")+String.fromCharCode(10))}')(fs)"""
    import base64

    proc = subprocess.Popen(["node", "-e", script], stdout=subprocess.PIPE)
    rows, features, seen = [], [], set()
    for line in proc.stdout:
        name, data = line.decode().split()
        raw = base64.b64decode(data)
        x = np.frombuffer(raw, "<f4").astype(float)
        digest = hashlib.sha256(raw).hexdigest()
        assert digest not in seen and np.isfinite(x).all()
        seen.add(digest)
        frames = np.lib.stride_tricks.sliding_window_view(
            np.pad(x, (0, max(0, 4096 - len(x)))), 4096
        )[::1024]
        power = np.abs(np.fft.rfft(frames * np.hanning(4096))) ** 2
        f = np.fft.rfftfreq(4096, 1 / 48000)
        spec = power.sum(axis=0)
        peak = power[np.argmax(power.sum(axis=1))]
        peaks = find_peaks(peak, height=peak.max() * 0.02)[0]
        ac = np.fft.irfft(peak)
        lag = find_peaks(ac[:801], height=ac[0] * 0.32)[0]
        lag = lag[lag >= 10]
        pitch = round(48000 / lag[0]) if lag.size else None
        env = np.sqrt(power.sum(axis=1))
        feat = np.array([a.sum() for a in np.array_split(spec[:1024], 128)])
        features.append(
            np.r_[
                np.sqrt(feat / feat.sum()),
                np.interp(
                    np.linspace(0, len(env) - 1, 32),
                    np.arange(len(env)),
                    env / env.max(),
                )
                * 0.25,
            ]
        )
        rows.append(
            dict(
                id=name,
                ms=round(len(x) / 48),
                centroid=round(f @ spec / spec.sum()),
                reference=None if wild else round(ref.get(name, ref.get(name[:-2], 0))),
                pitch=pitch,
                peaks=[round(f[p]) for p in sorted(peaks, key=lambda p: -peak[p])[:5]],
                clip=int(sum(abs(x) >= 1)),
                edge=round(max(abs(x[0]), abs(x[-1])), 6),
                floor=round(
                    20 * np.log10(max(1e-6, np.percentile(env, 10) / env.max()))
                ),
            )
        )
    assert proc.wait() == 0 and len(rows) == 600
    dist = cdist(features, features, "cosine")
    np.fill_diagonal(dist, np.inf)
    for r, d in zip(rows, dist):
        r.update(
            nearest=rows[d.argmin()]["id"], similarity=round(100 * (1 - d.min()), 2)
        )
    path = pathlib.Path(
        "reports/wild-spectral.json" if wild else "reports/spectral.json"
    )
    path.write_text(json.dumps(rows, separators=(",", ":")) + "\n")
    print(
        path,
        len(rows),
        "unique renders",
        sum(r["clip"] for r in rows),
        "clipped samples",
    )


if __name__ == "__main__":
    audit()
    audit(wild=True)
