import type { WeatherData } from "../types/weather";
import {
  convertTemperature,
  type TemperatureUnit,
} from "../utils/temperature";

export interface ForecastUi {
  updateHourlyTemperatures: (
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ) => void;
  updateWeeklyTemperatures: (
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ) => void;
  updateWeeklyTemperatureBars: (weatherData: WeatherData) => void;
  updateWeatherMetrics: (weatherData: WeatherData) => void;
  updateSunInfo: (weatherData: WeatherData) => void;
}

export function createForecastUi(
  documentRoot: Document = document,
): ForecastUi {
  const hourlyCards = getElements<HTMLElement>(documentRoot, ".hourly-card");
  const weeklyRows = getElements<HTMLElement>(documentRoot, ".weekly-row");
  const metricDescriptions = getElements<HTMLElement>(
    documentRoot,
    ".metric-description",
  );
  const humidity = getRequiredElement<HTMLElement>(
    documentRoot,
    ".metric-card:nth-child(1) .metric-value",
  );
  const windSpeed = getRequiredElement<HTMLElement>(
    documentRoot,
    ".metric-card:nth-child(2) .metric-value",
  );
  const uvIndex = getRequiredElement<HTMLElement>(
    documentRoot,
    ".metric-card:nth-child(3) .metric-value",
  );
  const visibility = getRequiredElement<HTMLElement>(
    documentRoot,
    ".metric-card:nth-child(4) .metric-value",
  );
  const sunrise = getRequiredElement<HTMLElement>(documentRoot, ".sunrise-time");
  const sunset = getRequiredElement<HTMLElement>(documentRoot, ".sunset-time");
  const daylight = getRequiredElement<HTMLElement>(
    documentRoot,
    ".daylight-time",
  );

  function updateHourlyTemperatures(
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ): void {
    hourlyCards.forEach((card, index) => {
      const hour = weatherData.hourly[index];

      if (!hour) return;

      const time = getRequiredElement<HTMLElement>(card, ".hourly-time");
      const icon = getRequiredElement<HTMLImageElement>(card, ".hourly-icon");
      const rain = getRequiredElement<HTMLElement>(card, ".hourly-rain");
      const temperature = getRequiredElement<HTMLElement>(card, ".hourly-temp");

      time.textContent = hour.time;
      icon.src = getWeatherIconUrl(hour.icon);
      icon.alt = hour.condition;
      rain.textContent = `${hour.rainChance}% rain`;
      temperature.textContent = `${convertTemperature(hour.temperature, unit)}°`;
    });
  }

  function updateWeeklyTemperatures(
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ): void {
    weeklyRows.forEach((row, index) => {
      const day = weatherData.weekly[index];

      if (!day) return;

      getRequiredElement<HTMLElement>(row, ".weekly-day").textContent = day.day;

      const icon = getRequiredElement<HTMLImageElement>(row, ".weekly-icon");
      icon.src = getWeatherIconUrl(day.icon);
      icon.alt = day.condition;

      getRequiredElement<HTMLElement>(row, ".weekly-condition").textContent =
        day.condition;
      getRequiredElement<HTMLElement>(row, ".weekly-low").textContent =
        `${convertTemperature(day.low, unit)}°`;
      getRequiredElement<HTMLElement>(row, ".weekly-high").textContent =
        `${convertTemperature(day.high, unit)}°`;
    });
  }

  function updateWeeklyTemperatureBars(weatherData: WeatherData): void {
    const allTemperatures = weatherData.weekly.flatMap((day) => [
      day.high,
      day.low,
    ]);
    const minTemperature = Math.min(...allTemperatures);
    const maxTemperature = Math.max(...allTemperatures);
    const temperatureRange = maxTemperature - minTemperature;

    weeklyRows.forEach((row, index) => {
      const day = weatherData.weekly[index];

      if (!day) return;

      const bar = getRequiredElement<HTMLElement>(row, ".temperature-bar span");
      const left =
        temperatureRange === 0
          ? 50
          : ((day.low - minTemperature) / temperatureRange) * 100;
      const width =
        temperatureRange === 0
          ? 4
          : ((day.high - day.low) / temperatureRange) * 100;

      if (day.high === day.low) {
        bar.style.left = `calc(${left}% - 2px)`;
        bar.style.width = "4px";
      } else {
        bar.style.left = `${left}%`;
        bar.style.width = `${width}%`;
      }

      bar.style.setProperty(
        "--low-color",
        getTemperatureColor(day.low, minTemperature, maxTemperature),
      );
      bar.style.setProperty(
        "--high-color",
        getTemperatureColor(day.high, minTemperature, maxTemperature),
      );
    });
  }

  function updateWeatherMetrics(weatherData: WeatherData): void {
    const metrics = weatherData.metrics;
    const hasUv = Number.isFinite(metrics.uvIndex);
    const hasVisibility = Number.isFinite(metrics.visibility);

    humidity.innerHTML = `${metrics.humidity}<span>%</span>`;
    windSpeed.innerHTML = `${Math.round(metrics.windSpeed)} <span>km/h</span>`;
    uvIndex.innerHTML = hasUv
      ? `${metrics.uvIndex?.toFixed(1)} <span>/ 11</span>`
      : "--";
    visibility.innerHTML = hasVisibility
      ? `${Math.round(metrics.visibility ?? 0)} <span>km</span>`
      : "--";

    getMetricDescription(0).textContent =
      metrics.humidity < 30
        ? "Low humidity"
        : metrics.humidity <= 60
          ? "Comfortable level"
          : "High humidity";

    getMetricDescription(1).textContent =
      metrics.windSpeed < 5
        ? "Calm winds"
        : metrics.windSpeed < 20
          ? "Light breeze"
          : metrics.windSpeed < 40
            ? "Moderate winds"
            : "Strong winds";

    getMetricDescription(2).textContent = !hasUv
      ? "Unavailable"
      : (metrics.uvIndex ?? 0) < 3
        ? "Low"
        : (metrics.uvIndex ?? 0) < 6
          ? "Moderate"
          : (metrics.uvIndex ?? 0) < 8
            ? "High"
            : (metrics.uvIndex ?? 0) < 11
              ? "Very high"
              : "Extreme";

    getMetricDescription(3).textContent = !hasVisibility
      ? "Unavailable"
      : (metrics.visibility ?? 0) >= 10
        ? "Clear conditions"
        : (metrics.visibility ?? 0) >= 5
          ? "Good visibility"
          : (metrics.visibility ?? 0) >= 2
            ? "Reduced visibility"
            : "Poor visibility";
  }

  function updateSunInfo(weatherData: WeatherData): void {
    sunrise.textContent = weatherData.sun.sunrise;
    sunset.textContent = weatherData.sun.sunset;
    daylight.textContent = weatherData.sun.daylight;
  }

  function getMetricDescription(index: number): HTMLElement {
    const description = metricDescriptions[index];

    if (!description) {
      throw new Error(`Required metric description was not found: ${index}`);
    }

    return description;
  }

  return {
    updateHourlyTemperatures,
    updateWeeklyTemperatures,
    updateWeeklyTemperatureBars,
    updateWeatherMetrics,
    updateSunInfo,
  };
}

function getWeatherIconUrl(icon: WeatherData["current"]["icon"]): string {
  return `https://cdn.meteocons.com/3.0.0-next.10/svg/fill/${icon}.svg`;
}

function getTemperatureColor(
  temperature: number,
  minTemperature: number,
  maxTemperature: number,
): string {
  const coldColor = { r: 119, g: 168, b: 239 };
  const hotColor = { r: 231, g: 189, b: 130 };
  const range = maxTemperature - minTemperature;
  const ratio =
    range === 0 ? 0.5 : (temperature - minTemperature) / range;
  const r = Math.round(coldColor.r + (hotColor.r - coldColor.r) * ratio);
  const g = Math.round(coldColor.g + (hotColor.g - coldColor.g) * ratio);
  const b = Math.round(coldColor.b + (hotColor.b - coldColor.b) * ratio);

  return `rgb(${r}, ${g}, ${b})`;
}

function getElements<T extends Element>(
  documentRoot: Document,
  selector: string,
): T[] {
  return Array.from(documentRoot.querySelectorAll<T>(selector));
}

function getRequiredElement<T extends Element>(
  parent: Document | Element,
  selector: string,
): T {
  const element = parent.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Required forecast UI element was not found: ${selector}`);
  }

  return element;
}
