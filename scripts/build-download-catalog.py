"""Build the local TerraNav download catalog from generated packages and glyphs."""

from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "catalog"
STREETS_SRC = ROOT / "assets" / "packages" / "islamabad-streets.mbtiles"
STREETS_DST = CATALOG / "islamabad-streets.mbtiles"
MARKETPLACES = CATALOG / "islamabad-marketplaces.geojson"
GLYPH_SRC = ROOT / "data" / "fonts" / "noto-sans" / "Noto Sans Regular"
GLYPH_DST = CATALOG / "glyphs" / "NotoSansRegular"
EXTRACT_SCRIPT = ROOT / "scripts" / "extract-islamabad-marketplaces.py"

def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def file_entry(path: Path, relative_path: str) -> dict:
    return {
        "relativePath": relative_path.replace("\\", "/"),
        "bytes": path.stat().st_size,
        "checksumSha256": sha256_file(path),
    }


def copy_glyphs() -> list[dict]:
    if not GLYPH_SRC.exists():
        raise SystemExit(
            f"Noto Sans Regular glyphs were not found at {GLYPH_SRC}. "
            "Download and unzip https://github.com/openmaptiles/fonts/releases/download/v2.0/noto-sans.zip"
        )

    if GLYPH_DST.exists():
        shutil.rmtree(GLYPH_DST)
    GLYPH_DST.mkdir(parents=True, exist_ok=True)

    files: list[dict] = []
    sources = sorted(GLYPH_SRC.glob("*.pbf"))
    if not sources:
        raise SystemExit(f"No glyph PBF files were found in {GLYPH_SRC}")

    for source in sources:
        destination = GLYPH_DST / source.name
        shutil.copy2(source, destination)
        files.append(file_entry(destination, f"glyphs/NotoSansRegular/{source.name}"))
    return files


def main() -> None:
    if not STREETS_SRC.exists():
        raise SystemExit(
            f"Islamabad street tiles were not found at {STREETS_SRC}. Run npm run tiles:islamabad first."
        )

    CATALOG.mkdir(parents=True, exist_ok=True)
    shutil.copy2(STREETS_SRC, STREETS_DST)

    import runpy

    runpy.run_path(str(EXTRACT_SCRIPT), run_name="__main__")
    if not MARKETPLACES.exists():
        raise SystemExit("Marketplace GeoJSON was not created.")

    glyph_files = copy_glyphs()
    street = file_entry(STREETS_DST, "islamabad-streets.mbtiles")
    marketplaces = file_entry(MARKETPLACES, "islamabad-marketplaces.geojson")
    labels_bytes = sum(item["bytes"] for item in glyph_files)

    catalog = {
        "catalogVersion": "1",
        "generatedFrom": "Local Planetiler OpenMapTiles package, OSM marketplace extract, and OpenMapTiles Noto Sans glyphs",
        "packages": [
            {
                "packageId": "pk-islamabad-streets",
                "regionId": "pk-islamabad",
                "name": "Islamabad street map",
                "description": "Offline street tiles for the Islamabad area, including road and place names.",
                "type": "STREET",
                "version": "2026-12-30",
                "attribution": ["© OpenMapTiles © OpenStreetMap contributors"],
                "bytes": street["bytes"],
                "files": [street],
            },
            {
                "packageId": "pk-islamabad-labels",
                "regionId": "pk-islamabad",
                "name": "Map labels",
                "description": "Noto Sans glyphs so street, place, and marketplace names can be drawn offline.",
                "type": "LABELS",
                "version": "noto-sans-v2.0",
                "attribution": ["Noto Sans, SIL Open Font License"],
                "bytes": labels_bytes,
                "files": glyph_files,
            },
            {
                "packageId": "pk-islamabad-marketplaces",
                "regionId": "pk-islamabad",
                "name": "Islamabad marketplaces",
                "description": "Named marketplace places extracted from OpenStreetMap for the Islamabad area.",
                "type": "MARKETPLACES",
                "version": "2026-12-30",
                "attribution": ["© OpenStreetMap contributors"],
                "bytes": marketplaces["bytes"],
                "files": [marketplaces],
            },
        ],
    }

    catalog_path = CATALOG / "catalog.json"
    catalog_path.write_text(json.dumps(catalog, indent=2), encoding="utf-8")
    print(f"wrote {catalog_path}")
    for package in catalog["packages"]:
        print(f"{package['packageId']} bytes={package['bytes']} files={len(package['files'])}")


if __name__ == "__main__":
    main()
