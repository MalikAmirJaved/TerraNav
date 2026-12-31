import { City, Country, State, type ICity, type ICountry, type IState } from 'country-state-city';

function byName<T extends { name: string }>(left: T, right: T): number {
  return left.name.localeCompare(right.name);
}

function matchesQuery(name: string, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  return !normalized || name.toLowerCase().includes(normalized);
}

export function listCountries(query = ''): ICountry[] {
  return Country.getAllCountries()
    .filter((country) => matchesQuery(country.name, query) || matchesQuery(country.isoCode, query))
    .sort(byName);
}

export function listStates(countryCode: string, query = ''): IState[] {
  return State.getStatesOfCountry(countryCode)
    .filter((state) => matchesQuery(state.name, query) || matchesQuery(state.isoCode, query))
    .sort(byName);
}

export function listCities(
  countryCode: string,
  stateCode: string,
  query = '',
): ICity[] {
  return City.getCitiesOfState(countryCode, stateCode)
    .filter((city) => matchesQuery(city.name, query))
    .sort(byName);
}

export function getCountry(countryCode: string): ICountry | undefined {
  return Country.getCountryByCode(countryCode);
}

export function getState(countryCode: string, stateCode: string): IState | undefined {
  return State.getStateByCodeAndCountry(stateCode, countryCode);
}
