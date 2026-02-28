import * as ss from "simple-statistics";
import type { TemperatureRecord } from "./utils";

export interface PredictionResult {
  dates: string[];
  predictions: number[];
  confidence: { upper: number[]; lower: number[] };
  trend: number; // slope of regression line
  r2: number; // coefficient of determination
}

export const linearRegression = (temps: TemperatureRecord[]): PredictionResult | null => {
  if (temps.length < 2) return null;

  // Create data points: [index, temperature]
  const data: [number, number][] = temps.map((t, i) => [i, t.temp]);

  // Calculate linear regression
  const line = ss.linearRegression(data);
  const slope = line.m;
  const intercept = line.b;

  // Calculate R²
  const mean = temps.reduce((sum, t) => sum + t.temp, 0) / temps.length;
  const ssTotal = temps.reduce((sum, t) => sum + Math.pow(t.temp - mean, 2), 0);
  const ssPredicted = temps.reduce((sum, t, i) => {
    const predicted = slope * i + intercept;
    return sum + Math.pow(predicted - mean, 2);
  }, 0);
  const r2 = ssTotal !== 0 ? ssPredicted / ssTotal : 0;

  // Generate future predictions (next 12 months)
  const futureDays = 365; // predict 1 year ahead
  const futurePoints = Array.from({ length: 12 }, (_, i) => i + 1); // months ahead
  const lastIndex = temps.length;

  const predictions = futurePoints.map((month) => {
    const monthDays = month * 30; // approximate days in a month
    return slope * (lastIndex + monthDays / 30) + intercept;
  });

  // Calculate confidence intervals (±1 standard error)
  const residuals = temps.map((t, i) => t.temp - (slope * i + intercept));
  const se = Math.sqrt(residuals.reduce((sum, r) => sum + Math.pow(r, 2), 0) / (temps.length - 2));

  const confidence = {
    upper: predictions.map((p) => p + se * 1.96), // 95% CI
    lower: predictions.map((p) => p - se * 1.96),
  };

  // Generate future dates
  const lastDate = new Date(temps[temps.length - 1].date);
  const dates: string[] = [];
  for (let i = 1; i <= 12; i++) {
    const d = new Date(lastDate);
    d.setMonth(d.getMonth() + i);
    dates.push(d.toISOString().split("T")[0]);
  }

  return {
    dates,
    predictions,
    confidence,
    trend: slope,
    r2,
  };
};

export const predictTemperature = (temps: TemperatureRecord[], monthsAhead: number): number | null => {
  if (temps.length < 2) return null;

  const data: [number, number][] = temps.map((t, i) => [i, t.temp]);
  const line = ss.linearRegression(data);

  const lastIndex = temps.length;
  const futureDays = (monthsAhead * 30) / 30; // convert to month segments

  return line.m * (lastIndex + futureDays) + line.b;
};

export const analyzeSeasonality = (temps: TemperatureRecord[]): number[] => {
  // Simple seasonality analysis - average temp by month
  const monthlyTemps: { [key: number]: number[] } = {};

  temps.forEach((record) => {
    const date = new Date(record.date);
    const month = date.getMonth();

    if (!monthlyTemps[month]) {
      monthlyTemps[month] = [];
    }
    monthlyTemps[month].push(record.temp);
  });

  // Calculate average for each month
  const seasonality = Array.from({ length: 12 }, (_, i) => {
    const monthTemps = monthlyTemps[i] || [];
    return monthTemps.length > 0 ? monthTemps.reduce((a, b) => a + b, 0) / monthTemps.length : 0;
  });

  return seasonality;
};
