from playwright.sync_api import sync_playwright
import os, sys, shutil

with sync_playwright() as pw:
    for mobile in [False, True]:
        b = (pw.webkit if mobile else pw.chromium).launch(
            executable_path=(
                os.getenv("WEBKIT_EXECUTABLE") if mobile else shutil.which("chromium")
            )
        )
        p = b.new_page(
            viewport=dict(width=390 if mobile else 1440, height=900),
            has_touch=mobile,
            is_mobile=mobile,
            color_scheme="dark",
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(35000)
        p.goto(sys.argv[1] + "?v=stage65&lang=zh-Hant")
        hit = p.tap if mobile else p.click
        p.evaluate("""async()=>{for(const file of ['faces','friends','wild','toys']){
   const img=new Image();img.src='assets/'+file+'.webp';await img.decode()
  }}""")
        hit("#java")
        p.locator("main").screenshot(path="/tmp/java65%d.png" % mobile)
        p.locator(".groups").screenshot(path="/tmp/row65%d.png" % mobile)
        print("home", mobile, errors, flush=True)
        for key in p.evaluate("Object.keys(categories)"):
            p.evaluate("key=>document.getElementById(key).click()", key)
            assert p.locator("main .plushTile").count() == 10, key
            assert p.evaluate(
                "new Set([...document.querySelectorAll('main .plushTile')].map(x=>getComputedStyle(x).backgroundPosition)).size===10"
            )
        p.evaluate(
            "document.addEventListener('voiceplayed',e=>window.heard65=e.detail,{once:true})"
        )
        hit("main button")
        p.wait_for_function("window.heard65?.startsWith('hedgehog')")
        for id in ["journal", "guide", "park", "band", "kids", "wild"]:
            hit("#" + id + "Open")
            p.wait_for_selector("dialog[open] .plushTile")
            if id == "wild":
                for i in range(12):
                    p.evaluate(
                        'i=>document.querySelector("#wildSpecies").children[i].click()',
                        i,
                    )
                    assert p.evaluate(
                        "new Set([...document.querySelectorAll('#wildCalls .plushTile')].map(x=>getComputedStyle(x).backgroundPosition)).size===10"
                    )
                p.screenshot(path="/tmp/wild65%d.png" % mobile)
            p.evaluate("document.querySelector('dialog[open]').close()")
        print("dialogs", mobile, errors, flush=True)
        p.goto(sys.argv[1] + "synth.html?v=stage65&lang=zh-Hant")
        hit("#rabbit")
        p.screenshot(path="/tmp/synth65%d.png" % mobile)
        for key in p.evaluate("groups"):
            p.evaluate("k=>document.getElementById(k).click()", key)
            assert p.locator("#portrait .plushTile").count() == 1
        hit("#hedgehog")
        p.wait_for_selector("#play:enabled")
        p.evaluate(
            "new MutationObserver(()=>{if(playing)window.play65=true}).observe(document.querySelector('figure'),{attributes:true})"
        )
        hit("#play")
        p.wait_for_function("window.play65")
        assert not errors, errors
        print("synth", mobile, "OK", flush=True)
        b.close()
