import type { WeatherIconName } from "../utils/weather-codes";

export interface OpenMeteoCurrent {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
}

export interface OpenMeteoHourly {
  time: string[];
  temperature_2m: number[];
  precipitation_probability: number[];
  weather_code: number[];
  uv_index: number[];
  visibility: number[];
  is_day: number[];
}

export interface OpenMeteoDaily {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  sunrise: string[];
  sunset: string[];
  daylight_duration: number[];
  uv_index_max: number[];
}

export interface OpenMeteoResponse {
  timezone: string;
  current: OpenMeteoCurrent;
  hourly: OpenMeteoHourly;
  daily: OpenMeteoDaily;
}

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  high: number;
  low: number;
  icon: WeatherIconName;
  isDay: number;
}

export interface HourlyWeather {
  time: string;
  temperature: number;
  icon: WeatherIconName;
  condition: string;
  rainChance: number;
}

export interface TrendPoint {
  time: string;
  temperature: number;
  weatherCode: number;
  condition: string;
  icon: WeatherIconName;
}

export interface WeeklyWeather {
  day: string;
  high: number;
  low: number;
  icon: WeatherIconName;
  condition: string;
}

export interface SunInfo {
  sunrise: string;
  sunset: string;
  daylight: string;
}

export interface WeatherMetrics {
  humidity: number;
  windSpeed: number;
  uvIndex: number | null;
  visibility: number | null;
}

export interface WeatherData {
  timezone: string;
  city: string;
  country: string;
  condition: string;
  current: CurrentWeather;
  hourly: HourlyWeather[];
  trend: TrendPoint[];
  weekly: WeeklyWeather[];
  sun: SunInfo;
  metrics: WeatherMetrics;
}
