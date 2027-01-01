"""Exercise favorites, interruption, and offline playback using a fresh browser."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    ctx = browser.new_context(viewport={"width": 375, "height": 810}, has_touch=True)
    page = ctx.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    url = sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8071/"
    page.goto(url)
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    page.tap('[data-save="cat05"]')
    page.tap("#dog")
    page.tap('[data-save="dog03"]')
    page.reload()
    assert page.locator("#favorites option").count() == 3
    page.tap('[data-hub="mine"]')
    page.tap("#runList")
    page.wait_for_function("current?.started && current.id==='dog03'", polling=10)
    page.tap("#stopBtn")
    ctx.set_offline(True)
    page.goto(url+"?lang=ja&animal=cat")
    page.tap('[data-hub="mine"]')
    page.select_option("#favorites", "cat05")
    page.wait_for_function("current?.started")
    page.wait_for_function("document.querySelector('.active')?.style.getPropertyValue('--played')", polling=10)
    page.tap("#stopBtn")
    page.tap('[data-hub="create"]')
    page.tap("#designCall")
    page.wait_for_selector("#play:enabled")
    page.tap("#play")
    page.wait_for_function("document.querySelector('figure.sounding')")
    page.tap("#stop")
    assert page.input_value("#lang") == "ja"
    assert not errors, errors
    print("Favorites, playlist, cold offline navigation and playback OK")
