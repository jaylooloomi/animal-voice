"""Run with a synth executable. Requires only the Python standard library."""
import array
import hashlib
import math
from pathlib import Path
import subprocess
import sys
import tempfile
import wave

exe = Path(sys.argv[1]).resolve()
expected = {f'{kind}{i:02}' for i in range(1,51) for kind in ('avian','feline','dog','java','capy','parrot','guinea')}


def render(root):
    subprocess.run([exe,'all','--match','--breath','.17','--seed','107'],cwd=root,
                   stdout=subprocess.DEVNULL,check=True)
    results = {}
    for path in (root/'exports').glob('*.wav'):
        with wave.open(str(path)) as f:
            assert f.getnchannels()==1 and f.getframerate()==44100 and f.getsampwidth()==2
            samples=array.array('h',f.readframes(f.getnframes()))
            if sys.byteorder=='big':
                samples.byteswap()
        assert samples[0]==samples[-1]==0
        peak=max(map(abs,samples))
        assert 1000<peak<27000
        assert math.sqrt(sum(s*s for s in samples)/len(samples))>300
        results[path.stem]=hashlib.sha256(path.read_bytes()).digest()
    assert set(results)==expected and len(set(results.values()))==350
    return results


with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    original=render(root)
    # Invalid sentinel files must have no influence on the asset-free build.
    (root / 'legacy/models').mkdir(parents=True)
    for name in ('legacy/models/voices.txt','legacy/models/detail.txt'):
        (root/name).write_text('invalid')
    assert original==render(root)
    print('PASS: 350 unique calls, no recorded bank needed, deterministic output')
