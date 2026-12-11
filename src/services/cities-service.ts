import Fuse from "fuse.js";
import Papa from "papaparse";
import type { CityRecord } from "../types/city";
import { countryAliases, getLevenshteinDistance } from "../utils/search";

interface CountryRecord {
  code: string;
  name: string;
}

export interface CitiesService {
  loadCities: () => Promise<CityRecord[]>;
  searchCities: (query: string) => Promise<CityRecord[]>;
}

export function createCitiesService(): CitiesService {
  const citiesPromise = loadCitiesDatabase();
  const citiesSearchPromise = citiesPromise.then(
    (cities) =>
      new Fuse(cities, {
        keys: [{ name: "name", weight: 1 }],
        threshold: 0.25,
        ignoreLocation: true,
        includeScore: true,
      }),
  );
  const countriesSearchPromise = citiesPromise.then((cities) => {
    const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
    const countriesMap = new Map<string, CountryRecord>();

    cities.forEach((city) => {
      if (!countriesMap.has(city.country_code)) {
        countriesMap.set(city.country_code, {
          code: city.country_code,
          name: countryNames.of(city.country_code) ?? city.country_code,
        });
      }
    });

    return new Fuse([...countriesMap.values()], {
      keys: [{ name: "name", weight: 1 }],
      threshold: 0.3,
      ignoreLocation: true,
      includeScore: true,
    });
  });

  async function searchCities(query: string): Promise<CityRecord[]> {
    const [cities, citySearch, countrySearch] = await Promise.all([
      citiesPromise,
      citiesSearchPromise,
      countriesSearchPromise,
    ]);
    const normalizedQuery = query.trim().toLowerCase();
    const countryMatch = countrySearch
      .search(query)
      .find((result) => result.item.name.toLowerCase() === normalizedQuery);
    const countryCode = countryMatch?.item.code ?? countryAliases.get(normalizedQuery);

    if (countryCode) {
      return cities
        .filter((city) => city.country_code === countryCode)
        .sort((first, second) => {
          const capitalDifference =
            Number(second.feature_code === "PPLC") - Number(first.feature_code === "PPLC");

          if (capitalDifference !== 0) return capitalDifference;
          return second.population - first.population;
        });
    }

    return citySearch
      .search(query)
      .sort((first, second) => {
        const distanceA = getLevenshteinDistance(query, first.item.name);
        const distanceB = getLevenshteinDistance(query, second.item.name);

        if (distanceA !== distanceB) return distanceA - distanceB;
        return (first.score ?? 0) - (second.score ?? 0);
      })
      .map((result) => result.item);
  }

  return {
    loadCities: () => citiesPromise,
    searchCities,
  };
}

async function loadCitiesDatabase(): Promise<CityRecord[]> {
  try {
    const response = await fetch("./data/world-cities.csv");

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const parsedData = Papa.parse<unknown>(await response.text(), {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
    });

    if (parsedData.errors.length > 0) {
      console.warn("CSV parsing warnings:", parsedData.errors);
    }

    return parsedData.data.filter(isCityRecord);
  } catch (error) {
    console.error("Failed to load cities database:", error);
    return [];
  }
}

function isCityRecord(value: unknown): value is CityRecord {
  if (typeof value !== "object" || value === null) return false;

  const city = value as Record<string, unknown>;

  return (
    typeof city.geoname_id === "number" &&
    typeof city.name === "string" &&
    typeof city.country_code === "string" &&
    typeof city.population === "number" &&
    typeof city.latitude === "number" &&
    typeof city.longitude === "number" &&
    typeof city.timezone === "string" &&
    (typeof city.elevation === "number" || city.elevation === null) &&
    typeof city.feature_code === "string"
  );
}
