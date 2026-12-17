"""Optional export. Run python3 build.py in this folder to make a portable HTML game."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "Healthy-Heroes.html"
TYPES = {
    ".svg": "image/svg+xml", ".webp": "image/webp",
    ".mp3": "audio/mpeg", ".woff2": "font/woff2"
}


def data_url(path):
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{TYPES[path.suffix]};base64,{encoded}"


def export():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    # Put background art only once in the portable version.
    css = css.replace("url('assets/art/timo.webp')", "var(--landscape)")
    css = ":root{--landscape:url('assets/art/timo.webp')}\n" + css
    html = re.sub(r' *<link rel="preload".*?>\n', '', html)
    assets = {}
    credits = []
    for file in sorted((ROOT / "assets").rglob("*")):
        if file.suffix == ".txt":
            credits.append(file.read_text(encoding="utf-8"))
        elif file.suffix in TYPES:
            path = file.relative_to(ROOT).as_posix()
            url = data_url(file)
            if path in css:
                css = css.replace(path, url)
            elif path in html:
                html = html.replace(path, url)
            else:
                assets[path] = url
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>'+css+'</style>')
    scripts = re.findall(r'<script defer src="(.*?)"></script>', html)
    assert scripts and scripts[-1] == 'game.js'
    html = re.sub(r' *<script defer src=".*?"></script>\n', '', html)
    tail = "<!-- Font licences\n" + "\n".join(credits) + "\n-->\n"
    tail += '<script>window.embeddedAssets=' + json.dumps(assets) + ';</script>\n'
    for script in scripts:
        js = (ROOT / script).read_text(encoding="utf-8")
        assert "</script" not in js.lower()
        tail += "<script>\n" + js + "\n</script>\n"
    OUTPUT.write_text(html.replace("</body>", tail+"</body>"), encoding="utf-8")
    print(f"Created {OUTPUT.name} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    export()
