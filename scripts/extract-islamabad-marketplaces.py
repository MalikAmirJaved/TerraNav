"""Extract Islamabad-area marketplace features from the local Pakistan OSM PBF."""

from __future__ import annotations

import json
from pathlib import Path

import osmium

ROOT = Path(__file__).resolve().parents[1]
PBF = ROOT / "data" / "sources" / "pakistan.osm.pbf"
OUTPUT = ROOT / "catalog" / "islamabad-marketplaces.geojson"

WEST, SOUTH, EAST, NORTH = 72.90, 33.48, 73.25, 33.82


def in_bounds(lon: float, lat: float) -> bool:
    return WEST <= lon <= EAST and SOUTH <= lat <= NORTH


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
        self.features: list[dict] = []
        self.seen: set[tuple[str, int]] = set()

    def _add(
        self,
        osm_type: str,
        osm_id: int,
        lon: float,
        lat: float,
        tags: osmium.osm.TagList,
    ) -> None:
        key = (osm_type, osm_id)
        if key in self.seen or not in_bounds(lon, lat):
            return
        self.seen.add(key)
        self.features.append(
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
            "Generate Islamabad tiles first so Planetiler can download the extract."
        )

    handler = MarketplaceHandler()
    handler.apply_file(str(PBF), locations=True)
    handler.features.sort(key=lambda feature: feature["properties"]["name"])

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    collection = {
        "type": "FeatureCollection",
        "name": "Islamabad marketplaces",
        "attribution": "© OpenStreetMap contributors",
        "features": handler.features,
    }
    OUTPUT.write_text(json.dumps(collection, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {OUTPUT} features={len(handler.features)} bytes={OUTPUT.stat().st_size}")


if __name__ == "__main__":
    main()
