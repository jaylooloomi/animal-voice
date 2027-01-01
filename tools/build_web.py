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
    html = html.replace("/* SHARED_LANGUAGES */", Path("web/languages.js").read_text())
    encoded = b64encode(wasm.read_bytes()).decode()
    source = (
        Path("src/procedural.h").read_text().split("Call pets[] = {")[1].split("};")[0]
    )
    names = json.dumps(re.findall(r'\{"([^"]+)"', source), ensure_ascii=False)
    extra = html.split("const companionNames = ",1)[1].split(";",1)[0]
    names = json.dumps(json.loads(names) + json.loads(extra)["zh-Hant"], ensure_ascii=False)
    initial = re.search(r"const names=(\[.*?\])",html)[1]
    html = html.replace("PET_NAMES", names)
    html = html.replace("FRIEND_SHEET", b64encode(Path("assets/friends.webp").read_bytes()).decode())
    html = html.replace("TOY_SHEET", b64encode(Path("assets/toys.webp").read_bytes()).decode())
    html = html.replace("FACE_SHEET", b64encode(Path("assets/faces.webp").read_bytes()).decode())
    Path("synth.html").write_text(html.replace("WASM_BASE64", encoded), encoding="utf8")
    wav = html[html.index("function wav(") : html.index("$('export').onclick")]
    runtime = (
        Path("web/pets.template.js")
        .read_text()
        .replace("WASM_BASE64", encoded)
        .replace("PET_NAMES", initial+" .concat("+names+")")
        .replace("WAV_HELPER", wav)
    )
    metadata = subprocess.check_output(
        ["node"],
        input=runtime.split("// Install catalog")[0] + "\nmeasurePets()",
        text=True,
    )
    Path("pets.js").write_text(runtime.replace("PET_METADATA", metadata))
