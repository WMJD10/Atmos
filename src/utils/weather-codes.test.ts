import { describe, expect, it } from "vitest";
import { getWeatherCondition, getWeatherIcon } from "./weather-codes";

describe("weather code mappings", () => {
  it("maps known weather codes to conditions", () => {
    expect(getWeatherCondition(0)).toBe("Clear Sky");
    expect(getWeatherCondition(63)).toBe("Moderate Rain");
  });

  it("uses a safe fallback for unknown conditions", () => {
    expect(getWeatherCondition(999)).toBe("Unknown Conditions");
    expect(getWeatherIcon(999)).toBe("not-available");
  });

  it("selects day and night icons", () => {
    expect(getWeatherIcon(0, 1)).toBe("clear-day");
    expect(getWeatherIcon(0, 0)).toBe("clear-night");
  });
});
