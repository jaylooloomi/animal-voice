"""python tests/test_synth_locales.py http://localhost:8071/synth.html [chromium|webkit]"""

import sys, os, shutil
from playwright.sync_api import sync_playwright

url = sys.argv[1]
mode = sys.argv[2] if len(sys.argv) > 2 else "chromium"
snapshot = """async () => {
  await document.fonts.ready
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  let boxes={},errors=[]
  if(document.documentElement.scrollWidth>innerWidth || document.body.scrollWidth>innerWidth)errors.push("page overflows")
  const select=document.getElementById('call'),style=getComputedStyle(select)
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.font=style.font
  const space=select.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)
  if(callNames[document.documentElement.lang].some(text=>ctx.measureText(text).width>space+1))errors.push('call name clipped')
  let controls=[...document.querySelectorAll("header a, #lang, button, input[type=range], #call, #buttons, #animals, nav, figure, canvas, main, aside, article, #knobs, .files, .blend, #lab, #labName, #meter")]
  controls.forEach((el,i)=>{
    let name=el.id||el.className||el.tagName+i
    let b=el.getBoundingClientRect()
    if(!b.width || !b.height){errors.push(name+" hidden");return}
    boxes[name]=[b.left,b.top+scrollY,b.width,b.height]
    if(b.left < -1 || b.right>innerWidth+1 || el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1)
      errors.push(name+" overflow ["+el.scrollWidth+","+el.scrollHeight+"] vs ["+el.clientWidth+","+el.clientHeight+"]")
  })
  return {boxes,errors,lang:document.documentElement.lang,state:JSON.stringify([params,side,document.getElementById("call").value,document.getElementById("volume").value,...Array.from(document.querySelectorAll("#knobs input"),x=>x.value)])}
}"""
problems = []
with sync_playwright() as p:
    b = getattr(p, mode).launch(
        executable_path=(
            shutil.which("chromium")
            if mode == "chromium"
            else os.getenv("WEBKIT_EXECUTABLE")
        )
    )
    page = b.new_page(viewport={"width": 320, "height": 800}, has_touch=True)
    page.set_default_timeout(12000)
    page.on("pageerror", lambda e: problems.append(str(e)))
    page.goto(url)
    page.wait_for_selector("#play:enabled")
    page.click("#parrot")
    page.select_option("#call", index=7)
    page.locator("#buttons button").last.click()
    page.evaluate(
        """()=>{for (const [id,v] of [['volume',38],['p0',1.17],['p5',789]]){let e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))}}"""
    )
    original = page.evaluate(snapshot)["state"]
    for width in (320, 375, 560, 768, 801, 881, 1024, 1440):
        page.set_viewport_size({"width": width, "height": 850})
        for lang in page.evaluate("languages"):
            page.select_option("#lang", value=lang)
            page.evaluate("window.scrollTo(0,0)")
            r = page.evaluate(snapshot)
            issues = r["errors"]
            if r["state"] != original:
                issues.append("changed settings " + r["state"])
            if r["lang"] != lang:
                issues.append("html lang=" + r["lang"])
            if lang == "zh-Hant":
                ref = r["boxes"]
            for name, box in r["boxes"].items():
                if name not in ref:
                    issues.append("unexpected " + name)
                    continue
                delta = [round(a - b, 2) for a, b in zip(box, ref[name])]
                if any(abs(n) > 2 for n in delta):
                    issues.append(name + " Δxywh=" + str(delta))
            print(width, lang, "; ".join(issues) if issues else "OK", flush=True)
            problems.extend(issues)
    b.close()
if problems:
    sys.exit(f"{len(problems)} issues")
