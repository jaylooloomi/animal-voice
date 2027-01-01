"""Exercise the accessible quiz and playback puppets on both browser engines."""
from playwright.sync_api import sync_playwright
import os, shutil, sys

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8071/'
with sync_playwright() as pw:
    for mobile in [False,True]:
        b = (pw.webkit.launch(executable_path=os.environ['WEBKIT_EXECUTABLE']) if mobile
             else pw.chromium.launch(executable_path=shutil.which("chromium")))
        page=b.new_page(viewport={"width": 375 if mobile else 1280, "height":800},
                        has_touch=mobile,is_mobile=mobile)
        page.set_default_timeout(15000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        hit=page.tap if mobile else page.click
        page.goto(url+"?lang=zh-Hant&animal=hedgehog")
        hit("main [data-call=hedgehog48]")
        page.wait_for_selector(".performing .plushTile",state="attached")
        hit("#stopBtn")
        assert not page.locator(".performing").count()
        previous=page.evaluate("selectedId")
        hit("#quizOpen")
        assert page.evaluate("""()=>{
          for(const lang of languages){
            const pick=document.querySelector('#lang')
            pick.value=lang; pick.dispatchEvent(new Event('change'))
            if(quiz.scrollWidth>quiz.clientWidth+1||document.documentElement.scrollWidth>innerWidth)return false
          } return true
        }""")
        page.screenshot(path='/tmp/quiz'+str(mobile)+'.png')
        for i in range(5):
            assert page.locator('#answers button:disabled').count()==4
            hit('#listen')
            page.wait_for_function("game.heard")
            assert page.evaluate("selectedId")==previous
            chosen=page.evaluate("game.options.indexOf(game.animal)")
            if i==1:chosen=(chosen+1)%4
            hit('#answers button:nth-child('+str(chosen+1)+')')
            assert page.locator('.correct').count()==1
            assert not page.evaluate("!!current")
            if i<4:hit('#advance')
        assert page.evaluate('game.score')==4
        hit('#advance')
        assert page.evaluate('game.score===0 && game.round===1')
        hit('#listen')
        hit('#quizClose')
        page.wait_for_function('!game && !current')
        hit('.primary')
        page.wait_for_selector('#play:enabled')
        hit('#play')
        page.wait_for_selector('#portrait.performing',state='attached')
        hit('#stop')
        assert not page.locator('.performing').count()
        assert not errors, errors
        print('Mobile' if mobile else 'Desktop', 'quiz, score, restart, animation OK',flush=True)
        b.close()
