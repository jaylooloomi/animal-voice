"""Verify each activity opens and fits in each language on desktop and mobile."""
from playwright.sync_api import sync_playwright
import os, sys, shutil

with sync_playwright() as pw:
    for mobile in [False,True]:
        engine=pw.webkit if mobile else pw.chromium
        b=engine.launch(executable_path=os.getenv('WEBKIT_EXECUTABLE') if mobile else shutil.which("chromium"))
        p=b.new_page(viewport={"width":375 if mobile else 1360,"height":812},is_mobile=mobile,has_touch=mobile)
        errors=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.goto(sys.argv[1])
        p.wait_for_selector('main button')
        p.click('#star')
        for lang in p.evaluate('languages'):
            p.select_option('#lang',lang)
            issues=p.evaluate("""async()=>{
              const issues=[];
              for(const button of document.querySelectorAll('.activities button')){
                if(!button.textContent || button.textContent.includes('undefined'))issues.push(button.id);
                button.click();
                const d=document.querySelector('dialog[open]');
                if(!d){issues.push('open '+button.id);continue}
                await document.fonts.ready;
                if(d.scrollWidth>d.clientWidth+1 || d.innerText.includes('undefined'))issues.push(d.id+' panel');
                for(const el of d.querySelectorAll('button,h2')){
                  if(el.clientWidth && (el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+2))
                    issues.push(d.id+' '+el.id+' '+el.innerText.slice(0,32));
                }
                const closed=new Promise(r=>d.addEventListener('close',r,{once:true}));
                d.close(); await closed;
              }
              return [...new Set(issues)]
            }""")
            print(engine.name,lang,issues or "OK",flush=True)
            errors.extend(issues)
        assert not errors,errors
        b.close()
