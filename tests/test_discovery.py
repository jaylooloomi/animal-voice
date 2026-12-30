"""Run against local or deployed site. New dialog, daily deck and touch regression."""
import os, shutil, sys
from playwright.sync_api import sync_playwright

url = sys.argv[1]
with sync_playwright() as pw:
    for mode, width in [('chromium',1360),('webkit',375),('chromium',320)]:
        mobile = width < 600
        exe = os.getenv("WEBKIT_EXECUTABLE") if mode=="webkit" else shutil.which("chromium")
        b = getattr(pw,mode).launch(executable_path=exe)
        p = b.new_page(viewport=dict(width=width,height=810),is_mobile=mobile,has_touch=mobile)
        errors = []
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.set_default_timeout(18000)
        hit = p.tap if mobile else p.click
        p.goto(url+'?lang=zh-Hant&v=stage53')
        p.wait_for_selector("main button")
        hit("#kidsOpen")
        assert p.locator(".kidTile").count()==12
        assert not p.evaluate("!!current")
        first = p.get_attribute(".kidTile","data-call")
        hit(".kidTile")
        p.wait_for_function("document.querySelector('#kidTiles .performing')?.style.getPropertyValue('--puff')",polling=10)
        hit("#kidsStop")
        assert not p.evaluate("!!current")
        hit("#kidsNext")
        assert p.get_attribute(".kidTile","data-call")!=first
        p.screenshot(path=f"/tmp/kids52-{width}.png")
        hit("#kidsClose")
        hit("#dailyOpen")
        assert p.is_hidden("#difficulty")
        initial=p.evaluate("[game.id, game.options, game.deck]")
        for i in range(5):
            hit("#listen")
            p.wait_for_function("game.heard")
            n=p.evaluate("game.options.indexOf(game.animal)+1")
            hit(f"#answers button:nth-child({n})")
            if i<4: hit("#advance")
        assert p.evaluate("game.best===5")
        hit("#quizClose")
        p.reload()
        hit("#dailyOpen")
        assert p.evaluate("game.best===5")
        assert initial==p.evaluate("[game.id, game.options, game.deck]")
        hit("#quizClose")
        hit("#quizOpen")
        assert p.is_visible("#difficulty")
        hit("#quizClose")
        assert not errors, errors
        print(mode,width,"Kids + daily OK",flush=True)
        b.close()
