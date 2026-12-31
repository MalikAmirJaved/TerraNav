export type PackageType = 'STREET' | 'LABELS' | 'MARKETPLACES';

export type PackageFileManifest = {
  relativePath: string;
  bytes: number;
  checksumSha256: string;
};

export type CatalogPackage = {
  packageId: string;
  regionId: string;
  name: string;
  description: string;
  type: PackageType;
  version: string;
  attribution: string[];
  bytes: number;
  files: PackageFileManifest[];
};

export type CatalogCity = {
  cityId: string;
  name: string;
  center: [number, number];
  bounds: [number, number, number, number];
  streetPackageId: string;
  marketplacePackageId: string;
  labelsPackageId: string;
};

export type PackageCatalog = {
  catalogVersion: string;
  generatedFrom: string;
  cities: CatalogCity[];
  packages: CatalogPackage[];
};

export type InstalledPackage = {
  packageId: string;
  regionId: string;
  name: string;
  type: PackageType;
  version: string;
  bytes: number;
  installedAt: string;
  localDirectoryUri: string;
  files: PackageFileManifest[];
  center?: [number, number];
  bounds?: [number, number, number, number];
  kind?: 'city' | 'state' | 'country';
  schema?: 'protomaps' | 'openmaptiles';
};

export type PackageRegistry = {
  catalogUrl: string;
  activeCityId: string | null;
  showLabels: boolean;
  showMarketplaces: boolean;
  installed: InstalledPackage[];
};

export type DownloadProgress = {
  packageId: string;
  bytesWritten: number;
  bytesTotal: number;
  fileIndex: number;
  fileCount: number;
};

export const CATALOG_URL_CANDIDATES = [
  'http://127.0.0.1:8090',
  'http://10.0.2.2:8090',
];

export const DEFAULT_CATALOG_URL = CATALOG_URL_CANDIDATES[0];

export const LABELS_PACKAGE_ID = 'map-labels';

export const CITY_CENTERS: Record<string, [number, number]> = {
  'pk-islamabad': [73.0479, 33.6844],
  'pk-lahore': [74.3587, 31.5204],
  'pk-karachi': [67.0011, 24.8607],
};
