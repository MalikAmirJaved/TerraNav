import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  UserLocation,
} from '@maplibre/maplibre-react-native';
import { StatusBar } from 'expo-status-bar';
import type { FeatureCollection } from 'geojson';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  readCurrentLocation,
  watchCurrentLocation,
} from '../../services/location/locationService';
import {
  STREET_ATTRIBUTION,
  createLocalStreetStyle,
} from '../../services/map/streetStyle';
import { loadActiveMapPackages } from '../../services/packages/installedMapPackages';
import { readRegistry } from '../../services/packages/packageRegistry';
import type { LocationError, LocationSample } from '../../types/location';

const ISLAMABAD_CENTER: [number, number] = [73.0479, 33.6844];

type MapSpikeScreenProps = {
  onOpenSettings: () => void;
};

function formatCoordinate(value: number): string {
  return value.toFixed(6);
}

export function MapSpikeScreen({ onOpenSettings }: MapSpikeScreenProps) {
  const [packageError, setPackageError] = useState<string | null>(null);
  const [mbtilesUrl, setMbtilesUrl] = useState<string | null>(null);
  const [glyphsUrl, setGlyphsUrl] = useState<string | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [showMarketplaces, setShowMarketplaces] = useState(true);
  const [marketplaces, setMarketplaces] = useState<FeatureCollection | null>(
    null,
  );
  const [streetSource, setStreetSource] = useState<'downloaded' | 'bundled'>(
    'bundled',
  );
  const [locationSample, setLocationSample] = useState<LocationSample | null>(
    null,
  );
  const [locationError, setLocationError] = useState<LocationError | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'searching' | 'ready' | 'error'
  >('idle');

  useEffect(() => {
    let cancelled = false;

    readRegistry()
      .then(async (registry) => {
        const packages = await loadActiveMapPackages(registry);
        if (cancelled) {
          return;
        }
        setMbtilesUrl(packages.mbtilesUrl);
        setGlyphsUrl(packages.glyphsUrl);
        setShowLabels(registry.showLabels);
        setShowMarketplaces(registry.showMarketplaces);
        setMarketplaces(packages.marketplaces);
        setStreetSource(packages.streetSource);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setPackageError(
            error instanceof Error
              ? error.message
              : 'The local map package failed to load.',
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (locationStatus !== 'searching') {
      return;
    }

    let subscription: { remove: () => void } | null = null;
    let cancelled = false;

    watchCurrentLocation(
      (sample) => {
        if (!cancelled) {
          setLocationSample(sample);
          setLocationError(null);
          setLocationStatus('ready');
        }
      },
      (error) => {
        if (!cancelled) {
          setLocationError(error);
          setLocationStatus('error');
        }
      },
    ).then((nextSubscription) => {
      if (cancelled) {
        nextSubscription?.remove();
        return;
      }
      subscription = nextSubscription;
    });

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [locationStatus]);

  const labelsVisible = Boolean(showLabels && glyphsUrl);
  const mapStyle = useMemo(
    () =>
      mbtilesUrl
        ? createLocalStreetStyle(mbtilesUrl, {
            glyphsUrl,
            showLabels: labelsVisible,
          })
        : null,
    [glyphsUrl, labelsVisible, mbtilesUrl],
  );

  async function handleShowLocation() {
    setLocationStatus('searching');
    setLocationError(null);

    try {
      const result = await readCurrentLocation();
      if ('error' in result) {
        setLocationError(result.error);
        setLocationStatus('error');
        return;
      }

      setLocationSample(result.sample);
      setLocationStatus('ready');
    } catch (error) {
      setLocationError({
        code: 'LOCATION_UNAVAILABLE',
        message:
          error instanceof Error
            ? error.message
            : 'No current position is available yet.',
      });
      setLocationStatus('error');
    }
  }

  const coverageLabel =
    streetSource === 'downloaded'
      ? 'Downloaded Islamabad street package.'
      : 'Bundled Islamabad street package. Download more from Settings.';

  return (
    <View className="flex-1 bg-slate-900">
      <StatusBar style="light" />
      {mapStyle ? (
        <Map mapStyle={mapStyle} style={{ flex: 1 }} attribution>
          <Camera
            initialViewState={{
              center: ISLAMABAD_CENTER,
              zoom: 12,
            }}
          />
          {locationStatus === 'ready' ? <UserLocation accuracy /> : null}
          {showMarketplaces && marketplaces ? (
            <GeoJSONSource id="marketplaces" data={marketplaces}>
              <Layer
                id="marketplace-circle"
                type="circle"
                paint={{
                  'circle-color': '#b45309',
                  'circle-radius': 6,
                  'circle-stroke-color': '#ffffff',
                  'circle-stroke-width': 1.5,
                }}
              />
              {labelsVisible ? (
                <Layer
                  id="marketplace-label"
                  type="symbol"
                  minzoom={12}
                  layout={{
                    'text-field': ['get', 'name'],
                    'text-font': ['NotoSansRegular'],
                    'text-size': 11,
                    'text-offset': [0, 1.1],
                    'text-anchor': 'top',
                  }}
                  paint={{
                    'text-color': '#9a3412',
                    'text-halo-color': '#ffffff',
                    'text-halo-width': 1.1,
                  }}
                />
              ) : null}
            </GeoJSONSource>
          ) : null}
        </Map>
      ) : (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-base text-white">
            {packageError ?? 'Loading the local Islamabad map package…'}
          </Text>
        </View>
      )}

      <View className="absolute left-3 right-3 top-12 rounded-2xl bg-white/95 px-4 py-3">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-lg font-bold text-slate-900">TerraNav</Text>
            <Text className="mt-1 text-sm text-slate-600">{coverageLabel}</Text>
          </View>
          <Pressable
            accessibilityLabel="Settings"
            className="h-10 w-10 items-center justify-center rounded-full bg-slate-200"
            onPress={onOpenSettings}
          >
            <Text className="text-lg text-slate-800">⚙</Text>
          </Pressable>
        </View>
        {locationSample ? (
          <Text className="mt-2 text-sm text-slate-800">
            Lat {formatCoordinate(locationSample.latitude)} · Lon{' '}
            {formatCoordinate(locationSample.longitude)}
            {locationSample.accuracyMeters != null
              ? ` · ±${Math.round(locationSample.accuracyMeters)} m`
              : ''}
            {locationSample.sourceQuality === 'LAST_KNOWN' ? ' · last known' : ''}
          </Text>
        ) : (
          <Text className="mt-2 text-sm text-slate-800">
            {locationError?.message ??
              (locationStatus === 'searching'
                ? 'Searching for a location fix…'
                : 'Coordinates unavailable until location is requested.')}
          </Text>
        )}
        <Text className="mt-2 text-xs text-slate-500">{STREET_ATTRIBUTION}</Text>
      </View>

      <Pressable
        className="absolute bottom-8 right-4 rounded-full bg-white px-4 py-3"
        onPress={handleShowLocation}
      >
        <Text className="text-sm font-semibold text-slate-900">Show location</Text>
      </Pressable>
    </View>
  );
}
