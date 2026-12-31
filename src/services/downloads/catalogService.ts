import { File, Paths } from 'expo-file-system';

import {
  CATALOG_URL_CANDIDATES,
  type CatalogCity,
  type CatalogPackage,
  type PackageCatalog,
} from '../../types/packages';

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

function isCatalogCity(value: unknown): value is CatalogCity {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const city = value as Record<string, unknown>;
  return (
    typeof city.cityId === 'string' &&
    typeof city.name === 'string' &&
    Array.isArray(city.center) &&
    city.center.length === 2 &&
    Array.isArray(city.bounds) &&
    city.bounds.length === 4 &&
    typeof city.streetPackageId === 'string' &&
    typeof city.marketplacePackageId === 'string' &&
    typeof city.labelsPackageId === 'string'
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

async function downloadCatalogFile(catalogUrl: string): Promise<PackageCatalog> {
  const destination = new File(Paths.cache, 'terranav-catalog.json');
  if (destination.exists) {
    destination.delete();
  }

  const downloaded = await File.downloadFileAsync(
    joinCatalogUrl(catalogUrl, 'catalog.json'),
    destination,
    { idempotent: true },
  );

  const parsed = (await downloaded.json()) as Partial<PackageCatalog>;
  if (
    !Array.isArray(parsed.packages) ||
    !parsed.packages.every(isCatalogPackage) ||
    !Array.isArray(parsed.cities) ||
    !parsed.cities.every(isCatalogCity)
  ) {
    throw new Error('The city list is not a valid TerraNav download catalog.');
  }

  return {
    catalogVersion:
      typeof parsed.catalogVersion === 'string' ? parsed.catalogVersion : 'unknown',
    generatedFrom:
      typeof parsed.generatedFrom === 'string' ? parsed.generatedFrom : 'Unknown source',
    cities: parsed.cities,
    packages: parsed.packages,
  };
}

export async function fetchPackageCatalog(
  preferredUrl?: string,
): Promise<{ catalog: PackageCatalog; catalogUrl: string }> {
  const candidates = [
    preferredUrl,
    ...CATALOG_URL_CANDIDATES,
  ].filter((value, index, list): value is string => Boolean(value) && list.indexOf(value) === index);

  let lastError: Error | null = null;
  for (const catalogUrl of candidates) {
    try {
      const catalog = await downloadCatalogFile(catalogUrl);
      return { catalog, catalogUrl };
    } catch (error) {
      lastError =
        error instanceof Error
          ? error
          : new Error('The city download service is unavailable.');
    }
  }

  throw lastError ?? new Error('The city download service is unavailable.');
}

export function findCatalogPackage(
  catalog: PackageCatalog,
  packageId: string,
): CatalogPackage | undefined {
  return catalog.packages.find((item) => item.packageId === packageId);
}
