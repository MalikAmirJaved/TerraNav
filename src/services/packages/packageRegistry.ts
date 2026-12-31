import { Directory, File, Paths } from 'expo-file-system';

import {
  DEFAULT_CATALOG_URL,
  type InstalledPackage,
  type PackageRegistry,
} from '../../types/packages';

const ROOT_DIR = new Directory(Paths.document, 'terranav');
const PACKAGES_DIR = new Directory(ROOT_DIR, 'packages');
const REGISTRY_FILE = new File(ROOT_DIR, 'registry.json');

const EMPTY_REGISTRY: PackageRegistry = {
  catalogUrl: DEFAULT_CATALOG_URL,
  activeCityId: null,
  showLabels: true,
  showMarketplaces: true,
  installed: [],
};

function ensureDirectory(directory: Directory): void {
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
}

export function getPackagesRoot(): Directory {
  ensureDirectory(ROOT_DIR);
  ensureDirectory(PACKAGES_DIR);
  return PACKAGES_DIR;
}

export function getPackageDirectory(packageId: string): Directory {
  const directory = new Directory(getPackagesRoot(), packageId);
  ensureDirectory(directory);
  return directory;
}

export function getPackageFile(packageId: string, relativePath: string): File {
  const parts = relativePath.split('/').filter(Boolean);
  return new File(getPackageDirectory(packageId), ...parts);
}

function installedFileExists(item: InstalledPackage): boolean {
  const fileName = item.files[0]?.relativePath;
  if (!fileName) {
    return false;
  }

  return getPackageFile(item.packageId, fileName).exists;
}

export async function readRegistry(): Promise<PackageRegistry> {
  ensureDirectory(ROOT_DIR);

  if (!REGISTRY_FILE.exists) {
    return { ...EMPTY_REGISTRY, installed: [] };
  }

  try {
    const parsed = (await REGISTRY_FILE.json()) as Partial<PackageRegistry>;
    const installed = (Array.isArray(parsed.installed) ? parsed.installed : []).filter(
      installedFileExists,
    );
    const activeCityId =
      typeof parsed.activeCityId === 'string' &&
      installed.some(
        (item) => item.type === 'STREET' && item.regionId === parsed.activeCityId,
      )
        ? parsed.activeCityId
        : (installed.find((item) => item.type === 'STREET')?.regionId ?? null);

    const registry: PackageRegistry = {
      catalogUrl:
        typeof parsed.catalogUrl === 'string' && parsed.catalogUrl.trim()
          ? parsed.catalogUrl.trim()
          : DEFAULT_CATALOG_URL,
      activeCityId,
      showLabels: parsed.showLabels !== false,
      showMarketplaces: parsed.showMarketplaces !== false,
      installed,
    };

    if (installed.length !== (Array.isArray(parsed.installed) ? parsed.installed.length : 0)) {
      await writeRegistry(registry);
    }

    return registry;
  } catch {
    return { ...EMPTY_REGISTRY, installed: [] };
  }
}

export async function writeRegistry(registry: PackageRegistry): Promise<void> {
  ensureDirectory(ROOT_DIR);
  if (!REGISTRY_FILE.exists) {
    REGISTRY_FILE.create({ intermediates: true, overwrite: true });
  }
  await REGISTRY_FILE.write(JSON.stringify(registry, null, 2));
}

export async function updateRegistry(
  updater: (current: PackageRegistry) => PackageRegistry,
): Promise<PackageRegistry> {
  const current = await readRegistry();
  const next = updater(current);
  await writeRegistry(next);
  return next;
}

export function findInstalled(
  registry: PackageRegistry,
  packageId: string,
): InstalledPackage | undefined {
  return registry.installed.find((item) => item.packageId === packageId);
}

export function findInstalledStreet(
  registry: PackageRegistry,
): InstalledPackage | undefined {
  if (registry.activeCityId) {
    const active = registry.installed.find(
      (item) =>
        item.type === 'STREET' && item.regionId === registry.activeCityId,
    );
    if (active) {
      return active;
    }
  }

  return registry.installed.find((item) => item.type === 'STREET');
}

export function hasInstalledStreetMap(registry: PackageRegistry): boolean {
  const street = findInstalledStreet(registry);
  const fileName = street?.files[0]?.relativePath;
  if (!street || !fileName) {
    return false;
  }

  return getPackageFile(street.packageId, fileName).exists;
}

export async function deleteInstalledPackage(packageId: string): Promise<PackageRegistry> {
  const directory = new Directory(getPackagesRoot(), packageId);
  if (directory.exists) {
    directory.delete();
  }

  return updateRegistry((current) => ({
    ...current,
    installed: current.installed.filter((item) => item.packageId !== packageId),
  }));
}
