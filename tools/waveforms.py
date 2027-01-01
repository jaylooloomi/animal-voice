"""Generate 52 amplitude peaks per preset for the landing page, using Python 3."""
import array
import json
import sys
import wave
from pathlib import Path


def peaks(path, count=52):
    with wave.open(str(path), 'rb') as audio:
        if audio.getnchannels() != 1 or audio.getsampwidth() != 2:
            raise ValueError(f'{path} must be mono 16-bit PCM')
        samples = array.array('h', audio.readframes(audio.getnframes()))
    if sys.byteorder == 'big':
        samples.byteswap()
    n = len(samples)
    maximum = max(map(abs, samples)) or 1
    levels = []
    for i in range(count):
        section = samples[i*n//count:(i+1)*n//count]
        peak = max(map(abs, section), default=0)
        levels.append(round(100 * peak / maximum))
    return levels


if __name__ == '__main__':
    names = [line.split()[0] for line in Path('legacy/data/catalog.txt').read_text().splitlines()]
    shapes = {name: peaks(Path('sounds') / (name + '.wav')) for name in names}
    Path('legacy/data/waveforms.js').write_text('const waveforms = ' + json.dumps(shapes) + ';\n')
