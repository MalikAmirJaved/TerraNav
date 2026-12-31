import { City, type ICity, type ICountry, type IState } from 'country-state-city';

import type { DownloadAreaKind, RegionBounds, RegionSelection } from '../../types/regions';

const CITY_PAD_KM = 18;
const STATE_PAD_KM = 20;
const COUNTRY_PAD_KM = 15;
const FALLBACK_STATE_PAD_KM = 80;
const FALLBACK_COUNTRY_PAD_KM = 250;

function parseCoordinate(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function slug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function padBounds(bounds: RegionBounds, padKm: number): RegionBounds {
  const centerLat = (bounds.south + bounds.north) / 2;
  const latPad = padKm / 111;
  const lonPad = padKm / Math.max(20, 111 * Math.cos((centerLat * Math.PI) / 180));
  return {
    west: Math.max(-180, bounds.west - lonPad),
    south: Math.max(-85, bounds.south - latPad),
    east: Math.min(180, bounds.east + lonPad),
    north: Math.min(85, bounds.north + latPad),
  };
}

function boundsAround(latitude: number, longitude: number, padKm: number): RegionBounds {
  return padBounds(
    {
      west: longitude,
      south: latitude,
      east: longitude,
      north: latitude,
    },
    padKm,
  );
}

function boundsFromCities(cities: ICity[]): RegionBounds | null {
  let west = 180;
  let south = 90;
  let east = -180;
  let north = -90;
  let found = false;

  for (const city of cities) {
    const latitude = parseCoordinate(city.latitude);
    const longitude = parseCoordinate(city.longitude);
    if (latitude == null || longitude == null) {
      continue;
    }
    found = true;
    west = Math.min(west, longitude);
    south = Math.min(south, latitude);
    east = Math.max(east, longitude);
    north = Math.max(north, latitude);
  }

  return found ? { west, south, east, north } : null;
}

function centerOf(bounds: RegionBounds): [number, number] {
  return [(bounds.west + bounds.east) / 2, (bounds.south + bounds.north) / 2];
}

function maxZoomFor(kind: DownloadAreaKind): number {
  if (kind === 'city') {
    return 15;
  }
  if (kind === 'state') {
    return 12;
  }
  return 10;
}

export function buildCitySelection(
  country: ICountry,
  state: IState,
  city: ICity,
): RegionSelection {
  const latitude = parseCoordinate(city.latitude) ?? parseCoordinate(state.latitude);
  const longitude = parseCoordinate(city.longitude) ?? parseCoordinate(state.longitude);
  if (latitude == null || longitude == null) {
    throw new Error(`${city.name} has no coordinates for map download.`);
  }

  const bounds = boundsAround(latitude, longitude, CITY_PAD_KM);
  return {
    kind: 'city',
    regionId: `city-${country.isoCode}-${state.isoCode}-${slug(city.name)}`,
    name: `${city.name}, ${state.name}, ${country.name}`,
    countryCode: country.isoCode,
    countryName: country.name,
    stateCode: state.isoCode,
    stateName: state.name,
    cityName: city.name,
    center: [longitude, latitude],
    bounds,
    maxZoom: maxZoomFor('city'),
  };
}

export function buildStateSelection(country: ICountry, state: IState): RegionSelection {
  const cities = City.getCitiesOfState(country.isoCode, state.isoCode);
  const cityBounds = boundsFromCities(cities);
  const latitude = parseCoordinate(state.latitude);
  const longitude = parseCoordinate(state.longitude);
  const bounds = cityBounds
    ? padBounds(cityBounds, STATE_PAD_KM)
    : latitude != null && longitude != null
      ? boundsAround(latitude, longitude, FALLBACK_STATE_PAD_KM)
      : null;

  if (!bounds) {
    throw new Error(`${state.name} has no coordinates for map download.`);
  }

  return {
    kind: 'state',
    regionId: `state-${country.isoCode}-${state.isoCode}`,
    name: `${state.name}, ${country.name}`,
    countryCode: country.isoCode,
    countryName: country.name,
    stateCode: state.isoCode,
    stateName: state.name,
    center: centerOf(bounds),
    bounds,
    maxZoom: maxZoomFor('state'),
  };
}

export function buildCountrySelection(country: ICountry): RegionSelection {
  const cities = City.getCitiesOfCountry(country.isoCode) ?? [];
  const cityBounds = boundsFromCities(cities);
  const latitude = parseCoordinate(country.latitude);
  const longitude = parseCoordinate(country.longitude);
  const bounds = cityBounds
    ? padBounds(cityBounds, COUNTRY_PAD_KM)
    : latitude != null && longitude != null
      ? boundsAround(latitude, longitude, FALLBACK_COUNTRY_PAD_KM)
      : null;

  if (!bounds) {
    throw new Error(`${country.name} has no coordinates for map download.`);
  }

  return {
    kind: 'country',
    regionId: `country-${country.isoCode}`,
    name: country.name,
    countryCode: country.isoCode,
    countryName: country.name,
    center: centerOf(bounds),
    bounds,
    maxZoom: maxZoomFor('country'),
  };
}
