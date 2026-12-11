import type { Location } from "../types/location";
import type {
  CurrentWeather,
  HourlyWeather,
  OpenMeteoResponse,
  TrendPoint,
  WeatherData,
  WeeklyWeather,
} from "../types/weather";
import {
  formatDaylightDuration,
  formatLocalTime,
  formatWeekday,
} from "../utils/date-formatting";
import {
  getWeatherCondition,
  getWeatherIcon,
} from "../utils/weather-codes";

const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

export async function getWeatherData(
  latitude: number,
  longitude: number,
): Promise<OpenMeteoResponse | null> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability,weather_code,uv_index,visibility,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,daylight_duration,uv_index_max",
    forecast_days: "7",
    timezone: "auto",
  });

  try {
    const response = await fetch(`${OPEN_METEO_URL}?${params}`);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    return (await response.json()) as OpenMeteoResponse;
  } catch (error) {
    console.error("Failed to fetch weather data:", error);
    return null;
  }
}

export function buildWeatherData(
  data: OpenMeteoResponse,
  location: Location,
): WeatherData {
  const daily = getDailyForecast(data);
  const currentHourIndex = getCurrentHourIndex(data);

  if (daily.length === 0) {
    throw new Error("Weather response did not include daily forecast data.");
  }

  const current: CurrentWeather = {
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    high: daily[0].maxTemp,
    low: daily[0].minTemp,
    icon: getWeatherIcon(data.current.weather_code, data.current.is_day),
    isDay: data.current.is_day,
  };

  return {
    timezone: data.timezone,
    city: location.name,
    country: location.country,
    condition: getWeatherCondition(data.current.weather_code),
    current,
    hourly: getHourlyForecast(data, currentHourIndex),
    trend: getTrend(data),
    weekly: getWeeklyForecast(daily),
    sun: {
      sunrise: formatLocalTime(daily[0].sunrise),
      sunset: formatLocalTime(daily[0].sunset),
      daylight: formatDaylightDuration(daily[0].daylightDuration),
    },
    metrics: {
      humidity: data.current.relative_humidity_2m,
      windSpeed: data.current.wind_speed_10m,
      uvIndex:
        currentHourIndex >= 0 ? data.hourly.uv_index[currentHourIndex] : null,
      visibility:
        currentHourIndex >= 0
          ? data.hourly.visibility[currentHourIndex] / 1000
          : null,
    },
  };
}

interface DailyWeather {
  date: string;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  condition: string;
  sunrise: string;
  sunset: string;
  daylightDuration: number;
}

function getDailyForecast(data: OpenMeteoResponse): DailyWeather[] {
  return data.daily.time.map((date, index) => ({
    date,
    maxTemp: data.daily.temperature_2m_max[index],
    minTemp: data.daily.temperature_2m_min[index],
    weatherCode: data.daily.weather_code[index],
    condition: getWeatherCondition(data.daily.weather_code[index]),
    sunrise: data.daily.sunrise[index],
    sunset: data.daily.sunset[index],
    daylightDuration: data.daily.daylight_duration[index],
  }));
}

function getCurrentHourIndex(data: OpenMeteoResponse): number {
  const currentHour = data.current.time.slice(0, 13);

  return data.hourly.time.findIndex(
    (time) => time.slice(0, 13) === currentHour,
  );
}

function getHourlyForecast(
  data: OpenMeteoResponse,
  currentHourIndex: number,
): HourlyWeather[] {
  if (currentHourIndex < 0) {
    return [];
  }

  const availableHours = Math.min(
    7,
    data.hourly.time.length - currentHourIndex,
  );

  const requiredFields = [
    data.hourly.temperature_2m,
    data.hourly.weather_code,
    data.hourly.is_day,
    data.hourly.precipitation_probability,
  ];

  if (
    availableHours <= 0 ||
    requiredFields.some(
      (values) => values.length < currentHourIndex + availableHours,
    )
  ) {
    return [];
  }

  return data.hourly.time
    .slice(currentHourIndex, currentHourIndex + availableHours)
    .map((time, index) => {
      const hourIndex = currentHourIndex + index;

      return {
        time: index === 0 ? "Now" : formatLocalTime(time),
        temperature: data.hourly.temperature_2m[hourIndex],
        condition: getWeatherCondition(data.hourly.weather_code[hourIndex]),
        icon: getWeatherIcon(
          data.hourly.weather_code[hourIndex],
          data.hourly.is_day[hourIndex],
        ),
        rainChance: data.hourly.precipitation_probability[hourIndex],
      };
    });
}

function getTrend(data: OpenMeteoResponse): TrendPoint[] {
  const currentHour = data.current.time.slice(0, 13);
  const startIndex = data.hourly.time.findIndex(
    (time) => time.slice(0, 13) >= currentHour,
  );
  const lastIndex = data.hourly.time.length - 1;

  if (startIndex < 0 || lastIndex < 0) {
    return [];
  }

  return Array.from({ length: 6 }, (_, index) => startIndex + index * 3)
    .filter((index) => index <= lastIndex)
    .map((hourIndex) => {
      const weatherCode = data.hourly.weather_code[hourIndex];

      return {
        time: data.hourly.time[hourIndex],
        temperature: data.hourly.temperature_2m[hourIndex],
        weatherCode,
        condition: getWeatherCondition(weatherCode),
        icon: getWeatherIcon(weatherCode, data.hourly.is_day[hourIndex]),
      };
    });
}

function getWeeklyForecast(daily: DailyWeather[]): WeeklyWeather[] {
  return daily.slice(0, 7).map((day, index) => ({
    day: index === 0 ? "Today" : formatWeekday(day.date),
    high: day.maxTemp,
    low: day.minTemp,
    icon: getWeatherIcon(day.weatherCode),
    condition: day.condition,
  }));
}
