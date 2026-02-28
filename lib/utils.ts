export interface TemperatureRecord {
  date: string;
  temp: number;
  humidity?: number;
  pressure?: number;
  feelsLike?: number;
  description?: string;
}

export interface CityWeatherData {
  name: string;
  lat: number;
  lon: number;
  country: string;
  region: string;
  currentTemp: number;
  currentHumidity: number;
  history: TemperatureRecord[];
  lastUpdated: string;
  averageTemp?: number;
  minTemp?: number;
  maxTemp?: number;
  trend?: "up" | "down" | "stable";
}

export const celsiusToFahrenheit = (celsius: number): number => {
  return (celsius * 9) / 5 + 32;
};

export const fahrenheitToCelsius = (fahrenheit: number): number => {
  return ((fahrenheit - 32) * 5) / 9;
};

export const calculateStats = (temps: number[]) => {
  if (temps.length === 0) return { avg: 0, min: 0, max: 0, median: 0, stdDev: 0 };

  const sorted = [...temps].sort((a, b) => a - b);
  const avg = temps.reduce((a, b) => a + b, 0) / temps.length;
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const median = sorted[Math.floor(sorted.length / 2)];

  const variance = temps.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / temps.length;
  const stdDev = Math.sqrt(variance);

  return { avg, min, max, median, stdDev };
};

export const calculateTrend = (temps: TemperatureRecord[]): "up" | "down" | "stable" => {
  if (temps.length < 2) return "stable";

  const first = temps.slice(0, Math.floor(temps.length / 2)).map((r) => r.temp);
  const last = temps.slice(Math.floor(temps.length / 2)).map((r) => r.temp);

  const firstAvg = first.reduce((a, b) => a + b, 0) / first.length;
  const lastAvg = last.reduce((a, b) => a + b, 0) / last.length;

  const diff = lastAvg - firstAvg;
  if (diff > 0.5) return "up";
  if (diff < -0.5) return "down";
  return "stable";
};

export const formatDate = (date: Date | string): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().split("T")[0];
};

export const daysAgo = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return formatDate(d);
};

export const monthsAgo = (months: number): string => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return formatDate(d);
};

export const yearsAgo = (years: number): string => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  return formatDate(d);
};
