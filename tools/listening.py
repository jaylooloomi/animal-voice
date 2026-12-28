"""Build a local, randomized listening session or score exported CSVs."""

import csv
import random
import hashlib
import shutil
import re
import subprocess
import sys
import tempfile
from pathlib import Path
import numpy as np


def prepare(ref, destination, seed, candidate=None):
    from scipy.io import wavfile
    from scipy.signal import resample_poly
    from profile_calls import active_level

    rng = random.Random(seed)
    public = destination / "listen"
    public.mkdir(parents=True, exist_ok=False)
    session = hashlib.sha256(f"voice-study-1-{seed}".encode()).hexdigest()[:12]
    template = Path("web/listening.html").read_text(encoding="utf8")
    (public / "index.html").write_text(
        template.replace("SESSION_TOKEN", session), encoding="utf8"
    )
    shutil.copyfile("CREDITS", public / "CREDITS.txt")
    with tempfile.TemporaryDirectory() as tmp, open(
        destination / "key.csv", "w"
    ) as key:
        writer = csv.writer(key)
        writer.writerow(["trial", "item", "id", "source", "version", "session"])
        bank = list(csv.DictReader(open("reports/review.csv")))
        rng.shuffle(bank)
        trials = []
        for kind in ["cat", "bird"]:
            distinct = {
                r["source"].split("-")[1]: r for r in bank if r["id"].startswith(kind)
            }
            trials.extend(rng.sample(list(distinct.values()), 12))
        rng.shuffle(trials)
        exe = Path("voice.exe" if Path("voice.exe").exists() else "voice").resolve()
        if candidate is None:
            subprocess.run(
                [exe, "all", "--out", tmp, "--breath", ".25"],
                check=True,
                stdout=subprocess.DEVNULL,
            )
            candidate = Path(tmp)
        for trial, r in enumerate(trials, 1):
            name = r["id"] + ".wav"
            baseline = wavfile.read(Path("sounds") / name)[1].astype(float)
            test = wavfile.read(candidate / name)[1].astype(float)
            full = wavfile.read(ref / r["source"])[1].astype(float)
            start = int(r["start_sample"]) + 512 - 220
            raw = full[start : start + len(test)]
            versions = [
                ("baseline", baseline),
                ("candidate", test),
                ("reference", raw),
                ("anchor", resample_poly(resample_poly(raw, 1, 12), 12, 1)[: len(raw)]),
            ]
            rng.shuffle(versions)
            for item, (version, x) in zip("ABCD", versions):
                writer.writerow(
                    [trial, item, r["id"], r["source"].split("-")[1], version, session]
                )
                fade = np.linspace(0, 1, 220)
                x[:220] *= fade
                x[-220:] *= fade[::-1]
                y = x * min(0.04 / active_level(x), 0.8 / np.max(abs(x)))
                wavfile.write(
                    public / f"{trial}{item}.wav",
                    44100,
                    np.rint(y * 32767).astype("int16"),
                )


def prepare_group(ref, destination, seed, count):
    if not 1 <= count <= 100:
        raise ValueError("Use 1 to 100 sessions")
    destination.mkdir(parents=True, exist_ok=False)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path("voice.exe" if Path("voice.exe").exists() else "voice").resolve()
        subprocess.run(
            [exe, "all", "--out", tmp, "--breath", ".25"],
            check=True,
            stdout=subprocess.DEVNULL,
        )
        for i in range(count):
            prepare(ref, destination / f"S{i+1:02}", seed + i, Path(tmp))


def read_session(root):
    with open(root / "key.csv", newline="", encoding="utf-8-sig") as f:
        key = list(csv.DictReader(f))
    session = key[0].get("session", "") if key else ""
    if session and not re.fullmatch("[0-9a-f]{12}", session):
        raise ValueError(f"{root}: invalid session")
    paths = [root / "ratings.csv"]
    if session:
        paths.append(root / f"ratings-{session}.csv")
    paths = [p for p in paths if p.is_file()]
    if len(paths) != 1:
        raise ValueError(f"{root}: expected exactly one ratings file")
    with open(paths[0], newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    expected = {(str(i), item) for i in range(1, 25) for item in "ABCD"}
    for data in (key, rows):
        if (
            len(data) != 96
            or {(r["trial"], r["item"]) for r in data} != expected
            or any(r.get("session", "") != session for r in data)
        ):
            raise ValueError(f"{root}: mismatched, incomplete or duplicate data")
    for trial in range(1, 25):
        block = [r for r in key if r["trial"] == str(trial)]
        if {r["version"] for r in block} != {
            "candidate",
            "baseline",
            "anchor",
            "reference",
        } or len({(r["id"], r["source"]) for r in block}) != 1:
            raise ValueError(f"{root}: invalid key")
    for kind in ("cat", "bird"):
        if len({r["source"] for r in key if r["id"].startswith(kind)}) != 12:
            raise ValueError(f"{root}: invalid source count")
    results = {(r["trial"], r["item"]): int(r["score"]) for r in rows}
    if any(not 0 <= v <= 100 for v in results.values()):
        raise ValueError(f"{root}: score out of range")
    return session or str(root.resolve()), key, results


def score(folders):
    sessions = [read_session(root) for root in folders]
    if not sessions or len({s[0] for s in sessions}) != len(sessions):
        raise ValueError("Empty or repeated session")
    if len(sessions) < 20:
        print("Pilot only: fewer than 20 sessions")
    rng = np.random.default_rng(54)
    for kind in ["cat", "bird"]:
        diffs = []
        for k, (_, key, results) in enumerate(sessions):
            pairs = {}
            for r in key:
                if r["id"].startswith(kind):
                    pairs.setdefault(r["source"], {})[r["version"]] = results[
                        r["trial"], r["item"]
                    ]
            diffs.extend(
                (k, s, p["candidate"] - p["baseline"]) for s, p in pairs.items()
            )
        listeners, src, diff = zip(*diffs)
        _, sources = np.unique(src, return_inverse=True)
        n = len(folders)
        m = max(sources) + 1
        estimates = []
        for _ in range(2000):
            a = np.bincount(rng.integers(n, size=n), minlength=n)
            b = np.bincount(rng.integers(m, size=m), minlength=m)
            w = a[list(listeners)] * b[sources]
            if w.sum():
                estimates.append(np.average(diff, weights=w))
        print(
            kind,
            n,
            "sessions; candidate - baseline",
            np.mean(diff),
            "95% interval",
            np.percentile(estimates, [2.5, 97.5]),
        )


if __name__ == "__main__":
    if sys.argv[1] == "group":
        prepare_group(
            Path(sys.argv[2]), Path(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
        )
    elif sys.argv[1] == "score-group":
        score(sorted(p for p in Path(sys.argv[2]).glob("S[0-9]*") if p.is_dir()))
    elif sys.argv[1] == "score":
        score(list(map(Path, sys.argv[2:])))
    else:
        prepare(Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3]))
