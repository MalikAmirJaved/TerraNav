import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { OFFLINE_CATALOG } from '../../data/offlineCatalog';
import { findCatalogPackage } from '../../services/downloads/catalogService';
import { installOfflinePackage } from '../../services/downloads/installService';
import { removeCatalogPackage } from '../../services/downloads/downloadService';
import {
  findInstalled,
  hasInstalledStreetMap,
  readRegistry,
  updateRegistry,
} from '../../services/packages/packageRegistry';
import type {
  CatalogCity,
  DownloadProgress,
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
  const catalog = OFFLINE_CATALOG;
  const [registry, setRegistry] = useState<PackageRegistry | null>(null);
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCityId, setSelectedCityId] = useState<string | null>(
    catalog.cities[0]?.cityId ?? null,
  );
  const [wantStreets, setWantStreets] = useState(true);
  const [wantMarketplaces, setWantMarketplaces] = useState(true);
  const [activeDownloadId, setActiveDownloadId] = useState<string | null>(null);
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const refreshRegistry = useCallback(async () => {
    const next = await readRegistry();
    setRegistry(next);
    return next;
  }, []);

  const canOpenMap = registry ? hasInstalledStreetMap(registry) : false;

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canOpenMap) {
        onBack();
      }
      return true;
    });
    return () => {
      subscription.remove();
    };
  }, [canOpenMap, onBack]);

  useEffect(() => {
    void refreshRegistry();
  }, [refreshRegistry]);

  const visibleCities = useMemo(() => {
    const query = cityQuery.trim().toLowerCase();
    if (!query) {
      return catalog.cities;
    }
    return catalog.cities.filter((city) => city.name.toLowerCase().includes(query));
  }, [catalog.cities, cityQuery]);

  useEffect(() => {
    if (
      visibleCities.length > 0 &&
      !visibleCities.some((city) => city.cityId === selectedCityId)
    ) {
      setSelectedCityId(visibleCities[0].cityId);
    }
  }, [selectedCityId, visibleCities]);

  const selectedCity = useMemo(
    () => catalog.cities.find((city) => city.cityId === selectedCityId) ?? null,
    [catalog.cities, selectedCityId],
  );

  const streetPackage = selectedCity
    ? findCatalogPackage(catalog, selectedCity.streetPackageId)
    : undefined;
  const marketplacePackage = selectedCity
    ? findCatalogPackage(catalog, selectedCity.marketplacePackageId)
    : undefined;
  const labelsPackage = selectedCity
    ? findCatalogPackage(catalog, selectedCity.labelsPackageId)
    : undefined;

  const streetInstalled = Boolean(
    registry && streetPackage && findInstalled(registry, streetPackage.packageId),
  );
  const marketplaceInstalled = Boolean(
    registry &&
      marketplacePackage &&
      findInstalled(registry, marketplacePackage.packageId),
  );
  const labelsNeeded = Boolean(
    wantStreets &&
      labelsPackage &&
      registry &&
      !findInstalled(registry, labelsPackage.packageId),
  );

  const selectedBytes =
    (wantStreets && streetPackage && !streetInstalled ? streetPackage.bytes : 0) +
    (labelsNeeded && labelsPackage ? labelsPackage.bytes : 0) +
    (wantMarketplaces && marketplacePackage && !marketplaceInstalled
      ? marketplacePackage.bytes
      : 0);

  const installedBytes = useMemo(
    () => registry?.installed.reduce((sum, item) => sum + item.bytes, 0) ?? 0,
    [registry],
  );

  const installedCities = useMemo(() => {
    if (!registry) {
      return [];
    }
    return catalog.cities.filter((city) =>
      Boolean(findInstalled(registry, city.streetPackageId)),
    );
  }, [catalog.cities, registry]);

  async function downloadSelectedPlans() {
    if (!registry || !selectedCity) {
      return;
    }
    if (!wantStreets && !wantMarketplaces) {
      setActionError('Select street tiles, marketplace tiles, or both.');
      return;
    }

    const packagesToDownload = [];
    if (wantStreets && streetPackage && !findInstalled(registry, streetPackage.packageId)) {
      packagesToDownload.push(streetPackage);
    }
    if (wantStreets && labelsPackage && !findInstalled(registry, labelsPackage.packageId)) {
      packagesToDownload.push(labelsPackage);
    }
    if (
      wantMarketplaces &&
      marketplacePackage &&
      !findInstalled(registry, marketplacePackage.packageId)
    ) {
      packagesToDownload.push(marketplacePackage);
    }

    if (packagesToDownload.length === 0) {
      const next = await updateRegistry((current) => ({
        ...current,
        activeCityId: selectedCity.cityId,
      }));
      setRegistry(next);
      if (hasInstalledStreetMap(next)) {
        onBack();
      }
      return;
    }

    setActionError(null);
    try {
      for (const catalogPackage of packagesToDownload) {
        setActiveDownloadId(catalogPackage.packageId);
        setProgress({
          packageId: catalogPackage.packageId,
          bytesWritten: 0,
          bytesTotal: catalogPackage.bytes,
          fileIndex: 0,
          fileCount: catalogPackage.files.length,
        });
        await installOfflinePackage(catalogPackage, setProgress);
      }

      const next = await updateRegistry((current) => ({
        ...current,
        activeCityId: selectedCity.cityId,
      }));
      setRegistry(next);
      if (hasInstalledStreetMap(next)) {
        onBack();
      }
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'The city map could not be installed.',
      );
      await refreshRegistry();
    } finally {
      setActiveDownloadId(null);
      setProgress(null);
    }
  }

  async function handleDeleteCity(city: CatalogCity) {
    setActionError(null);
    try {
      await removeCatalogPackage(city.streetPackageId);
      await removeCatalogPackage(city.marketplacePackageId);
      const next = await readRegistry();
      const remainingStreet = next.installed.find((item) => item.type === 'STREET');
      const updated = await updateRegistry((current) => ({
        ...current,
        activeCityId: remainingStreet?.regionId ?? null,
      }));
      setRegistry(updated);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'The city map could not be deleted.',
      );
    }
  }

  async function handleUseCity(city: CatalogCity) {
    const next = await updateRegistry((current) => ({
      ...current,
      activeCityId: city.cityId,
    }));
    setRegistry(next);
    onBack();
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

  const downloading = Boolean(activeDownloadId);
  const percent =
    downloading && progress && progress.bytesTotal > 0
      ? Math.min(100, Math.round((progress.bytesWritten / progress.bytesTotal) * 100))
      : 0;

  return (
    <View className="flex-1 bg-slate-100">
      <StatusBar style="dark" />
      <View className="border-b border-slate-200 bg-white px-4 pb-4 pt-12">
        {canOpenMap ? (
          <Pressable onPress={onBack} className="mb-3 self-start rounded-full bg-slate-100 px-3 py-2">
            <Text className="text-sm font-semibold text-slate-900">Back to map</Text>
          </Pressable>
        ) : null}
        <Text className="text-2xl font-bold text-slate-900">Settings</Text>
        <Text className="mt-1 text-sm text-slate-600">
          Search for a city, download its map, then use TerraNav offline.
        </Text>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="px-4 py-4 pb-10">
        <View className="rounded-2xl bg-white px-4 py-4">
          <Text className="text-base font-semibold text-slate-900">Download more city</Text>
          <Text className="mt-1 text-sm text-slate-600">
            Search and select a city, choose street tiles or marketplace tiles, then download.
          </Text>

          <TextInput
            className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-900"
            placeholder="Search city"
            placeholderTextColor="#64748b"
            value={cityQuery}
            onChangeText={setCityQuery}
          />

          <View className="mt-4 flex-row flex-wrap">
            {visibleCities.map((city) => {
              const selected = city.cityId === selectedCityId;
              return (
                <Pressable
                  key={city.cityId}
                  className={`mb-2 mr-2 rounded-full px-4 py-2 ${
                    selected ? 'bg-slate-900' : 'bg-slate-200'
                  }`}
                  onPress={() => setSelectedCityId(city.cityId)}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      selected ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {city.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {visibleCities.length === 0 ? (
            <Text className="mt-2 text-sm text-slate-600">No city matches that search.</Text>
          ) : null}

          {selectedCity ? (
            <View className="mt-2">
              <Text className="text-sm font-semibold text-slate-900">Map plan</Text>
              <Pressable
                className="mt-3 flex-row items-center justify-between"
                onPress={() => setWantStreets((value) => !value)}
              >
                <View className="flex-1 pr-3">
                  <Text className="text-sm text-slate-800">Street tiles</Text>
                  <Text className="text-xs text-slate-500">
                    {streetPackage
                      ? streetInstalled
                        ? `Already installed · ${formatBytes(streetPackage.bytes)}`
                        : formatBytes(streetPackage.bytes)
                      : 'Size unavailable'}
                    {labelsNeeded && labelsPackage
                      ? ` + labels ${formatBytes(labelsPackage.bytes)}`
                      : ''}
                  </Text>
                </View>
                <Switch value={wantStreets} onValueChange={setWantStreets} />
              </Pressable>
              <Pressable
                className="mt-3 flex-row items-center justify-between"
                onPress={() => setWantMarketplaces((value) => !value)}
              >
                <View className="flex-1 pr-3">
                  <Text className="text-sm text-slate-800">Marketplace tiles</Text>
                  <Text className="text-xs text-slate-500">
                    {marketplacePackage
                      ? marketplaceInstalled
                        ? `Already installed · ${formatBytes(marketplacePackage.bytes)}`
                        : formatBytes(marketplacePackage.bytes)
                      : 'Size unavailable'}
                  </Text>
                </View>
                <Switch
                  value={wantMarketplaces}
                  onValueChange={setWantMarketplaces}
                />
              </Pressable>
              <Text className="mt-3 text-sm text-slate-700">
                Download size {formatBytes(selectedBytes)}
              </Text>
              {downloading ? (
                <Text className="mt-2 text-sm text-slate-700">
                  Installing {percent}% · {progress?.packageId}
                </Text>
              ) : null}
              {actionError ? (
                <Text className="mt-2 text-sm text-red-700">{actionError}</Text>
              ) : null}
              <Pressable
                className={`mt-4 self-start rounded-full px-4 py-2 ${
                  downloading || (!selectedCity || (!wantStreets && !wantMarketplaces))
                    ? 'bg-slate-300'
                    : 'bg-slate-900'
                }`}
                disabled={
                  downloading || !selectedCity || (!wantStreets && !wantMarketplaces)
                }
                onPress={() => {
                  void downloadSelectedPlans();
                }}
              >
                <Text className="text-sm font-semibold text-white">Download</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <View className="mt-4 rounded-2xl bg-white px-4 py-4">
          <Text className="text-base font-semibold text-slate-900">Installed cities</Text>
          <Text className="mt-2 text-xs text-slate-500">
            Installed downloads use {formatBytes(installedBytes)}.
          </Text>
          {installedCities.length === 0 ? (
            <Text className="mt-3 text-sm text-slate-600">
              No city map is downloaded yet.
            </Text>
          ) : (
            installedCities.map((city) => {
              const marketplaceInstalled = registry
                ? Boolean(findInstalled(registry, city.marketplacePackageId))
                : false;
              const active = registry?.activeCityId === city.cityId;
              return (
                <View key={city.cityId} className="mt-3 rounded-xl bg-slate-50 px-3 py-3">
                  <Text className="text-sm font-semibold text-slate-900">
                    {city.name}
                    {active ? ' · showing on map' : ''}
                  </Text>
                  <Text className="mt-1 text-xs text-slate-500">
                    Street tiles
                    {marketplaceInstalled ? ' · marketplace tiles' : ''}
                  </Text>
                  <View className="mt-3 flex-row">
                    <Pressable
                      className="rounded-full bg-slate-900 px-4 py-2"
                      onPress={() => {
                        void handleUseCity(city);
                      }}
                    >
                      <Text className="text-sm font-semibold text-white">Open map</Text>
                    </Pressable>
                    <Pressable
                      className="ml-2 rounded-full bg-slate-200 px-4 py-2"
                      onPress={() => {
                        void handleDeleteCity(city);
                      }}
                    >
                      <Text className="text-sm font-semibold text-slate-900">Delete</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View className="mt-4 rounded-2xl bg-white px-4 py-4">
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
        </View>
      </ScrollView>
    </View>
  );
}
