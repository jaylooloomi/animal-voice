"""Offline extraction from ESC-50 audio/ directory. Requires numpy and scipy."""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import find_peaks
from scipy.ndimage import gaussian_filter1d

RATE, HOP = 44100, 220

def spectrum(x):
    frames = np.lib.stride_tricks.sliding_window_view(x,1024)[::HOP]
    return np.fft.rfft(frames*np.hanning(1024),2048)

def candidates(path, cat):
    rate, x = wavfile.read(path)
    assert rate == RATE
    spec = spectrum(x)
    s = abs(spec)
    s[:, :10 if cat else 60] = 0
    s[:, 430:] = 0
    power = np.linalg.norm(s,axis=1)
    env = gaussian_filter1d(power,6)
    peaks = find_peaks(env, distance=85, prominence=env.max()*.12)[0]
    end = 0
    for i,p in enumerate(peaks):
        if p < end: continue
        a=b=p
        while a>end and env[a]>env[p]*.12 and p-a<120: a-=1
        while b<len(env)-1 and env[b]>env[p]*.12 and b-p<180: b+=1
        if b-a < (45 if cat else 22): continue
        a=max(end,a-6)
        b=min(len(env),b+7)
        end=b
        block=s[a:b]
        freq=block.argmax(axis=1)*RATE/2048
        main=np.median(freq[env[a:b]>env[p]*.5])
        if not (250<main<2200 if cat else 1550<main<8500): continue
        tonal=np.sum(block.max(axis=1)**2)/np.sum(block**2)
        score=tonal*(env[p]/env.max())**.35*min(1,(b-a)/90)
        yield score,path.name,a,b,int(main),spec[a:b]*(block>0)

def encode(block):
    for frame in block/abs(block).max():
        row=abs(frame)
        bins=find_peaks(row,height=.006)[0]
        top=sorted(bins,key=lambda k:-row[k])[:18]
        pairs=[]
        for k in top:
            l,m,r=np.log(row[k-1:k+2]+1e-12)
            delta=.5*(l-r)/(l-2*m+r)
            pairs.extend([round((k+delta)*RATE/2048),round(row[k]*10000),round(1000*np.angle(frame[k]*1j**int(k)))])
        yield ' '.join(map(str,[len(top)]+pairs))

if __name__=='__main__':
    with open('legacy/models/voices.txt','w') as out:
        for group,tag in [('cat',5),('bird',14)]:
            pool=[]
            for path in sorted(Path(sys.argv[1]).glob(f'*-{tag}.wav')):
                if "-161303-" in path.name: continue  # credited as fake cat
                pool.extend(sorted(candidates(path,group=='cat'),reverse=True)[:4])
            print(group,len(pool))
            assert len(pool)>=50
            for i,(_,name,a,b,hz,block) in enumerate(sorted(pool,reverse=True)[:50],1):
                print(f'{group}{i:02}',name,a,b-a,hz,file=out)
                print(*encode(block),sep='\n',file=out)
