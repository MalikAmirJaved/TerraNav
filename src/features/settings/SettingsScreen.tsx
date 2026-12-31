import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { fetchPackageCatalog } from '../../services/downloads/catalogService';
import {
  downloadCatalogPackage,
  removeCatalogPackage,
} from '../../services/downloads/downloadService';
import {
  findInstalled,
  readRegistry,
  updateRegistry,
} from '../../services/packages/packageRegistry';
import type {
  CatalogPackage,
  DownloadProgress,
  PackageCatalog,
  PackageRegistry,
} from '../../types/packages';

type SettingsScreenProps = {
  onBack: () => void;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const [registry, setRegistry] = useState<PackageRegistry | null>(null);
  const [catalog, setCatalog] = useState<PackageCatalog | null>(null);
  const [catalogUrl, setCatalogUrl] = useState('');
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [activeDownloadId, setActiveDownloadId] = useState<string | null>(null);
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const refreshRegistry = useCallback(async () => {
    const next = await readRegistry();
    setRegistry(next);
    setCatalogUrl(next.catalogUrl);
    return next;
  }, []);

  const refreshCatalog = useCallback(async (url: string) => {
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const nextCatalog = await fetchPackageCatalog(url);
      setCatalog(nextCatalog);
    } catch (error) {
      setCatalog(null);
      setCatalogError(
        error instanceof Error
          ? error.message
          : 'The download catalog is unavailable.',
      );
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => {
      subscription.remove();
    };
  }, [onBack]);

  useEffect(() => {
    let cancelled = false;

    refreshRegistry()
      .then((next) => {
        if (!cancelled) {
          return refreshCatalog(next.catalogUrl);
        }
        return undefined;
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setCatalogError(
            error instanceof Error
              ? error.message
              : 'Settings could not be loaded.',
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [refreshCatalog, refreshRegistry]);

  const installedBytes = useMemo(
    () => registry?.installed.reduce((sum, item) => sum + item.bytes, 0) ?? 0,
    [registry],
  );

  async function saveCatalogUrl() {
    const trimmed = catalogUrl.trim();
    const next = await updateRegistry((current) => ({
      ...current,
      catalogUrl: trimmed || current.catalogUrl,
    }));
    setRegistry(next);
    setCatalogUrl(next.catalogUrl);
    await refreshCatalog(next.catalogUrl);
  }

  async function handleDownload(catalogPackage: CatalogPackage) {
    if (!registry) {
      return;
    }

    setActionError(null);
    setActiveDownloadId(catalogPackage.packageId);
    setProgress({
      packageId: catalogPackage.packageId,
      bytesWritten: 0,
      bytesTotal: catalogPackage.bytes,
      fileIndex: 0,
      fileCount: catalogPackage.files.length,
    });

    try {
      await downloadCatalogPackage(registry.catalogUrl, catalogPackage, setProgress);
      await refreshRegistry();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'The download failed.',
      );
    } finally {
      setActiveDownloadId(null);
      setProgress(null);
    }
  }

  async function handleDelete(packageId: string) {
    setActionError(null);
    try {
      const next = await removeCatalogPackage(packageId);
      setRegistry(next);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'The package could not be deleted.',
      );
    }
  }

  async function handleToggle(
    key: 'showLabels' | 'showMarketplaces',
    value: boolean,
  ) {
    const next = await updateRegistry((current) => ({
      ...current,
      [key]: value,
    }));
    setRegistry(next);
  }

  return (
    <View className="flex-1 bg-slate-100">
      <StatusBar style="dark" />
      <View className="border-b border-slate-200 bg-white px-4 pb-4 pt-12">
        <Pressable onPress={onBack} className="mb-3 self-start rounded-full bg-slate-100 px-3 py-2">
          <Text className="text-sm font-semibold text-slate-900">Back to map</Text>
        </Pressable>
        <Text className="text-2xl font-bold text-slate-900">Settings</Text>
        <Text className="mt-1 text-sm text-slate-600">
          Download street tiles, map labels, and marketplace places for offline use.
        </Text>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="px-4 py-4 pb-10">
        <View className="rounded-2xl bg-white px-4 py-4">
          <Text className="text-base font-semibold text-slate-900">Map display</Text>
          <View className="mt-3 flex-row items-center justify-between">
            <Text className="text-sm text-slate-700">Show map labels</Text>
            <Switch
              value={registry?.showLabels ?? true}
              onValueChange={(value) => {
                void handleToggle('showLabels', value);
              }}
            />
          </View>
          <View className="mt-3 flex-row items-center justify-between">
            <Text className="text-sm text-slate-700">Show marketplaces</Text>
            <Switch
              value={registry?.showMarketplaces ?? true}
              onValueChange={(value) => {
                void handleToggle('showMarketplaces', value);
              }}
            />
          </View>
          <Text className="mt-3 text-xs text-slate-500">
            Installed downloads use {formatBytes(installedBytes)}.
          </Text>
        </View>

        <View className="mt-4 rounded-2xl bg-white px-4 py-4">
          <Text className="text-base font-semibold text-slate-900">Download catalog</Text>
          <Text className="mt-1 text-sm text-slate-600">
            On the emulator, run adb reverse tcp:8090 tcp:8090 and use http://127.0.0.1:8090. A physical phone needs this computer&apos;s LAN address.
          </Text>
          <TextInput
            className="mt-3 rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-900"
            autoCapitalize="none"
            autoCorrect={false}
            value={catalogUrl}
            onChangeText={setCatalogUrl}
            placeholder="http://127.0.0.1:8090"
          />
          <Pressable
            className="mt-3 self-start rounded-full bg-slate-900 px-4 py-2"
            onPress={() => {
              void saveCatalogUrl();
            }}
          >
            <Text className="text-sm font-semibold text-white">Load catalog</Text>
          </Pressable>
          {loadingCatalog ? (
            <View className="mt-3 flex-row items-center">
              <ActivityIndicator />
              <Text className="ml-2 text-sm text-slate-600">Loading catalog…</Text>
            </View>
          ) : null}
          {catalogError ? (
            <Text className="mt-3 text-sm text-red-700">{catalogError}</Text>
          ) : null}
          {actionError ? (
            <Text className="mt-3 text-sm text-red-700">{actionError}</Text>
          ) : null}
        </View>

        {(catalog?.packages ?? []).map((catalogPackage) => {
          const installed = registry
            ? findInstalled(registry, catalogPackage.packageId)
            : undefined;
          const downloading = activeDownloadId === catalogPackage.packageId;
          const percent =
            downloading && progress && progress.bytesTotal > 0
              ? Math.min(
                  100,
                  Math.round((progress.bytesWritten / progress.bytesTotal) * 100),
                )
              : 0;

          return (
            <View
              key={catalogPackage.packageId}
              className="mt-4 rounded-2xl bg-white px-4 py-4"
            >
              <Text className="text-base font-semibold text-slate-900">
                {catalogPackage.name}
              </Text>
              <Text className="mt-1 text-sm text-slate-600">
                {catalogPackage.description}
              </Text>
              <Text className="mt-2 text-xs text-slate-500">
                Version {catalogPackage.version} · {formatBytes(catalogPackage.bytes)} ·{' '}
                {installed ? 'Installed' : 'Not installed'}
              </Text>
              {downloading ? (
                <Text className="mt-2 text-sm text-slate-700">
                  Downloading {percent}% · file {progress?.fileIndex ?? 0}/
                  {progress?.fileCount ?? catalogPackage.files.length}
                </Text>
              ) : null}
              <View className="mt-3 flex-row">
                <Pressable
                  className={`rounded-full px-4 py-2 ${
                    downloading || activeDownloadId
                      ? 'bg-slate-300'
                      : 'bg-slate-900'
                  }`}
                  disabled={Boolean(activeDownloadId)}
                  onPress={() => {
                    void handleDownload(catalogPackage);
                  }}
                >
                  <Text className="text-sm font-semibold text-white">
                    {installed ? 'Download again' : 'Download'}
                  </Text>
                </Pressable>
                {installed ? (
                  <Pressable
                    className="ml-2 rounded-full bg-slate-200 px-4 py-2"
                    disabled={Boolean(activeDownloadId)}
                    onPress={() => {
                      void handleDelete(catalogPackage.packageId);
                    }}
                  >
                    <Text className="text-sm font-semibold text-slate-900">Delete</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
