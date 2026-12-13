"""Build a portable, network-free copy of the simulator with Python's standard library."""

import base64
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
DATA = ROOT / "data"
DOCS = ROOT / "docs"
SCRIPTS = [
    "planet.js", "view.js", "outlook.js", "film.js", "portrait.js",
    "mixer.js", "findings.js", "figures.js", "moments.js", "share.js", "app.js",
]
SETS = {
    "runs": "scenarios", "keys": "indicators", "fields": "columns",
    "distribution": "distribution", "land": "coasts", "values": "trade",
}


def inline(filename):
    return base64.b64encode((ASSETS / filename).read_bytes()).decode("ascii")


def combine(names):
    return "\n".join((SRC / name).read_text(encoding="utf8") for name in names)


def validate(data):
    cases = data["runs"]
    same_inputs = {"base", "grid", "train", "compress", "boom", "freeze"}
    assert len(data["keys"]) == 107
    assert set(cases) == same_inputs | {"liveBase", "crash", "rebound", "dotcom", "inflation", "pandemic"}
    distribution = data["distribution"]
    assert distribution["paths"] == 10_000_000
    assert math.isclose(sum(distribution["bins"]), 1, abs_tol=1e-7)
    assert math.isclose(distribution["mean"], cases["base"]["price"], abs_tol=1e-6)
    for name, run in cases.items():
        assert len(run["y"]) == 12
        assert math.isclose(run["price"] * run["shares"], run["eq"], abs_tol=1e-5)
        for year in run["y"]:
            assert year["level"] > 0
            assert all(math.isfinite(year[key]) for key in data["fields"])
        if name == "liveBase":
            continue
        series = run["macro"]
        assert len(series) == 48 and all(len(row) >= 118 for row in series)
        equal = all(a[:107] == b[:107] for a, b in zip(series, cases["base"]["macro"]))
        assert equal == (name in same_inputs), name
        for i, year in enumerate(run["y"]):
            for field, col, divisor in [("gdp", 114, 4), ("us", 107, 4), ("growth", 117, 1)]:
                value = sum(row[col] for row in series[4*i:4*i+4]) / divisor
                assert math.isclose(year[field], value, abs_tol=3e-5), (name, field, i)
    assert (ASSETS / "live.wasm").read_bytes()[:4] == b"\x00asm"


def build():
    data = {key: json.loads((DATA / (name + ".json")).read_text(encoding="utf8"))
            for key, name in SETS.items()}
    validate(data)
    encoded = []
    for key, value in data.items():
        raw = json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        encoded.append(f"const {key} = " + raw.replace("</", r"<\/") + ";")
    fields = {
        "INTER": inline("inter.woff2"),
        "PLEX": inline("plex.woff2"),
        "STYLES": combine(["dialogs.css", "style.css", "moments.css", "outlook.css"]),
        "PANELS": combine(["outlook.html", "body.html", "moments.html"]),
        "DIALOGS": combine(["dialogs.html"]),
        "DATA": "\n".join(encoded),
        "CODE": combine(SCRIPTS).replace("__NIGHT__", inline("night.jpg")),
        "WASM": inline("live.wasm"),
        "FONT_LICENSES": "\n".join((ASSETS / (font + "-LICENSE.txt")).read_text(encoding="utf8")
                                   for font in ("inter", "plex")),
    }
    template = combine(["page.html"])
    html = re.sub(r"__([A-Z_]+)__", lambda m: fields[m[1]], template)
    DOCS.mkdir(exist_ok=True)
    (DOCS / ".nojekyll").touch()
    (DOCS / "index.html").write_bytes(html.encode("utf8"))
    print("Built docs/index.html with 11 saved scenarios and the custom mixer.")


if __name__ == "__main__":
    build()
