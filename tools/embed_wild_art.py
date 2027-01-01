from pathlib import Path
from base64 import b64encode

sheet = b64encode(Path("assets/wild.webp").read_bytes()).decode()
Path("web/wild-art.css").write_text(
    "/* Embedded copy of assets/wild.webp for WebKit. Keep the external fallback in landing.css. */\n.plushTile.wildArt{background-image:url(data:image/webp;base64,"
    + sheet
    + ")}\n"
)
