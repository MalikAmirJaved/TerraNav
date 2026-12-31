"""Build the local TerraNav download catalog from generated city packages and glyphs."""

from __future__ import annotations

import hashlib
import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "catalog"
PACKAGES = ROOT / "assets" / "packages"
OFFLINE = ROOT / "assets" / "offline"
OFFLINE_CATALOG = ROOT / "src" / "data" / "offlineCatalog.json"
GLYPH_SRC = ROOT / "data" / "fonts" / "noto-sans" / "Noto Sans Regular"
GLYPH_DST = CATALOG / "glyphs" / "NotoSansRegular"
EXTRACT_SCRIPT = ROOT / "scripts" / "extract-city-marketplaces.py"

CITIES = [
    {
        "cityId": "pk-islamabad",
        "name": "Islamabad",
        "slug": "islamabad",
        "center": [73.0479, 33.6844],
        "bounds": [72.90, 33.48, 73.25, 33.82],
    },
    {
        "cityId": "pk-lahore",
        "name": "Lahore",
        "slug": "lahore",
        "center": [74.3587, 31.5204],
        "bounds": [74.15, 31.40, 74.50, 31.65],
    },
    {
        "cityId": "pk-karachi",
        "name": "Karachi",
        "slug": "karachi",
        "center": [67.0011, 24.8607],
        "bounds": [66.90, 24.75, 67.20, 25.05],
    },
]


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
    CATALOG.mkdir(parents=True, exist_ok=True)

    import runpy

    runpy.run_path(str(EXTRACT_SCRIPT), run_name="__main__")

    glyph_files = copy_glyphs()
    labels_bytes = sum(item["bytes"] for item in glyph_files)
    packages: list[dict] = [
        {
            "packageId": "map-labels",
            "regionId": "shared",
            "name": "Map labels",
            "description": "Noto Sans glyphs so street, place, and marketplace names can be drawn offline.",
            "type": "LABELS",
            "version": "noto-sans-v2.0",
            "attribution": ["Noto Sans, SIL Open Font License"],
            "bytes": labels_bytes,
            "files": glyph_files,
        }
    ]
    cities: list[dict] = []

    for city in CITIES:
        streets_src = PACKAGES / f"{city['slug']}-streets.mbtiles"
        if not streets_src.exists():
            raise SystemExit(
                f"{city['name']} street tiles were not found at {streets_src}. "
                "Run npm run tiles:cities first."
            )

        streets_dst = CATALOG / streets_src.name
        shutil.copy2(streets_src, streets_dst)
        street = file_entry(streets_dst, streets_src.name)

        market_name = f"{city['slug']}-marketplaces.geojson"
        market_path = CATALOG / market_name
        if not market_path.exists():
            raise SystemExit(f"Marketplace GeoJSON was not created for {city['name']}.")
        marketplaces = file_entry(market_path, market_name)

        street_id = f"{city['cityId']}-streets"
        market_id = f"{city['cityId']}-marketplaces"
        packages.extend(
            [
                {
                    "packageId": street_id,
                    "regionId": city["cityId"],
                    "name": f"{city['name']} street tiles",
                    "description": f"Offline street tiles for {city['name']}, including road and place names.",
                    "type": "STREET",
                    "version": "2026-12-31",
                    "attribution": ["© OpenMapTiles © OpenStreetMap contributors"],
                    "bytes": street["bytes"],
                    "files": [street],
                },
                {
                    "packageId": market_id,
                    "regionId": city["cityId"],
                    "name": f"{city['name']} marketplace tiles",
                    "description": f"Named marketplace places for {city['name']}.",
                    "type": "MARKETPLACES",
                    "version": "2026-12-31",
                    "attribution": ["© OpenStreetMap contributors"],
                    "bytes": marketplaces["bytes"],
                    "files": [marketplaces],
                },
            ]
        )
        cities.append(
            {
                "cityId": city["cityId"],
                "name": city["name"],
                "center": city["center"],
                "bounds": city["bounds"],
                "streetPackageId": street_id,
                "marketplacePackageId": market_id,
                "labelsPackageId": "map-labels",
            }
        )

    catalog = {
        "catalogVersion": "2",
        "generatedFrom": "Local Planetiler OpenMapTiles city packages, OSM marketplace extracts, and OpenMapTiles Noto Sans glyphs",
        "cities": cities,
        "packages": packages,
    }

    catalog_path = CATALOG / "catalog.json"
    catalog_text = json.dumps(catalog, indent=2)
    catalog_path.write_text(catalog_text, encoding="utf-8")
    print(f"wrote {catalog_path}")

    OFFLINE.mkdir(parents=True, exist_ok=True)
    OFFLINE_CATALOG.parent.mkdir(parents=True, exist_ok=True)
    OFFLINE_CATALOG.write_text(catalog_text, encoding="utf-8")
    print(f"wrote {OFFLINE_CATALOG}")

    for city in CITIES:
        streets_name = f"{city['slug']}-streets.mbtiles"
        market_name = f"{city['slug']}-marketplaces.geojson"
        shutil.copy2(CATALOG / streets_name, OFFLINE / streets_name)
        shutil.copy2(CATALOG / market_name, OFFLINE / market_name)

    labels_zip = OFFLINE / "map-labels.zip"
    if labels_zip.exists():
        labels_zip.unlink()
    with zipfile.ZipFile(labels_zip, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for glyph_file in sorted(GLYPH_DST.glob("*.pbf")):
            archive.write(glyph_file, f"glyphs/NotoSansRegular/{glyph_file.name}")
    print(f"wrote {labels_zip} bytes={labels_zip.stat().st_size}")
    for city in cities:
        print(city["cityId"])
    for package in packages:
        print(f"{package['packageId']} bytes={package['bytes']} files={len(package['files'])}")


if __name__ == "__main__":
    main()
