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
        p.goto(sys.argv[1] + "?lang=zh-Hant&v=animalvoice-1")
        hit = p.tap if mob else p.click

        def snap(name):
            p.wait_for_timeout(200)
            p.screenshot(path="/tmp/qa71" + str(mob) + name + ".jpg")

        assert p.locator("#stopBtn").evaluate("""button=>{
          const style=getComputedStyle(button), icon=getComputedStyle(button,'::before');
          return style.justifyContent==='center' && style.alignItems==='center'
            && parseFloat(icon.width)>0 && icon.width===icon.height;
        }""")
        hit("[data-hub=mine]")
        assert p.locator("#lang").evaluate("e=>e.clientWidth>=110")
        assert p.locator("#match").evaluate(
            "e=>e.offsetWidth===44 && e.offsetHeight===26"
        )
        for selector in ["#nightMode", "#reduceMotion", "#match"]:
            control = p.locator(selector)
            if control.is_enabled():

                def state():
                    return control.evaluate(
                        "e=>getComputedStyle(e,e.id==='match'?null:'::after').backgroundImage"
                    )

                initial = state()
                hit(selector)
                assert state() != initial, selector
                hit(selector)
                assert state() == initial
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
        original = p.viewport_size
        for width, height in [(320, 670), (844, 390), (390, 300), (1200, 800)]:
            p.set_viewport_size(dict(width=width, height=height))
            p.wait_for_function(
                """()=>{const r=document.querySelector('#choice71').getBoundingClientRect();
              return r.x>=0 && r.y>=0 && r.right<=innerWidth && r.bottom<=innerHeight
                && document.querySelector('#choice71 .choices').clientHeight>=44}"""
            )
        p.set_viewport_size(original)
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
        p.goto(sys.argv[1] + "synth.html?v=animalvoice-1")
        p.wait_for_selector("#play:enabled")
        hit("#call")
        p.wait_for_selector("#choice71[open]")
        snap("synth")
        assert not errors, errors
        print(mob, "OK")
        b.close()
