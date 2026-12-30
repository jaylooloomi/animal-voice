"""Instrument drafts, custom board audio, three-variation ZIP and localization."""
from playwright.sync_api import sync_playwright
import io, json, os, shutil, sys, wave, zipfile

url = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8389/'
with sync_playwright() as pw:
    for mode,width in [('chromium',1360),('webkit',320)]:
        mobile = mode=='webkit'
        b=getattr(pw,mode).launch(executable_path=os.getenv('WEBKIT_EXECUTABLE') if mobile else shutil.which("chromium"))
        t=b.new_page(viewport=dict(width=width,height=820),has_touch=mobile,is_mobile=mobile)
        errors=[]
        t.on("pageerror",lambda e:errors.append(str(e)))
        hit=t.tap if mobile else t.click
        t.set_default_timeout(20000)
        t.goto(url+'synth.html?v=stage53&lang=en&animal=dog&preset=50')
        t.wait_for_selector('#play:enabled')
        t.locator('#p0').press('End')
        hit('#mix')
        hit('#v3')
        snap=t.evaluate('snapshot()')
        assert snap["params"][1]==1.5 and snap["mix"] and snap["v3"]
        t.reload()
        t.wait_for_selector('#play:enabled')
        assert t.evaluate('snapshot()')==snap
        hit('#makeBatch')
        assert t.locator('#takes canvas').count()==3
        for language in t.evaluate('languages'):
            t.select_option('#lang',language)
            assert t.evaluate("""()=>[...document.querySelectorAll('#designer,#designer button,#takes')].every(e=>e.scrollWidth<=e.clientWidth+1)"""),language
        t.select_option('#lang','en')
        t.locator('#designer').scroll_into_view_if_needed()
        t.screenshot(path=f'/tmp/designer53-{width}.png')
        with t.expect_download() as d:
            hit('#downloadBatch')
        with zipfile.ZipFile(d.value.path()) as archive:
            assert archive.testzip() is None and len(archive.namelist())==7
            assert json.loads(archive.read('take2.json'))==snap
            assert len({archive.read('take%d.wav'%i) for i in [1,2,3]})==3
            with wave.open(io.BytesIO(archive.read('take1.wav'))) as wav:
                assert wav.getframerate()==48000 and wav.getsampwidth()==3
        t.fill('#toneName','Dog 50')
        hit('#pinTone')
        hit('#myTones')
        t.wait_for_selector('#boardTones button')
        t.evaluate("""()=>{ window.played=0;document.addEventListener('playing',()=>window.played++,true);
          const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.addEventListener('playing',()=>window.played++);return original.call(this)} }""")
        hit('#boardTones button')
        t.wait_for_function('window.played>0')
        hit('#boardTones a')
        t.wait_for_selector('#play:enabled')
        assert t.evaluate('snapshot()')==snap
        assert not errors,errors
        print(mode,width,'Draft, batch ZIP, custom tone round trip OK',flush=True)
        b.close()
