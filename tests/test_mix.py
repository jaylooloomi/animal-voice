"""Check both sides, saved links and a 50/50 render without audio hardware."""
from playwright.sync_api import sync_playwright
import shutil,sys

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which("chromium"))
    t=b.new_page(permissions=['clipboard-read','clipboard-write'])
    t.set_default_timeout(10000)
    t.goto((sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8071/')+'synth.html')
    t.wait_for_selector('#play:enabled')
    t.click('#duck')
    t.click('#compare')
    t.click('#rabbit')
    t.check("#v3")
    t.check('#mix')
    assert t.evaluate("""()=>{
      const a=generate(params), b=generate(other), x=render()
      return x.length===Math.max(a.length,b.length) &&
        x.every((y,i)=>Math.abs(y-((a[i]||0)+(b[i]||0))/2)<1e-6)
    }""")
    snap=t.evaluate("snapshot()")
    t.click('#share')
    link=t.evaluate("navigator.clipboard.readText()")
    t.goto('about:blank')
    t.goto(link)
    t.wait_for_selector('#play:enabled')
    assert t.evaluate("snapshot()")==snap
    print("A+B render and shared preset round trip OK")
