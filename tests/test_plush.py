from playwright.sync_api import sync_playwright
import io, os, sys, shutil
from PIL import Image


def check_art(page, selector, sheet, embedded=False):
    # Inspect the resolved URLs from the actual rendered tiles. Preloading
    # assets by name misses relative URLs that escape the Pages project path.
    page.eval_on_selector_all(
        selector,
        """async (tiles, [sheet, embedded]) => {
        if(!tiles.length) throw Error('Missing tiles')
        const urls=new Set(tiles.map(el=>getComputedStyle(el).backgroundImage))
        const expected=new URL('assets/'+sheet+'.webp',document.baseURI).href
        for(const bg of urls){
          const src=bg.slice(5,-2)
          if(embedded ? !src.startsWith('data:image/webp;base64,') : src!==expected)
            throw Error('Unexpected atlas: '+src.slice(0,120))
          const image=new Image()
          image.src=src
          await image.decode()
        }
    }""",
        [sheet, embedded],
    )


def check_cat_pixels(page, mobile):
    # The red channel of the cream/orange cats contrasts with the navy cards.
    page.evaluate(
        "document.querySelector('main button').scrollIntoView({block:'center'})"
    )
    page.wait_for_timeout(350)
    boxes = page.locator("main .plushTile").evaluate_all(
        "els=>els.slice(0,6).map(el=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,x+width,y+height]})"
    )
    screen = Image.open(
        io.BytesIO(page.screenshot(path=f"/tmp/cat67-{mobile}.png", scale="css"))
    )
    for i, box in enumerate(boxes):
        x, y, right, bottom = box
        if bottom > screen.height:
            continue
        hist = screen.crop((x, y, right, bottom)).getchannel("R").histogram()
        assert sum(hist[150:]) > sum(hist) * 0.12, ("Blank cat tile", i, box)
    assert boxes[3][3] <= screen.height


with sync_playwright() as pw:
    for mobile in [False, True]:
        b = (pw.webkit if mobile else pw.chromium).launch(
            executable_path=(
                os.getenv("WEBKIT_EXECUTABLE") if mobile else shutil.which("chromium")
            )
        )
        p = b.new_page(
            viewport=dict(width=390 if mobile else 1440, height=900),
            has_touch=mobile,
            is_mobile=mobile,
            color_scheme="dark",
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(35000)
        p.goto(sys.argv[1] + "?v=animalvoice-1&lang=zh-Hant")
        hit = p.tap if mobile else p.click
        p.wait_for_selector("main .plushTile")
        check_art(p, "main .plushTile", "faces")
        check_cat_pixels(p, mobile)
        hit("#java")
        p.locator("main").screenshot(path="/tmp/java65%d.png" % mobile)
        p.locator(".groups").screenshot(path="/tmp/row65%d.png" % mobile)
        print("home", mobile, errors, flush=True)
        for key in p.evaluate("Object.keys(categories)"):
            p.evaluate("key=>document.getElementById(key).click()", key)
            check_art(
                p,
                "main .plushTile",
                (
                    "friends"
                    if key in ("rabbit", "hamster", "duck", "chick", "hedgehog")
                    else "faces"
                ),
            )
            assert p.locator("main .plushTile").count() == 10, key
            assert p.evaluate(
                "new Set([...document.querySelectorAll('main .plushTile')].map(x=>getComputedStyle(x).backgroundPosition)).size===10"
            )
        p.evaluate(
            "document.addEventListener('voiceplayed',e=>window.heard65=e.detail,{once:true})"
        )
        hit("main button")
        p.wait_for_function("window.heard65?.startsWith('hedgehog')")
        for id in ["journal", "guide", "park", "band", "kids", "wild"]:
            hub = p.locator("#" + id + "Open").evaluate("e=>e.closest('section').id.slice(4)")
            hit(f'[data-hub="{hub}"]')
            hit("#" + id + "Open")
            p.wait_for_selector("dialog[open] .plushTile")
            if id == "wild":
                for i in range(12):
                    p.evaluate(
                        'i=>document.querySelector("#wildSpecies").children[i].click()',
                        i,
                    )
                    check_art(p, "#wildCalls .plushTile", "wild", embedded=True)
                    assert p.evaluate(
                        "new Set([...document.querySelectorAll('#wildCalls .plushTile')].map(x=>getComputedStyle(x).backgroundPosition)).size===10"
                    )
                p.screenshot(path="/tmp/wild65%d.png" % mobile)
            p.evaluate("document.querySelector('dialog[open]').close()")
        print("dialogs", mobile, errors, flush=True)
        p.goto(sys.argv[1] + "synth.html?v=animalvoice-1&lang=zh-Hant")
        hit("#rabbit")
        p.screenshot(path="/tmp/synth65%d.png" % mobile)
        for key in p.evaluate("groups"):
            p.evaluate("k=>document.getElementById(k).click()", key)
            check_art(
                p,
                "#portrait .plushTile",
                (
                    "friends"
                    if key in ("rabbit", "hamster", "duck", "chick", "hedgehog")
                    else "faces"
                ),
                True,
            )
            assert p.locator("#portrait .plushTile").count() == 1
        hit("#hedgehog")
        p.wait_for_selector("#play:enabled")
        p.evaluate(
            "new MutationObserver(()=>{if(playing)window.play65=true}).observe(document.querySelector('figure'),{attributes:true})"
        )
        hit("#play")
        p.wait_for_function("window.play65")
        assert not errors, errors
        print("synth", mobile, "OK", flush=True)
        b.close()
