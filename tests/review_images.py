"""Run from repo root with Playwright, Pillow and numpy.
python tests/review_images.py URL_WITH_TRAILING_SLASH OUTPUT_DIR desktop|mobile VERSION
Each fresh browser context saves page screenshots and a 24 by 10 contact sheet.
"""

import re

from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys, shutil, io, json
from PIL import Image
import numpy as np

failed = False
url, base, device = sys.argv[1:4]
mobile = device == "mobile"
W, H = (390, 910) if mobile else (1440, 990)
out = Path(base) / device
out.mkdir(parents=True, exist_ok=True)
atlas = {}
for name, cols, rows in [("faces", 10, 7), ("friends", 10, 5), ("wild", 10, 12)]:
    a = Image.open("assets/" + name + ".webp").convert("RGBA")
    s = a.width // cols
    for j in range(rows):
        for i in range(cols):
            atlas[name, j, i] = a.crop((s * i, s * j, s * (i + 1), s * (j + 1)))
with sync_playwright() as pw:
    b = (pw.webkit if mobile else pw.chromium).launch(
        executable_path=(
            os.getenv("WEBKIT_EXECUTABLE") if mobile else shutil.which("chromium")
        )
    )
    for theme in ("dark", "light"):
        d = out / theme
        d.mkdir(exist_ok=True)
        p = b.new_page(
            viewport=dict(width=W, height=H),
            color_scheme=theme,
            is_mobile=mobile,
            has_touch=mobile,
            reduced_motion="reduce",
        )
        errors = []
        stats = {}
        tiles = {}
        problems = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        p.set_default_timeout(45000)

        def snap(name, sel=None, bank=None, row=0):
            if sel:
                p.locator(sel).first.evaluate(
                    "el=>el.scrollIntoView({block:'center',behavior:'instant'})"
                )
            p.wait_for_timeout(160)
            js = p.evaluate(
                """()=>{const root=document.querySelector('dialog[open]')||document.body
   const rects=[...root.querySelectorAll('.plushTile,.groups .toy:not(.friend),#animals .plush')].map(el=>{
    const r=el.getBoundingClientRect(),s=getComputedStyle(el),bb=el.closest('button'),a=bb?.getBoundingClientRect()
    return [el.className.baseVal||el.className,r.x,r.y,r.width,r.height,bb?.id||bb?.dataset.call,el.closest('main,#wildCalls')!=null,s.backgroundImage.slice(0,90),a&&[a.x,a.y,a.width,a.height]]})
   return [(root===document.body?document.documentElement:root).scrollWidth-(root===document.body?document.documentElement:root).clientWidth,rects,Array.from(root.querySelectorAll('button,select')).filter(e=>!e.closest('.puzzle')&&e.clientWidth&&e.scrollWidth-e.clientWidth>3).map(e=>[e.id,e.innerText.slice(0,14),e.scrollWidth-e.clientWidth]).slice(0,4)]}"""
            )
            im = Image.open(
                io.BytesIO(
                    p.screenshot(
                        type="jpeg", quality=96, scale="css", animations="disabled"
                    )
                )
            ).convert("RGB")
            im.save(d / (name + ".jpg"), quality=86)
            stats[name] = js
            if name == "game-puzzle":
                assert js[1] and all(abs(r[-1][2] - r[-1][3]) < 1 for r in js[1])
            if name.startswith("synth-") or name in ("guide", "guideWild"):
                assert any("plushTile" in r[0] and r[3] > 0 for r in js[1])
            if js[0] > 2 or js[2]:
                problems.append([name, js[0], js[2]])
            for cl, x, y, w, h, id, card, bg, br in js[1]:
                if not w or not h:
                    continue
                if bg == "none":
                    problems.append([name, "no-background", cl])
                portrait = "plushTile" in cl and (
                    name.startswith("synth-") or name in ("guide", "guideWild")
                )
                if (
                    (bank and card or portrait)
                    and x >= 0
                    and y >= 0
                    and x + w < W + 1
                    and y + h < H + 1
                ):
                    if portrait:
                        bank = {
                            "wildArt": "wild",
                            "friends": "friends",
                            "faces": "faces",
                        }[cl.split()[1]]
                        row = int(re.search(r" r(\d+)", cl)[1])
                    col = int(re.search(r" c(\d+)", cl)[1])
                    crop = im.crop((round(x), round(y), round(x + w), round(y + h)))
                    ref = np.array(atlas[bank, row, col].resize(crop.size), dtype=float)
                    actual = np.array(crop, dtype=float)
                    mask = ref[:, :, 3] > 232
                    err = round(np.abs(ref[:, :, :3] - actual)[mask].mean(), 1)
                    key = (bank, row, col)
                    if portrait:
                        if err > 25:
                            problems.append([name, "portrait", err])
                        continue
                    if key not in tiles or tiles[key][0] > err:
                        tiles[key] = (err, crop)

        def click(sel):
            p.locator(sel).first.evaluate("e=>e.click()")

        def close():
            p.evaluate("document.querySelector('dialog[open]').close()")
            p.wait_for_timeout(60)

        p.goto(url + "?lang=zh-Hant&v=" + sys.argv[4])
        p.wait_for_selector("main .plushTile")
        p.evaluate("()=>document.fonts.ready.then(()=>true)")
        assert p.evaluate(
            "document.documentElement.classList.contains('nightSky')"
        ) == (theme == "dark")
        snap("home")
        for i, k in enumerate(
            "cat dog java capy parrot guinea bird rabbit hamster duck chick hedgehog".split()
        ):
            click("#" + k)
            bank = "faces" if i < 7 else "friends"
            j = i if i < 7 else i - 7
            if i < 2:
                click(".saveCall")
            for n in ([3, 9] if mobile else [5, 9]):
                snap(f"card-{k}-{n}", f"main .soundTile:nth-child({n}) .call", bank, j)
        click('[data-hub="explore"]')
        snap("samples", "#samples")
        click("#wildOpen")
        snap("wild")
        for i in range(12):
            click("#wildSpecies button:nth-child(%s)" % (i + 1))
            snap("wild-%02d" % i, "#wildCalls button:nth-child(5)", "wild", i)
        close()
        keys = list(atlas)
        grid = Image.new("RGB", (700, 24 * 70), "#98464b")
        for i, key in enumerate(keys):
            if key in tiles:
                grid.paste(tiles[key][1].resize((70, 70)), (i % 10 * 70, i // 10 * 70))
        grid.save(d / "all.png")
        bad = [
            (key, tiles[key][0] if key in tiles else None)
            for key in keys
            if key not in tiles or tiles[key][0] > 25
        ]
        print(device, theme, "cards", len(tiles), "bad", len(bad), bad[:5], flush=True)
        (d / "tiles.json").write_text(
            json.dumps({str(k): v[0] for k, v in tiles.items()})
        )
        for panel in [
            "collection",
            "guide",
            "kids",
            "park",
            "passport",
            "memory",
            "quiz",
            "daily",
            "piano",
            "scene",
            "band",
            "rhythm",
            "arcade",
            "journal",
            "lab",
            "timeline",
        ]:
            hub = p.locator("#" + panel + "Open").evaluate("e=>e.closest('section').id.slice(4)")
            click(f'[data-hub="{hub}"]')
            click("#" + panel + "Open")
            p.wait_for_selector("dialog[open]")
            snap(panel)
            if panel == "memory":
                for k in p.eval_on_selector_all(
                    "#tiles button", "els=>[...new Set(els.map(e=>e.dataset.key))]"
                ):
                    for i in [0, 1]:
                        p.locator('#tiles [data-key="' + k + '"]').nth(i).click()
                    p.wait_for_selector('#tiles button[data-key="' + k + '"]:disabled')
                snap("matched")
            if panel == "guide":
                click("#guideWild")
                snap("guideWild")
            if panel == "park":
                for i in range(1, 9):
                    p.select_option("#biome", index=i)
                    snap("habitat" + str(i), "#grove")
            if panel == "scene":
                click("#farm")
                snap("farm")
            if panel == "arcade":
                for mode in ["find", "echo", "mix", "sort", "odd", "puzzle", "duel"]:
                    p.select_option("#arcType", mode)
                    snap("game-" + mode, "#arcBoard")
            close()
            (d / "stats.json").write_text(json.dumps(stats))
        p.goto(url + "synth.html?v=" + sys.argv[4] + "&lang=zh-Hant")
        p.wait_for_selector("#play:enabled")
        for k in p.evaluate("groups"):
            click("#" + k)
            snap("synth-" + k, "#portrait")
        print(
            device,
            theme,
            "pages",
            len(stats),
            "errors",
            errors,
            "layout",
            problems[:7],
            flush=True,
        )
        (d / "stats.json").write_text(json.dumps(stats))
        (d / "issues.json").write_text(json.dumps([errors, problems, bad]))
        failed |= bool(errors or problems or bad)
        p.close()
    b.close()
if failed:
    sys.exit(1)
