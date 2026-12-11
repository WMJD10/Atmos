import type { Location } from "../types/location";
import type { WeatherData } from "../types/weather";
import { buildWeatherData, getWeatherData } from "../services/weather-api";
import { readStoredValue, writeStoredValue } from "../services/storage-service";
import {
  convertTemperature,
  type TemperatureUnit,
} from "../utils/temperature";

const FAVORITES_STORAGE_KEY = "atmos-favorite-cities";

export interface FavoritesUiOptions {
  getActiveLocation: () => Location;
  getCurrentUnit: () => TemperatureUnit;
  loadCityWeather: (location: Location) => void;
}

export interface FavoritesUi {
  isFavorite: (location: Location) => boolean;
  saveFavoriteCity: (location: Location) => boolean;
  removeFavoriteCity: (location: Location) => void;
  updateFavoriteButtons: () => void;
  openFavoritesScreen: () => void;
  closeFavoritesScreen: () => void;
  renderFavoriteCities: () => Promise<void>;
}

export function createFavoritesUi(
  documentRoot: Document = document,
  options: FavoritesUiOptions,
): FavoritesUi {
  const openFavoritesButton = getRequiredElement<HTMLButtonElement>(
    documentRoot,
    "#open-favorites",
  );
  const citySearchInput = getRequiredElement<HTMLInputElement>(
    documentRoot,
    "#city-search",
  );
  const saveSearchCityButton = getRequiredElement<HTMLButtonElement>(
    documentRoot,
    "#save-search-city",
  );
  const favoritesInline = getRequiredElement<HTMLElement>(
    documentRoot,
    "#favorites-inline",
  );
  const favoritesBackdrop = getRequiredElement<HTMLElement>(
    documentRoot,
    "#favorites-backdrop",
  );
  const currentWeatherCard = getRequiredElement<HTMLElement>(
    documentRoot,
    ".current-weather",
  );
  const favoriteCitiesGrid = getRequiredElement<HTMLElement>(
    documentRoot,
    "#favorite-cities-grid",
  );
  const favoritesEmpty = getRequiredElement<HTMLElement>(
    documentRoot,
    "#favorites-empty",
  );
  const weatherLocation = getRequiredElement<HTMLElement>(
    documentRoot,
    ".weather-location",
  );
  const currentWeatherContent = getRequiredElement<HTMLElement>(
    documentRoot,
    ".current-weather-content",
  );

  let favoriteCities = readFavoriteCities();
  let favoritesCardParent: HTMLElement | null = null;
  let favoritesCardNextSibling: ChildNode | null = null;

  function isFavorite(location: Location): boolean {
    return favoriteCities.some(
      (city) =>
        city.latitude === location.latitude &&
        city.longitude === location.longitude,
    );
  }

  function saveFavoriteCity(location: Location): boolean {
    if (isFavorite(location)) return false;

    favoriteCities = [...favoriteCities, location];
    writeStoredValue(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteCities));
    updateFavoriteButtons();
    return true;
  }

  function removeFavoriteCity(location: Location): void {
    favoriteCities = favoriteCities.filter(
      (city) =>
        city.latitude !== location.latitude ||
        city.longitude !== location.longitude,
    );
    writeStoredValue(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteCities));
    void renderFavoriteCities();
    updateFavoriteButtons();
  }

  function updateFavoriteButtons(): void {
    const activeLocation = options.getActiveLocation();
    const currentIsFavorite = isFavorite(activeLocation);

    openFavoritesButton.classList.toggle(
      "has-favorites",
      favoriteCities.length > 0,
    );
    openFavoritesButton.setAttribute(
      "aria-label",
      `Open favorite cities (${favoriteCities.length})`,
    );
    openFavoritesButton.dataset.count = String(favoriteCities.length);
    openFavoritesButton.classList.toggle("is-saved", currentIsFavorite);
    openFavoritesButton.setAttribute("aria-pressed", String(currentIsFavorite));

    const query = citySearchInput.value.trim();
    const searchIsFavorite = Boolean(
      query &&
        favoriteCities.some(
          (city) => city.name.toLowerCase() === query.toLowerCase(),
        ),
    );
    saveSearchCityButton.classList.toggle("is-saved", searchIsFavorite);
    saveSearchCityButton.setAttribute("aria-pressed", String(searchIsFavorite));
  }

  function openFavoritesScreen(): void {
    void renderFavoriteCities();
    weatherLocation.hidden = true;
    currentWeatherContent.hidden = true;
    favoritesInline.hidden = false;
    openFavoritesButton.setAttribute("aria-expanded", "true");
    openFavoritesButton.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7M8 12h12"/></svg>';
    openFavoritesButton.setAttribute("aria-label", "Back to current weather");
    openFavoritesButton.title = "Back to current weather";

    const startRect = currentWeatherCard.getBoundingClientRect();
    favoritesCardParent = currentWeatherCard.parentElement;
    favoritesCardNextSibling = currentWeatherCard.nextSibling;
    documentRoot.body.append(currentWeatherCard);
    currentWeatherCard.style.position = "fixed";
    currentWeatherCard.style.top = `${startRect.top}px`;
    currentWeatherCard.style.left = `${startRect.left}px`;
    currentWeatherCard.style.width = `${startRect.width}px`;
    currentWeatherCard.style.height = `${startRect.height}px`;
    currentWeatherCard.style.margin = "0";
    currentWeatherCard.style.zIndex = "1601";
    currentWeatherCard.dataset.returnTop = `${startRect.top}`;
    currentWeatherCard.dataset.returnLeft = `${startRect.left}`;
    currentWeatherCard.dataset.returnWidth = `${startRect.width}`;
    currentWeatherCard.dataset.returnHeight = `${startRect.height}`;
    favoritesBackdrop.hidden = false;
    documentRoot.body.classList.add("favorites-expanded-open");
    requestAnimationFrame(() => currentWeatherCard.classList.add("favorites-expanded"));
    openFavoritesButton.focus();
  }

  function closeFavoritesScreen(): void {
    currentWeatherCard.classList.remove("favorites-expanded");
    favoritesInline.hidden = true;
    weatherLocation.hidden = false;
    currentWeatherContent.hidden = false;
    openFavoritesButton.setAttribute("aria-expanded", "false");
    openFavoritesButton.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.75h12a1.75 1.75 0 0 1 1.75 1.75V21L12 16.5 4.25 21V6.5A1.75 1.75 0 0 1 6 4.75Z"/></svg>';
    openFavoritesButton.setAttribute(
      "aria-label",
      `Open favorite cities (${favoriteCities.length})`,
    );
    openFavoritesButton.title = "Favorite cities";
    currentWeatherCard.style.top = `${currentWeatherCard.dataset.returnTop}px`;
    currentWeatherCard.style.left = `${currentWeatherCard.dataset.returnLeft}px`;
    currentWeatherCard.style.width = `${currentWeatherCard.dataset.returnWidth}px`;
    currentWeatherCard.style.height = `${currentWeatherCard.dataset.returnHeight}px`;

    window.setTimeout(() => {
      currentWeatherCard.removeAttribute("style");
      delete currentWeatherCard.dataset.returnTop;
      delete currentWeatherCard.dataset.returnLeft;
      delete currentWeatherCard.dataset.returnWidth;
      delete currentWeatherCard.dataset.returnHeight;

      if (favoritesCardParent?.isConnected) {
        favoritesCardParent.insertBefore(
          currentWeatherCard,
          favoritesCardNextSibling?.parentNode === favoritesCardParent
            ? favoritesCardNextSibling
            : null,
        );
      }

      favoritesCardParent = null;
      favoritesCardNextSibling = null;
      favoritesBackdrop.hidden = true;
      documentRoot.body.classList.remove("favorites-expanded-open");
      openFavoritesButton.focus();
    }, 420);
  }

  async function renderFavoriteCities(): Promise<void> {
    favoriteCitiesGrid.replaceChildren();
    favoritesEmpty.hidden = favoriteCities.length > 0;

    favoriteCities.forEach((city) => {
      const card = documentRoot.createElement("article");
      card.className = "favorite-city-card is-loading";
      card.setAttribute("aria-busy", "true");

      const openButton = documentRoot.createElement("button");
      openButton.type = "button";
      openButton.className = "favorite-city-open";
      openButton.setAttribute(
        "aria-label",
        `Load weather for ${city.name}, ${city.country}`,
      );

      const removeButton = documentRoot.createElement("button");
      removeButton.type = "button";
      removeButton.className = "favorite-city-remove";
      removeButton.textContent = "×";
      removeButton.setAttribute(
        "aria-label",
        `Remove ${city.name} from favorites`,
      );

      const cityName = documentRoot.createElement("span");
      cityName.className = "favorite-city-name";
      cityName.textContent = city.name;

      const countryName = documentRoot.createElement("span");
      countryName.className = "favorite-city-country";
      countryName.textContent = city.country;

      const weatherIcon = documentRoot.createElement("img");
      weatherIcon.className = "favorite-city-icon";
      weatherIcon.alt = "";

      const temperature = documentRoot.createElement("span");
      temperature.className = "favorite-city-temperature";
      temperature.textContent = "—°";

      const currentMark = documentRoot.createElement("span");
      currentMark.className = "favorite-city-current";
      currentMark.textContent = "CURRENT";
      const activeLocation = options.getActiveLocation();
      currentMark.hidden =
        city.latitude !== activeLocation.latitude ||
        city.longitude !== activeLocation.longitude;

      openButton.append(cityName, countryName, weatherIcon, temperature, currentMark);
      card.append(openButton, removeButton);
      favoriteCitiesGrid.append(card);

      removeButton.addEventListener("click", (event) => {
        event.stopPropagation();
        removeFavoriteCity(city);
      });
      openButton.addEventListener("click", () => {
        closeFavoritesScreen();
        options.loadCityWeather(city);
      });

      getWeatherData(city.latitude, city.longitude).then((data) => {
        if (!card.isConnected) return;
        card.classList.remove("is-loading");
        card.setAttribute("aria-busy", "false");

        if (!data) {
          temperature.textContent = "—°";
          return;
        }

        const weather = buildWeatherData(data, city);
        const current = weather.current;
        temperature.textContent = `${convertTemperature(current.temperature, options.getCurrentUnit())}°`;
        weatherIcon.src = getWeatherIconUrl(current.icon);
        weatherIcon.alt = weather.condition;
      });
    });
  }

  return {
    isFavorite,
    saveFavoriteCity,
    removeFavoriteCity,
    updateFavoriteButtons,
    openFavoritesScreen,
    closeFavoritesScreen,
    renderFavoriteCities,
  };
}

function readFavoriteCities(): Location[] {
  const storedValue = readStoredValue(FAVORITES_STORAGE_KEY);

  if (!storedValue) return [];

  try {
    const parsed: unknown = JSON.parse(storedValue);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isLocation);
  } catch (error) {
    console.warn("Saved favorites are invalid:", error);
    return [];
  }
}

function isLocation(value: unknown): value is Location {
  if (typeof value !== "object" || value === null) return false;

  const location = value as Record<string, unknown>;
  return (
    typeof location.name === "string" &&
    typeof location.country === "string" &&
    typeof location.latitude === "number" &&
    typeof location.longitude === "number" &&
    (location.timezone === undefined || typeof location.timezone === "string")
  );
}

function getWeatherIconUrl(icon: WeatherData["current"]["icon"]): string {
  return `https://cdn.meteocons.com/3.0.0-next.10/svg/fill/${icon}.svg`;
}

function getRequiredElement<T extends Element>(
  documentRoot: Document,
  selector: string,
): T {
  const element = documentRoot.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Required favorites UI element was not found: ${selector}`);
  }

  return element;
}
