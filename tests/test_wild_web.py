import sys, os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    for engine, path, w in [
        (p.chromium, shutil.which("chromium"), 1360),
        (p.webkit, os.getenv("WEBKIT_EXECUTABLE"), 320),
    ]:
        b = engine.launch(executable_path=path)
        t = b.new_page(
            viewport=dict(width=w, height=800), is_mobile=w == 320, has_touch=w == 320
        )
        errors = []
        t.on("pageerror", lambda e: errors.append(str(e)))
        t.set_default_timeout(45000)
        t.goto(sys.argv[1] + "?v=stage63&lang=en#wild=lion50")
        t.wait_for_selector("#wildSpecies svg")
        assert not errors, errors
        assert t.inner_text("#wildBank output").endswith("lion50")
        t.wait_for_selector("#wildStats dd")
        assert "lion50" in t.inner_text("#wildStats h3")
        t.click("#wildCalls button:last-child")
        t.wait_for_function(
            'document.querySelector("#wildBank output").textContent.endsWith("ms")'
        )
        print(w, t.inner_text("#wildBank output"))
        t.click("#wildSpecies button:nth-child(3)")
        t.click("#wildVariant button:nth-child(2)")
        t.click("#wildCalls button:first-child")
        with t.expect_download() as download:
            t.click("#wildSave")
        assert download.value.suggested_filename == "rooster02.wav"
        assert "rooster02" in t.inner_text("#wildStats h3")
        assert t.locator("#wildStats dd").count() == 5
        t.screenshot(path="/tmp/wild" + str(w) + ".png")
        for l in t.evaluate("languages"):
            t.evaluate("l=>localize(l)", l)
            assert t.evaluate(
                'Array.from(document.querySelectorAll("#wildBank,#wildBank button,#wildStats")).every(el=>el.scrollWidth<=el.clientWidth+1)'
            ), l
        t.click("#wildClose")
        t.click("#wildOpen")
        print(w, "12 locales OK")
        b.close()
