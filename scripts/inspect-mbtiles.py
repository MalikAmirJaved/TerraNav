import json
import sqlite3
from pathlib import Path

path = Path("assets/packages/islamabad-streets.mbtiles")
connection = sqlite3.connect(path)
cursor = connection.cursor()

print("file_bytes", path.stat().st_size)
print("tables", [row[0] for row in cursor.execute("select name from sqlite_master where type='table'")])
print("---metadata---")
metadata = dict(cursor.execute("select name, value from metadata"))
for name, value in metadata.items():
    if name == "json":
        continue
    text = value if isinstance(value, str) else str(value)
    if len(text) > 400:
        text = text[:400] + "..."
    print(f"{name} = {text}")

layers = json.loads(metadata["json"])["vector_layers"]
print("vector_layers", [layer["id"] for layer in layers])
print("tile_count", cursor.execute("select count(*) from tiles_shallow").fetchone()[0])
print(
    "zoom_range",
    cursor.execute("select min(zoom_level), max(zoom_level) from tiles_shallow").fetchone(),
)
