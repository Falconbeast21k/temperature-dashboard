"use client";

import React, { useState, useMemo } from "react";
import type { CityWeatherData } from "@/lib/utils";
import { calculateStats } from "@/lib/utils";
import TemperatureChart from "./TemperatureChart";

interface ComparisonPanelProps {
  allCities: CityWeatherData[];
  maxComparisons?: number;
}

export const ComparisonPanel: React.FC<ComparisonPanelProps> = ({ allCities, maxComparisons = 5 }) => {
  const [selectedCities, setSelectedCities] = useState<string[]>([]);

  const cityOptions = allCities.map((c) => ({
    name: c.name,
    country: c.country,
    region: c.region,
  }));

  const toggleCity = (cityName: string) => {
    setSelectedCities((prev) => {
      if (prev.includes(cityName)) {
        return prev.filter((c) => c !== cityName);
      } else if (prev.length < maxComparisons) {
        return [...prev, cityName];
      }
      return prev;
    });
  };

  const comparisonData = useMemo(() => {
    return allCities.filter((c) => selectedCities.includes(c.name));
  }, [allCities, selectedCities]);

  const stats = useMemo(() => {
    return selectedCities.map((cityName) => {
      const city = allCities.find((c) => c.name === cityName);
      if (!city) return null;

      const cityStats = calculateStats(city.history.map((r) => r.temp));
      return {
        name: cityName,
        ...cityStats,
        current: city.currentTemp,
      };
    });
  }, [allCities, selectedCities]);

  return (
    <div className="space-y-6">
      {/* City Selector */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="font-semibold mb-3">
          Select Cities to Compare ({selectedCities.length}/{maxComparisons})
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 max-h-64 overflow-y-auto">
          {cityOptions.map((city) => (
            <button
              key={city.name}
              onClick={() => toggleCity(city.name)}
              className={`p-2 rounded text-sm font-medium transition-all ${
                selectedCities.includes(city.name)
                  ? "bg-blue-500 text-white shadow"
                  : "bg-gray-100 text-gray-800 hover:bg-gray-200"
              }`}
              disabled={
                !selectedCities.includes(city.name) && selectedCities.length >= maxComparisons
              }
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Stats Table */}
      {stats.length > 0 && (
        <div className="bg-white p-4 rounded-lg border overflow-x-auto">
          <h3 className="font-semibold mb-3">Statistics Comparison</h3>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">City</th>
                <th className="px-4 py-2 text-right font-semibold">Current</th>
                <th className="px-4 py-2 text-right font-semibold">Average</th>
                <th className="px-4 py-2 text-right font-semibold">Min</th>
                <th className="px-4 py-2 text-right font-semibold">Max</th>
                <th className="px-4 py-2 text-right font-semibold">Std Dev</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((stat) => (
                <tr key={stat?.name} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{stat?.name}</td>
                  <td className="px-4 py-2 text-right">{stat?.current?.toFixed(1)}°C</td>
                  <td className="px-4 py-2 text-right">{stat?.avg?.toFixed(1)}°C</td>
                  <td className="px-4 py-2 text-right">{stat?.min?.toFixed(1)}°C</td>
                  <td className="px-4 py-2 text-right">{stat?.max?.toFixed(1)}°C</td>
                  <td className="px-4 py-2 text-right">{stat?.stdDev?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Chart Comparison */}
      {comparisonData.length > 0 && (
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="font-semibold mb-3">Temperature Trends</h3>
          {comparisonData.slice(0, 2).length > 0 && (
            <TemperatureChart
              cityData1={comparisonData[0]}
              cityData2={comparisonData.length > 1 ? comparisonData[1] : undefined}
              chartType="line"
            />
          )}
          {comparisonData.length > 2 && (
            <p className="mt-2 text-xs text-gray-600">
              Chart showing first 2 cities. Select up to {maxComparisons} for comparison.
            </p>
          )}
        </div>
      )}

      {selectedCities.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 p-4 rounded text-center text-blue-800">
          Select cities from the list above to compare their temperature data
        </div>
      )}
    </div>
  );
};

export default ComparisonPanel;
