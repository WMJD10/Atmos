import { describe, expect, it } from "vitest";
import {
  countryAliases,
  getCitySearchVariants,
  getLevenshteinDistance,
} from "./search";

describe("search utilities", () => {
  it("calculates Levenshtein distance", () => {
    expect(getLevenshteinDistance("Erbil", "erbil")).toBe(0);
    expect(getLevenshteinDistance("kitten", "sitting")).toBe(3);
  });

  it("returns the documented country aliases", () => {
    expect(countryAliases.get("usa")).toBe("US");
    expect(countryAliases.get("uk")).toBe("GB");
  });

  it("builds unique descending search prefixes", () => {
    const variants = getCitySearchVariants("Washington");

    expect(variants[0]).toBe("Washington");
    expect(variants).toContain("Washing");
    expect(new Set(variants).size).toBe(variants.length);
  });
});
