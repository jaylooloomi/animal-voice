"""Run from the project root. Pass the WASI compiler from the release build."""

from pathlib import Path
import subprocess
import sys
import tempfile
import shutil

with tempfile.TemporaryDirectory() as temp:
    root = Path(temp)
    for source in (
        "assets/faces.webp",
        "web/languages.js",
        "tools/build_web.py",
        "src/browser.cpp",
        "src/companions.h",
        "src/procedural.h",
        "src/engine.h",
        "src/articulation.h",
        "src/vocal.h",
        "src/bark.h",
        "src/meow.h",
        "web/pets.template.js",
        "web/synth.template.html",
    ):
        (root / source).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, root / source)
    subprocess.run(
        [sys.executable, "tools/build_web.py", str(Path(sys.argv[1]).absolute())],
        cwd=root,
        check=True,
    )
    for product in ("synth.html", "pets.js"):
        assert (root / product).read_bytes() == Path(product).read_bytes(), product
    print("Identical synth and landing engine from source-only build")
