import type { FeatureCollection } from 'geojson';
import { File } from 'expo-file-system';

import { toMbtilesUrl, toPmtilesUrl } from '../map/streetStyle';
import {
  LABELS_PACKAGE_ID,
  type InstalledPackage,
  type PackageRegistry,
} from '../../types/packages';
import {
  findInstalled,
  findInstalledStreet,
  getPackageFile,
} from './packageRegistry';

export type ActiveMapPackages = {
  mapUrl: string | null;
  mbtilesUrl: string | null;
  glyphsUrl: string | null;
  marketplaces: FeatureCollection | null;
  cityId: string | null;
  cityName: string | null;
  cityCenter: [number, number] | null;
  cityBounds: [number, number, number, number] | null;
  mapKind: 'city' | 'state' | 'country' | null;
  streetFileName: string | null;
  schema: 'protomaps' | 'openmaptiles';
  labelsInstalled: boolean;
  marketplacesInstalled: boolean;
};

function glyphsDirectoryUrl(packageId: string): string | null {
  const sample = getPackageFile(packageId, 'glyphs/NotoSansRegular/0-255.pbf');
  if (!sample.exists) {
    return null;
  }

  const glyphsRootUri = sample.parentDirectory.parentDirectory.uri.replace(/\/+$/, '');
  return `${glyphsRootUri}/{fontstack}/{range}.pbf`;
}

function streetFileName(installed: InstalledPackage): string | null {
  return installed.files[0]?.relativePath ?? null;
}

export async function loadActiveMapPackages(
  registry: PackageRegistry,
): Promise<ActiveMapPackages> {
  const downloadedStreets = findInstalledStreet(registry);
  const fileName = downloadedStreets ? streetFileName(downloadedStreets) : null;
  const streetFile =
    downloadedStreets && fileName
      ? getPackageFile(downloadedStreets.packageId, fileName)
      : null;

  const isPmtiles = Boolean(fileName?.endsWith('.pmtiles'));
  const mapUrl =
    streetFile?.exists && fileName
      ? isPmtiles
        ? toPmtilesUrl(streetFile.uri)
        : toMbtilesUrl(streetFile.uri)
      : null;

  const labelsPackage =
    findInstalled(registry, LABELS_PACKAGE_ID) ??
    registry.installed.find((item) => item.type === 'LABELS');
  const glyphsUrl = labelsPackage
    ? glyphsDirectoryUrl(labelsPackage.packageId)
    : null;

  const marketplacePackage = downloadedStreets
    ? registry.installed.find(
        (item) =>
          item.type === 'MARKETPLACES' &&
          item.regionId === downloadedStreets.regionId,
      )
    : undefined;

  let marketplaces: FeatureCollection | null = null;
  if (marketplacePackage) {
    const marketplaceFileName = marketplacePackage.files[0]?.relativePath;
    if (marketplaceFileName) {
      const marketplaceFile: File = getPackageFile(
        marketplacePackage.packageId,
        marketplaceFileName,
      );
      if (marketplaceFile.exists) {
        marketplaces = (await marketplaceFile.json()) as FeatureCollection;
      }
    }
  }

  return {
    mapUrl,
    mbtilesUrl: isPmtiles ? null : mapUrl,
    glyphsUrl,
    marketplaces,
    cityId: downloadedStreets?.regionId ?? null,
    cityName: downloadedStreets?.name.replace(/ street tiles$/i, '') ?? null,
    cityCenter: downloadedStreets?.center ?? null,
    cityBounds: downloadedStreets?.bounds ?? null,
    mapKind: downloadedStreets?.kind ?? null,
    streetFileName: fileName,
    schema: isPmtiles || downloadedStreets?.schema === 'protomaps' ? 'protomaps' : 'openmaptiles',
    labelsInstalled: Boolean(glyphsUrl),
    marketplacesInstalled: Boolean(marketplaces) || isPmtiles,
  };
}
