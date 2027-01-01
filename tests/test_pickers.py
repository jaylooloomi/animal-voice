from playwright.sync_api import sync_playwright
import os, shutil, sys

with sync_playwright() as w:
    for mob in [False, True]:
        b = (w.webkit if mob else w.chromium).launch(
            executable_path=(
                os.environ["WEBKIT_EXECUTABLE"] if mob else shutil.which("chromium")
            )
        )
        p = b.new_page(
            viewport=dict(width=390 if mob else 1080, height=820),
            is_mobile=mob,
            has_touch=mob,
            color_scheme="dark" if mob else "light",
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(9000)
        p.goto(sys.argv[1] + "?lang=zh-Hant&v=stage71")
        hit = p.tap if mob else p.click

        def snap(name):
            p.wait_for_timeout(200)
            p.screenshot(path="/tmp/qa71" + str(mob) + name + ".jpg")

        hit("[data-hub=mine]")
        assert p.is_disabled("#favorites")
        snap("mine")
        hit("[data-hub=create]")
        snap("create")
        hit("#labOpen")
        p.wait_for_selector("#lab dl")
        snap("lab")
        hit("#lab .labPlayer select")
        p.wait_for_selector("#choice71[open]")
        snap("picker")
        p.fill("#choice71 input", "dog03")
        hit("#choice71 .choices button")
        assert p.input_value("#lab .labPlayer select") == "dog03"
        hit("#lab .labCompare select")
        hit("#choice71 .choices button:nth-child(4)")
        p.keyboard.press("Escape")
        hit("[data-hub=library]")
        hit(".saveCall")
        hit("[data-hub=mine]")
        hit("#favorites")
        snap("fav")
        p.keyboard.press("Escape")
        hit("#lang")
        p.fill("#choice71 input", "English")
        hit("#choice71 .choices button")
        assert p.evaluate("locale") == "en"
        p.goto(sys.argv[1] + "synth.html?v=stage71")
        p.wait_for_selector("#play:enabled")
        hit("#call")
        p.wait_for_selector("#choice71[open]")
        snap("synth")
        assert not errors, errors
        print(mob, "OK")
        b.close()
