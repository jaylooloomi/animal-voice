"""Integration checks for the C++ engine. Run after make, from the repo root."""
from pathlib import Path
import sys
import tempfile
import subprocess
import wave
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from profile_calls import active_level
from scipy.io import wavfile

exe = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path('voice.exe' if Path('voice.exe').exists() else 'voice').resolve()


def run(*args, cwd=None, ok=True):
    p = subprocess.run([exe, *map(str, args)], stdout=subprocess.DEVNULL, cwd=cwd)
    assert (p.returncode == 0) == ok, args


with tempfile.TemporaryDirectory() as directory:
    out = Path(directory)
    run('all', '--match', '--out', out)
    for kind in ['cat', 'bird']:
        db = []
        for file in out.glob(kind+'*.wav'):
            sr, x = wavfile.read(file)
            assert sr == 44100
            db.append(20*np.log10(active_level(x.astype(float)/32768)))
        spread = np.diff(np.percentile(db, [10, 90]))[0]
        print(kind, 'active P90-P10', round(spread, 4), 'dB')
        assert len(db) == 50 and spread < 4
    args = ['bird05', '1.1', '--rate', '48000', '--bits', '24', '--prefix', 'take_',
            '--copies', 3, '--stretch', 1.2, '--formant', 1.1, '--breath', .3,
            '--variation', .4, '--seed', 17, '--out', out]
    run(*args)
    batch = sorted(out.glob('take_*.wav'))
    first = [p.read_bytes() for p in batch]
    assert len(set(first)) == len(batch) == 3
    with wave.open(str(batch[0])) as f, wave.open(str(out/'bird05.wav')) as ref:
        assert f.getsampwidth() == 3 and f.getframerate() == 48000
        assert abs(f.getnframes()-ref.getnframes()*1.2*48000/44100) <= .5
    run(*args)
    assert first == [p.read_bytes() for p in batch]
    for bad in ('nan', '1abc', '-1', '1.501'):
        run('cat01', bad, '--out', out, ok=False)
    # An isolated partial permits absolute pitch checks independent of recordings.
    for hz in (440, 3500):
        frames = [f'1 {hz} 9000 {round(1000*np.angle(np.exp(2j*np.pi*hz*i*220/44100)))}'
                  for i in range(200)]
        (out / 'legacy/models').mkdir(parents=True, exist_ok=True)
        (out/'legacy/models/voices.txt').write_text('cat01 test 0 200 440\n'+'\n'.join(frames)+'\n')
        for pitch in (.65, 1, 1.5):
            run('cat01', pitch, '--stretch', 1.3, '--rate', 48000, cwd=out)
            rate, x = wavfile.read(out/'sounds/cat01.wav')
            dominant = abs(np.fft.rfft(x*np.hanning(len(x)), 262144)).argmax()*rate/262144
            assert abs(1200*np.log2(dominant/(hz*pitch))) < 10
    print('PASS: calibrated export, deterministic variations, pitch and duration')
