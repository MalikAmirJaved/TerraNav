import { gzipSync } from 'fflate';
import {
  Compression,
  type Entry,
  type Header,
} from 'pmtiles';

import type { RegionBounds } from '../../types/regions';

const HEADER_SIZE = 127;
const MAX_ROOT_BYTES = 16257;

function writeVarint(target: number[], value: number): void {
  let remaining = value;
  while (remaining >= 0x80) {
    target.push((remaining & 0x7f) | 0x80);
    remaining = Math.floor(remaining / 128);
  }
  target.push(remaining);
}

function writeUint64(view: DataView, offset: number, value: number): void {
  const low = value >>> 0;
  const high = Math.floor(value / 0x100000000);
  view.setUint32(offset, low, true);
  view.setUint32(offset + 4, high, true);
}

function writePosition(view: DataView, offset: number, lon: number, lat: number): void {
  view.setInt32(offset, Math.round(lon * 10_000_000), true);
  view.setInt32(offset + 4, Math.round(lat * 10_000_000), true);
}

export function serializeDirectory(entries: Entry[]): Uint8Array {
  const bytes: number[] = [];
  writeVarint(bytes, entries.length);

  let lastId = 0;
  for (const entry of entries) {
    writeVarint(bytes, entry.tileId - lastId);
    lastId = entry.tileId;
  }
  for (const entry of entries) {
    writeVarint(bytes, entry.runLength);
  }
  for (const entry of entries) {
    writeVarint(bytes, entry.length);
  }

  let nextByte = 0;
  entries.forEach((entry, index) => {
    if (index > 0 && entry.offset === nextByte) {
      writeVarint(bytes, 0);
    } else {
      writeVarint(bytes, entry.offset + 1);
    }
    nextByte = entry.offset + entry.length;
  });

  return gzipSync(Uint8Array.from(bytes));
}

function splitLeafDirectories(entries: Entry[]): Entry[][] {
  const leaves: Entry[][] = [];
  let current: Entry[] = [];

  for (const entry of entries) {
    current.push(entry);
    if (serializeDirectory(current).length > 4096 && current.length > 1) {
      current.pop();
      leaves.push(current);
      current = [entry];
    }
  }

  if (current.length > 0) {
    leaves.push(current);
  }
  return leaves;
}

export function buildDirectories(tileEntries: Entry[]): {
  root: Uint8Array;
  leaves: Uint8Array;
  leafEntries: Entry[];
} {
  const rootOnly = serializeDirectory(tileEntries);
  if (rootOnly.length <= MAX_ROOT_BYTES) {
    return { root: rootOnly, leaves: new Uint8Array(), leafEntries: [] };
  }

  const groups = splitLeafDirectories(tileEntries);
  const leafChunks: Uint8Array[] = [];
  const rootEntries: Entry[] = [];
  let leafOffset = 0;

  for (const group of groups) {
    const encoded = serializeDirectory(group);
    rootEntries.push({
      tileId: group[0].tileId,
      offset: leafOffset,
      length: encoded.length,
      runLength: 0,
    });
    leafChunks.push(encoded);
    leafOffset += encoded.length;
  }

  const leaves = new Uint8Array(leafOffset);
  let cursor = 0;
  for (const chunk of leafChunks) {
    leaves.set(chunk, cursor);
    cursor += chunk.length;
  }

  let root = serializeDirectory(rootEntries);
  if (root.length > MAX_ROOT_BYTES) {
    throw new Error('The downloaded map directory is too large for this device.');
  }

  return { root, leaves, leafEntries: rootEntries };
}

export function buildHeader(options: {
  rootLength: number;
  metadataLength: number;
  leafLength: number;
  tileDataLength: number;
  tileCount: number;
  minZoom: number;
  maxZoom: number;
  bounds: RegionBounds;
  center: [number, number];
}): Uint8Array {
  const header = new Uint8Array(HEADER_SIZE);
  header.set([0x50, 0x4d, 0x54, 0x69, 0x6c, 0x65, 0x73, 0x03]);
  const view = new DataView(header.buffer);

  const rootOffset = HEADER_SIZE;
  const metadataOffset = rootOffset + options.rootLength;
  const leafOffset = metadataOffset + options.metadataLength;
  const tileDataOffset = leafOffset + options.leafLength;

  writeUint64(view, 8, rootOffset);
  writeUint64(view, 16, options.rootLength);
  writeUint64(view, 24, metadataOffset);
  writeUint64(view, 32, options.metadataLength);
  writeUint64(view, 40, leafOffset);
  writeUint64(view, 48, options.leafLength);
  writeUint64(view, 56, tileDataOffset);
  writeUint64(view, 64, options.tileDataLength);
  writeUint64(view, 72, options.tileCount);
  writeUint64(view, 80, options.tileCount);
  writeUint64(view, 88, options.tileCount);

  header[96] = 0;
  header[97] = Compression.Gzip;
  header[98] = Compression.Gzip;
  header[99] = 1;
  header[100] = options.minZoom;
  header[101] = options.maxZoom;
  writePosition(view, 102, options.bounds.west, options.bounds.south);
  writePosition(view, 110, options.bounds.east, options.bounds.north);
  header[118] = Math.min(options.maxZoom, Math.max(options.minZoom, 12));
  writePosition(view, 119, options.center[0], options.center[1]);
  return header;
}

export function buildMetadata(name: string): Uint8Array {
  const json = JSON.stringify({
    name,
    description: `Offline street map for ${name}`,
    attribution: '© Protomaps © OpenStreetMap contributors',
    type: 'baselayer',
    version: '1.0.0',
    format: 'pbf',
    vector_layers: [
      { id: 'earth' },
      { id: 'landcover' },
      { id: 'landuse' },
      { id: 'water' },
      { id: 'roads' },
      { id: 'buildings' },
      { id: 'boundaries' },
      { id: 'places' },
      { id: 'pois' },
    ],
  });
  return gzipSync(new TextEncoder().encode(json));
}

export function lonToTileX(longitude: number, zoom: number): number {
  const tiles = 2 ** zoom;
  const x = Math.floor(((longitude + 180) / 360) * tiles);
  return Math.min(tiles - 1, Math.max(0, x));
}

export function latToTileY(latitude: number, zoom: number): number {
  const tiles = 2 ** zoom;
  const clamped = Math.min(85.05112878, Math.max(-85.05112878, latitude));
  const radians = (clamped * Math.PI) / 180;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2) * tiles,
  );
  return Math.min(tiles - 1, Math.max(0, y));
}

export function tilesForBounds(
  bounds: RegionBounds,
  minZoom: number,
  maxZoom: number,
): Array<{ z: number; x: number; y: number }> {
  const tiles: Array<{ z: number; x: number; y: number }> = [];
  for (let z = minZoom; z <= maxZoom; z += 1) {
    const xMin = lonToTileX(bounds.west, z);
    const xMax = lonToTileX(bounds.east, z);
    const yMin = latToTileY(bounds.north, z);
    const yMax = latToTileY(bounds.south, z);
    for (let x = xMin; x <= xMax; x += 1) {
      for (let y = yMin; y <= yMax; y += 1) {
        tiles.push({ z, x, y });
      }
    }
  }
  return tiles;
}

export function readHeaderZoom(header: Header): { minZoom: number; maxZoom: number } {
  return { minZoom: header.minZoom, maxZoom: header.maxZoom };
}
