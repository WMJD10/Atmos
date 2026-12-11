import { describe, expect, it } from "vitest";
import type { TrendPoint } from "../types/weather";
import { getTrendPoints } from "./chart-ui";

const trendPoint = (temperature: number): TrendPoint => ({
  time: "2026-12-11T12:00",
  temperature,
  weatherCode: 0,
  condition: "Clear Sky",
  icon: "clear-day",
});

describe("chart trend points", () => {
  it("returns an empty list for an empty trend", () => {
    expect(getTrendPoints([])).toEqual([]);
  });

  it("centers a single trend point", () => {
    expect(getTrendPoints([trendPoint(20)])).toEqual([
      { x: 350, y: 100, temperature: 20 },
    ]);
  });

  it("maps low and high temperatures to chart boundaries", () => {
    const points = getTrendPoints([trendPoint(10), trendPoint(30)]);

    expect(points[0]).toMatchObject({ x: 30, y: 165 });
    expect(points[1]).toMatchObject({ x: 670, y: 35 });
  });
});
