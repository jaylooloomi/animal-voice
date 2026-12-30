"""Search, long-list controls and preset round-trip. Pass a site root ending in /."""
import os, sys, shutil
from playwright.sync_api import sync_playwright

url = sys.argv[1]
with sync_playwright() as pw:
    for mode, width in [('chromium', 1360), ('webkit', 375), ('chromium', 320)]:
        mobile = width < 600
        exe = os.getenv('WEBKIT_EXECUTABLE') if mode == 'webkit' else shutil.which('chromium')
        b = getattr(pw, mode).launch(executable_path=exe)
        p = b.new_page(viewport=dict(width=width, height=720), is_mobile=mobile, has_touch=mobile)
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        hit = p.tap if mobile else p.click
        p.goto(url+'?lang=en')
        p.wait_for_selector('main button')
        for term, target in [('avian06','bird06'),('feline09','cat09'),('dog50','dog50')]:
            p.fill('#query',term)
            assert p.locator('main button').count() == 1
            assert p.get_attribute('main button','data-call') == target
        p.press('#query','Enter')
        assert p.evaluate("document.activeElement.dataset.call==='dog50' && !current")
        hit('#variants')
        p.evaluate('window.scrollTo(0, document.querySelector("main").getBoundingClientRect().bottom+scrollY-innerHeight)')
        p.wait_for_selector('#quickStar')
        hit('main [data-call=dog50]')
        p.wait_for_function("document.querySelector('#quickStar').textContent.includes('dog50')")
        hit('#quickStar')
        assert p.get_attribute('#star','aria-pressed') == 'true'
        p.screenshot(path=f'/tmp/actions-{width}.png')
        hit('#quickTune')
        p.wait_for_selector('#play:enabled')
        assert p.inner_text('#code') == 'dog50'
        hit('.home')
        p.wait_for_selector('main button')
        assert p.input_value('#query') == 'dog50'
        assert p.get_attribute('#star','aria-pressed') == 'true'
        assert not errors, errors
        print(mode,width,'OK',flush=True)
        b.close()
