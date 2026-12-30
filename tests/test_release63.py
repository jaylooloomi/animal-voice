"""Run against a local server or GitHub Pages via python3 tests/test_release63.py URL."""

import os, sys, shutil, wave, json
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for touch in [False, True]:
        b = (pw.webkit if touch else pw.chromium).launch(
            executable_path=(
                os.getenv("WEBKIT_EXECUTABLE") if touch else shutil.which("chromium")
            )
        )
        width = 320 if touch else 1360
        p = b.new_page(
            viewport=dict(width=width, height=850), is_mobile=touch, has_touch=touch
        )
        p.set_default_timeout(14000)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.goto(sys.argv[1] + "?v=stage63")
        p.wait_for_selector("#journalOpen")
        print(width, errors)
        bad = p.evaluate("""async()=>{const bad=[]
    for(const lang of languages){
      const pick=document.querySelector('#lang');pick.value=lang;pick.dispatchEvent(new Event('change'))
      await new Promise(requestAnimationFrame)
      for(const id of ['lab','timeline','journal']){
        document.getElementById(id+'Open').click()
        const d=document.getElementById(id)
        if(!d.open||d.scrollWidth>d.clientWidth+2)bad.push([id,lang,d.scrollWidth,d.clientWidth])
        d.close()
      }
    }return bad}""")
        print("layouts", bad, errors)
        p.select_option("#lang", "en")
        hit = p.tap if touch else p.click
        hit("#labOpen")
        p.wait_for_selector("#lab dl")
        hit("#lab .gold")
        hit("#lab .top63 button")
        hit("#timelineOpen")
        hit("#timeline .row63 button")
        hit("#seqStart")
        p.wait_for_selector("#timeline [data-beat]")
        p.screenshot(path=f"/tmp/sequence{width}.png")
        hit("#seqStop")
        for ext in ["WAV", "MIDI", "JSON"]:
            with p.expect_download() as event:
                hit('#timeline button:text("↓ ' + ext + '")')
            path = event.value.path()
            if ext == "WAV":
                with wave.open(str(path)) as w:
                    assert (
                        w.getnchannels() == 2
                        and w.getsampwidth() == 3
                        and w.getframerate() == 48000
                        and any(w.readframes(48000))
                    )
            if ext == "MIDI":
                assert path.read_bytes().startswith(b"MThd")
            if ext == "JSON":
                assert json.loads(path.read_text())["tracks"][0]["steps"][0] == 0
        hit("#timeline .top63 button")
        hit("#journalOpen")
        p.locator("#journal select").first.select_option("2")
        p.wait_for_function(
            "localStorage.getItem('vt63.active')==='2' && document.querySelector('#journal[open]') && !localStorage.getItem('voice.sequence.1')"
        )
        p.wait_for_load_state()
        p.locator("#journal select").first.select_option("1")
        p.wait_for_function(
            "localStorage.getItem('vt63.active')==='1' && !!localStorage.getItem('voice.sequence.1')"
        )
        assert not errors and not bad, (errors, bad)
        print(width, "OK")
        b.close()
