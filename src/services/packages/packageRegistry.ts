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

export async function readRegistry(): Promise<PackageRegistry> {
  ensureDirectory(ROOT_DIR);

  if (!REGISTRY_FILE.exists) {
    return { ...EMPTY_REGISTRY, installed: [] };
  }

  try {
    const parsed = (await REGISTRY_FILE.json()) as Partial<PackageRegistry>;
    return {
      catalogUrl:
        typeof parsed.catalogUrl === 'string' && parsed.catalogUrl.trim()
          ? parsed.catalogUrl.trim()
          : DEFAULT_CATALOG_URL,
      showLabels: parsed.showLabels !== false,
      showMarketplaces: parsed.showMarketplaces !== false,
      installed: Array.isArray(parsed.installed) ? parsed.installed : [],
    };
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
