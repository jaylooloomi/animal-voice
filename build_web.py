"""Create an offline HTML instrument. Argument: path to WASI SDK 25 clang++."""
from base64 import b64encode
from pathlib import Path
import subprocess
import sys
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    wasm = Path(tmp)/'synth.wasm'
    subprocess.run([sys.argv[1],'-std=c++17','-O3','-fno-exceptions','-mexec-model=reactor',
                    '-Wl,--strip-all','browser.cpp','-o',wasm],check=True)
    html = Path('synth.template.html').read_text(encoding='utf8')
    Path('synth.html').write_text(html.replace('WASM_BASE64',b64encode(wasm.read_bytes()).decode()),encoding='utf8')
