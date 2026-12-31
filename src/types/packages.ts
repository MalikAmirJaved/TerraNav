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

export type PackageCatalog = {
  catalogVersion: string;
  generatedFrom: string;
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
};

export type PackageRegistry = {
  catalogUrl: string;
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

export const DEFAULT_CATALOG_URL = 'http://127.0.0.1:8090';

export const STREET_PACKAGE_ID = 'pk-islamabad-streets';
export const LABELS_PACKAGE_ID = 'pk-islamabad-labels';
export const MARKETPLACES_PACKAGE_ID = 'pk-islamabad-marketplaces';
