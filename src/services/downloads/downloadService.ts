import { Directory, File } from 'expo-file-system';

import type {
  CatalogPackage,
  DownloadProgress,
  InstalledPackage,
  PackageRegistry,
} from '../../types/packages';
import {
  deleteInstalledPackage,
  getPackageDirectory,
  getPackageFile,
  updateRegistry,
} from '../packages/packageRegistry';
import { joinCatalogUrl } from './catalogService';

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

async function verifyDownloadedFile(
  file: File,
  expectedBytes: number,
  expectedChecksum: string,
): Promise<void> {
  if (!file.exists) {
    throw new Error('The downloaded file is missing.');
  }

  if (file.size !== expectedBytes) {
    throw new Error(
      `The downloaded file size ${file.size} does not match the catalog size ${expectedBytes}.`,
    );
  }

  const digest = await file.digest('SHA-256');
  if (digest !== expectedChecksum.toLowerCase()) {
    throw new Error('The downloaded file checksum does not match the catalog.');
  }
}

export async function downloadCatalogPackage(
  catalogUrl: string,
  catalogPackage: CatalogPackage,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<InstalledPackage> {
  const stagingId = `${catalogPackage.packageId}.partial`;
  const stagingDirectory = getPackageDirectory(stagingId);
  if (stagingDirectory.exists) {
    stagingDirectory.delete();
  }
  stagingDirectory.create({ intermediates: true, idempotent: true });

  let completedBytes = 0;
  const totalBytes = catalogPackage.bytes;

  try {
    for (const [index, manifestFile] of catalogPackage.files.entries()) {
      ensureParentDirectory(stagingId, manifestFile.relativePath);
      const destination = getPackageFile(stagingId, manifestFile.relativePath);
      if (destination.exists) {
        destination.delete();
      }

      const downloaded = await File.downloadFileAsync(
        joinCatalogUrl(catalogUrl, manifestFile.relativePath),
        destination,
        {
          idempotent: true,
          onProgress: ({ bytesWritten }) => {
            onProgress?.({
              packageId: catalogPackage.packageId,
              bytesWritten: completedBytes + bytesWritten,
              bytesTotal: totalBytes,
              fileIndex: index + 1,
              fileCount: catalogPackage.files.length,
            });
          },
        },
      );

      await verifyDownloadedFile(
        downloaded,
        manifestFile.bytes,
        manifestFile.checksumSha256,
      );
      completedBytes += manifestFile.bytes;
      onProgress?.({
        packageId: catalogPackage.packageId,
        bytesWritten: completedBytes,
        bytesTotal: totalBytes,
        fileIndex: index + 1,
        fileCount: catalogPackage.files.length,
      });
    }
  } catch (error) {
    if (stagingDirectory.exists) {
      stagingDirectory.delete();
    }
    throw error instanceof Error
      ? error
      : new Error('The package download failed.');
  }

  const packageDirectory = getPackageDirectory(catalogPackage.packageId);
  if (packageDirectory.exists) {
    packageDirectory.delete();
  }
  stagingDirectory.moveSync(packageDirectory);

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

export async function removeCatalogPackage(
  packageId: string,
): Promise<PackageRegistry> {
  return deleteInstalledPackage(packageId);
}
