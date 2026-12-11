import type { TrendPoint, WeatherData } from "../types/weather";
import {
  convertTemperature,
  type TemperatureUnit,
} from "../utils/temperature";

interface ChartPoint {
  x: number;
  y: number;
  temperature: number;
}

export interface ChartUi {
  updateTrendSummary: (
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ) => void;
  updateTrendLabels: (
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ) => void;
  updateTrendPoints: (weatherData: WeatherData) => void;
  updateTrendLine: (weatherData: WeatherData) => void;
  updateTrendArea: (weatherData: WeatherData) => void;
}

export function createChartUi(documentRoot: Document = document): ChartUi {
  const chartTemperatureLabels = getElements<SVGTextElement>(
    documentRoot,
    ".chart-temperatures text",
  );
  const chartTimeLabels = getElements<SVGTextElement>(
    documentRoot,
    ".chart-times text",
  );
  const chartCurrentValue = getRequiredElement<SVGTextElement>(
    documentRoot,
    ".chart-value",
  );
  const chartRange = getElements<SVGTextElement>(
    documentRoot,
    ".chart-range span",
  );
  const chartLine = getRequiredElement<SVGPathElement>(
    documentRoot,
    ".chart-line",
  );
  const chartArea = getRequiredElement<SVGPathElement>(
    documentRoot,
    ".chart-area",
  );
  const chartPoints = getElements<SVGCircleElement>(
    documentRoot,
    ".chart-points circle",
  );
  const chartCurrentText = getRequiredTextNode(chartCurrentValue);

  function updateTrendSummary(
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ): void {
    const displayedCurrent = convertTemperature(
      weatherData.current.temperature,
      unit,
    );
    const trendTemperatures = weatherData.trend.map(
      (point) => point.temperature,
    );
    const displayedLow = convertTemperature(
      Math.min(...trendTemperatures),
      unit,
    );
    const displayedHigh = convertTemperature(
      Math.max(...trendTemperatures),
      unit,
    );

    chartCurrentText.textContent = `${displayedCurrent}° `;
    getRequiredAt(chartRange, 0).textContent = ` Low ${displayedLow}°`;
    getRequiredAt(chartRange, 1).textContent = ` High ${displayedHigh}°`;
  }

  function updateTrendLabels(
    weatherData: WeatherData,
    unit: TemperatureUnit,
  ): void {
    weatherData.trend.forEach((point, index) => {
      const temperatureLabel = getRequiredAt(chartTemperatureLabels, index);
      temperatureLabel.textContent = `${convertTemperature(point.temperature, unit)}°`;

      if (point.time) {
        getRequiredAt(chartTimeLabels, index).textContent = formatTrendTime(
          point.time,
        );
      }
    });
  }

  function updateTrendPoints(weatherData: WeatherData): void {
    const points = getTrendPoints(weatherData.trend);

    chartPoints.forEach((circle, index) => {
      const point = points[index];

      if (!point) {
        circle.setAttribute("display", "none");
        return;
      }

      circle.removeAttribute("display");
      circle.setAttribute("cx", String(point.x));
      circle.setAttribute("cy", String(point.y));
    });

    chartTemperatureLabels.forEach((label, index) => {
      const point = points[index];

      if (!point) {
        label.setAttribute("display", "none");
        return;
      }

      label.removeAttribute("display");
      label.setAttribute("x", String(point.x));
      label.setAttribute("y", String(point.y - 15));
    });
  }

  function updateTrendLine(weatherData: WeatherData): void {
    chartLine.setAttribute("d", buildSmoothPath(getTrendPoints(weatherData.trend)));
  }

  function updateTrendArea(weatherData: WeatherData): void {
    const points = getTrendPoints(weatherData.trend);

    if (points.length === 0) {
      chartArea.setAttribute("d", "");
      return;
    }

    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];
    const baselineY = 195;
    const pathData = buildSmoothPath(points);
    const areaPath = `${pathData} L ${lastPoint.x} ${baselineY} L ${firstPoint.x} ${baselineY} Z`;

    chartArea.setAttribute("d", areaPath);
  }

  return {
    updateTrendSummary,
    updateTrendLabels,
    updateTrendPoints,
    updateTrendLine,
    updateTrendArea,
  };
}

export function getTrendPoints(trend: TrendPoint[]): ChartPoint[] {
  const chartWidth = 640;
  const chartLeft = 30;
  const chartTop = 35;
  const chartBottom = 165;
  const temperatures = trend.map((point) => point.temperature);

  if (temperatures.length === 0) {
    return [];
  }

  const minTemperature = Math.min(...temperatures);
  const maxTemperature = Math.max(...temperatures);
  const temperatureRange = maxTemperature - minTemperature;

  return temperatures.map((temperature, index) => {
    const x =
      temperatures.length === 1
        ? chartLeft + chartWidth / 2
        : chartLeft + (chartWidth / (temperatures.length - 1)) * index;
    const y =
      temperatureRange === 0
        ? (chartTop + chartBottom) / 2
        : chartBottom -
          ((temperature - minTemperature) / temperatureRange) *
            (chartBottom - chartTop);

    return { x, y, temperature };
  });
}

function buildSmoothPath(points: ChartPoint[]): string {
  return points
    .map((point, index) => {
      if (index === 0) {
        return `M ${point.x} ${point.y}`;
      }

      const previousPoint = points[index - 1];
      const controlX = (previousPoint.x + point.x) / 2;

      return `C ${controlX} ${previousPoint.y}, ${controlX} ${point.y}, ${point.x} ${point.y}`;
    })
    .join(" ");
}

function formatTrendTime(time: string): string {
  if (!time || !time.includes("T")) {
    return time;
  }

  const timePart = time.split("T")[1];
  const [hours, minutes] = timePart.split(":").map(Number);
  const date = new Date(Date.UTC(2000, 0, 1, hours, minutes));

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    hour12: true,
    timeZone: "UTC",
  });
}

function getElements<T extends Element>(
  documentRoot: Document,
  selector: string,
): T[] {
  return Array.from(documentRoot.querySelectorAll<T>(selector));
}

function getRequiredElement<T extends Element>(
  documentRoot: Document,
  selector: string,
): T {
  const element = documentRoot.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Required chart UI element was not found: ${selector}`);
  }

  return element;
}

function getRequiredAt<T>(elements: T[], index: number): T {
  const element = elements[index];

  if (!element) {
    throw new Error(`Required chart element was not found at index: ${index}`);
  }

  return element;
}

function getRequiredTextNode(element: Element): Text {
  const textNode = element.firstChild;

  if (!(textNode instanceof Text)) {
    throw new Error("The chart value element must start with a text node");
  }

  return textNode;
}
