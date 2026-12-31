import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  UserLocation,
  type CameraRef,
} from '@maplibre/maplibre-react-native';
import { StatusBar } from 'expo-status-bar';
import type { FeatureCollection } from 'geojson';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { watchCurrentLocation } from '../../services/location/locationService';
import {
  BASEMAP_ATTRIBUTION,
  STREET_ATTRIBUTION,
  createLocalBasemapStyle,
  createLocalStreetStyle,
} from '../../services/map/streetStyle';
import { loadActiveMapPackages } from '../../services/packages/installedMapPackages';
import { readRegistry } from '../../services/packages/packageRegistry';
import type { LocationError, LocationSample } from '../../types/location';
import { CITY_CENTERS } from '../../types/packages';

const DEFAULT_CENTER: [number, number] = [73.0479, 33.6844];

type MapSpikeScreenProps = {
  onOpenSettings: () => void;
};

const USER_ZOOM = 16;

function formatCoordinate(value: number): string {
  return value.toFixed(6);
}

function isInside(
  bounds: [number, number, number, number] | null,
  longitude: number,
  latitude: number,
): boolean {
  if (!bounds) {
    return true;
  }
  const [west, south, east, north] = bounds;
  return longitude >= west && longitude <= east && latitude >= south && latitude <= north;
}

