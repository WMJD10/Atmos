import { describe, expect, it } from "vitest";
import {
  formatDaylightDuration,
  formatLocalTime,
  formatWeekday,
} from "./date-formatting";

describe("date formatting", () => {
  it("formats a local time and handles missing time values", () => {
    expect(formatLocalTime("2026-12-11T07:05")).toMatch(/^7:05 AM$/);
    expect(formatLocalTime("2026-12-11")).toBe("--");
  });

  it("formats a UTC date as a weekday", () => {
    expect(formatWeekday("2026-12-11")).toBe("Fri");
  });

  it("formats daylight duration in hours and minutes", () => {
    expect(formatDaylightDuration(34200)).toBe("9h 30m");
  });
});
