"""Compare default renders against locally supplied analysis-only audio.

Pass a reference directory, old pets.js and new pets.js. File stems, in the
order cited in docs/SPECTRUM.md, are rabbit0, hamster0, hamster1, duck1, duck3,
chick0, hedgehog0, hedgehog1, hedgehog2. The suffix can be any FFmpeg format.
"""
import csv
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np


def spectrum(x):
    frames = np.lib.stride_tricks.sliding_window_view(x, 2048)[::480]
    hz = np.fft.rfftfreq(2048, 1 / 48000)
    power = abs(np.fft.rfft(frames * np.hanning(2048))) ** 2
    power[:, (hz < 100) | (hz >= 12000)] = 0
    level = power.sum(1)
    mean = power[level > np.percentile(level, 95) * .1].mean(0)
    if not np.isfinite(mean).all() or not mean.sum():
        raise ValueError("No signal in the analysis band")
    mean /= mean.sum()
    bands = [mean[(hz >= f) & (hz < f * 2)].sum() * 100
             for f in [100, 200, 400, 800, 1600, 3200, 6400]]
    return np.array([hz @ mean, *bands])


def reference(path):
    data = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path),
                                    "-ac", "1", "-ar", "48000", "-f", "f32le", "-"])
    return spectrum(np.frombuffer(data, "<f4"))


def render(path):
    script = """
    const fs=require('fs')
    const voice=new Function(fs.readFileSync(process.argv[1],'utf8')+';return petSamples')()
    for(let i=350;i<600;i++)fs.writeFileSync(process.argv[2]+'/'+i,voice(i))
    """
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["node", "-e", script, path, tmp], check=True)
        return np.array([spectrum(np.fromfile(Path(tmp)/str(i), "<f4"))
                         for i in range(350, 600)]).reshape(5, 50, -1).mean(1)


if __name__ == "__main__":
    root, old, new = sys.argv[1:]
    banks = {"orig": render(old), "new": render(new)}
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["animal", "source", "centroid_hz", "100-200", "200-400",
                     "400-800", "800-1600", "1600-3200", "3200-6400",
                     "6400-12000", "distance_pp"])
    refs = dict(rabbit="0", hamster="01", duck="13", chick="0", hedgehog="012")
    for i, (animal, ids) in enumerate(refs.items()):
        ref = np.mean([reference(next(Path(root).glob(animal+j+".*"))) for j in ids], 0)
        writer.writerow([animal, "reference", *ref.round(3), 0])
        for version, bank in banks.items():
            d = abs(ref[1:] - bank[i, 1:]).sum() / 2
            writer.writerow([animal, version, *bank[i].round(3), round(d, 3)])
