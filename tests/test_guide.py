"""Check twelve languages, all species, playback and dialog dismissal."""
import os, sys, shutil
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8071/'
with sync_playwright() as pw:
    for mobile in [False, True]:
        engine = pw.webkit if mobile and os.getenv('WEBKIT_EXECUTABLE') else pw.chromium
        exe = os.getenv('WEBKIT_EXECUTABLE') if engine == pw.webkit else shutil.which('chromium')
        browser = engine.launch(executable_path=exe)
        page = browser.new_page(viewport=dict(width=320 if mobile else 1280,height=750),
                                has_touch=mobile,is_mobile=mobile)
        page.set_default_timeout(12000)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        hit=page.tap if mobile else page.click
        page.goto(url)
        for lang in page.evaluate('languages'):
            page.select_option('#lang',lang)
            hit('#guideOpen')
            page.wait_for_selector('#guide[open]')
            assert page.inner_text('#guideTitle')
            issues=page.evaluate("""() => {
                const picker = document.querySelector('#guideAnimal')
                const panel = document.querySelector('#guide')
                const problems = []
                if (picker.options.length !== 12) problems.push('species count')
                for(const item of picker.options){
                    picker.value = item.value
                    picker.dispatchEvent(new Event('change'))
                    const buttons = [...panel.querySelectorAll('.guideCall')]
                    if (buttons.length !== 10 || !document.querySelector('#guideNote').textContent ||
                        panel.scrollWidth > panel.clientWidth+1 ||
                        buttons.some(b => !b.innerText || b.scrollWidth > b.clientWidth+1 ||
                            !petIndex.has(b.dataset.call) || !b.dataset.call.startsWith(item.value)))
                        problems.push(item.value)
                }
                return problems
            }""")
            assert not issues,(lang,issues)
            if lang == 'en':
                page.select_option('#guideAnimal','cat')
                hit('#guideSounds button')
                page.wait_for_function("current?.started && current.id==='cat05'",polling=10)
                page.screenshot(path=f'/tmp/guide52-{mobile}.png')
            hit('#guideClose')
            page.wait_for_function('!current')
        assert not errors,errors
        print(engine.name,'mobile' if mobile else 'desktop','guide OK',flush=True)
        browser.close()
