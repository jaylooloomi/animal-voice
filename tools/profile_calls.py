"""Build calibrated model gains, noise envelopes, and automatic QC records."""
import csv
import json
import sys
import numpy as np
from pathlib import Path
from scipy.io import wavfile
from analyze import RATE, HOP, spectrum


def active_level(samples):
    blocks = np.array_split(samples, np.arange(441, len(samples), 441))
    active = np.concatenate([b for b in blocks if (b*b).mean() > .001 * (samples*samples).max()])
    return np.sqrt(np.mean(active**2))


def profile(folder):
    records = {}
    with open('legacy/models/detail.txt', 'w') as detail, open('reports/review.csv', 'w') as review:
        rows = csv.writer(review, lineterminator='\n')
        rows.writerow(['id','source','start_sample','duration_ms','dominant_hz','active_dbfs',
                       'level_gain','edge_review','background','human_voice','listening'])
        for line in Path('legacy/data/catalog.txt').read_text().splitlines():
            key, ms, _, hz, _, filename, start = line.split()
            start = int(start)*HOP
            y = wavfile.read('sounds/'+key+'.wav')[1].astype(float)/32768
            x = wavfile.read(folder/filename)[1][start:start+len(y)-2*HOP+1024].astype(float)
            original = abs(spectrum(x))
            synth = abs(spectrum(np.pad(y, 512-HOP)))
            lo = 10 if key.startswith('cat') else 60
            # FFT magnitude of a unit cosine at the centre of a Hann bin.
            scale = original[:,lo:430].max()/255.75
            gain = min(.8/y.max(), .8/abs(y.min()), 10**(-24/20)/active_level(y))
            calibration = (synth[:,lo:430]*original[:,lo:430]).sum()/(original[:,lo:430]**2).sum()
            print(key, round(gain*calibration*scale, 7), file=detail)
            residual = np.maximum(0, original-synth/calibration)
            residual[:,:lo] = 0
            bands = [(0,60),(60,170),(170,430)]
            envelope = np.stack([np.linalg.norm(residual[:,a:b],axis=1)
                                 for a,b in bands], axis=1)/(np.sqrt(1024*np.sum(np.hanning(1024)**2))*scale)
            for frame in np.rint(envelope*1e5).astype(int):
                print(*frame, file=detail)
            edges = max(abs(y[:441]).max(),abs(y[-441:]).max()) > .1
            records[key] = round(float(gain), 6)
            rows.writerow([key,filename,start,ms,hz,round(20*np.log10(active_level(y)),3),
                           records[key], 'check' if edges else 'low','pending','pending','pending'])
    Path('legacy/data/levels.js').write_text('const levels='+json.dumps(records, indent=2)+';\n')


if __name__ == '__main__':
    profile(Path(sys.argv[1]))