export function MapSpikeScreen({ onOpenSettings }: MapSpikeScreenProps) {
  const [packageError, setPackageError] = useState<string | null>(null);
  const [mapUrl, setMapUrl] = useState<string | null>(null);
  const [mapSchema, setMapSchema] = useState<'protomaps' | 'openmaptiles'>(
    'protomaps',
  );
  const [mapKind, setMapKind] = useState<'city' | 'state' | 'country' | null>(
    null,
  );
  const [glyphsUrl, setGlyphsUrl] = useState<string | null>(null);
  const [cityName, setCityName] = useState<string | null>(null);
  const [cityCenter, setCityCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [cityBounds, setCityBounds] = useState<
    [number, number, number, number] | null
  >(null);
  const cameraRef = useRef<CameraRef>(null);
  const centeredOnLiveFix = useRef(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showMarketplaces, setShowMarketplaces] = useState(true);
  const [marketplaces, setMarketplaces] = useState<FeatureCollection | null>(
    null,
  );
  const [locationSample, setLocationSample] = useState<LocationSample | null>(
    null,
  );
  const [locationError, setLocationError] = useState<LocationError | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'searching' | 'ready' | 'error'
  >('idle');
  // Bumped to (re)start the location watch. The watch must not depend on
  // locationStatus, or the first fix would tear the subscription down.
  const [watchAttempt, setWatchAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    readRegistry()
      .then(async (registry) => {
        const packages = await loadActiveMapPackages(registry);
        if (cancelled) {
          return;
        }
        if (!packages.mapUrl) {
          onOpenSettings();
          return;
        }
        setMapUrl(packages.mapUrl);
        setMapSchema(packages.schema);
        setMapKind(packages.mapKind);
        setGlyphsUrl(packages.glyphsUrl);
        setCityName(packages.cityName);
        setCityCenter(
          packages.cityCenter ||
            (packages.cityId && CITY_CENTERS[packages.cityId]) ||
            DEFAULT_CENTER,
        );
        setCityBounds(packages.cityBounds);
        setShowLabels(registry.showLabels);
        setShowMarketplaces(registry.showMarketplaces);
        setMarketplaces(packages.marketplaces);
        setLocationStatus('searching');
        setWatchAttempt((attempt) => attempt + 1);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setPackageError(
            error instanceof Error
              ? error.message
              : 'The downloaded city map failed to load.',
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [onOpenSettings]);

  useEffect(() => {
    if (watchAttempt === 0) {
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
  }, [watchAttempt]);

  const userInsideMap = locationSample
    ? isInside(cityBounds, locationSample.longitude, locationSample.latitude)
    : true;

  function centerOnUser(sample: LocationSample, duration = 1200) {
    cameraRef.current?.flyTo({
      center: [sample.longitude, sample.latitude],
      zoom: USER_ZOOM,
      pitch: 45,
      duration,
    });
  }

  // Fly to the first live fix once, if it falls inside the downloaded map.
  useEffect(() => {
    if (
      !locationSample ||
      locationSample.sourceQuality === 'LAST_KNOWN' ||
      centeredOnLiveFix.current ||
      !userInsideMap
    ) {
      return;
    }
    centeredOnLiveFix.current = true;
    centerOnUser(locationSample);
  }, [locationSample, userInsideMap]);

  const labelsVisible = Boolean(showLabels && glyphsUrl);
  const mapStyle = useMemo(() => {
    if (!mapUrl) {
      return null;
    }
    if (mapSchema === 'protomaps') {
      return createLocalBasemapStyle(mapUrl, {
        glyphsUrl,
        showLabels: labelsVisible,
        showMarketplaces,
      });
    }
    return createLocalStreetStyle(mapUrl, {
      glyphsUrl,
      showLabels: labelsVisible,
    });
  }, [glyphsUrl, labelsVisible, mapSchema, mapUrl, showMarketplaces]);

  const coverageLabel = cityName
    ? `${cityName} street map, ready for offline use.`
    : 'Downloaded street map.';
  const initialZoom = mapKind === 'country' ? 6 : mapKind === 'state' ? 8 : 14;
  const attribution =
    mapSchema === 'protomaps' ? BASEMAP_ATTRIBUTION : STREET_ATTRIBUTION;

  return (
    <View className="flex-1 bg-slate-900">
      <StatusBar style="light" />
      {mapStyle ? (
        <Map mapStyle={mapStyle} style={{ flex: 1 }} attribution>
          <Camera
            ref={cameraRef}
            key={cityCenter.join(',')}
            initialViewState={{
              center: cityCenter,
              zoom: initialZoom,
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
            {packageError ?? 'Loading the downloaded city map…'}
          </Text>
        </View>
      )}

      <View className="absolute left-3 right-3 top-12 rounded-2xl bg-white/95 px-4 py-3">
        <Text className="text-lg font-bold text-slate-900">TerraNav</Text>
        <Text className="mt-1 text-sm text-slate-600">{coverageLabel}</Text>
        {locationSample ? (
          <Text className="mt-2 text-sm text-slate-800">
            Lat {formatCoordinate(locationSample.latitude)} · Lon{' '}
            {formatCoordinate(locationSample.longitude)}
            {locationSample.accuracyMeters != null
              ? ` · ±${Math.round(locationSample.accuracyMeters)} m`
              : ''}
            {locationSample.sourceQuality === 'LAST_KNOWN'
              ? ' · last known, waiting for GPS'
              : ''}
          </Text>
        ) : (
          <Text className="mt-2 text-sm text-slate-800">
            {locationError?.message ??
              (locationStatus === 'searching'
                ? 'Searching for a location fix…'
                : 'Waiting for a live location fix…')}
          </Text>
        )}
        {locationSample && !userInsideMap ? (
          <Text className="mt-1 text-xs font-semibold text-amber-700">
            You are outside the downloaded map. Download this area in Settings.
          </Text>
        ) : null}
        <Text className="mt-2 text-xs text-slate-500">{attribution}</Text>
        <Pressable
          accessibilityLabel="Settings"
          className="mt-3 self-start rounded-full bg-slate-900 px-4 py-2"
          onPress={onOpenSettings}
        >
          <Text className="text-sm font-semibold text-white">Settings</Text>
        </Pressable>
      </View>

      {locationSample ? (
        <Pressable
          accessibilityLabel="Center on my location"
          className="absolute bottom-24 right-4 rounded-full bg-white px-4 py-3 shadow"
          onPress={() => centerOnUser(locationSample, 800)}
        >
          <Text className="text-sm font-semibold text-blue-700">My location</Text>
        </Pressable>
      ) : null}

      {locationStatus === 'error' ? (
        <Pressable
          className="absolute bottom-8 right-4 rounded-full bg-white px-4 py-3"
          onPress={() => {
            setLocationError(null);
            setLocationStatus('searching');
            setWatchAttempt((attempt) => attempt + 1);
          }}
        >
          <Text className="text-sm font-semibold text-slate-900">Retry location</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
