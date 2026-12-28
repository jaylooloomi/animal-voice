"""Local web UI regression tests. Requires playwright and Chromium."""
import shutil
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = p.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport=dict(width=375,height=800))
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    requests = []
    page.on('request', lambda req: requests.append(req.url))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    for width in (320, 390, 768, 1360):
        page.set_viewport_size(dict(width=width,height=880))
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.locator("main svg.wave").count()==10
    page.fill("#query","cat09")
    assert page.locator("main button").get_attribute("data-call")=="cat09"
    page.click("#picks")
    assert len(set(page.locator("main .label").all_text_contents()))==10
    assert page.input_value('#patch') == '8'
    assert page.get_attribute('.primary','href').endswith('&animal=cat&preset=5')
    for key, index in [('cat05',4), ('dog03',102)]:
        page.click('#samples [data-call='+key+']')
        page.wait_for_function('current?.started && current.player.currentTime>0')
        assert page.input_value('#patch') == str(index)
        assert page.get_attribute('.primary','href') == page.get_attribute('#designPatch','href')
        assert page.evaluate("""async i=>{
          const a=new Uint8Array(await (await fetch(petURL)).arrayBuffer())
          const b=new Uint8Array(await wav(petSamples(i),2).arrayBuffer())
          return a.length===b.length && a.every((v,j)=>v===b[j])
        }""",index)
    page.keyboard.press('Escape')
    for i in range(7):
        page.select_option('#family',str(i))
        assert page.locator('#patch option').count()==50
        for slot in range(1,51):
            page.evaluate("""slot=>{
              patch.selectedIndex=slot-1
              patch.dispatchEvent(new Event('change'))
            }""",slot)
            group=['cat','bird','dog','java','capy','parrot','guinea'][i]
            assert page.get_attribute('#designPatch','href').endswith(f"&animal={group}&preset={slot}")
    page.select_option('#patch','349')
    for version in ['before','after']:
        page.click('[data-call='+version+']')
        page.wait_for_function('current?.started && current.player.currentTime>0')
        assert page.evaluate('current.id')==version
    page.click('#nextCall')
    assert page.input_value('#patch')=='300' and page.evaluate('!current')
    assert page.get_attribute('#designPatch','href').endswith('&animal=guinea&preset=1')
    page.locator('#heroLevel').press('Home')
    page.locator('#samples button').first.click()
    assert page.locator('#heroStatus').inner_text()=='請調高音量'
    assert page.evaluate('!current && level.valueAsNumber===0')
    page.locator('#level').press('End')
    assert page.locator('#heroLevel').input_value()=='100'
    page.locator("#samples button").last.click()
    page.wait_for_function("current?.id==='bird06' && current.started && current.player.currentTime>0")
    page.locator("#samples button").last.click()
    assert page.evaluate("!current")
    page.click('a[href="#library"] >> nth=0')
    page.click('#variants')
    page.fill('#query','37')
    page.select_option('#length','短叫')
    assert page.locator('#empty').is_visible()
    page.click('#empty button')
    assert page.locator('main button').count()==1
    assert page.locator('main button').get_attribute('data-call')=='cat37'
    page.select_option('#length','短叫')
    page.click('#bird')
    assert page.input_value('#query')==page.input_value('#length')==''
    assert page.locator('main small').count()==50
    for label,count in [('上滑音',5),('哨音',5),('碎鳴',5)]:
        page.fill('#query',label)
        assert page.locator('main button').count()==count
    page.fill('#query','鳥鳴 37')
    assert page.locator('main button').get_attribute('data-call')=='bird37'
    page.set_viewport_size(dict(width=375,height=800))
    for group in ('cat','dog','java','capy','parrot','guinea','bird'):
        page.click('#'+group)
        assert page.locator('main button').count()==50
        page.locator('main button').first.click()
        page.wait_for_function('current?.player?.currentTime>0 && current.started && current.player.volume>0')
        assert page.get_attribute('#designCall','href').endswith(f'&animal={group}&preset=1')
        page.keyboard.press('Escape')
        assert page.evaluate('!current && document.body.scrollWidth<=innerWidth')
        page.fill('#query','37')
        assert page.locator('main button').count()==1
        page.fill('#query','')
    # Hold one pending response while switching and another during stop.
    page.evaluate('''()=>{
      // Force native playback to fail, then exercise the Web Audio path.
      HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('unsupported'))
      const original=window.fetch
      window.fetch=(url)=>current?.id==='bird01'
        ? new Promise(resolve=>{window.unblock=()=>resolve(original(url))})
        : original(url)
      window.startedIds=[]
      const start=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(...args){
        window.startedIds.push(current.id)
        return start.apply(this,args)
      }
    }''')
    buttons=page.locator('main button')
    buttons.first.click()
    page.wait_for_function('!!window.unblock')
    buttons.nth(1).click()
    page.wait_for_function('current?.id==="bird02" && current?.source?.buffer?.duration>0')
    page.evaluate('()=>{unblock();window.unblock=null}')
    buttons.first.click()
    page.wait_for_function('!!window.unblock')
    page.click('#stopBtn')
    page.evaluate('()=>unblock()')
    page.wait_for_timeout(350)
    assert page.evaluate('!current && startedIds.join()==="bird02"')
    # When both paths fail the visitor can still open a specific WAV.
    page.evaluate("window.fetch=async()=>new Response(null,{status:404})")
    buttons.nth(1).click()
    page.wait_for_selector('#direct:visible')
    assert page.get_attribute('#direct','href').startswith('blob:')
    assert page.evaluate('!current && !document.querySelector("button.active")')
    assert not [url for url in requests if '/sounds/' in url or 'field.js' in url]
    assert page.evaluate('petIndex.size===350 && calls.length===350')
    assert not errors, errors
    browser.close()
    server.shutdown()
    print('PASS: mobile, search, seven groups, Escape and delayed audio cancellation')
