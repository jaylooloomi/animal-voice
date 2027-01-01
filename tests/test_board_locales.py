"""Exercise five views and board actions in all supported locales."""

from playwright.sync_api import sync_playwright
import os, shutil, sys

with sync_playwright() as w:
    for mobile in (True, False):
        b = (w.webkit if mobile else w.chromium).launch(
            executable_path=(
                os.getenv("WEBKIT_EXECUTABLE") if mobile else shutil.which("chromium")
            )
        )
        p = b.new_page(
            viewport=dict(width=390 if mobile else 1366, height=820),
            is_mobile=mobile,
            has_touch=mobile,
            color_scheme="dark" if mobile else "light",
            reduced_motion="reduce",
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(12000)
        p.goto(sys.argv[1] + "?v=animalvoice-1")
        p.wait_for_selector("body[data-view]")

        def tab(key):
            p.locator("[data-hub=" + key + "]").evaluate("e=>e.click()")

        langs = p.eval_on_selector_all("#lang option", "es=>es.map(e=>e.value)")
        assert len(langs) == 12
        for width in ([320, 390] if mobile else [1366]):
            p.set_viewport_size(dict(width=width, height=820))
            for lang in langs:
                tab("mine")
                p.select_option("#lang", lang)
                assert p.evaluate("locale") == lang
                for key in ["mine", "explore", "create", "games", "library"]:
                    tab(key)
                    trouble = p.evaluate(
                        """()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('header a,#dock button,.activities button,.groups b,.call .label,.tray button')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+3).map(e=>e.id||e.textContent)]"""
                    )
                    # A reserved scrollbar gutter reduces the document width on desktop.
                    if trouble[0] > 0 or trouble[1:]:
                        errors.append((width, lang, key, trouble))
                p.evaluate("""()=>{
     const save=document.querySelector('.saveCall');
     const before=save.ariaPressed;
     save.click();
     if(save.ariaPressed===before||document.querySelector('.call.active'))throw Error('save');
     save.click();
     document.querySelector('#variants').click();
     if(document.querySelectorAll('.call').length!==50)throw Error('variants');
     document.querySelector('#picks').click()
    }""")
            print(width, len(langs), errors[:4], flush=True)
        p.click("#searchBoard")
        p.fill("#query", "dog03")
        assert p.locator("main .call").count() == 1
        p.click("#searchBoard")
        assert p.locator("main .call").count() == 10
        assert not errors, errors[:8]
        b.close()
