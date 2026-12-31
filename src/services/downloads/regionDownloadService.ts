import { decompressSync, gzipSync } from 'fflate';
import { File, FileMode } from 'expo-file-system';
import {
  Compression,
  PMTiles,
  findTile,
  zxyToTileId,
  type Entry,
  type Header,
  type RangeResponse,
  type Source,
} from 'pmtiles';

import { OFFLINE_CATALOG } from '../../data/offlineCatalog';
import type { DownloadProgress, InstalledPackage } from '../../types/packages';
import type { RegionEstimate, RegionSelection } from '../../types/regions';
import {
  findInstalled,
  getPackageDirectory,
  getPackageFile,
  updateRegistry,
} from '../packages/packageRegistry';
import { installOfflinePackage } from './installService';
import {
  buildDirectories,
  buildHeader,
  buildMetadata,
  tilesForBounds,
} from './pmtilesArchive';

const MAX_DOWNLOAD_BYTES = 350 * 1024 * 1024;
const TILE_CONCURRENCY = 6;
const PLANET_HOST = 'https://build.protomaps.com';

type TileCoord = { z: number; x: number; y: number };

function dateStamp(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

async function gunzipOrPass(
  buffer: ArrayBuffer,
  compression: Compression,
): Promise<ArrayBuffer> {
  if (compression === Compression.None || compression === Compression.Unknown) {
    return buffer;
  }
  if (compression !== Compression.Gzip) {
    throw new Error('The map archive uses an unsupported compression.');
  }
  const inflated = decompressSync(new Uint8Array(buffer));
  return inflated.buffer.slice(
    inflated.byteOffset,
    inflated.byteOffset + inflated.byteLength,
  ) as ArrayBuffer;
}

export async function resolvePlanetUrl(): Promise<string> {
  const today = new Date();
  for (let daysAgo = 0; daysAgo < 10; daysAgo += 1) {
    const candidate = new Date(today);
    candidate.setUTCDate(today.getUTCDate() - daysAgo);
    const url = `${PLANET_HOST}/${dateStamp(candidate)}.pmtiles`;
    try {
      const response = await fetch(url, { method: 'HEAD' });
      if (response.ok) {
        return url;
      }
    } catch {
      // Try the previous daily build.
    }
  }
  throw new Error('The internet map archive is unavailable. Connect and try again.');
}

class HttpRangeSource implements Source {
  constructor(private readonly url: string) {}

  getKey(): string {
    return this.url;
  }

  async getBytes(offset: number, length: number): Promise<RangeResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(this.url, {
        headers: {
          Range: `bytes=${offset}-${offset + length - 1}`,
        },
        signal: controller.signal,
      });
      if (response.status !== 206 && response.status !== 200) {
        throw new Error(`The map archive request failed (${response.status}).`);
      }

      let data = await response.arrayBuffer();
      if (response.status === 200 && data.byteLength > length) {
        data = data.slice(offset, offset + length);
      }
      if (data.byteLength === 0) {
        throw new Error('The map archive returned an empty range.');
      }

      return {
        data,
        etag: response.headers.get('ETag') ?? undefined,
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('The map archive request timed out.');
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
}

function openPlanet(url: string): PMTiles {
  return new PMTiles(new HttpRangeSource(url), undefined, gunzipOrPass);
}

async function findTileEntry(
  archive: PMTiles,
  header: Header,
  tile: TileCoord,
): Promise<Entry | null> {
  if (tile.z < header.minZoom || tile.z > header.maxZoom) {
    return null;
  }

  const tileId = zxyToTileId(tile.z, tile.x, tile.y);
  let offset = header.rootDirectoryOffset;
  let length = header.rootDirectoryLength;

  for (let depth = 0; depth <= 3; depth += 1) {
    const directory = await archive.cache.getDirectory(
      archive.source,
      offset,
      length,
      header,
    );
    const entry = findTile(directory, tileId);
    if (!entry) {
      return null;
    }
    if (entry.runLength > 0) {
      return entry;
    }
    offset = header.leafDirectoryOffset + entry.offset;
    length = entry.length;
  }

  return null;
}

async function collectPresentTiles(
  archive: PMTiles,
  header: Header,
  selection: RegionSelection,
  maxZoom: number,
): Promise<Array<TileCoord & { entry: Entry }>> {
  const requested = tilesForBounds(selection.bounds, 0, maxZoom);
  const present: Array<TileCoord & { entry: Entry }> = [];

  for (const tile of requested) {
    const entry = await findTileEntry(archive, header, tile);
    if (entry) {
      present.push({ ...tile, entry });
    }
  }

  return present;
}

function uniqueStreetBytes(tiles: Array<{ entry: Entry }>): number {
  const seen = new Set<string>();
  let bytes = 0;
  for (const tile of tiles) {
    const key = `${tile.entry.offset}:${tile.entry.length}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    bytes += tile.entry.length;
  }
  return bytes;
}

async function labelsBytesIfNeeded(): Promise<number> {
  const labels = OFFLINE_CATALOG.packages.find((item) => item.packageId === 'map-labels');
  return labels?.bytes ?? 0;
}

export async function estimateRegionDownload(
  selection: RegionSelection,
  labelsAlreadyInstalled: boolean,
): Promise<RegionEstimate> {
  const planetUrl = await resolvePlanetUrl();
  const archive = openPlanet(planetUrl);
  const header = await archive.getHeader();
  let maxZoom = Math.min(selection.maxZoom, header.maxZoom);
  let present = await collectPresentTiles(archive, header, selection, maxZoom);
  let streetBytes = uniqueStreetBytes(present);

  while (streetBytes > MAX_DOWNLOAD_BYTES && maxZoom > 6) {
    maxZoom -= 1;
    present = await collectPresentTiles(archive, header, selection, maxZoom);
    streetBytes = uniqueStreetBytes(present);
  }

  const labelsBytes = labelsAlreadyInstalled ? 0 : await labelsBytesIfNeeded();
  return {
    tileCount: present.length,
    streetBytes,
    labelsBytes,
    totalBytes: streetBytes + labelsBytes,
    maxZoom,
    planetUrl,
  };
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function run(): Promise<void> {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () => run()),
  );
  return results;
}

async function downloadStreetArchive(
  selection: RegionSelection,
  estimate: RegionEstimate,
  destination: File,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<{ bytes: number; tileCount: number; minZoom: number; maxZoom: number }> {
  const archive = openPlanet(estimate.planetUrl);
  const header = await archive.getHeader();
  const present = await collectPresentTiles(
    archive,
    header,
    selection,
    estimate.maxZoom,
  );
  if (present.length === 0) {
    throw new Error(`No street tiles were found for ${selection.name}.`);
  }

  present.sort(
    (left, right) =>
      zxyToTileId(left.z, left.x, left.y) - zxyToTileId(right.z, right.x, right.y),
  );

  const tilesFile = new File(getPackageDirectory(`${selection.regionId}.partial`), 'tiles.partial');
  if (tilesFile.exists) {
    tilesFile.delete();
  }
  tilesFile.create({ intermediates: true, overwrite: true });

  const handle = tilesFile.open(FileMode.WriteOnly);
  const entries: Entry[] = [];
  let tileOffset = 0;
  let writtenTiles = 0;
  let writtenBytes = 0;
  let writeChain = Promise.resolve();

  try {
    await mapPool(present, TILE_CONCURRENCY, async (tile) => {
      const response = await archive.getZxy(tile.z, tile.x, tile.y);
      if (!response) {
        return;
      }
      const bytes = gzipSync(new Uint8Array(response.data));
      writeChain = writeChain.then(async () => {
        await handle.writeBytes(bytes);
        entries.push({
          tileId: zxyToTileId(tile.z, tile.x, tile.y),
          offset: tileOffset,
          length: bytes.byteLength,
          runLength: 1,
        });
        tileOffset += bytes.byteLength;
        writtenTiles += 1;
        writtenBytes += bytes.byteLength;
        onProgress?.({
          packageId: selection.regionId,
          bytesWritten: writtenBytes,
          bytesTotal: Math.max(estimate.streetBytes, writtenBytes),
          fileIndex: writtenTiles,
          fileCount: present.length,
        });
      });
      await writeChain;
    });
    await writeChain;
  } finally {
    handle.close();
  }

  entries.sort((left, right) => left.tileId - right.tileId);

  if (entries.length === 0) {
    throw new Error(`No street tiles were downloaded for ${selection.name}.`);
  }

  const directories = buildDirectories(entries);
  const metadata = buildMetadata(selection.name);
  const headerBytes = buildHeader({
    rootLength: directories.root.length,
    metadataLength: metadata.length,
    leafLength: directories.leaves.length,
    tileDataLength: tileOffset,
    tileCount: entries.length,
    minZoom: present.reduce((min, tile) => Math.min(min, tile.z), present[0].z),
    maxZoom: present.reduce((max, tile) => Math.max(max, tile.z), present[0].z),
    bounds: selection.bounds,
    center: selection.center,
  });

  if (destination.exists) {
    destination.delete();
  }
  destination.create({ intermediates: true, overwrite: true });
  const output = destination.open(FileMode.WriteOnly);
  try {
    await output.writeBytes(headerBytes);
    await output.writeBytes(directories.root);
    await output.writeBytes(metadata);
    if (directories.leaves.length > 0) {
      await output.writeBytes(directories.leaves);
    }

    const tileHandle = tilesFile.open(FileMode.ReadOnly);
    try {
      while (true) {
        const chunk = await tileHandle.readBytes(1024 * 1024);
        if (chunk.byteLength === 0) {
          break;
        }
        await output.writeBytes(chunk);
      }
    } finally {
      tileHandle.close();
    }
  } finally {
    output.close();
  }

  tilesFile.delete();

  return {
    bytes: destination.size,
    tileCount: entries.length,
    minZoom: present.reduce((min, tile) => Math.min(min, tile.z), present[0].z),
    maxZoom: estimate.maxZoom,
  };
}

export async function downloadRegionMap(
  selection: RegionSelection,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<InstalledPackage> {
  const labelsPackage = OFFLINE_CATALOG.packages.find(
    (item) => item.packageId === 'map-labels',
  );
  const registryBefore = await updateRegistry((current) => current);
  const labelsInstalled = Boolean(
    labelsPackage && findInstalled(registryBefore, labelsPackage.packageId),
  );

  if (labelsPackage && !labelsInstalled) {
    await installOfflinePackage(labelsPackage, onProgress);
  }

  onProgress?.({
    packageId: selection.regionId,
    bytesWritten: 0,
    bytesTotal: 1,
    fileIndex: 0,
    fileCount: 1,
  });
  const estimate = await estimateRegionDownload(selection, true);
  const stagingId = `${selection.regionId}.partial`;
  const stagingDirectory = getPackageDirectory(stagingId);
  if (stagingDirectory.exists) {
    stagingDirectory.delete();
  }
  stagingDirectory.create({ intermediates: true, idempotent: true });

  try {
    const destination = getPackageFile(stagingId, 'streets.pmtiles');
    const written = await downloadStreetArchive(
      selection,
      estimate,
      destination,
      onProgress,
    );

    const digest = await destination.digest('SHA-256');
    const packageDirectory = getPackageDirectory(selection.regionId);
    if (packageDirectory.exists) {
      packageDirectory.delete();
    }
    stagingDirectory.moveSync(packageDirectory);

    const installedFile = getPackageFile(selection.regionId, 'streets.pmtiles');
    const installed: InstalledPackage = {
      packageId: selection.regionId,
      regionId: selection.regionId,
      name: selection.name,
      type: 'STREET',
      version: estimate.planetUrl.split('/').pop() ?? 'planet',
      bytes: installedFile.size || written.bytes,
      installedAt: new Date().toISOString(),
      localDirectoryUri: packageDirectory.uri,
      files: [
        {
          relativePath: 'streets.pmtiles',
          bytes: installedFile.size || written.bytes,
          checksumSha256: digest,
        },
      ],
      center: selection.center,
      bounds: [
        selection.bounds.west,
        selection.bounds.south,
        selection.bounds.east,
        selection.bounds.north,
      ],
      kind: selection.kind,
      schema: 'protomaps',
    };

    await updateRegistry((current) => ({
      ...current,
      activeCityId: selection.regionId,
      installed: [
        ...current.installed.filter((item) => item.packageId !== installed.packageId),
        installed,
      ],
    }));

    return installed;
  } catch (error) {
    if (stagingDirectory.exists) {
      stagingDirectory.delete();
    }
    throw error instanceof Error
      ? error
      : new Error('The selected map could not be downloaded.');
  }
}
