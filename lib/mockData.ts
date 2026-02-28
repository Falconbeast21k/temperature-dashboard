import type { TemperatureRecord } from "./utils";

/**
 * Generate realistic mock historical temperature data
 * Creates a 10-year dataset with seasonal variation
 */
export const generateMockHistoricalData = (
  baseTemp: number,
  days: number = 3650
): TemperatureRecord[] => {
  const records: TemperatureRecord[] = [];
  const today = new Date();

  // Generate data spanning past days
  for (let i = days; i > 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    const month = date.getMonth();
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);

    // Realistic seasonal variation (positive in summer, negative in winter)
    const seasonalVariation = Math.sin((dayOfYear / 365) * Math.PI * 2) * 15;

    // Random daily variation
    const randomVariation = (Math.random() - 0.5) * 6;

    // Slight upward trend over 10 years (realistic warming trend)
    const yearsSince = (days - i) / 365;
    const trendVariation = yearsSince * 0.3; // 0.3°C per year

    const temp = baseTemp + seasonalVariation + randomVariation + trendVariation;

    // Calculate realistic humidity (inverse correlation with temperature)
    const humidity = Math.max(20, Math.min(95, 50 - temp / 2 + (Math.random() - 0.5) * 20));

    // Calculate realistic pressure
    const pressure = Math.round(1000 + (50 - humidity) / 20 + Math.random() * 10);

    records.push({
      date: date.toISOString().split("T")[0],
      temp: Math.round(temp * 10) / 10,
      humidity: Math.round(humidity),
      pressure,
      feelsLike: Math.round((temp - 2) * 10) / 10,
      description: ["Clear", "Cloudy", "Rainy", "Partly Cloudy", "Sunny", "Overcast"][
        Math.floor(Math.random() * 6)
      ],
    });
  }

  return records;
};

/**
 * Generate random temperature within realistic global range
 */
export const generateRandomBaseTemp = (): number => {
  // Most cities fall between -10°C and 35°C
  const weights = [
    { range: [-10, 0], weight: 0.15 },
    { range: [0, 10], weight: 0.2 },
    { range: [10, 20], weight: 0.3 },
    { range: [20, 30], weight: 0.25 },
    { range: [30, 35], weight: 0.1 },
  ];

  const rand = Math.random();
  let cumulative = 0;

  for (const { range, weight } of weights) {
    cumulative += weight;
    if (rand <= cumulative) {
      return range[0] + Math.random() * (range[1] - range[0]);
    }
  }

  return 20;
};
