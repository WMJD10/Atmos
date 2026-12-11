import { beforeEach, describe, expect, it } from "vitest";
import {
  consumeStorageWarning,
  defaultLocation,
  readSavedLocation,
  readStoredValue,
  writeStoredValue,
} from "./storage-service";

describe("storage service", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("reads and writes browser storage values", () => {
    expect(writeStoredValue("test-key", "test-value")).toBe(true);
    expect(readStoredValue("test-key")).toBe("test-value");
  });

  it("returns the default location when no saved location exists", () => {
    expect(readSavedLocation()).toBeNull();
    expect(defaultLocation.name).toBe("Erbil");
  });

  it("rejects invalid saved location data", () => {
    localStorage.setItem("atmos-location", JSON.stringify({ name: "Erbil" }));
    expect(readSavedLocation()).toBeNull();
  });

  it("starts with no pending storage warning", () => {
    expect(consumeStorageWarning()).toBe(false);
  });
});
