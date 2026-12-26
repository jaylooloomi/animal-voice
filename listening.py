"""Build a local, randomized listening session or score exported CSVs."""
import csv
import random
import subprocess
import sys
import tempfile
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from profile_calls import active_level


def prepare(ref, destination, seed):
    rng = random.Random(seed)
    public = destination/'listen'
    public.mkdir(parents=True, exist_ok=False)
    (public/'index.html').write_bytes(Path('listening.html').read_bytes())
    with tempfile.TemporaryDirectory() as tmp, open(destination/'key.csv','w') as key:
        writer = csv.writer(key)
        writer.writerow(['trial','item','id','source','version'])
        bank = list(csv.DictReader(open('review.csv')))
        rng.shuffle(bank)
        trials = []
        for kind in ['cat','bird']:
            distinct = {r['source'].split('-')[1]:r for r in bank if r['id'].startswith(kind)}
            trials.extend(rng.sample(list(distinct.values()),12))
        rng.shuffle(trials)
        exe = Path('voice.exe' if Path('voice.exe').exists() else 'voice').resolve()
        subprocess.run([exe,'all','--out',tmp,'--breath','.25'],check=True,stdout=subprocess.DEVNULL)
        for trial,r in enumerate(trials,1):
            name = r['id']+'.wav'
            baseline = wavfile.read(Path('sounds')/name)[1].astype(float)
            test = wavfile.read(Path(tmp)/name)[1].astype(float)
            full = wavfile.read(ref/r['source'])[1].astype(float)
            start = int(r['start_sample'])+512-220
            raw = full[start:start+len(test)]
            versions = [('baseline',baseline),('candidate',test),('reference',raw),
                        ('anchor',resample_poly(resample_poly(raw,1,12),12,1)[:len(raw)])]
            rng.shuffle(versions)
            for item,(version,x) in zip('ABCD',versions):
                writer.writerow([trial,item,r['id'],r['source'].split('-')[1],version])
                fade = np.linspace(0,1,220)
                x[:220] *= fade
                x[-220:] *= fade[::-1]
                y = x*min(.04/active_level(x),.8/np.max(abs(x)))
                wavfile.write(public/f'{trial}{item}.wav',44100,np.rint(y*32767).astype('int16'))


def score(folders):
    rng = np.random.default_rng(54)
    for kind in ['cat','bird']:
        diffs=[]
        for k,root in enumerate(folders):
            results = {(r['trial'],r['item']):int(r['score']) for r in csv.DictReader(open(root/'ratings.csv'))}
            assert len(results)==96 and all(0<=v<=100 for v in results.values())
            pairs={}
            for r in csv.DictReader(open(root/'key.csv')):
                if r['id'].startswith(kind):
                    pairs.setdefault(r['source'],{})[r['version']]=results[r['trial'],r['item']]
            diffs.extend((k,s,p['candidate']-p['baseline']) for s,p in pairs.items())
        listeners,src,diff=zip(*diffs)
        _,sources=np.unique(src,return_inverse=True)
        n=len(folders)
        m=max(sources)+1
        estimates=[]
        for _ in range(2000):
            a=np.bincount(rng.integers(n,size=n),minlength=n)
            b=np.bincount(rng.integers(m,size=m),minlength=m)
            w=a[list(listeners)]*b[sources]
            if w.sum():
                estimates.append(np.average(diff,weights=w))
        print(kind,n,'sessions; candidate - baseline',np.mean(diff),'95% interval',
              np.percentile(estimates,[2.5,97.5]))


if __name__=='__main__':
    if sys.argv[1]=='score':
        score(list(map(Path,sys.argv[2:])))
    else:
        prepare(Path(sys.argv[1]),Path(sys.argv[2]),int(sys.argv[3]))
