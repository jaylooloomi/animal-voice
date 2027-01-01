"""Offline rendering regression check. Leaves the user's sounds/ intact."""
import math
import pathlib
import subprocess
import tempfile
import time
import wave
import array
import sys
import statistics

root = pathlib.Path(__file__).resolve().parents[1]
exe = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv)>1 else (root / ('voice.exe' if sys.platform == 'win32' else 'voice')).resolve()
ids = {f'{animal}{i:02}' for animal in ('cat', 'bird') for i in range(1, 51)}


def check(condition, message):
    if not condition:
        raise RuntimeError(message)


def render(directory, pitch):
    start = time.perf_counter()
    subprocess.run([exe, 'all', str(pitch)], cwd=directory, check=True,
                   stdout=subprocess.DEVNULL)
    elapsed = time.perf_counter() - start
    files = sorted((directory / 'sounds').glob('*.wav'))
    check({p.stem for p in files} == ids, 'Unexpected preset list')
    records = {}
    for path in files:
        with wave.open(str(path), 'rb') as wav:
            check((wav.getnchannels(), wav.getsampwidth(), wav.getframerate())
                  == (1, 2, 44100), path.name)
            samples = array.array('h', wav.readframes(wav.getnframes()))
            check(len(samples) == wav.getnframes() > 0, path.name)
        if sys.byteorder == 'big':
            samples.byteswap()
        check(max(map(abs, samples)) == 12000, path.name)
        check(samples[0] == 0 and abs(samples[-1]) < 150, path.name)
        rms = math.sqrt(sum(x*x for x in samples) / len(samples))
        records[path.stem] = len(samples), 20 * math.log10(rms / 32768), samples
    levels = [r[1] for r in records.values()]
    duration = sum(r[0] for r in records.values()) / 44100
    print(f'{pitch:.2f}x | {duration:.2f}s audio in {elapsed:.3f}s | '
          f'RMS dBFS min/median/max {min(levels):.1f} / '
          f'{statistics.median(levels):.1f} / {max(levels):.1f}')
    return records


def main():
    baseline = None
    for pitch in (1, 0.65, 1.5):
        with tempfile.TemporaryDirectory() as tmp:
            directory = pathlib.Path(tmp)
            (directory / 'legacy/models').mkdir(parents=True)
            (directory / 'legacy/models/voices.txt').write_bytes((root / 'legacy/models/voices.txt').read_bytes())
            data = render(directory, pitch)
            if baseline is None:
                baseline = data
                continue
            for name, (length, _, samples) in data.items():
                check(length == baseline[name][0], f'{name} duration changed')
                check(samples != baseline[name][2], f'{name} pitch setting ignored')
    print('PASS: 300 renders')


if __name__ == '__main__':
    main()
