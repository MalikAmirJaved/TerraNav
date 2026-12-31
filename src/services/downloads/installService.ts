import { Asset } from 'expo-asset';
import { Directory, File } from 'expo-file-system';
import { unzipSync } from 'fflate';

import type {
  CatalogPackage,
  DownloadProgress,
  InstalledPackage,
} from '../../types/packages';
import { OFFLINE_PACKAGE_MODULES } from '../packages/offlinePackageAssets';
import {
  getPackageDirectory,
  getPackageFile,
  updateRegistry,
} from '../packages/packageRegistry';

function ensureParentDirectory(packageId: string, relativePath: string): void {
  const parts = relativePath.split('/').filter(Boolean);
  parts.pop();
  if (parts.length === 0) {
    return;
  }

  const directory = new Directory(getPackageDirectory(packageId), ...parts);
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
}

async function verifyInstalledFile(
  file: File,
  expectedBytes: number,
  expectedChecksum: string,
): Promise<void> {
  if (!file.exists) {
    throw new Error('The installed city file is missing.');
  }

  if (file.size !== expectedBytes) {
    throw new Error(
      `The installed file size ${file.size} does not match the city package size ${expectedBytes}.`,
    );
  }

  const digest = await file.digest('SHA-256');
  if (digest !== expectedChecksum.toLowerCase()) {
    throw new Error('The installed city file checksum does not match the package.');
  }
}

async function loadBundledFile(packageId: string): Promise<File> {
  const moduleId = OFFLINE_PACKAGE_MODULES[packageId];
  if (!moduleId) {
    throw new Error(`The ${packageId} map package is not included in this app.`);
  }

  const asset = Asset.fromModule(moduleId);
  await asset.downloadAsync();
  if (!asset.localUri) {
    throw new Error(`The ${packageId} map package could not be opened.`);
  }

  return new File(asset.localUri);
}

async function registerInstalledPackage(
  catalogPackage: CatalogPackage,
): Promise<InstalledPackage> {
  const packageDirectory = getPackageDirectory(catalogPackage.packageId);
  const installed: InstalledPackage = {
    packageId: catalogPackage.packageId,
    regionId: catalogPackage.regionId,
    name: catalogPackage.name,
    type: catalogPackage.type,
    version: catalogPackage.version,
    bytes: catalogPackage.bytes,
    installedAt: new Date().toISOString(),
    localDirectoryUri: packageDirectory.uri,
    files: catalogPackage.files,
  };

  await updateRegistry((current) => ({
    ...current,
    installed: [
      ...current.installed.filter((item) => item.packageId !== installed.packageId),
      installed,
    ],
  }));

  return installed;
}

export async function installOfflinePackage(
  catalogPackage: CatalogPackage,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<InstalledPackage> {
  const stagingId = `${catalogPackage.packageId}.partial`;
  const stagingDirectory = getPackageDirectory(stagingId);
  if (stagingDirectory.exists) {
    stagingDirectory.delete();
  }
  stagingDirectory.create({ intermediates: true, idempotent: true });

  try {
    const bundledFile = await loadBundledFile(catalogPackage.packageId);

    if (catalogPackage.type === 'LABELS') {
      const unzipped = unzipSync(await bundledFile.bytes());
      let completedBytes = 0;

      for (const [index, manifestFile] of catalogPackage.files.entries()) {
        const payload = unzipped[manifestFile.relativePath];
        if (!payload) {
          throw new Error(`The label file ${manifestFile.relativePath} is missing.`);
        }

        ensureParentDirectory(stagingId, manifestFile.relativePath);
        const destination = getPackageFile(stagingId, manifestFile.relativePath);
        if (destination.exists) {
          destination.delete();
        }
        destination.create({ intermediates: true, overwrite: true });
        await destination.write(payload);
        await verifyInstalledFile(
          destination,
          manifestFile.bytes,
          manifestFile.checksumSha256,
        );
        completedBytes += manifestFile.bytes;
        onProgress?.({
          packageId: catalogPackage.packageId,
          bytesWritten: completedBytes,
          bytesTotal: catalogPackage.bytes,
          fileIndex: index + 1,
          fileCount: catalogPackage.files.length,
        });
      }
    } else {
      const manifestFile = catalogPackage.files[0];
      if (!manifestFile) {
        throw new Error(`The ${catalogPackage.packageId} package has no files.`);
      }

      const destination = getPackageFile(stagingId, manifestFile.relativePath);
      if (destination.exists) {
        destination.delete();
      }
      await bundledFile.copy(destination);
      await verifyInstalledFile(
        destination,
        manifestFile.bytes,
        manifestFile.checksumSha256,
      );
      onProgress?.({
        packageId: catalogPackage.packageId,
        bytesWritten: catalogPackage.bytes,
        bytesTotal: catalogPackage.bytes,
        fileIndex: 1,
        fileCount: 1,
      });
    }
  } catch (error) {
    if (stagingDirectory.exists) {
      stagingDirectory.delete();
    }
    throw error instanceof Error
      ? error
      : new Error('The city map could not be installed.');
  }

  const packageDirectory = getPackageDirectory(catalogPackage.packageId);
  if (packageDirectory.exists) {
    packageDirectory.delete();
  }
  stagingDirectory.moveSync(packageDirectory);

  return registerInstalledPackage(catalogPackage);
}
