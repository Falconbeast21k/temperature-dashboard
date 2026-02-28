"use client";

import React from "react";
import type { CityWeatherData } from "@/lib/utils";
import { calculateStats, calculateTrend } from "@/lib/utils";

interface LocationCardProps {
  city: CityWeatherData;
  onSelect?: (cityName: string) => void;
  isSelected?: boolean;
  showDetails?: boolean;
}

export const LocationCard: React.FC<LocationCardProps> = ({
  city,
  onSelect,
  isSelected = false,
  showDetails = false,
}) => {
  const stats = city.history && city.history.length > 0 
    ? calculateStats(city.history.map((r) => r.temp))
    : { avg: city.currentTemp, min: city.currentTemp, max: city.currentTemp, median: city.currentTemp, stdDev: 0 };
  
  const trend = city.history && city.history.length > 0 ? calculateTrend(city.history) : "stable";

  const trendIcon =
    trend === "up"
      ? "📈"
      : trend === "down"
        ? "📉"
        : "→";

  const getTemperatureColor = (temp: number) => {
    if (temp > 30) return "from-red-600 to-orange-500";
    if (temp > 25) return "from-orange-500 to-yellow-500";
    if (temp > 15) return "from-yellow-500 to-green-500";
    if (temp > 5) return "from-green-500 to-blue-500";
    return "from-blue-500 to-indigo-600";
  };

  const getCardBgGradient = (temp: number) => {
    if (temp > 30) return "from-red-50 to-orange-50 border-red-200";
    if (temp > 25) return "from-orange-50 to-yellow-50 border-orange-200";
    if (temp > 15) return "from-yellow-50 to-green-50 border-yellow-200";
    if (temp > 5) return "from-green-50 to-blue-50 border-green-200";
    return "from-blue-50 to-indigo-50 border-blue-200";
  };

  return (
    <div
      onClick={() => onSelect?.(city.name)}
      className={`card-gradient p-6 rounded-xl border-2 transition-all cursor-pointer transform hover:scale-105 hover:shadow-2xl ${
        isSelected
          ? `bg-gradient-to-br ${getCardBgGradient(city.currentTemp)} border-opacity-50 shadow-xl ring-2 ring-blue-400`
          : `bg-gradient-to-br ${getCardBgGradient(city.currentTemp)} border-opacity-30 shadow-lg hover:shadow-xl`
      }`}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold text-lg md:text-xl text-slate-900">{city.name}</h3>
            <p className="text-xs md:text-sm text-slate-600 font-medium">{city.country} • {city.region}</p>
          </div>
          <div className={`text-4xl md:text-5xl font-bold bg-gradient-to-br ${getTemperatureColor(city.currentTemp)} bg-clip-text text-transparent`}>
            {city.currentTemp.toFixed(0)}°
          </div>
        </div>

        {/* Current Info Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white bg-opacity-60 p-2 rounded-lg backdrop-blur-sm">
            <p className="text-xs font-semibold text-slate-600">💧 Humidity</p>
            <p className="text-lg font-bold text-slate-800">{city.currentHumidity}%</p>
          </div>
          <div className="bg-white bg-opacity-60 p-2 rounded-lg backdrop-blur-sm">
            <p className="text-xs font-semibold text-slate-600">📍 Coords</p>
            <p className="text-xs font-bold text-slate-800">{city.lat.toFixed(1)}°, {city.lon.toFixed(1)}°</p>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white bg-opacity-50 backdrop-blur-sm p-3 rounded-lg border border-white border-opacity-60 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-700">📊 10-Yr Avg:</span>
            <span className="text-sm font-bold text-slate-900">{stats.avg.toFixed(1)}°C</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-700">🌡️ Range:</span>
            <span className="text-sm font-bold text-slate-900">
              {stats.min.toFixed(0)}° - {stats.max.toFixed(0)}°
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-700">{trendIcon} Trend:</span>
            <span className={`text-sm font-bold ${trend === "up" ? "text-red-600" : trend === "down" ? "text-blue-600" : "text-slate-600"}`}>
              {trend === "up" ? "↑ Warming" : trend === "down" ? "↓ Cooling" : "→ Stable"}
            </span>
          </div>
        </div>

        {showDetails && (
          <div className="border-t border-white border-opacity-50 pt-3 text-xs text-slate-600 space-y-1 bg-white bg-opacity-30 p-2 rounded">
            <p className="font-semibold">📈 Records: {city.history?.length || 0}</p>
            <p>🕐 Updated: {new Date(city.lastUpdated).toLocaleDateString()}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationCard;
