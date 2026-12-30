export type LocationSourceQuality = 'GNSS' | 'FUSED' | 'LAST_KNOWN' | 'UNKNOWN';

export type LocationSample = {
  latitude: number;
  longitude: number;
  altitudeMeters?: number;
  accuracyMeters?: number;
  altitudeAccuracyMeters?: number;
  speedMetersPerSecond?: number;
  bearingDegrees?: number;
  timestamp: string;
  sourceQuality: LocationSourceQuality;
};

export type LocationErrorCode =
  | 'PERMISSION_DENIED'
  | 'LOCATION_DISABLED'
  | 'LOCATION_UNAVAILABLE';

export type LocationError = {
  code: LocationErrorCode;
  message: string;
};
