"""Cycle the tools in each language. Run from the repo root with a base URL ending in /."""

from playwright.sync_api import sync_playwright
import sys, os, shutil

with sync_playwright() as pw:
    for m in [True, False]:
        b = (pw.webkit if m else pw.chromium).launch(
            executable_path=(
                os.getenv("WEBKIT_EXECUTABLE") if m else shutil.which("chromium")
            )
        )
        p = b.new_page(
            viewport=dict(width=320 if m else 1080, height=760),
            is_mobile=m,
            has_touch=m,
            reduced_motion="reduce",
            color_scheme="dark" if m else "light",
        )
        p.set_default_timeout(20000)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.goto(sys.argv[1] + "?v=animalvoice-1")
        p.wait_for_selector("body[data-view]")
        out = {}
        for lang in p.evaluate("languages"):
            out[lang] = p.evaluate(
                """async lang=>{
    const click=s=>document.querySelector(s).click(), results={};
    click('[data-hub=mine]');
    const l=document.querySelector('#lang');l.value=lang;l.dispatchEvent(new Event('change',{bubbles:true}));
    await new Promise(r=>requestAnimationFrame(r));
    for(const hub of ['explore','create','games','mine']){
     click('[data-hub='+hub+']')
     for(const button of document.querySelectorAll('#hub-'+hub+' > button[id$=Open]')){
      button.click();
      const d=document.querySelector('dialog[open]');
      if(!d)throw Error(button.id);
      const issues=[];
      if(d.scrollWidth>d.clientWidth+3)issues.push('dialog '+(d.scrollWidth-d.clientWidth))
      for(const e of d.querySelectorAll('button,select,a,input[type=text]')){
       if(!e.clientWidth)continue;
       if(e.scrollWidth>e.clientWidth+3)issues.push((e.id||e.textContent.slice(0,15))+' +'+(e.scrollWidth-e.clientWidth));
      }
      results[button.id]=issues;
      d.close();await new Promise(r=>requestAnimationFrame(r))
     }
    }
    return results
   }""",
                lang,
            )
            print(
                m,
                lang,
                len(out[lang]),
                {k: v[:3] for k, v in out[lang].items() if v},
                errors[:1],
                flush=True,
            )
        assert not errors, errors
        assert len(out) == 12 and all(
            len(panels) == 17 and not any(panels.values()) for panels in out.values()
        )
        b.close()
