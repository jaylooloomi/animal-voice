"""Check page and modal geometry with non-overlay scrollbars enabled."""

import os, sys, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for mobile in [False, True]:
        b = (pw.webkit if mobile else pw.chromium).launch(
            executable_path=(
                os.getenv("WEBKIT_EXECUTABLE") if mobile else shutil.which("chromium")
            ),
            ignore_default_args=["--hide-scrollbars"],
        )
        p = b.new_page(
            viewport=dict(width=390 if mobile else 1080, height=790),
            is_mobile=mobile,
            has_touch=mobile,
            reduced_motion="reduce",
        )
        p.goto(sys.argv[1] + "?v=animalvoice-1&lang=zh-Hant")
        p.wait_for_selector("body[data-view]")
        for width in ([320, 390] if mobile else [1000, 1080, 1366]):
            p.set_viewport_size(dict(width=width, height=790))
            positions = []
            for key in ["games", "mine", "explore", "create", "library"]:
                p.locator("[data-hub=" + key + "]").click()
                positions.append(
                    p.evaluate(
                        """()=>[...document.querySelectorAll('.brand,#dock,#dock button')].flatMap(el=>{let r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})"""
                    )
                )
            drift = max(max(row) - min(row) for row in zip(*positions))
            print(width, "max drift", drift, flush=True)
            if drift > 1:
                print(positions[0], positions[-1], flush=True)
            assert drift <= 1
        p.click("#searchBoard")
        p.click("#length")

        def close():
            btn = p.locator(
                "dialog[open] :is(button[id$=Close],.top63>button), #choice71[open]>div:first-child>button"
            ).last
            r = btn.bounding_box()
            assert r and r["width"] == r["height"] == 46, (btn, r)
            assert btn.evaluate(
                "e=>getComputedStyle(e,'::before').width==='22px' && getComputedStyle(e).fontSize==='0px' && !!e.getAttribute('aria-label')"
            ), btn
            btn.click()

        close()
        for hub in ["mine", "games", "explore", "create"]:
            p.click("[data-hub=" + hub + "]")
            for el in p.locator("#hub-" + hub + ">button[id$=Open]").all():
                el.click()
                p.wait_for_selector("dialog[open]")
                close()
                p.wait_for_selector("dialog[open]", state="detached")
        print(mobile, "all closed", flush=True)
        b.close()
