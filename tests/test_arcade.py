"""Test biomes, custom habitat, arcade modes and localizations."""

from playwright.sync_api import sync_playwright
import os, sys, shutil

with sync_playwright() as pw:
    for mobile in (False, True):
        engine = pw.webkit if mobile else pw.chromium
        b = engine.launch(
            executable_path=(
                os.getenv("WEBKIT_EXECUTABLE") if mobile else shutil.which("chromium")
            )
        )
        p = b.new_page(
            viewport={"width": 320 if mobile else 1360, "height": 812},
            is_mobile=mobile,
            has_touch=mobile,
        )
        errors = []
        p.on("pageerror", lambda e: print(e.stack) or errors.append(str(e)))
        p.set_default_timeout(90000)
        p.goto(sys.argv[1])
        p.wait_for_selector("main button")
        hit = p.tap if mobile else p.click
        hit("#parkOpen")
        for i in range(9):
            p.select_option("#biome", index=i)
            assert p.locator("#residents button").count() == 6
        p.select_option("#animalPicks select >> nth=0", "fox")
        hit("#residents button")
        p.wait_for_function("voices.size>0", polling=15)
        hit("#wander")
        p.wait_for_selector("#timeLeft:not(:empty)")
        hit("#parkClose")
        p.wait_for_function("!voices.size")
        hit("#arcadeOpen")
        for mode in ["find", "echo", "mix", "sort", "odd", "duel", "puzzle"]:
            p.select_option("#arcType", mode)
            if mode == "puzzle":
                for i in range(4):
                    labels = p.eval_on_selector_all(
                        "#arcBoard button",
                        'bs=>bs.map(b=>Number(b.getAttribute("aria-label").split(" → ")[1])-1)',
                    )
                    if labels[i] != i:
                        hit(f"#arcBoard button:nth-child({i+1})")
                        hit(f"#arcBoard button:nth-child({labels.index(i)+1})")
            else:
                hit("#arcPlay")
                p.wait_for_selector("#arcBoard button:enabled")
                if mode == "duel":
                    hit('#arcBoard [data-team="0"] button')
                    hit('#arcBoard [data-team="1"] button')
                else:
                    for _ in range(3):
                        hit("#arcBoard button")
            assert p.locator("#arcNext").is_enabled(), mode
            print(engine.name, mode, "OK", flush=True)
        hit("#arcadeClose")
        for lang in p.evaluate("languages"):
            p.select_option("#lang", lang)
            for dialog in ["park", "arcade"]:
                assert p.evaluate(
                    """async id=>{
                    const d=document.getElementById(id);
                    document.getElementById(id+"Open").click();
                    await document.fonts.ready;
                    const ok=d.open && d.scrollWidth<=d.clientWidth+1 && !d.innerText.includes("undefined");
                    const closed=new Promise(r=>d.addEventListener("close",r,{once:true}));
                    d.close();await closed;
                    return ok;
                }""",
                    dialog,
                ), (lang, dialog)
        assert not errors, errors
        print(engine.name, "locales OK", flush=True)
        b.close()
