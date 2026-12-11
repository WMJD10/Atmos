import type { Location } from "../types/location";
import type { WeatherData } from "../types/weather";
import {
  defaultLocation,
  readSavedLocation,
  writeStoredValue,
} from "./storage-service";
import { buildWeatherData, getWeatherData } from "./weather-api";

export type WeatherErrorReason = "offline" | "error";

export interface WeatherControllerCallbacks {
  showLoading: () => void;
  showError: (reason?: WeatherErrorReason) => void;
  hideStatus: () => void;
  updateWeather: (weatherData: WeatherData) => void;
  refreshFavorites: () => void;
}

export interface WeatherController {
  readonly activeLocation: Location;
  readonly weatherData: WeatherData | null;
  loadCityWeather: (
    location: Location,
    options?: { persistLocation?: boolean },
  ) => Promise<void>;
}

export function createWeatherController(
  callbacks: WeatherControllerCallbacks,
): WeatherController {
  let activeLocation = readSavedLocation() ?? defaultLocation;
  let weatherData: WeatherData | null = null;
  let weatherRequestId = 0;

  async function loadCityWeather(
    location: Location,
    { persistLocation = true }: { persistLocation?: boolean } = {},
  ): Promise<void> {
    const requestId = ++weatherRequestId;

    activeLocation = location;
    callbacks.showLoading();

    try {
      const data = await getWeatherData(location.latitude, location.longitude);

      // Ignore a response if another city was requested after it.
      if (!data || requestId !== weatherRequestId) {
        if (requestId === weatherRequestId) {
          callbacks.showError();
        }

        return;
      }

      weatherData = buildWeatherData(data, location);

      if (persistLocation) {
        writeStoredValue("atmos-location", JSON.stringify(location));
      }

      callbacks.updateWeather(weatherData);
      callbacks.refreshFavorites();
      callbacks.hideStatus();
    } catch (error) {
      console.error("Failed to load city weather:", error);
      callbacks.showError();
    }
  }

  return {
    get activeLocation() {
      return activeLocation;
    },
    get weatherData() {
      return weatherData;
    },
    loadCityWeather,
  };
}
