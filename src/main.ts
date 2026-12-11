import "./styles/style.css";

import { createChartUi } from "./ui/chart-ui";
import { createFavoritesUi, type FavoritesUi } from "./ui/favorites-ui";
import { createForecastUi } from "./ui/forecast-ui";
import { createStatusUi } from "./ui/status-ui";
import { createWeatherUi } from "./ui/weather-ui";
import { createWeatherController } from "./services/weather-controller";
import { createCitiesService } from "./services/cities-service";
import type { TemperatureUnit } from "./utils/temperature";
import { consumeStorageWarning } from "./services/storage-service";

const statusUi = createStatusUi();
const weatherUi = createWeatherUi();
const forecastUi = createForecastUi();
const chartUi = createChartUi();
const citiesService = createCitiesService();

let currentUnit: TemperatureUnit = "C";
const favoritesRef: { current?: FavoritesUi } = {};

const weatherController = createWeatherController({
  showLoading: statusUi.showLoading,
  showError: statusUi.showError,
  hideStatus: statusUi.hide,
  updateWeather: (weatherData) => {
    weatherUi.updateCurrentTemperature(weatherData, currentUnit);
    weatherUi.updateWeatherDate(weatherData);
    forecastUi.updateHourlyTemperatures(weatherData, currentUnit);
    forecastUi.updateWeeklyTemperatures(weatherData, currentUnit);
    forecastUi.updateWeeklyTemperatureBars(weatherData);
    forecastUi.updateWeatherMetrics(weatherData);
    forecastUi.updateSunInfo(weatherData);
    chartUi.updateTrendSummary(weatherData, currentUnit);
    chartUi.updateTrendLabels(weatherData, currentUnit);
    chartUi.updateTrendPoints(weatherData);
    chartUi.updateTrendLine(weatherData);
    chartUi.updateTrendArea(weatherData);
  },
  refreshFavorites: () => favoritesRef.current?.updateFavoriteButtons(),
});

const favoritesUi = createFavoritesUi(document, {
  getActiveLocation: () => weatherController.activeLocation,
  getCurrentUnit: () => currentUnit,
  loadCityWeather: (location) => {
    void weatherController.loadCityWeather(location);
  },
});
favoritesRef.current = favoritesUi;

const celsiusButton = getRequiredElement<HTMLButtonElement>("#C-unit");
const fahrenheitButton = getRequiredElement<HTMLButtonElement>("#F-unit");
const retryWeatherButton = getRequiredElement<HTMLButtonElement>("#retry-weather");
const searchForm = getRequiredElement<HTMLFormElement>("#search-form");
const citySearchInput = getRequiredElement<HTMLInputElement>("#city-search");
const cityResultsList = getRequiredElement<HTMLElement>("#city-results");
const saveSearchCityButton = getRequiredElement<HTMLButtonElement>(
  "#save-search-city",
);
const openFavoritesButton = getRequiredElement<HTMLButtonElement>("#open-favorites");
const favoritesBackdrop = getRequiredElement<HTMLElement>("#favorites-backdrop");

function setUnit(unit: TemperatureUnit): void {
  currentUnit = unit;
  celsiusButton.classList.toggle("active", unit === "C");
  fahrenheitButton.classList.toggle("active", unit === "F");

  const weatherData = weatherController.weatherData;

  if (!weatherData) return;

  weatherUi.updateCurrentTemperature(weatherData, currentUnit);
  forecastUi.updateHourlyTemperatures(weatherData, currentUnit);
  forecastUi.updateWeeklyTemperatures(weatherData, currentUnit);
  chartUi.updateTrendSummary(weatherData, currentUnit);
  chartUi.updateTrendLabels(weatherData, currentUnit);
}

function hideCityResults(): void {
  cityResultsList.replaceChildren();
  cityResultsList.hidden = true;
  citySearchInput.setAttribute("aria-expanded", "false");
}

function showCityResults(): void {
  cityResultsList.hidden = false;
  citySearchInput.setAttribute("aria-expanded", "true");
}

let searchTimeout: number | undefined;
let latestSearchId = 0;

