"""Run against a local server or the published site. Check audio routing and scores."""
import os, shutil, sys
from playwright.sync_api import sync_playwright

url=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8071/"
with sync_playwright() as pw:
    for mobile in [False,True]:
        b=(pw.webkit.launch(executable_path=os.environ["WEBKIT_EXECUTABLE"]) if mobile
           else pw.chromium.launch(executable_path=shutil.which("chromium")))
        t=b.new_page(viewport=dict(width=375 if mobile else 1340,height=820),is_mobile=mobile,has_touch=mobile)
        t.set_default_timeout(20000)
        errors=[]
        t.on('pageerror',lambda e: errors.append(str(e)))
        hit=t.tap if mobile else t.click
        t.goto(url+"?lang=zh-Hant&v=stage51")
        t.wait_for_selector('#pianoOpen')
        t.evaluate("""()=>{
          window.played=[]
          const play=AudioBufferSourceNode.prototype.start
          AudioBufferSourceNode.prototype.start=function(...args){
            played.push([this.playbackRate.value,this.buffer.getChannelData(0).some(x=>Math.abs(x)>.01)])
            return play.apply(this,args)
          }
        }""")
        hit('#pianoOpen')
        assert t.locator('#instrument option').count()==120
        for i in range(8):
            hit('#keys button:nth-child('+str(i+1)+')')
        t.wait_for_function('played.length>=8')
        assert t.evaluate("played.length===8 && played.every(x=>x[1]) && played[7][0]===2 && played[0][0]===1"),t.evaluate('played')
        t.select_option('#instrument','duck03')
        if not mobile:
            t.focus('#keys button')
            t.keyboard.press('a')
            t.wait_for_function('played.length===9')
        t.screenshot(path='/tmp/keys'+str(mobile)+'.png')
        hit('#studioClose')
        t.wait_for_function('!bus && !voices.size')
        hit('#sceneOpen')
        for place_id in ('forest','farm'):
            hit('#'+place_id)
            t.evaluate('played.length=0')
            hit('#ambience')
            t.wait_for_function('played.length>=4')
            assert t.evaluate('tracks.length===4 && tracks.every(t=>t.gain) && played.every(x=>x[1])')
            t.evaluate("""()=>{let r=document.querySelector('#channels input');r.value=0;r.dispatchEvent(new Event('input'))}""")
            assert t.evaluate('tracks[0].volume===0')
            t.screenshot(path='/tmp/'+place_id+str(mobile)+'.png')
            hit('#ambience')
            assert t.evaluate('!running && !timers.size && !voices.size')
        hit('#studioClose')
        hit('#quizOpen')
        for n,c in enumerate([2,4,6]):
            hit(f'#difficulty button:nth-child({n+1})')
            assert t.locator('#answers button').count()==c
        t.screenshot(path='/tmp/hard'+str(mobile)+'.png')
        for i in range(5):
            hit('#listen')
            t.wait_for_function('game.heard')
            hit('#answers button:nth-child('+str(t.evaluate('game.options.indexOf(game.animal)+1'))+')')
            if i<4:hit('#advance')
        assert t.evaluate('game.score===5 && streak===5 && awards.size===4')
        hit('#quizClose')
        t.reload()
        t.wait_for_function('awards.size===4')
        assert not errors,errors
        print(mobile, 'keyboard, two scenes, mute, difficulty, streak, awards OK',flush=True)
        b.close()
