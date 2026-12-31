import type { FeatureCollection } from 'geojson';
import { File } from 'expo-file-system';

import { toMbtilesUrl } from '../map/streetStyle';
import {
  LABELS_PACKAGE_ID,
  MARKETPLACES_PACKAGE_ID,
  STREET_PACKAGE_ID,
  type PackageRegistry,
} from '../../types/packages';
import { loadBundledStreetPackage } from './bundledStreetPackage';
import { findInstalled, getPackageFile } from './packageRegistry';

export type ActiveMapPackages = {
  mbtilesUrl: string;
  glyphsUrl: string | null;
  marketplaces: FeatureCollection | null;
  streetSource: 'downloaded' | 'bundled';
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

export async function loadActiveMapPackages(
  registry: PackageRegistry,
): Promise<ActiveMapPackages> {
  const downloadedStreets = findInstalled(registry, STREET_PACKAGE_ID);
  const streetFile = downloadedStreets
    ? getPackageFile(STREET_PACKAGE_ID, 'islamabad-streets.mbtiles')
    : null;

  let mbtilesUrl: string;
  let streetSource: ActiveMapPackages['streetSource'];

  if (streetFile?.exists) {
    mbtilesUrl = toMbtilesUrl(streetFile.uri);
    streetSource = 'downloaded';
  } else {
    const bundled = await loadBundledStreetPackage();
    mbtilesUrl = bundled.mbtilesUrl;
    streetSource = 'bundled';
  }

  const labelsInstalled = Boolean(findInstalled(registry, LABELS_PACKAGE_ID));
  const glyphsUrl = labelsInstalled ? glyphsDirectoryUrl(LABELS_PACKAGE_ID) : null;

  const marketplacesInstalled = Boolean(
    findInstalled(registry, MARKETPLACES_PACKAGE_ID),
  );
  let marketplaces: FeatureCollection | null = null;
  if (marketplacesInstalled) {
    const marketplaceFile: File = getPackageFile(
      MARKETPLACES_PACKAGE_ID,
      'islamabad-marketplaces.geojson',
    );
    if (marketplaceFile.exists) {
      marketplaces = (await marketplaceFile.json()) as FeatureCollection;
    }
  }

  return {
    mbtilesUrl,
    glyphsUrl,
    marketplaces,
    streetSource,
    labelsInstalled: Boolean(glyphsUrl),
    marketplacesInstalled: Boolean(marketplaces),
  };
}
