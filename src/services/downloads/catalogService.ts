import { File, Paths } from 'expo-file-system';

import type { CatalogPackage, PackageCatalog } from '../../types/packages';

function isPackageFile(value: unknown): boolean {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const file = value as Record<string, unknown>;
  return (
    typeof file.relativePath === 'string' &&
    typeof file.bytes === 'number' &&
    typeof file.checksumSha256 === 'string'
  );
}

function isCatalogPackage(value: unknown): value is CatalogPackage {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.packageId === 'string' &&
    typeof item.regionId === 'string' &&
    typeof item.name === 'string' &&
    typeof item.description === 'string' &&
    (item.type === 'STREET' || item.type === 'LABELS' || item.type === 'MARKETPLACES') &&
    typeof item.version === 'string' &&
    Array.isArray(item.attribution) &&
    typeof item.bytes === 'number' &&
    Array.isArray(item.files) &&
    item.files.every(isPackageFile)
  );
}

export function joinCatalogUrl(catalogUrl: string, relativePath: string): string {
  const base = catalogUrl.replace(/\/+$/, '');
  const encoded = relativePath
    .split('/')
    .filter(Boolean)
    .map((part) => encodeURIComponent(part))
    .join('/');
  return `${base}/${encoded}`;
}

export async function fetchPackageCatalog(catalogUrl: string): Promise<PackageCatalog> {
  const destination = new File(Paths.cache, 'terranav-catalog.json');
  if (destination.exists) {
    destination.delete();
  }

  let downloaded: File;
  try {
    downloaded = await File.downloadFileAsync(
      joinCatalogUrl(catalogUrl, 'catalog.json'),
      destination,
      { idempotent: true },
    );
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? error.message
        : 'The download catalog is unavailable.',
    );
  }

  const parsed = (await downloaded.json()) as Partial<PackageCatalog>;
  if (!Array.isArray(parsed.packages) || !parsed.packages.every(isCatalogPackage)) {
    throw new Error('The catalog file is not a valid TerraNav package list.');
  }

  return {
    catalogVersion:
      typeof parsed.catalogVersion === 'string' ? parsed.catalogVersion : 'unknown',
    generatedFrom:
      typeof parsed.generatedFrom === 'string' ? parsed.generatedFrom : 'Unknown source',
    packages: parsed.packages,
  };
}
