import type { StyleSpecification } from '@maplibre/maplibre-react-native';

export const STREET_ATTRIBUTION =
  '© OpenMapTiles © OpenStreetMap contributors';

export const BASEMAP_ATTRIBUTION =
  '© Protomaps © OpenStreetMap contributors';

const NAME_FIELD = [
  'coalesce',
  ['get', 'name:en'],
  ['get', 'name:latin'],
  ['get', 'name'],
] as ['coalesce', ['get', string], ['get', string], ['get', string]];

export type StreetStyleOptions = {
  glyphsUrl?: string | null;
  showLabels?: boolean;
  showMarketplaces?: boolean;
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

export function toPmtilesUrl(localUri: string): string {
  if (localUri.startsWith('pmtiles://')) {
    return localUri;
  }

  if (localUri.startsWith('file://')) {
    return `pmtiles://${localUri}`;
  }

  return `pmtiles://file://${localUri}`;
}

/**
 * Shopping places that count as "markets" on the map. Protomaps stores each
 * OpenStreetMap shop or amenity value as the POI `kind`.
 */
export const MARKET_POI_KINDS = [
  'marketplace',
  'mall',
  'supermarket',
  'department_store',
  'convenience',
  'general',
] as const;

type Expression = unknown[];

function kindIn(kinds: readonly string[]): Expression {
  return ['match', ['get', 'kind'], [...kinds], true, false];
}

function zoomWidth(stops: Array<[number, number]>): Expression {
  return ['interpolate', ['exponential', 1.6], ['zoom'], ...stops.flat()];
}

const LANDUSE_COLORS: Expression = [
  'match',
  ['get', 'kind'],
  ['wood', 'forest'],
  '#cde6c3',
  ['park', 'grass', 'grassland', 'pitch', 'garden', 'playground', 'golf_course'],
  '#c3e8bb',
  ['farmland', 'orchard', 'meadow'],
  '#eaf0d6',
  ['hospital'],
  '#fbe2e0',
  ['school', 'university', 'college'],
  '#f3ecd5',
  ['commercial', 'retail'],
  '#f7e8e3',
  ['industrial'],
  '#ebe6f0',
  ['military'],
  '#ead9d4',
  ['aerodrome'],
  '#e6e6ee',
  ['glacier'],
  '#ffffff',
  '#efebe4',
];

const ROAD_LAYERS: Array<{
  kind: string;
  fill: string;
  casing: string;
  width: Array<[number, number]>;
  minzoom: number;
}> = [
  {
    kind: 'minor_road',
    fill: '#ffffff',
    casing: '#d6d0c6',
    width: [
      [12, 0.5],
      [14, 2.5],
      [16, 7],
      [18, 18],
    ],
    minzoom: 11,
  },
  {
    kind: 'major_road',
    fill: '#ffffff',
    casing: '#c9c1b4',
    width: [
      [8, 0.8],
      [12, 2.2],
      [14, 5],
      [16, 11],
      [18, 26],
    ],
    minzoom: 6,
  },
  {
    kind: 'highway',
    fill: '#fcd27b',
    casing: '#e0aa45',
    width: [
      [5, 0.8],
      [10, 2.4],
      [14, 7],
      [16, 14],
      [18, 32],
    ],
    minzoom: 4,
  },
];

export function createLocalBasemapStyle(
  pmtilesUrl: string,
  options: StreetStyleOptions = {},
): StyleSpecification {
  const showLabels = Boolean(options.showLabels && options.glyphsUrl);
  const layers: Record<string, unknown>[] = [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': '#f2efe9' },
    },
    {
      id: 'earth',
      type: 'fill',
      source: 'streets',
      'source-layer': 'earth',
      paint: { 'fill-color': '#f2efe9' },
    },
    {
      id: 'landuse',
      type: 'fill',
      source: 'streets',
      'source-layer': 'landuse',
      filter: ['!=', ['get', 'kind'], 'residential'],
      paint: { 'fill-color': LANDUSE_COLORS, 'fill-opacity': 0.95 },
    },
    {
      id: 'water',
      type: 'fill',
      source: 'streets',
      'source-layer': 'water',
      filter: ['==', ['geometry-type'], 'Polygon'],
      paint: { 'fill-color': '#9fd3f5' },
    },
    {
      id: 'waterway',
      type: 'line',
      source: 'streets',
      'source-layer': 'water',
      filter: ['==', ['geometry-type'], 'LineString'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#9fd3f5',
        'line-width': [
          'match',
          ['get', 'kind'],
          'river',
          zoomWidth([
            [9, 1],
            [14, 4],
            [18, 14],
          ]),
          zoomWidth([
            [12, 0.5],
            [16, 2],
          ]),
        ],
      },
    },
    {
      id: 'buildings-flat',
      type: 'fill',
      source: 'streets',
      'source-layer': 'buildings',
      minzoom: 13,
      maxzoom: 15.5,
      filter: ['==', ['get', 'kind'], 'building'],
      paint: { 'fill-color': '#e3ded7', 'fill-outline-color': '#d4cdc3' },
    },
    {
      id: 'paths',
      type: 'line',
      source: 'streets',
      'source-layer': 'roads',
      minzoom: 14,
      filter: ['==', ['get', 'kind'], 'path'],
      paint: {
        'line-color': '#b9b1a5',
        'line-width': zoomWidth([
          [14, 0.6],
          [18, 2.2],
        ]),
        'line-dasharray': [2, 1.5],
      },
    },
  ];

  for (const road of ROAD_LAYERS) {
    layers.push({
      id: `road-${road.kind}-casing`,
      type: 'line',
      source: 'streets',
      'source-layer': 'roads',
      minzoom: road.minzoom,
      filter: ['==', ['get', 'kind'], road.kind],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': road.casing,
        'line-gap-width': zoomWidth(road.width),
        'line-width': zoomWidth([
          [10, 0.5],
          [16, 1.2],
        ]),
      },
    });
  }
  for (const road of ROAD_LAYERS) {
    layers.push({
      id: `road-${road.kind}`,
      type: 'line',
      source: 'streets',
      'source-layer': 'roads',
      minzoom: road.minzoom,
      filter: ['==', ['get', 'kind'], road.kind],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': road.fill,
        'line-width': zoomWidth(road.width),
      },
    });
  }

  layers.push(
    {
      id: 'buildings-3d',
      type: 'fill-extrusion',
      source: 'streets',
      'source-layer': 'buildings',
      minzoom: 15,
      filter: ['==', ['get', 'kind'], 'building'],
      paint: {
        'fill-extrusion-color': [
          'interpolate',
          ['linear'],
          ['coalesce', ['get', 'height'], 6],
          0,
          '#e6e1da',
          30,
          '#d6cfc6',
          100,
          '#c4bcb2',
        ],
        'fill-extrusion-height': [
          'interpolate',
          ['linear'],
          ['zoom'],
          15,
          0,
          16,
          ['coalesce', ['get', 'height'], 6],
        ],
        'fill-extrusion-opacity': 0.9,
      },
    },
    {
      id: 'boundaries',
      type: 'line',
      source: 'streets',
      'source-layer': 'boundaries',
      paint: {
        'line-color': '#a79e93',
        'line-width': 1,
        'line-dasharray': [3, 2],
      },
    },
  );

  if (options.showMarketplaces) {
    // POIs exist only in zoom-15 tiles. MapLibre over-zooms them, so markets
    // appear from zoom 15 on. Lower zooms carry no POI data.
    layers.push({
      id: 'market-poi-circle',
      type: 'circle',
      source: 'streets',
      'source-layer': 'pois',
      minzoom: 14,
      filter: kindIn(MARKET_POI_KINDS),
      paint: {
        'circle-color': [
          'match',
          ['get', 'kind'],
          'marketplace',
          '#c2410c',
          'mall',
          '#c2410c',
          '#ea580c',
        ],
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          14,
          5,
          18,
          9,
        ],
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 2,
      },
    });
  }

  if (showLabels) {
    layers.push(
      {
        id: 'water-label',
        type: 'symbol',
        source: 'streets',
        'source-layer': 'water',
        minzoom: 12,
        filter: ['all', ['has', 'name'], ['==', ['geometry-type'], 'LineString']],
        layout: {
          'symbol-placement': 'line',
          'text-field': NAME_FIELD,
          'text-font': ['NotoSansRegular'],
          'text-size': 12,
        },
        paint: {
          'text-color': '#2b6fa8',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.2,
        },
      },
      {
        id: 'road-label',
        type: 'symbol',
        source: 'streets',
        'source-layer': 'roads',
        minzoom: 13,
        filter: ['has', 'name'],
        layout: {
          'symbol-placement': 'line',
          'text-field': NAME_FIELD,
          'text-font': ['NotoSansRegular'],
          'text-size': [
            'interpolate',
            ['linear'],
            ['zoom'],
            13,
            10,
            18,
            14,
          ],
        },
        paint: {
          'text-color': '#4b5563',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.4,
        },
      },
      {
        id: 'poi-label',
        type: 'symbol',
        source: 'streets',
        'source-layer': 'pois',
        minzoom: 16,
        filter: [
          'all',
          ['has', 'name'],
          ['!', kindIn(MARKET_POI_KINDS)],
        ],
        layout: {
          'text-field': NAME_FIELD,
          'text-font': ['NotoSansRegular'],
          'text-size': 11,
          'text-max-width': 8,
        },
        paint: {
          'text-color': '#6b7280',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.2,
        },
      },
      {
        id: 'place-label',
        type: 'symbol',
        source: 'streets',
        'source-layer': 'places',
        minzoom: 8,
        layout: {
          'text-field': NAME_FIELD,
          'text-font': ['NotoSansRegular'],
          'text-size': [
            'match',
            ['get', 'kind'],
            'neighbourhood',
            12,
            15,
          ],
          'text-max-width': 8,
        },
        paint: {
          'text-color': '#1f2937',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.5,
        },
      },
    );

    if (options.showMarketplaces) {
      layers.push({
        id: 'market-poi-label',
        type: 'symbol',
        source: 'streets',
        'source-layer': 'pois',
        minzoom: 14,
        filter: ['all', ['has', 'name'], kindIn(MARKET_POI_KINDS)],
        layout: {
          'text-field': NAME_FIELD,
          'text-font': ['NotoSansRegular'],
          'text-size': 12,
          'text-offset': [0, 1.1],
          'text-anchor': 'top',
          'text-max-width': 9,
        },
        paint: {
          'text-color': '#9a3412',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.4,
        },
      });
    }
  }

  return {
    version: 8,
    name: 'TerraNav local basemap',
    glyphs: showLabels ? options.glyphsUrl ?? undefined : undefined,
    sources: {
      streets: {
        type: 'vector',
        url: pmtilesUrl,
        attribution: BASEMAP_ATTRIBUTION,
      },
    },
    layers: layers as StyleSpecification['layers'],
  };
}
