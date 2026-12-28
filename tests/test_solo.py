"""Compile the C++ synthesizer from code alone and exercise both solo models."""

import hashlib
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import wave
import shutil

with TemporaryDirectory() as tmp:
    folder = Path(tmp)
    for file in [
        "main.cpp",
        "engine.h",
        "articulation.h",
        "vocal.h",
        "procedural.h",
        "meow.h",
        "bark.h",
    ]:
        shutil.copy(Path("src") / file, folder)
    subprocess.run(
        [
            "c++",
            "-Wall",
            "-Wextra",
            "-O3",
            "-std=c++17",
            "-DPROCEDURAL_ONLY",
            "main.cpp",
            "-o",
            "solo",
        ],
        cwd=folder,
        check=True,
    )
    for name in ["meow", "bark"]:
        for rate in (44100, 48000):
            for bits in (16, 24):
                args = [
                    "./solo",
                    name,
                    "--rate",
                    str(rate),
                    "--bits",
                    str(bits),
                    "--match",
                    "--seed",
                    "42",
                ]
                subprocess.run(args + ["--copies", "20"], cwd=folder, check=True)
                paths = sorted((folder / "exports").glob(name + "_*.wav"))
                assert len(paths) == 20
                assert (
                    len({hashlib.sha256(p.read_bytes()).digest() for p in paths}) == 20
                )
                for path in paths:
                    with wave.open(str(path)) as f:
                        assert (
                            f.getnchannels(),
                            f.getsampwidth(),
                            f.getframerate(),
                        ) == (1, bits // 8, rate)
                        assert rate * 0.1 < f.getnframes() < rate * 2
                        data = f.readframes(f.getnframes())
                    width = bits // 8
                    samples = [
                        int.from_bytes(data[i : i + width], "little", signed=True)
                        / 2 ** (bits - 1)
                        for i in range(0, len(data), width)
                    ]
                    assert 0.04 < max(map(abs, samples)) < 0.81
                    assert max(abs(samples[0]), abs(samples[-1])) < 0.003
                subprocess.run(args, cwd=folder, check=True)
                assert (folder / "exports" / (name + ".wav")).read_bytes() == paths[
                    0
                ].read_bytes()
        print(name, "80 renders passed")
