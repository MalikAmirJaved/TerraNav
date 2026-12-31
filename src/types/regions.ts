export type DownloadAreaKind = 'city' | 'state' | 'country';

export type RegionBounds = {
  west: number;
  south: number;
  east: number;
  north: number;
};

export type RegionSelection = {
  kind: DownloadAreaKind;
  regionId: string;
  name: string;
  countryCode: string;
  countryName: string;
  stateCode?: string;
  stateName?: string;
  cityName?: string;
  center: [number, number];
  bounds: RegionBounds;
  maxZoom: number;
};

export type RegionEstimate = {
  tileCount: number;
  streetBytes: number;
  labelsBytes: number;
  totalBytes: number;
  maxZoom: number;
  planetUrl: string;
};
