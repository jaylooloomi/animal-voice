"""Offline only. Arguments: reference root, baseline WAV directory, revised WAV directory,
optional seed-42 baseline directory to keep reference selection fixed."""
import sys, csv, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import find_peaks, resample_poly

root, base, revised = map(Path, sys.argv[1:4])
anchor = Path(sys.argv[4]) if len(sys.argv)>4 else base
rate = 22050
bands = np.geomspace(70, 10000, 31)
window = np.hanning(512)

def read(path):
    if path.suffix == '.wav':
        sr, x = wavfile.read(path)
        return resample_poly(x.astype(float), rate, sr) if sr != rate else x.astype(float)
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(path),
        '-ac','1','-ar',str(rate),'-f','f32le','-']), '<f4')

def features(x):
    frames = np.lib.stride_tricks.sliding_window_view(x,512)[::110]
    power = abs(np.fft.rfft(frames*window))**2
    spec = np.histogram(np.fft.rfftfreq(512,1/rate), bands, weights=power.sum(0))[0]
    env = np.sqrt(power[:,2:].sum(1))
    env = np.interp(np.linspace(0,len(env)-1,32),np.arange(len(env)),env)
    return np.sqrt(spec/spec.sum()), env/np.linalg.norm(env), np.log(len(x)/rate)

def distance(a,b):
    return np.array([np.linalg.norm(a[0]-b[0]),np.linalg.norm(a[1]-b[1]),abs(a[2]-b[2])])

def loss(d):
    return d[0]+.46*d[1]+.21*d[2]

pool = {k:{} for k in ['feline','avian','java','budgie','cockatiel','purr']}
for line in Path('legacy/data/catalog.txt').read_text().splitlines():
    name, ms, _, _, _, file, start = line.split()
    if '161303' in file: continue
    i = int(start)*110
    x = read(root/'ref'/file)
    pool['feline' if name.startswith('cat') else 'avian'][file+'@'+start+'h'] = features(x[i:i+round(float(ms)*22.05)])
for group,file in [('java','Java.mp3'),('budgie','MelXC688909.mp3'),('budgie','MelXC707108.mp3'),
                   ('cockatiel','Nymphicus_hollandicus_call.ogg'),('purr','Purr.ogg')]:
    x = read(root/'real'/file)
    energy = np.mean(x[:len(x)//220*220].reshape(-1,220)**2,axis=1)
    for peak in find_peaks(energy,distance=22,height=energy.max()*.04)[0][:45]:
        for size in ([2.5] if group=='purr' else [.24,.48,.8,1.24]):
            n = round(rate*size)
            i = max(0,min(len(x)-n,peak*220-n//3))
            pool[group][f'{file}@{i}+{n}'] = features(x[i:i+n])

def target(name,old):
    family, num = name[:-2], int(name[-2:])-1
    if family in ('dog','guinea','capy'):
        slot = 2 if family=='guinea' and num//5==8 else num//5
        file = f'{family}{slot}.wav'
        return file, features(read(root/'ref30'/file))
    if family=='parrot': family = 'budgie' if num<25 else 'cockatiel'
    if family=='feline' and num//5==8: family='purr'
    return min(pool[family].items(),key=lambda p:loss(distance(old,p[1])))

families = 'feline avian dog java capy parrot guinea'.split()
names = [f'{group}{i:02}' for group in families for i in range(1,51)]
def measure(folder,name):
    return features(read(folder/(name+'.wav')))

rows = []
for name in names:
    old = measure(base,name)
    source, ref = target(name,old if base==anchor else measure(anchor,name))
    before = distance(old,ref)
    after = distance(measure(revised,name),ref)
    rows.append([name,source,*before,*after,loss(before),loss(after)])
if len(rows) != 350 or not np.isfinite([row[2:] for row in rows]).all():
    raise ValueError("Incomplete or invalid comparison")
with open(sys.argv[5] if len(sys.argv)>5 else "reports/acoustics.csv","w") as f:
    writer = csv.writer(f,lineterminator='\n')
    writer.writerow('preset,reference,spectrum_old,envelope_old,duration_old,spectrum_new,envelope_new,duration_new,error_old,error_new'.split(','))
    for row in rows:
        writer.writerow(row[:2]+list(np.round(row[2:],6)))