async function renderCityResults(query: string, searchId: number): Promise<void> {
  try {
    const cities = await citiesService.searchCities(query);

    if (searchId !== latestSearchId) return;

    cityResultsList.replaceChildren();

    if (cities.length === 0) {
      hideCityResults();
      return;
    }

    cities.forEach((city) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      const cityName = document.createElement("span");
      const cityDetails = document.createElement("span");

      button.type = "button";
      button.className = "city-result";
      button.setAttribute("role", "option");
      cityName.className = "city-result-name";
      cityName.textContent = city.name;
      cityDetails.className = "city-result-details";
      cityDetails.textContent = city.country_code;
      button.append(cityName, cityDetails);
      item.append(button);
      cityResultsList.append(item);

      button.addEventListener("click", () => {
        citySearchInput.value = city.name;
        hideCityResults();
        void weatherController.loadCityWeather({
          name: city.name,
          country: city.country_code,
          latitude: city.latitude,
          longitude: city.longitude,
          timezone: city.timezone,
        });
      });
    });

    showCityResults();
  } catch (error) {
    if (searchId !== latestSearchId) return;
    console.error("City search failed:", error);
    hideCityResults();
  }
}

function setCurrentUnit(unit: TemperatureUnit): void {
  setUnit(unit);
}

celsiusButton.addEventListener("click", () => setCurrentUnit("C"));
fahrenheitButton.addEventListener("click", () => setCurrentUnit("F"));

retryWeatherButton.addEventListener("click", () => {
  if (!navigator.onLine) {
    statusUi.showError("offline");
    return;
  }

  void weatherController.loadCityWeather(weatherController.activeLocation);
});

openFavoritesButton.addEventListener("click", () => {
  if (openFavoritesButton.getAttribute("aria-expanded") === "true") {
    favoritesUi?.closeFavoritesScreen();
  } else {
    favoritesUi?.openFavoritesScreen();
  }
});

favoritesBackdrop.addEventListener("click", () => favoritesUi?.closeFavoritesScreen());

citySearchInput.addEventListener("input", () => {
  if (searchTimeout !== undefined) window.clearTimeout(searchTimeout);

  const searchId = ++latestSearchId;
  const query = citySearchInput.value.trim();
  favoritesUi?.updateFavoriteButtons();

  if (query.length < 2) {
    hideCityResults();
    return;
  }

  searchTimeout = window.setTimeout(() => {
    void renderCityResults(query, searchId);
  }, 500);
});

saveSearchCityButton.addEventListener("click", async () => {
  const query = citySearchInput.value.trim();

  if (query.length < 2) {
    citySearchInput.focus();
    return;
  }

  const city = (await citiesService.searchCities(query))[0];

  if (!city) return;

  const saved = favoritesUi?.saveFavoriteCity({
    name: city.name,
    country: city.country_code,
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone,
  });

  if (saved) {
    saveSearchCityButton.classList.add("just-saved");
    window.setTimeout(
      () => saveSearchCityButton.classList.remove("just-saved"),
      450,
    );
  }
});

searchForm.addEventListener("submit", (event) => event.preventDefault());

document.addEventListener("click", (event) => {
  if (event.target instanceof Element && !event.target.closest(".search-container")) {
    hideCityResults();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideCityResults();

    if (!getRequiredElement<HTMLElement>("#favorites-inline").hidden) {
      favoritesUi?.closeFavoritesScreen();
    }
  }
});

window.addEventListener("offline", () => statusUi.showError("offline"));
window.addEventListener("online", () => {
  void weatherController.loadCityWeather(weatherController.activeLocation);
});

window.addEventListener("load", () => {
  if ("serviceWorker" in navigator) {
    void navigator.serviceWorker.register("./sw.js").catch((error: unknown) => {
      console.error("Service Worker registration failed:", error);
    });
  }
});

statusUi.showLoading();

if (consumeStorageWarning()) {
  statusUi.showStorageNotice();
}

void weatherController.loadCityWeather(weatherController.activeLocation, {
  persistLocation: false,
});

function getRequiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Required application element was not found: ${selector}`);
  }

  return element;
}
