"use client";

import React, { useMemo, useState } from "react";
import type { CityWeatherData } from "@/lib/utils";

interface CityGlossaryProps {
  cities: CityWeatherData[];
  onCityClick: (cityName: string) => void;
}

export const CityGlossary: React.FC<CityGlossaryProps> = ({ cities, onCityClick }) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Group cities by first letter and filter by search
  const groupedCities = useMemo(() => {
    const filtered = cities.filter((city) =>
      city.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      city.country.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const groups: { [key: string]: CityWeatherData[] } = {};
    filtered.forEach((city) => {
      const letter = city.name.charAt(0).toUpperCase();
      if (!groups[letter]) {
        groups[letter] = [];
      }
      groups[letter].push(city);
    });

    return Object.keys(groups)
      .sort()
      .reduce((acc, key) => {
        acc[key] = groups[key].sort((a, b) => a.name.localeCompare(b.name));
        return acc;
      }, {} as { [key: string]: CityWeatherData[] });
  }, [cities, searchTerm]);

  const getTempColor = (temp: number) => {
    if (temp > 25) return "text-red-600 bg-red-50";
    if (temp > 15) return "text-yellow-600 bg-yellow-50";
    return "text-blue-600 bg-blue-50";
  };

  return (
    <div className="card-gradient p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">📚 City Glossary</h2>
      <p className="text-slate-600 mb-6 text-sm">Browse all {cities.length} cities • Click any city for detailed historical data</p>

      {/* Search Bar */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="🔍 Search city name or country..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 sm:py-3.5 text-base sm:text-lg border-2 border-blue-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white text-slate-800 placeholder-slate-500 focus:ring-2 focus:ring-blue-200 transition"
          aria-label="Search cities"
        />
      </div>

      {/* Alphabetical Groups */}
      <div className="space-y-8">
        {Object.entries(groupedCities).length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
            <p className="text-slate-500 text-lg">🔍 No cities found matching "{searchTerm}"</p>
          </div>
        ) : (
          Object.entries(groupedCities).map(([letter, citiesInGroup]) => (
            <div key={letter}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-400 flex-1 rounded"></div>
                <h3 className="text-3xl font-bold text-blue-600 w-12 text-center">{letter}</h3>
                <div className="h-1 bg-gradient-to-r from-indigo-400 to-blue-400 flex-1 rounded"></div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {citiesInGroup.map((city) => (
                  <button
                    key={city.name}
                    onClick={() => onCityClick(city.name)}
                    className={`text-left p-4 sm:p-5 rounded-lg border-2 border-slate-200 hover:border-blue-500 hover:shadow-lg active:scale-95 transition-all cursor-pointer bg-white hover:bg-gradient-to-br hover:from-blue-50 hover:to-indigo-50 group`}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800 group-hover:text-blue-700 text-lg">{city.name}</h4>
                        <p className="text-xs text-slate-500 group-hover:text-slate-600 mt-1">{city.country}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full font-bold text-sm ${getTempColor(city.currentTemp)}`}>
                        {city.currentTemp}°C
                      </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="flex gap-4 mt-3 text-xs text-slate-600">
                      <span>📈 Avg: {city.averageTemp?.toFixed(1)}°</span>
                      <span>💨 Humidity: {city.currentHumidity}%</span>
                    </div>

                    {/* Trend Indicator */}
                    <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
                      <span
                        className={`px-2 py-1 rounded ${
                          city.trend === "up"
                            ? "bg-red-100 text-red-700"
                            : city.trend === "down"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {city.trend === "up" ? "📈 Warming" : city.trend === "down" ? "📉 Cooling" : "➡️ Stable"}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-12 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
        <p className="text-sm text-slate-700">
          <span className="font-bold">💡 Tip:</span> Click any city card to view complete historical data, 10-year statistics, and temperature trends.
        </p>
      </div>
    </div>
  );
};

export default CityGlossary;
