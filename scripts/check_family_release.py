"""Fail closed when the public family-edition asset set is incomplete."""
import json
from pathlib import Path
root = Path("public")
manifest = json.loads((root / "memories/manifest.json").read_text(encoding="utf-8"))
expected = {
 "jungle": ["P04","P17","V07"],
 "water": ["P19","V08","V09"],
 "rain": ["V10","P05","P15","P11","P06"],
 "festival": ["V01","P08","P16","V06","P03","P10","V11"],
 "coast": ["P12","P07","P13","P18","V05"],
 "grandma": ["P14","P09","V02","V03","P01","P02","V04"],
}
assert set(manifest) == set(expected)
photos = videos = 0
def require(path):
    p = root / path
    assert p.is_file() and p.stat().st_size > 0, f"Missing or empty: {p}"
    assert p.stat().st_size < 25_000_000, f"File too large for planned upload: {p}"
for chapter, ids in expected.items():
    items = manifest[chapter]
    assert [m["id"] for m in items] == ids, f"Wrong order: {chapter}"
    for m in items:
        video = m["id"].startswith("V")
        ext = "mp4" if video else "jpg"
        assert m["type"] == ("video" if video else "photo")
        assert m["src"] == f"memories/{chapter}/{m['id'].lower()}.{ext}"
        require(m["src"])
        if video:
            assert m["poster"] == f"memories/{chapter}/{m['id'].lower()}.jpg"
            require(m["poster"])
            videos += 1
        else:
            photos += 1
assert (photos, videos) == (19, 11)
poem = json.loads((root / "memories/poem.json").read_text(encoding="utf-8"))
assert poem["title"] and poem["full"] and all(poem["excerpts"].get(k) for k in expected)
for path in ["audio/andean-wind.mp3", "sfx/capuchin.mp3", "sfx/frog-pond.mp3"]:
    require(path)
print("Verified all 19 photographs, 11 videos, posters, poem and three audio files.")
