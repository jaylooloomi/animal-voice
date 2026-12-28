import csv, base64, json, sys
from pathlib import Path

charts, dest = map(Path, sys.argv[1:])
rows = list(csv.DictReader(open("reports/vocal.csv")))
times = (charts / "time.txt").read_text().splitlines()
assert len(rows) == len(times) == 350
for row, t in zip(rows, times):
    row["time"] = t
    row["chart"] = base64.b64encode(
        (charts / (row["id"] + ".png")).read_bytes()
    ).decode()
engines = (
    Path("web/baseline.js").read_text()
    + Path("pets.js").read_text().split("function measurePets")[0]
)
dest.write_text(
    Path("web/bank.template.html")
    .read_text()
    .replace("__ENGINES__", engines)
    .replace("__ROWS__", json.dumps(rows))
)
