"""Exercise the real library buttons and verify their actual player WAV against the preset."""

from playwright.sync_api import sync_playwright
import sys, csv, shutil, os

url, mode, out = sys.argv[1:]
mobile = mode == "webkit"
with sync_playwright() as p:
    b = getattr(p, mode).launch(
        executable_path=(
            os.environ.get("WEBKIT_EXECUTABLE") if mobile else shutil.which("chromium")
        )
    )
    t = b.new_page(
        viewport=dict(width=375 if mobile else 1320, height=840),
        has_touch=mobile,
        is_mobile=mobile,
    )
    t.set_default_timeout(10000)
    t.goto(url)
    hit = t.tap if mobile else t.click
    t.wait_for_function("petIndex.size===350")
    t.add_script_tag(path="web/baseline.js")  # Historic reference, test only
    curated = os.getenv("CURATED") == "1"
    if curated:
        with open("reports/curation.csv") as source:
            rows = list(csv.DictReader(source))
    else:
        hit("#variants")
    with open(out, "w") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["card", "slot", "frames", "peak", "prior_equal", "wav_sha256"])
        for family, group in enumerate(
            ["cat", "bird", "dog", "java", "capy", "parrot", "guinea"]
        ):
            if (
                group
                not in os.getenv(
                    "CHECK_GROUPS", "cat bird dog java capy parrot guinea"
                ).split()
            ):
                continue

            hit("#" + group)
            slots = range(50)
            if curated:
                slots = [
                    int(row["representative"][-2:]) - 1
                    for row in rows[family * 50 : family * 50 + 50 : 5]
                ]
                assert len(set(t.locator("main .label").all_text_contents())) == 10
            assert t.locator("main button").count() == len(slots)
            for j in slots:
                key = group + str(j + 1).zfill(2)
                i = family * 50 + j
                selector = 'main [data-call="' + key + '"]'
                if j == slots[0]:
                    hit(selector)
                else:
                    t.locator(selector).evaluate("el=>el.click()")
                t.wait_for_function(
                    "id=>current?.id===id && current.started && current.player.currentTime>0",
                    arg=key,
                )
                stats = t.evaluate(
                    """async ([id,i])=>{
      if(current.id!==id || petIndex.get(id)!==i) throw Error('mapping '+id)
      const data=new Uint8Array(await(await fetch(current.player.src)).arrayBuffer())
      const x=petSamples(i).slice(),y=petSamples(i,true).slice()
      const expected=new Uint8Array(await wav(x,2).arrayBuffer())
      if(data.length!==expected.length || data.some((s,k)=>s!==expected[k]))throw Error('wav '+id)
      const peak=x.reduce((a,v)=>Math.max(a,Math.abs(v)),0)
      if(!(peak>.01 && peak<1))throw Error('level '+id)
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).map(n=>n.toString(16).padStart(2,'0')).join('')
      return [x.length,peak.toFixed(5),x.length===y.length && x.every((v,k)=>v===y[k]),hash]
    }""",
                    [key, i],
                )
                w.writerow([key, i, *stats])
                f.flush()
            print(group, "OK", flush=True)
    b.close()
