"""Serve the self-contained page and exercise both form factors."""
import shutil
import tempfile
import wave
from pathlib import Path
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server, sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    for width in [375,1200]:
        page=browser.new_page(locale='zh-TW',viewport={'width':width,'height':900})
        page.set_default_timeout(5000)
        page.on('pageerror',lambda e: print(e))
        base=f'http://127.0.0.1:{server.server_port}/synth.html'
        for slot,expected in [('37','37'),('50','50'),('51','03'),('0','03'),('2.5','03')]:
            page.goto(f'{base}?animal=parrot&preset={slot}')
            assert page.inner_text('#code')=='parrot'+expected
        page.goto(base)
        page.wait_for_function("document.querySelector('#export').disabled===false")
        assert page.inner_text('#code')=='feline05'
        page.click('#dog')
        assert page.inner_text('#code')=='dog03'
        page.click('#cat')
        assert page.inner_text('#code')=='feline05'
        page.context.set_offline(True)
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        page.click('#bird')
        page.select_option('#call',value='14')
        page.click('#play')
        page.wait_for_function('!!playing')
        page.keyboard.press('Escape')
        assert page.evaluate('!playing')
        page.evaluate("document.querySelector('#volume').value=0")
        page.click('#play')
        assert '音量為零' in page.inner_text('#status')
        page.evaluate("document.querySelector('#volume').value=55; context.resume=()=>Promise.reject(Error()); void 0")
        page.click('#play')
        page.wait_for_function("playing?.player?.currentTime>0")
        page.click('#stop')
        assert page.evaluate('!playing')
        page.click('#p0')
        page.keyboard.press('ArrowRight')
        settings=page.evaluate('params')
        page.click('#compare')
        assert page.evaluate('params')!=settings
        page.click('#compare')
        assert page.evaluate('params')==settings
        with page.expect_download() as d:
            page.click('#save')
        preset=Path(tmp)/'test.json'
        d.value.save_as(preset)
        page.click('#cat')
        page.set_input_files('#file',preset)
        page.wait_for_function('params[0]===72')
        assert page.evaluate('params')==settings
        with page.expect_download() as d:
            page.click('#export')
        target=Path(tmp)/'test.wav'
        d.value.save_as(target)
        with wave.open(str(target)) as f:
            assert f.getframerate()==48000 and f.getsampwidth()==3
            assert f.getnframes()==page.evaluate('audio.length')
        print(width,'OK')
        if width==1200:
            assert page.evaluate('''()=>{
            for(let i=0;i<600;i++){
              select(i)
              const data=render()
              if(data.length<1000||!data.every(Number.isFinite)||!data.some(x=>x>.001))return false
            }
            return true}''')
        page.close()
    browser.close()
    server.shutdown()
