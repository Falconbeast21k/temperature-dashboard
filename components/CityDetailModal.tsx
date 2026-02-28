"use client";

import React from "react";
import type { CityWeatherData } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface CityDetailModalProps {
  city: CityWeatherData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CityDetailModal: React.FC<CityDetailModalProps> = ({ city, isOpen, onClose }) => {
  if (!isOpen || !city) return null;

  const chartData = city.history
    .slice(-365) // Last year
    .map((entry, index) => ({
      date: new Date(entry.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      temp: Math.round(entry.temp * 10) / 10,
      index,
    }))
    .filter((_, i) => i % 7 === 0); // Every 7th point for clarity

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl sm:rounded-2xl shadow-2xl max-w-2xl w-full my-4 sm:my-8 border-2 border-blue-200 max-h-[90vh] sm:max-h-[85vh]">
        {/* Header */}
        <div className="gradient-primary text-white p-5 sm:p-8 rounded-t-xl sm:rounded-t-2xl">
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl sm:text-3xl font-bold break-words">{city.name}</h2>
              <p className="text-blue-100 text-sm sm:text-lg mt-1">{city.country}</p>
              <p className="text-blue-100 text-xs sm:text-sm mt-2">📍 Lat: {city.lat.toFixed(2)}° | Lon: {city.lon.toFixed(2)}°</p>
            </div>
            <button
              onClick={onClose}
              className="bg-white text-blue-600 hover:bg-blue-100 active:scale-90 w-10 h-10 rounded-full flex items-center justify-center font-bold text-xl transition flex-shrink-0"
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-8 space-y-6 sm:space-y-8 max-h-[60vh] sm:max-h-[65vh] overflow-y-auto">
          {/* Current Stats */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-gradient-to-br from-red-100 to-red-50 p-3 sm:p-4 rounded-lg border-2 border-red-200">
              <p className="text-red-600 text-xs sm:text-sm font-semibold">Current Temp</p>
              <p className="text-2xl sm:text-3xl font-bold text-red-700 mt-2">{city.currentTemp}°C</p>
            </div>
            <div className="bg-gradient-to-br from-blue-100 to-blue-50 p-3 sm:p-4 rounded-lg border-2 border-blue-200">
              <p className="text-blue-600 text-xs sm:text-sm font-semibold">10-Year Avg</p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-700 mt-2">{city.averageTemp?.toFixed(1)}°C</p>
            </div>
            <div className="bg-gradient-to-br from-purple-100 to-purple-50 p-3 sm:p-4 rounded-lg border-2 border-purple-200">
              <p className="text-purple-600 text-xs sm:text-sm font-semibold">Max Temp</p>
              <p className="text-2xl sm:text-3xl font-bold text-purple-700 mt-2">{city.maxTemp}°C</p>
            </div>
            <div className="bg-gradient-to-br from-cyan-100 to-cyan-50 p-3 sm:p-4 rounded-lg border-2 border-cyan-200">
              <p className="text-cyan-600 text-xs sm:text-sm font-semibold">Min Temp</p>
              <p className="text-2xl sm:text-3xl font-bold text-cyan-700 mt-2">{city.minTemp}°C</p>
            </div>
          </div>

          {/* Additional Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-slate-100 p-3 sm:p-4 rounded-lg border border-slate-300">
              <p className="text-slate-600 text-xs font-semibold uppercase">Humidity</p>
              <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-2">{city.currentHumidity}%</p>
            </div>
            <div className="bg-slate-100 p-3 sm:p-4 rounded-lg border border-slate-300">
              <p className="text-slate-600 text-xs font-semibold uppercase">Feels Like</p>
              <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-2">{city.history[city.history.length - 1]?.feelsLike || city.currentTemp}°C</p>
            </div>
            <div className="bg-slate-100 p-3 sm:p-4 rounded-lg border border-slate-300">
              <p className="text-slate-600 text-xs font-semibold uppercase">Weather</p>
              <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-2">{city.history[city.history.length - 1]?.description || "N/A"}</p>
            </div>
            <div className="bg-slate-100 p-3 sm:p-4 rounded-lg border border-slate-300">
              <p className="text-slate-600 text-xs font-semibold uppercase">Pressure</p>
              <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-2">{city.history[city.history.length - 1]?.pressure || "N/A"}</p>
            </div>
            <div className="bg-slate-100 p-3 sm:p-4 rounded-lg border border-slate-300">
              <p className="text-slate-600 text-xs font-semibold uppercase">Trend</p>
              <p className={`text-xl sm:text-2xl font-bold mt-2 ${city.trend === "up" ? "text-red-600" : city.trend === "down" ? "text-blue-600" : "text-slate-600"}`}>
                {city.trend === "up" ? "📈" : city.trend === "down" ? "📉" : "➡️"}
              </p>
            </div>
            <div className="bg-slate-100 p-3 sm:p-4 rounded-lg border border-slate-300">
              <p className="text-slate-600 text-xs font-semibold uppercase">Data Points</p>
              <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-2">{city.history.length}</p>
            </div>
          </div>

          {/* Historical Chart */}
          {chartData.length > 0 && (
            <div className="bg-white p-4 sm:p-6 rounded-lg border-2 border-blue-200">
              <p className="text-slate-700 font-bold mb-3 sm:mb-4 text-sm sm:text-base">📊 Last Year Temperature Trend</p>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#64748b" />
                  <YAxis tick={{ fontSize: 10 }} stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "2px solid #3b82f6",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Line type="monotone" dataKey="temp" stroke="#3b82f6" strokeWidth={2} dot={false} name="Temperature (°C)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recent Data Points */}
          <div className="bg-white p-4 sm:p-6 rounded-lg border-2 border-blue-200">
            <p className="text-slate-700 font-bold mb-3 sm:mb-4 text-sm sm:text-base">📋 Recent Data (Last 10 Days)</p>
            <div className="space-y-2 max-h-40 sm:max-h-48 overflow-y-auto">
              {city.history
                .slice(-10)
                .reverse()
                .map((entry, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 sm:p-3 bg-slate-50 rounded border border-slate-200 gap-2">
                    <span className="text-xs sm:text-sm text-slate-600 flex-1">{new Date(entry.date).toLocaleDateString()}</span>
                    <span className="text-base sm:text-lg font-bold text-slate-800 flex-shrink-0">{entry.temp}°C</span>
                    <span className="text-xs text-slate-500 flex-1 text-right">{entry.humidity}%</span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 p-4 sm:p-4 rounded-b-xl sm:rounded-b-2xl border-t border-slate-300 flex justify-end gap-2 sm:gap-3">
          <button
            onClick={onClose}
            className="px-5 sm:px-6 py-2.5 sm:py-2 bg-gradient-to-r from-slate-400 to-slate-500 hover:from-slate-500 hover:to-slate-600 active:scale-95 text-white font-semibold rounded-lg transition text-sm sm:text-base min-h-[44px]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CityDetailModal;
