"""Create an offline HTML instrument. Argument: path to WASI SDK 25 clang++."""

from base64 import b64encode
from pathlib import Path
import subprocess
import sys
import re
import json
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    wasm = Path(tmp) / "synth.wasm"
    subprocess.run(
        [
            sys.argv[1],
            "-std=c++17",
            "-O3",
            "-fno-exceptions",
            "-mexec-model=reactor",
            "-Wl,--strip-all",
            "src/browser.cpp",
            "-o",
            wasm,
        ],
        check=True,
    )
    html = Path("web/synth.template.html").read_text(encoding="utf8")
    encoded = b64encode(wasm.read_bytes()).decode()
    source = (
        Path("src/procedural.h").read_text().split("Call pets[] = {")[1].split("};")[0]
    )
    labels = re.findall(r'\{"([^"]+)"', source)
    field = re.findall(r'^\{"([^"]+)"', Path("src/grains.inc").read_text(), re.M)
    assert len(field) == 30 and len(labels) == 20
    labels = field[:10] + labels[:10] + field[10:20] + labels[10:] + field[20:]
    names = json.dumps(labels, ensure_ascii=False)
    html = html.replace("PET_NAMES", names)
    Path("synth.html").write_text(html.replace("WASM_BASE64", encoded), encoding="utf8")
    wav = html[html.index("function wav(") : html.index("$('export').onclick")]
    runtime = (
        Path("web/pets.template.js")
        .read_text()
        .replace("WASM_BASE64", encoded)
        .replace("PET_NAMES", names)
        .replace("WAV_HELPER", wav)
    )
    metadata = subprocess.check_output(
        ["node"],
        input=runtime.split("// Install catalog")[0] + "\nmeasurePets()",
        text=True,
    )
    Path("pets.js").write_text(runtime.replace("PET_METADATA", metadata))
