import type { WeatherData } from "../types/weather";
import {
  convertTemperature,
  type TemperatureUnit,
} from "../utils/temperature";

export interface WeatherUi {
  updateCurrentTemperature: (
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ) => void;
  updateWeatherDate: (weatherData: WeatherData) => void;
}

export function createWeatherUi(documentRoot: Document = document): WeatherUi {
  const cityName = getRequiredElement<HTMLElement>(documentRoot, ".city-name");
  const weatherCondition = getRequiredElement<HTMLElement>(
    documentRoot,
    ".weather-condition",
  );
  const weatherIcon = getRequiredElement<HTMLImageElement>(
    documentRoot,
    ".weather-emoji",
  );
  const weatherDate = getRequiredElement<HTMLElement>(
    documentRoot,
    ".weather-date",
  );
  const currentTemperature = getRequiredElement<HTMLElement>(
    documentRoot,
    ".temperature",
  );
  const feelsLike = getRequiredElement<HTMLElement>(
    documentRoot,
    ".feels-like",
  );
  const highTemperature = getRequiredElement<HTMLElement>(
    documentRoot,
    ".temperature-range span:first-child",
  );
  const lowTemperature = getRequiredElement<HTMLElement>(
    documentRoot,
    ".temperature-range span:last-child",
  );
  const currentTemperatureValue = getRequiredTextNode(currentTemperature);

  function updateCurrentTemperature(
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ): void {
    cityName.textContent = `${weatherData.city}, ${weatherData.country}`;
    weatherCondition.textContent = weatherData.condition;
    weatherIcon.src = getWeatherIconUrl(weatherData.current.icon);
    weatherIcon.alt = weatherData.condition;

    const current = weatherData.current;
    currentTemperatureValue.textContent = String(
      convertTemperature(current.temperature, unit),
    );
    feelsLike.textContent = `Feels like ${convertTemperature(current.feelsLike, unit)}°`;
    highTemperature.textContent = ` H: ${convertTemperature(current.high, unit)}°`;
    lowTemperature.textContent = `L: ${convertTemperature(current.low, unit)}°`;
  }

  function updateWeatherDate(weatherData: WeatherData): void {
    weatherDate.textContent = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: weatherData.timezone,
    });
  }

  return { updateCurrentTemperature, updateWeatherDate };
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
    throw new Error(`Required weather UI element was not found: ${selector}`);
  }

  return element;
}

function getRequiredTextNode(element: Element): Text {
  const textNode = element.firstChild;

  if (!(textNode instanceof Text)) {
    throw new Error("The current temperature element must start with a text node");
  }

  return textNode;
}
