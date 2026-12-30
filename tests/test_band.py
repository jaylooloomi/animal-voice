"""Open the band in all languages, edit and record beats, verify persistence."""
import os, shutil, sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8071/"
with sync_playwright() as pw:
    for mobile in [False, True]:
        browser = (pw.webkit.launch(executable_path=os.environ["WEBKIT_EXECUTABLE"]) if mobile
                   else pw.chromium.launch(executable_path=shutil.which("chromium")))
        p = browser.new_page(viewport=dict(width=320 if mobile else 1360,height=720),
                             is_mobile=mobile,has_touch=mobile)
        p.set_default_timeout(14000)
        errors = []
        p.on("pageerror",lambda e: errors.append(str(e)))
        hit = p.tap if mobile else p.click
        p.goto(url)
        p.wait_for_selector("#band",state="attached")
        p.evaluate("""()=>{
          window.starts = []
          const play = AudioBufferSourceNode.prototype.start
          AudioBufferSourceNode.prototype.start = function(...args) {
            starts.push([this.playbackRate.value,this.buffer.getChannelData(0).some(x=>Math.abs(x)>.01)])
            return play.apply(this,args)
          }
        }""")
        for lang in p.evaluate("languages"):
            p.select_option("#lang",lang)
            hit("#bandOpen")
            assert p.evaluate("""()=>{
              const d=document.querySelector('#band')
              return d.open && d.scrollWidth<=d.clientWidth+1 &&
                  [...d.querySelectorAll('button,#bandTitle,#bandHint')].every(e=>e.scrollWidth<=e.clientWidth+1) &&
                  d.querySelectorAll("#bandPads select option").length>=480 &&
                  d.querySelector('#bandTitle').textContent===document.querySelector('#bandOpen').textContent
            }"""),lang
            if lang == 'en':
                p.screenshot(path='/tmp/band-'+str(mobile)+'.png')
            hit("#bandClose")
            hit("#rhythmOpen")
            assert p.evaluate("""()=>{
              const d=document.querySelector("#rhythm")
              return d.open && d.scrollWidth<=d.clientWidth+1 &&
                  [...d.querySelectorAll("button,#rhythmHint,#rhythmTitle")].every(e=>e.scrollWidth<=e.clientWidth+1)
            }"""),lang
            hit("#rhythmClose")
        hit("#bandOpen")
        p.select_option("#bandPads select >> nth=0", "hedgehog48")
        p.wait_for_function("starts.length>0")
        p.locator("#bandTempo").press("End")
        hit("#bandClear")
        assert p.locator("#bandGrid [aria-pressed=true]").count()==0
        hit("#bandRecord")
        p.wait_for_selector("#bandGrid .lit")
        hit("#bandPads button >> nth=1")
        hit("#bandPlay")
        assert p.locator("#bandGrid [aria-pressed=true]").count()==1
        hit("#bandGrid button >> nth=0")
        p.reload()
        hit("#bandOpen")
        assert p.locator("#bandGrid [aria-pressed=true]").count()==2
        assert p.input_value("#bandPads select >> nth=0")=="hedgehog48"
        assert p.input_value("#bandTempo")=="160"
        hit("#bandPlay")
        p.wait_for_selector("#bandGrid .lit")
        hit("#bandClose")
        p.wait_for_function("!document.querySelector('#bandGrid .lit')")
        hit("#bandOpen")
        p.fill("#bandName","One")
        hit("#bandSave")
        p.fill("#bandName","Two")
        hit("#bandSave")
        assert p.locator("#bandWorks option").count()==3
        p.select_option("#bandWorks",label="One")
        hit("#bandLoad")
        assert p.input_value("#bandName")=="One"
        with p.expect_download() as export:
            hit("#bandWav")
        data=export.value.path().read_bytes()
        assert data[:4]==b'RIFF' and len(data)==44+3*72000 and any(data[44:])
        hit("#bandShare")
        link=p.input_value("#bandLink")
        hit("#bandClose")
        p.goto(link)
        p.wait_for_selector("#band[open]")
        assert p.input_value("#bandWorks")=="shared"
        hit("#bandLoad")
        assert p.input_value("#bandName")=="One"
        hit("#bandClose")
        hit("#rhythmOpen")
        p.select_option("#rhythmRate","120")
        hit("#rhythmPlay")
        p.wait_for_selector("#rhythmPads .cue")
        p.evaluate("""()=>{
          const id=setInterval(()=>{
            const node=document.querySelector('#rhythmPads .cue:not(.hit)')
            if(node)node.click()
            if(!document.querySelector("#rhythmRate").disabled)clearInterval(id)
          },15)
        }""")
        p.wait_for_selector("#rhythmRate:enabled", timeout=25000)
        assert p.locator("#rhythmTrack .hit").count()>=10
        p.screenshot(path=f"/tmp/rhythm53-{mobile}.png")
        hit("#rhythmClose")
        assert not errors,errors
        print("mobile" if mobile else "desktop","band OK",flush=True)
        browser.close()
