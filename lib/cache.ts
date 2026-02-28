import fs from "fs";
import path from "path";
import type { CityWeatherData, TemperatureRecord } from "./utils";

const CACHE_DIR = path.join(process.cwd(), "data", "cache");
const WEATHER_FILE = path.join(CACHE_DIR, "weather-data.json");

// Ensure cache directory exists
const ensureCacheDir = () => {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
};

export const loadWeatherCache = (): Record<string, CityWeatherData> => {
  ensureCacheDir();
  try {
    if (fs.existsSync(WEATHER_FILE)) {
      const data = fs.readFileSync(WEATHER_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error loading weather cache:", error);
  }
  return {};
};

export const saveWeatherCache = (data: Record<string, CityWeatherData>): void => {
  ensureCacheDir();
  try {
    fs.writeFileSync(WEATHER_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error saving weather cache:", error);
  }
};

export const getCityWeatherData = (cityName: string): CityWeatherData | null => {
  const cache = loadWeatherCache();
  return cache[cityName] || null;
};

export const updateCityWeatherData = (cityName: string, data: CityWeatherData): void => {
  const cache = loadWeatherCache();
  cache[cityName] = { ...data, lastUpdated: new Date().toISOString() };
  saveWeatherCache(cache);
};

export const addTemperatureRecord = (
  cityName: string,
  record: TemperatureRecord,
  merge: boolean = true
): void => {
  const cache = loadWeatherCache();
  const cityData = cache[cityName];

  if (cityData) {
    if (merge) {
      // Check if record date already exists
      const existingIndex = cityData.history.findIndex((r) => r.date === record.date);
      if (existingIndex >= 0) {
        cityData.history[existingIndex] = { ...cityData.history[existingIndex], ...record };
      } else {
        cityData.history.push(record);
      }
    } else {
      cityData.history.push(record);
    }

    // Sort by date
    cityData.history.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    cache[cityName] = cityData;
    saveWeatherCache(cache);
  }
};

export const clearOldRecords = (cityName: string, keepDaysCount: number = 3650): void => {
  const cache = loadWeatherCache();
  const cityData = cache[cityName];

  if (cityData) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - keepDaysCount);

    cityData.history = cityData.history.filter((r) => new Date(r.date) >= cutoffDate);

    cache[cityName] = cityData;
    saveWeatherCache(cache);
  }
};

export const getAllCities = (): Record<string, CityWeatherData> => {
  return loadWeatherCache();
};

export const deleteCityData = (cityName: string): void => {
  const cache = loadWeatherCache();
  delete cache[cityName];
  saveWeatherCache(cache);
};

export const exportCacheAsJSON = (): string => {
  const cache = loadWeatherCache();
  return JSON.stringify(cache, null, 2);
};

export const exportCacheAsCSV = (): string => {
  const cache = loadWeatherCache();
  const rows: string[] = ["City,Country,Region,Date,Temperature,Humidity,Pressure,Feels_Like"];

  Object.values(cache).forEach((city) => {
    city.history.forEach((record) => {
      const row = [
        city.name,
        city.country,
        city.region,
        record.date,
        record.temp,
        record.humidity || "",
        record.pressure || "",
        record.feelsLike || "",
      ].join(",");
      rows.push(row);
    });
  });

  return rows.join("\n");
};
