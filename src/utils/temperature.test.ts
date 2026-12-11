import { describe, expect, it } from "vitest";
import { convertTemperature } from "./temperature";

describe("convertTemperature", () => {
  it("keeps Celsius values unchanged", () => {
    expect(convertTemperature(21.5, "C")).toBe(21.5);
  });

  it("converts Celsius to rounded Fahrenheit", () => {
    expect(convertTemperature(0, "F")).toBe(32);
    expect(convertTemperature(21, "F")).toBe(70);
  });

  it("handles negative temperatures", () => {
    expect(convertTemperature(-40, "F")).toBe(-40);
  });
});
