"""Exercise board ordering, export, safe merge, share and recent plays."""
import json
import os
import shutil
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8386/'
with sync_playwright() as pw:
    for mode, width in [('chromium', 1280), ('chromium', 320), ('webkit', 375)]:
        mobile = width < 600
        exe = os.getenv('WEBKIT_EXECUTABLE') if mode == 'webkit' else shutil.which('chromium')
        b = getattr(pw, mode).launch(executable_path=exe)
        t = b.new_page(viewport=dict(width=width,height=740), is_mobile=mobile, has_touch=mobile)
        t.set_default_timeout(18000)
        errors = []
        t.on('pageerror', lambda e: errors.append(str(e)))
        hit = t.tap if mobile else t.click
        t.goto(url+'?lang=en')
        hit('#star')
        hit('#dog')
        hit('#star')
        hit('#collectionOpen')
        assert t.locator('.boardPlay').count() == 2
        hit('#boardPads > div:first-child button:nth-child(3)')
        assert t.evaluate('[...favorites]') == ['dog03','cat05']
        hit('.boardPlay')
        t.wait_for_function("""JSON.parse(localStorage.getItem('voice.recent') || '[]')[0] === 'dog03'""")
        hit('#boardRecent')
        assert t.get_attribute('.boardPlay','data-call') == 'dog03'
        assert t.is_hidden('#boardShare') and t.is_hidden('#boardExport') and t.is_hidden('#boardImport')
        hit('#boardClear')
        assert t.locator('.boardPlay').count() == 0
        hit('#boardUndo')
        assert t.locator('.boardPlay').count()==1
        hit('#boardPads div button:nth-child(2)')
        assert t.locator('.boardPlay').count()==0
        hit('#boardUndo')
        hit('#boardFavorites')
        hit('.boardPlay[data-call=cat05]')
        t.wait_for_function("""JSON.parse(localStorage.getItem('voice.recent'))[0] === 'cat05'""")
        hit('#boardRecent')
        hit('.boardPlay[data-call=dog03]')
        t.wait_for_function("document.querySelector('.boardPlay').dataset.call==='dog03'")
        hit('#boardFavorites')
        with t.expect_download() as dl:
            hit('#boardExport')
        path = dl.value.path()
        assert json.loads(path.read_text())['favorites'] == ['dog03','cat05']
        hit('#boardShare')
        share = t.input_value('#boardLink')
        assert share.endswith('#board=2u04'),share
        hit('#boardClose')
        t.goto(url+'?lang=ja')
        hit('#java')
        hit('#star')
        hit('#collectionOpen')
        t.set_input_files('#boardFile',dict(name='bad.json',mimeType='application/json',buffer=b'{"version":1,"favorites":["cat05","bad"]}'))
        t.wait_for_selector('#boardStatus:not(:empty)')
        assert t.is_hidden('#boardConfirm')
        t.set_input_files('#boardFile',dict(name='good.json',mimeType='application/json',buffer=path.read_bytes()))
        hit('#boardCancel')
        hit('#boardClose')
        t.evaluate('localStorage.setItem("voice.favorites", JSON.stringify(["java05"]))')
        t.goto(share)
        t.wait_for_selector('#boardConfirm')
        assert t.evaluate('[...favorites]') == ['java05']
        assert t.locator('#boardList button').count()==2
        hit('#boardList button')
        t.wait_for_function("""JSON.parse(localStorage.getItem('voice.recent'))[0] === 'dog03'""")
        hit('#boardMerge')
        assert t.evaluate('[...favorites]') == ['java05','dog03','cat05']
        assert '2' in t.inner_text('#boardStatus')
        t.set_input_files('#boardFile',dict(name='again.json',mimeType='application/json',buffer=path.read_bytes()))
        t.wait_for_selector('#boardConfirm')
        assert t.is_disabled('#boardMerge')
        assert '0' in t.inner_text('#boardConfirm p') and '2' in t.inner_text('#boardConfirm p')
        t.once('dialog', lambda d:d.accept('Custom'))
        hit('#boardNewCopy')
        assert t.input_value('#boardPicker')=='Custom'
        assert t.evaluate('[...favorites]') == ['dog03','cat05']
        t.once('dialog', lambda d:d.accept('Test'))
        hit('#boardRename')
        hit('#boardClose')
        t.reload()
        hit('#collectionOpen')
        assert t.input_value('#boardPicker')=='Test'
        t.select_option('#boardPicker','')
        assert t.evaluate('[...favorites]') == ['java05','dog03','cat05']
        t.once('dialog', lambda d:d.accept('Empty'))
        hit('#boardCreate')
        assert t.evaluate('favorites.size')==0
        t.once('dialog', lambda d:d.accept())
        hit('#boardDelete')
        assert t.evaluate('[...favorites]') == ['java05','dog03','cat05']
        t.wait_for_selector('#boardPads .toy svg')
        t.screenshot(path=f'/tmp/board-{width}.png')
        hit('#boardClose')
        issues = t.evaluate("""()=>{
          let issues=[]
          for(const lang of languages){
            const select=document.querySelector('#lang')
            select.value=lang
            select.dispatchEvent(new Event('change'))
            document.querySelector('#collectionOpen').click()
            for(const el of document.querySelectorAll('#collection, #collection button, #boardPads')){
              if(el.scrollWidth>el.clientWidth+1)issues.push([lang, el.id, el.innerText.slice(0,20)])
            }
            document.querySelector('#boardClose').click()
          }
          return issues
        }""")
        assert not issues,issues
        assert not errors,errors
        print(mode,width,'board OK',flush=True)
        b.close()
