"""Check cross-panel state, mute recovery, studio persistence and interactive play."""
import os, shutil, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for mobile in [False,True]:
        mode = pw.webkit if mobile else pw.chromium
        b = mode.launch(executable_path=os.environ["WEBKIT_EXECUTABLE"] if mobile else shutil.which("chromium"))
        width = 375 if mobile else 1360
        t = b.new_page(viewport=dict(width=width,height=812),is_mobile=mobile,has_touch=mobile)
        t.set_default_timeout(20000)
        errors=[]
        t.on("pageerror",lambda e:errors.append(str(e)))
        t.goto(sys.argv[1]+"?v=stage53&lang=zh-Hant")
        hit=t.tap if mobile else t.click
        t.wait_for_selector("main button")
        t.screenshot(path=f"/tmp/front53-{width}.png")
        print(width,"first card",t.locator("main button").first.bounding_box(),flush=True)
        for q in ["狗狗","狗狗 03","dog50","呼嚕"]:
            t.fill("#query",q)
            assert t.locator("main button").count(),q
            if q=="dog50":
                hit("#star")
                assert t.evaluate("favorites.has('dog50')")
        hit("#guideOpen")
        t.select_option("#guideAnimal","dog")
        hit(".guideCall")
        t.wait_for_function("selectedId==='dog03'")
        hit("#guideClose")
        assert t.get_attribute("#dog","aria-pressed")=="true"
        for sel in ["#designCall",".primary"]:
            assert t.get_attribute(sel,"href").endswith("animal=dog&preset=3")
        if not t.evaluate("deviceVolume"):
            t.locator("#level").press("Home")
            hit("#kidsOpen")
            hit("#kids .resumeSound")
            assert t.input_value("#level")=="25"
            hit("#kidsClose")
        hit("#pianoOpen")
        t.select_option("#instrument","duck03")
        hit("#studioClose")
        hit("#sceneOpen")
        hit("#farm")
        t.locator("#channels input").first.press("Home")
        hit("#forest")
        hit("#farm")
        assert t.input_value("#channels input")=="0"
        hit("#studioClose")
        t.reload()
        hit("#pianoOpen")
        assert t.input_value("#instrument")=="duck03"
        hit("#studioClose")
        hit("#parkOpen")
        hit("#sky")
        hit("#rain")
        hit("#wander")
        t.wait_for_function("voices.size>0",polling=15)
        t.screenshot(path=f"/tmp/park53-{width}.png")
        hit("#parkClose")
        t.wait_for_function("voices.size===0")
        hit("#passportOpen")
        n=t.locator("#passport progress").evaluate("el=>el.value")
        hit("#stamps button")
        t.wait_for_function(f"document.querySelector('#passport progress').value>{n}")
        hit("#passportClose")
        hit("#memoryOpen")
        for k in t.eval_on_selector_all("#tiles button","els=>[...new Set(els.map(e=>e.dataset.key))]"):
            for i in range(2):
                t.locator(f'#tiles [data-key="{k}"]').nth(i).click()
            t.wait_for_selector(f'#tiles [data-key="{k}"]:disabled')
        assert t.locator("#tiles button:disabled").count()==12
        hit("#memoryClose")
        hit("#dailyOpen")
        for i in range(5):
            hit("#listen")
            t.wait_for_function("game.heard")
            wrong=t.evaluate("game.options.findIndex(x=>x!==game.animal)+1")
            hit(f"#answers button:nth-child({wrong})")
            if i<4:hit("#advance")
        assert t.locator("#mistakes div").count()==5
        hit("#mistakes button")
        t.wait_for_function("current?.started",polling=15)
        hit("#mistakes button:nth-child(3)")
        t.wait_for_selector("#guide[open]")
        assert not errors,errors
        print(width,"all round 53 workflows OK",flush=True)
        b.close()
