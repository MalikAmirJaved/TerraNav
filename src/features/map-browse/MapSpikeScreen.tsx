import { Camera, Map, UserLocation } from '@maplibre/maplibre-react-native';
import { StatusBar } from 'expo-status-bar';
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
import { loadBundledStreetPackage } from '../../services/packages/bundledStreetPackage';
import type { LocationError, LocationSample } from '../../types/location';

const ISLAMABAD_CENTER: [number, number] = [73.0479, 33.6844];

function formatCoordinate(value: number): string {
  return value.toFixed(6);
}

export function MapSpikeScreen() {
  const [packageError, setPackageError] = useState<string | null>(null);
  const [mbtilesUrl, setMbtilesUrl] = useState<string | null>(null);
  const [locationSample, setLocationSample] = useState<LocationSample | null>(
    null,
  );
  const [locationError, setLocationError] = useState<LocationError | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'searching' | 'ready' | 'error'
  >('idle');

  useEffect(() => {
    let cancelled = false;

    loadBundledStreetPackage()
      .then((pkg) => {
        if (!cancelled) {
          setMbtilesUrl(pkg.mbtilesUrl);
        }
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

  const mapStyle = useMemo(
    () => (mbtilesUrl ? createLocalStreetStyle(mbtilesUrl) : null),
    [mbtilesUrl],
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
        </Map>
      ) : (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-base text-white">
            {packageError ?? 'Loading the local Islamabad map package…'}
          </Text>
        </View>
      )}

      <View className="absolute left-3 right-3 top-12 rounded-2xl bg-white/95 px-4 py-3">
        <Text className="text-lg font-bold text-slate-900">TerraNav</Text>
        <Text className="mt-1 text-sm text-slate-600">
          Local Islamabad street package. No online tiles.
        </Text>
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
