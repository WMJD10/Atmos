import type { Location } from "../types/location";

export const defaultLocation: Location = {
  name: "Erbil",
  country: "Iraq",
  latitude: 36.19117,
  longitude: 44.00943,
};

let storageWarningPending = false;

export function readStoredValue(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    storageWarningPending = true;
    console.warn("Browser storage is unavailable:", error);
    return null;
  }
}

export function writeStoredValue(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    storageWarningPending = true;
    console.warn("Could not save data in browser storage:", error);
    return false;
  }
}

export function consumeStorageWarning(): boolean {
  const warning = storageWarningPending;
  storageWarningPending = false;
  return warning;
}

export function readSavedLocation(): Location | null {
  const storedValue = readStoredValue("atmos-location");

  if (!storedValue) {
    return null;
  }

  try {
    const location: unknown = JSON.parse(storedValue);

    if (!isLocation(location)) {
      console.warn("Saved location data is invalid.");
      return null;
    }

    if (
      location.name.toLowerCase() === "erbil" &&
      ["iq", "iraq"].includes(location.country.toLowerCase())
    ) {
      return {
        ...location,
        ...defaultLocation,
        timezone: location.timezone ?? "Asia/Baghdad",
      };
    }

    return location;
  } catch (error) {
    console.warn("Saved location data is invalid:", error);
    return null;
  }
}

function isLocation(value: unknown): value is Location {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const location = value as Record<string, unknown>;

  return (
    typeof location.name === "string" &&
    typeof location.country === "string" &&
    typeof location.latitude === "number" &&
    typeof location.longitude === "number" &&
    (location.timezone === undefined || typeof location.timezone === "string")
  );
}
