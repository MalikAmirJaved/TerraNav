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
import type { ICity, ICountry, IState } from 'country-state-city';

import {
  downloadRegionMap,
  estimateRegionDownload,
} from '../../services/downloads/regionDownloadService';
import { removeCatalogPackage } from '../../services/downloads/downloadService';
import {
  findInstalled,
  hasInstalledStreetMap,
  readRegistry,
  updateRegistry,
} from '../../services/packages/packageRegistry';
import {
  getCountry,
  getState,
  listCities,
  listCountries,
  listStates,
} from '../../services/regions/regionCatalog';
import {
  buildCitySelection,
  buildCountrySelection,
  buildStateSelection,
} from '../../services/regions/regionBounds';
import type { DownloadProgress, InstalledPackage, PackageRegistry } from '../../types/packages';
import type { DownloadAreaKind, RegionEstimate, RegionSelection } from '../../types/regions';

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

function ResultList<T extends { name: string }>({
  items,
  selectedName,
  onSelect,
}: {
  items: T[];
  selectedName?: string | null;
  onSelect: (item: T) => void;
}) {
  if (items.length === 0) {
    return <Text className="mt-2 text-sm text-slate-600">No matches.</Text>;
  }

  return (
    <View className="mt-3">
      {items.slice(0, 40).map((item) => {
        const selected = item.name === selectedName;
        return (
          <Pressable
            key={`${item.name}-${'isoCode' in item ? String((item as { isoCode?: string }).isoCode ?? '') : ''}`}
            className={`mb-2 rounded-xl px-3 py-3 ${selected ? 'bg-slate-900' : 'bg-slate-100'}`}
            onPress={() => onSelect(item)}
          >
            <Text className={`text-sm font-semibold ${selected ? 'text-white' : 'text-slate-900'}`}>
              {item.name}
            </Text>
          </Pressable>
        );
      })}
      {items.length > 40 ? (
        <Text className="text-xs text-slate-500">
          Showing 40 of {items.length}. Type more of the name to narrow the list.
        </Text>
      ) : null}
    </View>
  );
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const [registry, setRegistry] = useState<PackageRegistry | null>(null);
  const [areaKind, setAreaKind] = useState<DownloadAreaKind>('city');
  const [countryQuery, setCountryQuery] = useState('');
  const [stateQuery, setStateQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [countryCode, setCountryCode] = useState('PK');
  const [stateCode, setStateCode] = useState<string | null>(null);
  const [cityName, setCityName] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<RegionEstimate | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [activeDownloadId, setActiveDownloadId] = useState<string | null>(null);
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const refreshRegistry = useCallback(async () => {
    const next = await readRegistry();
    setRegistry(next);
    return next;
  }, []);

  const canOpenMap = registry ? hasInstalledStreetMap(registry) : false;
  const selectedCountry = getCountry(countryCode) ?? null;
  const selectedState =
    selectedCountry && stateCode ? getState(selectedCountry.isoCode, stateCode) ?? null : null;
  const countries = useMemo(() => {
    const matches = listCountries(countryQuery);
    if (!selectedCountry || countryQuery.trim()) {
      return matches;
    }
    return [
      selectedCountry,
      ...matches.filter((country) => country.isoCode !== selectedCountry.isoCode),
    ];
  }, [countryQuery, selectedCountry]);
  const states = useMemo(() => {
    if (!selectedCountry) {
      return [];
    }
    const matches = listStates(selectedCountry.isoCode, stateQuery);
    if (!selectedState || stateQuery.trim()) {
      return matches;
    }
    return [
      selectedState,
      ...matches.filter((state) => state.isoCode !== selectedState.isoCode),
    ];
  }, [selectedCountry, selectedState, stateQuery]);
  const cities = useMemo(
    () =>
      selectedCountry && selectedState
        ? listCities(selectedCountry.isoCode, selectedState.isoCode, cityQuery)
        : [],
    [cityQuery, selectedCountry, selectedState],
  );
  const selectedCity =
    cities.find((city) => city.name === cityName) ??
    (selectedCountry && selectedState && cityName
      ? listCities(selectedCountry.isoCode, selectedState.isoCode).find(
          (city) => city.name === cityName,
        ) ?? null
      : null);

  const selection = useMemo<RegionSelection | null>(() => {
    try {
      if (!selectedCountry) {
        return null;
      }
      if (areaKind === 'country') {
        return buildCountrySelection(selectedCountry);
      }
      if (!selectedState) {
        return null;
      }
      if (areaKind === 'state') {
        return buildStateSelection(selectedCountry, selectedState);
      }
      if (!selectedCity) {
        return null;
      }
      return buildCitySelection(selectedCountry, selectedState, selectedCity);
    } catch (error) {
      return null;
    }
  }, [areaKind, selectedCity, selectedCountry, selectedState]);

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

  useEffect(() => {
    if (!selection) {
      setEstimate(null);
      return;
    }

    let cancelled = false;
    setEstimating(true);
    setActionError(null);
    const labelsInstalled = Boolean(registry && findInstalled(registry, 'map-labels'));
    estimateRegionDownload(selection, labelsInstalled)
      .then((next) => {
        if (!cancelled) {
          setEstimate(next);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setEstimate(null);
          setActionError(
            error instanceof Error
              ? error.message
              : 'The download size could not be checked.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setEstimating(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [registry, selection]);

  const installedMaps = useMemo(
    () => registry?.installed.filter((item) => item.type === 'STREET') ?? [],
    [registry],
  );
  const installedBytes = useMemo(
    () => registry?.installed.reduce((sum, item) => sum + item.bytes, 0) ?? 0,
    [registry],
  );
  const alreadyInstalled = Boolean(
    registry && selection && findInstalled(registry, selection.regionId),
  );

  async function handleDownload() {
    if (!selection) {
      setActionError('Select a country, then a state or city.');
      return;
    }

    setActionError(null);
    setActiveDownloadId(selection.regionId);
    try {
      if (alreadyInstalled) {
        const next = await updateRegistry((current) => ({
          ...current,
          activeCityId: selection.regionId,
        }));
        setRegistry(next);
        onBack();
        return;
      }

      await downloadRegionMap(selection, setProgress);
      const next = await readRegistry();
      setRegistry(next);
      if (hasInstalledStreetMap(next)) {
        onBack();
      }
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'The selected map could not be downloaded.',
      );
      await refreshRegistry();
    } finally {
      setActiveDownloadId(null);
      setProgress(null);
    }
  }

  async function handleDelete(item: InstalledPackage) {
    setActionError(null);
    try {
      await removeCatalogPackage(item.packageId);
      const next = await readRegistry();
      const remainingStreet = next.installed.find((entry) => entry.type === 'STREET');
      const updated = await updateRegistry((current) => ({
        ...current,
        activeCityId: remainingStreet?.regionId ?? null,
      }));
      setRegistry(updated);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'The downloaded map could not be deleted.',
      );
    }
  }

  async function handleOpen(item: InstalledPackage) {
    const next = await updateRegistry((current) => ({
      ...current,
      activeCityId: item.regionId,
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

  function selectCountry(country: ICountry) {
    setCountryCode(country.isoCode);
    setStateCode(null);
    setCityName(null);
    setCountryQuery('');
    setStateQuery('');
    setCityQuery('');
  }

  function selectState(state: IState) {
    setStateCode(state.isoCode);
    setCityName(null);
    setStateQuery('');
    setCityQuery('');
  }

  function selectCity(city: ICity) {
    setCityName(city.name);
    setCityQuery('');
  }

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
          Select a city, state, or country, download its map, then use TerraNav offline.
        </Text>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="px-4 py-4 pb-10">
        <View className="rounded-2xl bg-white px-4 py-4">
          <Text className="text-base font-semibold text-slate-900">Download map</Text>
          <Text className="mt-1 text-sm text-slate-600">
            Search the world list, choose the area, then download. Internet is used only for this download.
          </Text>

          <Text className="mt-4 text-sm font-semibold text-slate-900">Download area</Text>
          <View className="mt-3 flex-row flex-wrap">
            {([
              ['city', 'City'],
              ['state', 'State'],
              ['country', 'Whole country'],
            ] as Array<[DownloadAreaKind, string]>).map(([kind, label]) => {
              const selected = areaKind === kind;
              return (
                <Pressable
                  key={kind}
                  className={`mb-2 mr-2 rounded-full px-4 py-2 ${
                    selected ? 'bg-slate-900' : 'bg-slate-200'
                  }`}
                  onPress={() => setAreaKind(kind)}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      selected ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text className="mt-2 text-sm font-semibold text-slate-900">Country</Text>
          <TextInput
            className="mt-2 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-900"
            placeholder="Search country"
            placeholderTextColor="#64748b"
            value={countryQuery}
            onChangeText={setCountryQuery}
          />
          {selectedCountry ? (
            <Text className="mt-2 text-sm text-slate-700">
              Selected country: {selectedCountry.name}
            </Text>
          ) : null}
          {!selectedCountry || countryQuery.trim() ? (
            <ResultList
              items={countries}
              selectedName={selectedCountry?.name}
              onSelect={selectCountry}
            />
          ) : null}

          {areaKind !== 'country' ? (
            <>
              <Text className="mt-2 text-sm font-semibold text-slate-900">State</Text>
              <TextInput
                className="mt-2 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-900"
                placeholder="Search state"
                placeholderTextColor="#64748b"
                value={stateQuery}
                onChangeText={setStateQuery}
              />
              {selectedState ? (
                <Text className="mt-2 text-sm text-slate-700">
                  Selected state: {selectedState.name}
                </Text>
              ) : null}
              {!selectedState || stateQuery.trim() ? (
                <ResultList
                  items={states}
                  selectedName={selectedState?.name}
                  onSelect={selectState}
                />
              ) : null}
            </>
          ) : null}

          {areaKind === 'city' ? (
            <>
              <Text className="mt-2 text-sm font-semibold text-slate-900">City</Text>
              <TextInput
                className="mt-2 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-900"
                placeholder="Search city"
                placeholderTextColor="#64748b"
                value={cityQuery}
                onChangeText={setCityQuery}
              />
              {selectedCity ? (
                <Text className="mt-2 text-sm text-slate-700">
                  Selected city: {selectedCity.name}
                </Text>
              ) : null}
              {selectedState && (!selectedCity || cityQuery.trim()) ? (
                <ResultList
                  items={cities}
                  selectedName={selectedCity?.name}
                  onSelect={selectCity}
                />
              ) : !selectedState ? (
                <Text className="mt-2 text-sm text-slate-600">Select a state to list its cities.</Text>
              ) : null}
            </>
          ) : null}

          {selection ? (
            <View className="mt-4">
              <Text className="text-sm font-semibold text-slate-900">{selection.name}</Text>
              <Text className="mt-1 text-xs text-slate-500">
                {estimating
                  ? 'Checking download size…'
                  : estimate
                    ? alreadyInstalled
                      ? 'Already downloaded'
                      : `Download size ${formatBytes(estimate.totalBytes)} · ${estimate.tileCount} tiles · zoom 0–${estimate.maxZoom}`
                    : 'Download size unavailable'}
              </Text>
              {estimate && estimate.labelsBytes > 0 ? (
                <Text className="mt-1 text-xs text-slate-500">
                  Includes map labels {formatBytes(estimate.labelsBytes)}
                </Text>
              ) : null}
              {downloading ? (
                <Text className="mt-2 text-sm text-slate-700">
                  Downloading {percent}% · {progress?.packageId}
                </Text>
              ) : null}
              {actionError ? (
                <Text className="mt-2 text-sm text-red-700">{actionError}</Text>
              ) : null}
              <Pressable
                className={`mt-4 self-start rounded-full px-4 py-2 ${
                  downloading || !selection ? 'bg-slate-300' : 'bg-slate-900'
                }`}
                disabled={downloading || !selection}
                onPress={() => {
                  void handleDownload();
                }}
              >
                <Text className="text-sm font-semibold text-white">
                  {alreadyInstalled ? 'Open map' : 'Download'}
                </Text>
              </Pressable>
            </View>
          ) : (
            <Text className="mt-4 text-sm text-slate-600">
              {areaKind === 'country'
                ? 'Select a country to download.'
                : areaKind === 'state'
                  ? 'Select a country and state to download.'
                  : 'Select a country, state, and city to download.'}
            </Text>
          )}
          {!selection && actionError ? (
            <Text className="mt-2 text-sm text-red-700">{actionError}</Text>
          ) : null}
        </View>

        <View className="mt-4 rounded-2xl bg-white px-4 py-4">
          <Text className="text-base font-semibold text-slate-900">Installed maps</Text>
          <Text className="mt-2 text-xs text-slate-500">
            Installed downloads use {formatBytes(installedBytes)}.
          </Text>
          {installedMaps.length === 0 ? (
            <Text className="mt-3 text-sm text-slate-600">
              No map is downloaded yet.
            </Text>
          ) : (
            installedMaps.map((item) => {
              const active = registry?.activeCityId === item.regionId;
              return (
                <View key={item.packageId} className="mt-3 rounded-xl bg-slate-50 px-3 py-3">
                  <Text className="text-sm font-semibold text-slate-900">
                    {item.name}
                    {active ? ' · showing on map' : ''}
                  </Text>
                  <Text className="mt-1 text-xs text-slate-500">
                    {formatBytes(item.bytes)}
                    {item.kind ? ` · ${item.kind}` : ''}
                  </Text>
                  <View className="mt-3 flex-row">
                    <Pressable
                      className="rounded-full bg-slate-900 px-4 py-2"
                      onPress={() => {
                        void handleOpen(item);
                      }}
                    >
                      <Text className="text-sm font-semibold text-white">Open map</Text>
                    </Pressable>
                    <Pressable
                      className="ml-2 rounded-full bg-slate-200 px-4 py-2"
                      onPress={() => {
                        void handleDelete(item);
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
