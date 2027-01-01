from playwright.sync_api import sync_playwright
import os, shutil, sys

with sync_playwright() as w:
    for mob in [True, False]:
        b = (w.webkit if mob else w.chromium).launch(
            executable_path=(
                os.environ["WEBKIT_EXECUTABLE"] if mob else shutil.which("chromium")
            )
        )
        p = b.new_page(
            viewport=dict(width=390 if mob else 1366, height=820),
            is_mobile=mob,
            has_touch=mob,
            color_scheme="light" if mob else "dark",
            reduced_motion="reduce",
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(8000)
        p.goto(sys.argv[1] + "?lang=zh-Hant")

        def tab(key):
            p.locator("[data-hub=" + key + "]").click()
            p.wait_for_selector('body[data-view="' + key + '"]')

        p.click("#dog")
        p.locator(".saveCall").first.click()
        tab("create")
        assert "animal=dog" in p.get_attribute("#designCall", "href")
        p.go_back()
        p.wait_for_selector('body[data-view="library"]')
        assert p.get_attribute("#dog", "aria-pressed") == "true"
        tab("mine")
        p.select_option("#favorites", index=1)
        p.wait_for_selector('body[data-view="library"]')
        p.click("#stopBtn")
        p.click("#moreAnimals")
        p.wait_for_selector("#wildBank[open]")
        p.click("#wildClose")
        for key in ["games", "mine", "create", "explore"]:
            tab(key)
            for el in p.locator("#hub-" + key + " > button[id$=Open]").all():
                el.click()
                p.wait_for_selector("dialog[open]")
                p.keyboard.press("Escape")
                p.wait_for_selector("dialog[open]", state="detached")
        assert not errors, errors
        print(mob, "OK")
        b.close()
