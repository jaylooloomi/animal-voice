"""Rebuild the field instrument and its assessment targets. Run from repo root."""

from pathlib import Path
from base64 import b64encode
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
from scipy.io.wavfile import write

# Local copies of the three additional Commons recordings (see docs/FIELD.md).
sets = {
    "dog": [
        ("短吠", 1, 1.38, 1.92),
        ("雙吠", 3, 0.13, 1.18),
        ("夜間低吠", 4, 0.13, 1.97),
        ("連吠", 5, 0.18, 2.32),
        ("大型犬低吼", "growl.ogg", 0.02, 2.05),
        ("歌唱犬短嚎", "singing.wav", 0.55, 2.29),
        ("歌唱犬長嚎", "singing.wav", 3.59, 7.95),
        ("高音短吠", 6, 0.14, 0.78),
        ("貴賓犬單吠", 2, 0.08, 0.92),
        ("羅威納犬吠", "rottweiler.oga", 8.29, 9.46),
    ],
    "capy": [
        ("短哨", 1, 0.29, 0.75),
        ("雙哨", 1, 3.52, 4.38),
        ("細啾", 1, 2.27, 2.67),
        ("低鳴", 3, 1.13, 2.22),
        ("警戒短叫", 6, 0.56, 1.24),
        ("低聲連鳴", 3, 0.04, 3.24),
        ("鼻音短鳴", 5, 0.59, 1.41),
        ("索食長哨", 1, 0.92, 2.16),
        ("警戒連聲", 2, 0.39, 1.59),
        ("粗啞短叫", 4, 0.78, 1.52),
    ],
    "guinea": [
        ("長咻", 1, 5.74, 7.38),
        ("短咻", 1, 0.48, 1.32),
        ("低咕嚕", 2, 1.76, 2.55),
        ("碎咕", 2, 3.08, 4.36),
        ("輕哼", 2, 6.17, 7.27),
        ("不安短叫", 6, 0, 0.75),
        ("雙吱", 1, 1.68, 2.68),
        ("警告顫叫", 4, 1.66, 2.68),
        ("牙齒打顫", 5, 1.49, 2.99),
        ("急促啾聲", 3, 1.05, 2.39),
    ],
}
rate = 22050


def extract(path, start, end):
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(path),
            "-ar",
            str(rate),
            "-ac",
            "1",
            "-f",
            "f32le",
            "-",
        ]
    )
    x = np.frombuffer(raw, "<f4")[round(start * rate) : round(end * rate)]
    x = sosfiltfilt(butter(3, 95, fs=rate, btype="highpass", output="sos"), x)
    x /= np.max(abs(x))
    x[:220] *= np.linspace(0, 1, 220)
    x[-550:] *= np.linspace(1, 0, 550)
    return x


if __name__ == "__main__":
    extra, target = map(Path, sys.argv[1:])
    target.mkdir(exist_ok=True)
    with open("src/grains.inc", "w") as out:
        print(
            "// Generated from credited excerpts. See docs/FIELD.md before redistribution.",
            file=out,
        )
        for group, rows in sets.items():
            for i, (name, src, start, end) in enumerate(rows):
                path = (
                    Path(f"sounds/field/{group}Live{src:02}.mp3")
                    if isinstance(src, int)
                    else extra / src
                )
                x = extract(path, start, end)
                write(target / f"{group}{i}.wav", rate, x.astype("f"))
                # Log companding keeps the quiet onset and tail while bounding WASM size.
                packed = np.round(
                    np.sign(x) * np.log1p(255 * abs(x)) * 127 / np.log(256)
                ).astype("i1")
                code = b64encode(packed.tobytes()).decode()
                hz = round(np.argmax(abs(np.fft.rfft(x))) * rate / len(x))
                print('{"%s",%d,' % (name, hz), file=out)
                for k in range(0, len(code), 1024):
                    print('"' + code[k : k + 1024] + '"', file=out)
                print("},", file=out)
