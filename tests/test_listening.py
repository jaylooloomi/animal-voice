"""Exercise a generated group without writing test ratings into real sessions."""

import csv
import io
import shutil
import sys
import tempfile
import wave
from contextlib import redirect_stdout
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from listening import read_session, score

root = Path(sys.argv[1])
groups = sorted(root.glob("S[0-9]*"))
assert groups
with tempfile.TemporaryDirectory() as tmp:
    mock = []
    for folder in groups:
        test = Path(tmp) / folder.name
        test.mkdir()
        mock.append(test)
        shutil.copyfile(folder / "key.csv", test / "key.csv")
        with open(test / "key.csv") as key:
            rows = list(csv.DictReader(key))
        assert len(list((folder / "listen").glob("*.wav"))) == 96
        assert rows[0]["session"] in (folder / "listen/index.html").read_text(
            encoding="utf8"
        )
        with open(test / "ratings.csv", "w", newline="") as out:
            writer = csv.writer(out)
            writer.writerow(["trial", "item", "score", "issue", "session"])
            for row in rows:
                with wave.open(
                    str(folder / "listen" / (row["trial"] + row["item"] + ".wav"))
                ) as f:
                    assert (f.getframerate(), f.getsampwidth(), f.getnchannels()) == (
                        44100,
                        2,
                        1,
                    )
                    data = f.readframes(f.getnframes())
                    assert len(data) == 2 * f.getnframes() and any(data)
                writer.writerow(
                    [
                        row["trial"],
                        row["item"],
                        60 if row["version"] == "candidate" else 50,
                        "test",
                        row["session"],
                    ]
                )
    log = io.StringIO()
    with redirect_stdout(log):
        score(mock)
    assert log.getvalue().count("candidate - baseline 10.0") == 2
    for invalid in ("repeat", "mismatch", "duplicate"):
        try:
            if invalid == "repeat":
                score([mock[0], mock[0]])
            else:
                path = mock[0] / "ratings.csv"
                data = path.read_text().splitlines()
                if invalid == "mismatch":
                    original = data[1]
                    data[1] += "wrong"
                else:
                    data[1] = original
                    data.append(data[1])
                path.write_text("\n".join(data))
                read_session(mock[0])
        except ValueError:
            continue
        raise AssertionError(invalid)
    handler = partial(SimpleHTTPRequestHandler, directory=str(groups[0] / "listen"))
    with ThreadingHTTPServer(
        ("127.0.0.1", 0), handler
    ) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page()
        page.set_default_timeout(5000)
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        assert page.is_disabled("#next")
        page.locator("section button").first.click()
        page.wait_for_function("document.querySelector('input:enabled')!==null")
        assert page.is_disabled("#next")
        # The remaining interactions are simulated to test CSV serialization only.
        with page.expect_download() as download:
            page.evaluate("""()=>{
              window.Audio=class{play(){this.onended();return Promise.resolve()}}
              for(let i=0;i<24;i++){
                for(const b of document.querySelectorAll("section button"))b.click()
                for(const input of document.querySelectorAll("input"))input.value=55
                document.querySelector("form").requestSubmit()
              }
            }""")
        download.value.save_as(mock[0] / "ratings.csv")
        session, _, results = read_session(mock[0])
        assert set(results.values()) == {55}
        assert download.value.suggested_filename == f"ratings-{session}.csv"
        browser.close()
        server.shutdown()
print(len(groups), "sessions passed; all artificial test ratings discarded")
