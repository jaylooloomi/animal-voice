"""Exercise homepage layouts and language sync against a running site."""

import os, sys, shutil
from playwright.sync_api import sync_playwright

url, mode = sys.argv[1:]
mobile = mode == "webkit"
with sync_playwright() as p:
    b = getattr(p, mode).launch(
        executable_path=(
            os.getenv("WEBKIT_EXECUTABLE") if mobile else shutil.which("chromium")
        )
    )
    context = b.new_context(
        viewport=dict(width=375, height=820), has_touch=mobile, is_mobile=mobile
    )
    t = context.new_page()
    t.set_default_timeout(12000)
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))
    t.goto(url)
    hit = t.tap if mobile else t.click
    hit("#parrot")
    problems = []
    for w in [320, 375, 560, 768, 801, 881, 1024, 1440]:
        t.set_viewport_size(dict(width=w, height=830))
        issues = t.evaluate("""()=>{
   const out=[],pick=document.querySelector('#lang')
   const boxes=()=>Array.from(document.querySelectorAll('#lang,.primary,.github,.groups button,.tray button,#level,main button,.filters input,#length,#designCall,.sample'),el=>{
    const b=el.getBoundingClientRect()
    return [el.id||el.className,b.x,b.y+scrollY,b.width,b.height]
   })
   for(const view of ['picks','variants']){
    document.getElementById(view).click()
    let ref
    for(const lang of languages){
     pick.value=lang;pick.dispatchEvent(new Event('change'))
     const select=document.getElementById('length'),style=getComputedStyle(select)
     const ctx=document.createElement('canvas').getContext('2d')
     ctx.font=style.font
     const space=select.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)
     if(Array.from(select.options,o=>o.text).some(text=>ctx.measureText(text).width>space+1))out.push(lang+' duration clipped')
     if(document.documentElement.lang!==lang || document.documentElement.scrollWidth>innerWidth)out.push(lang+' page')
     let curr=boxes()
     if(!ref)ref=curr
     if(curr.length!==ref.length)out.push(lang+' count')
     for(const [i,[name,...box]] of curr.entries()){
      if(box.some((v,j)=>Math.abs(v-ref[i][j+1])>2)) {out.push(lang+' '+view+' '+name+' '+box+' vs '+ref[i]);break}
     }
     for(const e of document.querySelectorAll('button,main .label,.groups b,.primary,.call small,#designCall')){
      if(e.scrollWidth>e.clientWidth+1 || e.scrollHeight>e.clientHeight+1){out.push(lang+' overflow '+e.className+' '+e.innerText.slice(0,18));break}
     }
    }
   }
   return out
  }""")
        print(mode, w, issues or "OK", flush=True)
        problems.extend(issues)
    t.select_option("#lang", "en")
    t.fill("#query", "parrot37")
    t.evaluate("""() => document.addEventListener("voiceplayed", e => window.playedId=e.detail, {once:true})""")
    hit("main button")
    t.wait_for_function("window.playedId==='parrot37'")
    hit(".primary")
    t.wait_for_selector("#play:enabled")
    assert t.input_value("#lang") == "en" and t.inner_text("#code") == "parrot37"
    t.select_option("#lang", "ja")
    hit(".home")
    t.wait_for_selector("main button")
    assert t.input_value("#lang") == "ja"
    other = t.context.new_page()
    other.goto(url.split("?")[0] + "synth.html")
    other.wait_for_selector("#play:enabled")
    assert other.input_value("#lang") == "ja"
    other.select_option("#lang", "ko")
    t.wait_for_function("document.documentElement.lang==='ko'")
    t.reload()
    t.wait_for_selector("main button")
    assert t.input_value("#lang") == "ko"
    assert not errors, errors
    print("sync OK", flush=True)
    assert not problems, problems
