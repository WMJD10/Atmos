export type WeatherIconName =
  | "clear-night"
  | "clear-day"
  | "mostly-clear-night"
  | "mostly-clear-day"
  | "partly-cloudy-night"
  | "partly-cloudy-day"
  | "overcast-night"
  | "overcast"
  | "fog"
  | "drizzle"
  | "sleet"
  | "rain"
  | "extreme-rain"
  | "snow"
  | "snowflake"
  | "thunderstorms-night"
  | "thunderstorms-day"
  | "thunderstorms"
  | "not-available";

const weatherConditions: Record<number, string> = {
  0: "Clear Sky",
  1: "Mainly Clear",
  2: "Partly Cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing Rime Fog",
  51: "Light Drizzle",
  53: "Moderate Drizzle",
  55: "Dense Drizzle",
  56: "Light Freezing Drizzle",
  57: "Dense Freezing Drizzle",
  61: "Light Rain",
  63: "Moderate Rain",
  65: "Heavy Rain",
  66: "Light Freezing Rain",
  67: "Heavy Freezing Rain",
  71: "Light Snowfall",
  73: "Moderate Snowfall",
  75: "Heavy Snowfall",
  77: "Snow Grains",
  80: "Light Rain Showers",
  81: "Moderate Rain Showers",
  82: "Violent Rain Showers",
  85: "Light Snow Showers",
  86: "Heavy Snow Showers",
  95: "Thunderstorm",
  96: "Thunderstorm with Slight Hail",
  97: "Heavy Thunderstorm",
  99: "Thunderstorm with Heavy Hail",
};

export function getWeatherCondition(code: number): string {
  return weatherConditions[code] ?? "Unknown Conditions";
}

export function getWeatherIcon(code: number, isDay = 1): WeatherIconName {
  const isNight = isDay === 0;

  const icons: Record<number, WeatherIconName> = {
    0: isNight ? "clear-night" : "clear-day",
    1: isNight ? "mostly-clear-night" : "mostly-clear-day",
    2: isNight ? "partly-cloudy-night" : "partly-cloudy-day",
    3: isNight ? "overcast-night" : "overcast",
    45: "fog",
    48: "fog",
    51: "drizzle",
    53: "drizzle",
    55: "drizzle",
    56: "sleet",
    57: "sleet",
    61: "rain",
    63: "rain",
    65: "extreme-rain",
    66: "sleet",
    67: "sleet",
    71: "snow",
    73: "snow",
    75: "snow",
    77: "snowflake",
    80: "rain",
    81: "rain",
    82: "extreme-rain",
    85: "snow",
    86: "snow",
    95: isNight ? "thunderstorms-night" : "thunderstorms-day",
    96: "thunderstorms",
    97: "thunderstorms",
    99: "thunderstorms",
  };

  return icons[code] ?? "not-available";
}
