import { describe, expect, it } from "vitest";
import type { Location } from "../types/location";
import type { OpenMeteoResponse } from "../types/weather";
import { buildWeatherData } from "./weather-api";

const location: Location = {
  name: "Erbil",
  country: "Iraq",
  latitude: 36.19117,
  longitude: 44.00943,
};

const weatherResponse: OpenMeteoResponse = {
  timezone: "Asia/Baghdad",
  current: {
    time: "2026-12-11T12:00",
    temperature_2m: 20,
    relative_humidity_2m: 45,
    apparent_temperature: 19,
    is_day: 1,
    precipitation: 0,
    weather_code: 0,
    wind_speed_10m: 12,
  },
  hourly: {
    time: Array.from(
      { length: 12 },
      (_, index) => `2026-12-11T${String(index + 12).padStart(2, "0")}:00`,
    ),
    temperature_2m: Array.from({ length: 12 }, (_, index) => 20 + index),
    precipitation_probability: Array.from({ length: 12 }, () => 10),
    weather_code: Array.from({ length: 12 }, () => 0),
    uv_index: Array.from({ length: 12 }, () => 3),
    visibility: Array.from({ length: 12 }, () => 10000),
    is_day: Array.from({ length: 12 }, () => 1),
  },
  daily: {
    time: Array.from(
      { length: 7 },
      (_, index) => `2026-12-${String(index + 11).padStart(2, "0")}`,
    ),
    weather_code: Array.from({ length: 7 }, () => 0),
    temperature_2m_max: Array.from({ length: 7 }, (_, index) => 25 + index),
    temperature_2m_min: Array.from({ length: 7 }, (_, index) => 15 + index),
    sunrise: Array.from({ length: 7 }, () => "2026-12-11T07:00"),
    sunset: Array.from({ length: 7 }, () => "2026-12-11T16:30"),
    daylight_duration: Array.from({ length: 7 }, () => 34200),
    uv_index_max: Array.from({ length: 7 }, () => 4),
  },
};

describe("buildWeatherData", () => {
  it("maps a typed Open-Meteo response to app weather data", () => {
    const weather = buildWeatherData(weatherResponse, location);

    expect(weather.city).toBe("Erbil");
    expect(weather.current.temperature).toBe(20);
    expect(weather.current.high).toBe(25);
    expect(weather.hourly).toHaveLength(7);
    expect(weather.weekly).toHaveLength(7);
    expect(weather.metrics.visibility).toBe(10);
    expect(weather.sun.daylight).toBe("9h 30m");
  });
});
