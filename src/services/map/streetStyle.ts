import type { StyleSpecification } from '@maplibre/maplibre-react-native';

export const STREET_ATTRIBUTION =
  '© OpenMapTiles © OpenStreetMap contributors';

const NAME_FIELD = [
  'coalesce',
  ['get', 'name:en'],
  ['get', 'name:latin'],
  ['get', 'name'],
] as ['coalesce', ['get', string], ['get', string], ['get', string]];

export type StreetStyleOptions = {
  glyphsUrl?: string | null;
  showLabels?: boolean;
};

export function createLocalStreetStyle(
  mbtilesUrl: string,
  options: StreetStyleOptions = {},
): StyleSpecification {
  const showLabels = Boolean(options.showLabels && options.glyphsUrl);
  const layers: StyleSpecification['layers'] = [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': '#e8e4d9' },
    },
    {
      id: 'landcover',
      type: 'fill',
      source: 'streets',
      'source-layer': 'landcover',
      paint: { 'fill-color': '#d5e3c3', 'fill-opacity': 0.7 },
    },
    {
      id: 'landuse',
      type: 'fill',
      source: 'streets',
      'source-layer': 'landuse',
      paint: { 'fill-color': '#ddd6c8', 'fill-opacity': 0.55 },
    },
    {
      id: 'park',
      type: 'fill',
      source: 'streets',
      'source-layer': 'park',
      paint: { 'fill-color': '#c5ddb4', 'fill-opacity': 0.8 },
    },
    {
      id: 'water',
      type: 'fill',
      source: 'streets',
      'source-layer': 'water',
      paint: { 'fill-color': '#8fb8d6' },
    },
    {
      id: 'waterway',
      type: 'line',
      source: 'streets',
      'source-layer': 'waterway',
      paint: { 'line-color': '#7aa7c7', 'line-width': 1.2 },
    },
    {
      id: 'building',
      type: 'fill',
      source: 'streets',
      'source-layer': 'building',
      paint: { 'fill-color': '#d0c6b8', 'fill-opacity': 0.85 },
    },
    {
      id: 'transportation',
      type: 'line',
      source: 'streets',
      'source-layer': 'transportation',
      paint: {
        'line-color': '#ffffff',
        'line-width': [
          'interpolate',
          ['linear'],
          ['zoom'],
          10,
          0.6,
          14,
          2.4,
        ],
      },
    },
    {
      id: 'boundary',
      type: 'line',
      source: 'streets',
      'source-layer': 'boundary',
      paint: {
        'line-color': '#8a8175',
        'line-width': 1,
        'line-dasharray': [2, 2],
      },
    },
  ];

  if (showLabels) {
    layers.push(
      {
        id: 'place-label',
        type: 'symbol',
        source: 'streets',
        'source-layer': 'place',
        minzoom: 8,
        layout: {
          'text-field': NAME_FIELD,
          'text-font': ['NotoSansRegular'],
          'text-size': 13,
          'text-max-width': 8,
        },
        paint: {
          'text-color': '#334155',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.2,
        },
      },
      {
        id: 'road-label',
        type: 'symbol',
        source: 'streets',
        'source-layer': 'transportation_name',
        minzoom: 13,
        layout: {
          'symbol-placement': 'line',
          'text-field': NAME_FIELD,
          'text-font': ['NotoSansRegular'],
          'text-size': 11,
        },
        paint: {
          'text-color': '#475569',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.1,
        },
      },
    );
  }

  return {
    version: 8,
    name: 'TerraNav local streets',
    glyphs: showLabels ? options.glyphsUrl ?? undefined : undefined,
    sources: {
      streets: {
        type: 'vector',
        url: mbtilesUrl,
        attribution: STREET_ATTRIBUTION,
      },
    },
    layers,
  };
}

export function toMbtilesUrl(localUri: string): string {
  if (localUri.startsWith('mbtiles://')) {
    return localUri;
  }

  if (localUri.startsWith('file://')) {
    return localUri.replace('file://', 'mbtiles://');
  }

  return `mbtiles://${localUri}`;
}
