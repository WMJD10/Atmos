export type TemperatureUnit = "C" | "F";

export function convertTemperature(
  celsius: number,
  unit: TemperatureUnit,
): number {
  if (unit === "C") {
    return celsius;
  }

  return Math.round((celsius * 9) / 5 + 32);
}
