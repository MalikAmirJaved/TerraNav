import * as Location from 'expo-location';

import type { LocationError, LocationSample } from '../../types/location';

function toSample(
  position: Location.LocationObject,
  sourceQuality: LocationSample['sourceQuality'],
): LocationSample {
  const { coords, timestamp } = position;

  return {
    latitude: coords.latitude,
    longitude: coords.longitude,
    altitudeMeters: coords.altitude ?? undefined,
    accuracyMeters: coords.accuracy ?? undefined,
    altitudeAccuracyMeters: coords.altitudeAccuracy ?? undefined,
    speedMetersPerSecond: coords.speed ?? undefined,
    bearingDegrees: coords.heading ?? undefined,
    timestamp: new Date(timestamp).toISOString(),
    sourceQuality,
  };
}

export async function ensureForegroundLocation(): Promise<LocationError | null> {
  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) {
    return {
      code: 'LOCATION_DISABLED',
      message: 'Location is turned off on this device.',
    };
  }

  const existing = await Location.getForegroundPermissionsAsync();
  const permission =
    existing.status === 'granted'
      ? existing
      : await Location.requestForegroundPermissionsAsync();

  if (permission.status !== 'granted') {
    return {
      code: 'PERMISSION_DENIED',
      message: 'Location permission is required to show coordinates.',
    };
  }

  return null;
}

export async function readCurrentLocation(): Promise<
  { sample: LocationSample } | { error: LocationError }
> {
  const permissionError = await ensureForegroundLocation();
  if (permissionError) {
    return { error: permissionError };
  }

  try {
    const position = await Promise.race([
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        mayShowUserSettingsDialog: true,
      }),
      new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error('Location request timed out.'));
        }, 12000);
      }),
    ]);

    return { sample: toSample(position, 'FUSED') };
  } catch (error) {
    const lastKnown = await Location.getLastKnownPositionAsync();
    if (lastKnown) {
      return { sample: toSample(lastKnown, 'LAST_KNOWN') };
    }

    const message =
      error instanceof Error
        ? error.message
        : 'No current position is available yet.';

    return {
      error: {
        code: 'LOCATION_UNAVAILABLE',
        message,
      },
    };
  }
}

export async function watchCurrentLocation(
  onSample: (sample: LocationSample) => void,
  onError: (error: LocationError) => void,
): Promise<Location.LocationSubscription | null> {
  const permissionError = await ensureForegroundLocation();
  if (permissionError) {
    onError(permissionError);
    return null;
  }

  // Show the device's last fix at once, so the screen is not stuck on
  // "Searching" while GNSS warms up. A live fix replaces it.
  let liveFixReceived = false;
  Location.getLastKnownPositionAsync()
    .then((lastKnown) => {
      if (lastKnown && !liveFixReceived) {
        onSample(toSample(lastKnown, 'LAST_KNOWN'));
      }
    })
    .catch(() => {
      // No cached fix; keep waiting for a live one.
    });

  try {
    return await Location.watchPositionAsync(
      {
        // High asks for GNSS. Balanced relies on Wi-Fi and cell positioning,
        // which TerraNav cannot count on offline or in airplane mode.
        accuracy: Location.Accuracy.High,
        distanceInterval: 1,
        timeInterval: 1000,
        mayShowUserSettingsDialog: true,
      },
      (position) => {
        liveFixReceived = true;
        onSample(toSample(position, 'FUSED'));
      },
      (reason) => {
        onError({
          code: 'LOCATION_UNAVAILABLE',
          message: reason || 'No current position is available yet.',
        });
      },
    );
  } catch (error) {
    onError({
      code: 'LOCATION_UNAVAILABLE',
      message:
        error instanceof Error
          ? error.message
          : 'No current position is available yet.',
    });
    return null;
  }
}
