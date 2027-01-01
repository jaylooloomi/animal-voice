"""Run after ./voice all. Optional argument: ESC-50 audio directory."""
from analyze import RATE, HOP, spectrum
import sys, hashlib
import numpy as np
from scipy.io import wavfile
from pathlib import Path

def similarity(a,b):
    return np.sum(a*b)/(np.linalg.norm(a)*np.linalg.norm(b))

seen=set()
for group in ('cat','bird'):
    metrics=[]
    for i in range(1,51):
        name=f'{group}{i:02}'
        rate,y=wavfile.read(f'sounds/{name}.wav')
        assert rate==RATE and y.ndim==1 and y.dtype==np.int16
        assert max(abs(y.astype(float)))==12000 and y[0]==0 and abs(int(y[-1]))<150
        seen.add(hashlib.sha256(y.tobytes()).digest())
        if len(sys.argv)==1: continue
        row=next(r.split() for r in Path('legacy/data/catalog.txt').read_text().splitlines() if r.startswith(name+' '))
        x=wavfile.read(Path(sys.argv[1])/row[5])[1]
        start=int(row[6])*HOP
        x=x[start:start+len(y)-2*HOP+1024]
        a=abs(spectrum(x))
        b=abs(spectrum(np.pad(y,512-HOP)))
        band=slice(10 if group=='cat' else 60,430)
        a,b=a[:,band],b[:,band]
        metrics.append([similarity(a,b),similarity(np.linalg.norm(a,axis=1),np.linalg.norm(b,axis=1))])
    if metrics:
        print(group,'spectral / envelope cosine, median',np.median(metrics,axis=0),'min',np.min(metrics,axis=0))
        assert np.min(metrics)>.7
assert len(seen)==100
print('100 unique PCM files passed')
