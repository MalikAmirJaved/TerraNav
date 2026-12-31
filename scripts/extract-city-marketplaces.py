"""Extract marketplace features for catalog cities from the local Pakistan OSM PBF."""

from __future__ import annotations

import json
from pathlib import Path

import osmium

ROOT = Path(__file__).resolve().parents[1]
PBF = ROOT / "data" / "sources" / "pakistan.osm.pbf"
CATALOG = ROOT / "catalog"

CITIES = [
    {
        "cityId": "pk-islamabad",
        "name": "Islamabad",
        "fileName": "islamabad-marketplaces.geojson",
        "bounds": (72.90, 33.48, 73.25, 33.82),
    },
    {
        "cityId": "pk-lahore",
        "name": "Lahore",
        "fileName": "lahore-marketplaces.geojson",
        "bounds": (74.15, 31.40, 74.50, 31.65),
    },
    {
        "cityId": "pk-karachi",
        "name": "Karachi",
        "fileName": "karachi-marketplaces.geojson",
        "bounds": (66.90, 24.75, 67.20, 25.05),
    },
]


def in_bounds(lon: float, lat: float, bounds: tuple[float, float, float, float]) -> bool:
    west, south, east, north = bounds
    return west <= lon <= east and south <= lat <= north


def is_marketplace(tags: osmium.osm.TagList) -> bool:
    return tags.get("amenity") == "marketplace" or tags.get("shop") == "marketplace"


def display_name(tags: osmium.osm.TagList) -> str:
    return tags.get("name:en") or tags.get("name") or "Marketplace"


def way_centroid(way: osmium.osm.Way) -> tuple[float, float] | None:
    lons: list[float] = []
    lats: list[float] = []
    for node in way.nodes:
        if node.location.valid():
            lons.append(node.location.lon)
            lats.append(node.location.lat)
    if not lons:
        return None
    return sum(lons) / len(lons), sum(lats) / len(lats)


class MarketplaceHandler(osmium.SimpleHandler):
    def __init__(self) -> None:
        super().__init__()
        self.features_by_city: dict[str, list[dict]] = {
            city["cityId"]: [] for city in CITIES
        }
        self.seen: set[tuple[str, int, str]] = set()

    def _add(
        self,
        osm_type: str,
        osm_id: int,
        lon: float,
        lat: float,
        tags: osmium.osm.TagList,
    ) -> None:
        for city in CITIES:
            key = (osm_type, osm_id, city["cityId"])
            if key in self.seen or not in_bounds(lon, lat, city["bounds"]):
                continue
            self.seen.add(key)
            self.features_by_city[city["cityId"]].append(
                {
                    "type": "Feature",
                    "id": f"{osm_type}/{osm_id}",
                    "geometry": {"type": "Point", "coordinates": [lon, lat]},
                    "properties": {
                        "osmType": osm_type,
                        "osmId": osm_id,
                        "name": display_name(tags),
                        "amenity": tags.get("amenity"),
                        "shop": tags.get("shop"),
                    },
                }
            )

    def node(self, node: osmium.osm.Node) -> None:
        if not node.location.valid() or not is_marketplace(node.tags):
            return
        self._add("node", node.id, node.location.lon, node.location.lat, node.tags)

    def way(self, way: osmium.osm.Way) -> None:
        if not is_marketplace(way.tags):
            return
        centroid = way_centroid(way)
        if centroid is None:
            return
        self._add("way", way.id, centroid[0], centroid[1], way.tags)


def main() -> None:
    if not PBF.exists():
        raise SystemExit(
            f"Pakistan OSM extract was not found at {PBF}. "
            "Generate city tiles first so Planetiler can download the extract."
        )

    handler = MarketplaceHandler()
    handler.apply_file(str(PBF), locations=True)
    CATALOG.mkdir(parents=True, exist_ok=True)

    for city in CITIES:
        features = handler.features_by_city[city["cityId"]]
        features.sort(key=lambda feature: feature["properties"]["name"])
        output = CATALOG / city["fileName"]
        collection = {
            "type": "FeatureCollection",
            "name": f"{city['name']} marketplaces",
            "attribution": "© OpenStreetMap contributors",
            "features": features,
        }
        output.write_text(
            json.dumps(collection, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"wrote {output} features={len(features)} bytes={output.stat().st_size}")


if __name__ == "__main__":
    main()
