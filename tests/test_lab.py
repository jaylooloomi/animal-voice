"""Test the optional model, all new profiles, FFT calibration and reset."""
from playwright.sync_api import sync_playwright
import shutil, sys

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = b.new_page()
    page.goto((sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8071/')+'synth.html')
    page.wait_for_selector('#play:enabled')
    assert not page.is_checked('#v3')
    assert page.evaluate('spectrum(Float32Array.from({length:4096},(_,i)=>Math.sin(i*2*Math.PI/48)))') in range(988,1013)
    page.evaluate("window.reference=render().slice()")
    page.check('#v3')
    assert page.evaluate("render().some((x,i)=>x!==reference[i])")
    page.uncheck('#v3')
    assert page.evaluate("render().every((x,i)=>x===reference[i])")
    page.check('#v3')
    assert page.evaluate("""()=>{
      for (let i=0;i<600;i++) {
        const x=generate([i,...defaults()])
        if(!x.length || !x.every(y=>Number.isFinite(y)&&Math.abs(y)<.73) || !x.some(y=>Math.abs(y)>.01))return false
      }
      return true
    }""")
    print('V3: 600 finite, non-silent calls, reversible toggle and FFT calibration OK')
