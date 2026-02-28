"use client";

import React, { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { CityWeatherData } from "@/lib/utils";

interface AnimatedAreaChartProps {
  cities: CityWeatherData[];
  startYear?: number;
  endYear?: number;
}

export const AnimatedAreaChart: React.FC<AnimatedAreaChartProps> = ({ cities, startYear = 2016, endYear = 2026 }) => {
  const [currentYear, setCurrentYear] = useState(startYear);
  const [isPlaying, setIsPlaying] = useState(false);

  const getYearData = () => {
    const regions: Record<string, number[]> = {
      "Europe": [],
      "Asia": [],
      "Americas": [],
      "Africa": [],
      "Oceania": [],
    };

    cities.forEach((city) => {
      const yearData = city.history.filter((record) => {
        const recordYear = new Date(record.date).getFullYear();
        return recordYear === currentYear;
      });

      const avgTemp = yearData.length > 0 ? yearData.reduce((sum, r) => sum + r.temp, 0) / yearData.length : city.currentTemp;

      const region = city.region || "Other";
      if (!regions[region]) regions[region] = [];
      regions[region].push(avgTemp);
    });

    const months = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
    return months.map((month, idx) => ({
      name: month,
      europe: regions["Europe"][idx] ? parseFloat((regions["Europe"].slice(0, idx + 1).reduce((a: number, b: number) => a + b, 0) / (idx + 1)).toFixed(1)) : 0,
      asia: regions["Asia"][idx] ? parseFloat((regions["Asia"].slice(0, idx + 1).reduce((a: number, b: number) => a + b, 0) / (idx + 1)).toFixed(1)) : 0,
      americas: regions["Americas"][idx] ? parseFloat((regions["Americas"].slice(0, idx + 1).reduce((a: number, b: number) => a + b, 0) / (idx + 1)).toFixed(1)) : 0,
      africa: regions["Africa"][idx] ? parseFloat((regions["Africa"].slice(0, idx + 1).reduce((a: number, b: number) => a + b, 0) / (idx + 1)).toFixed(1)) : 0,
      oceania: regions["Oceania"][idx] ? parseFloat((regions["Oceania"].slice(0, idx + 1).reduce((a: number, b: number) => a + b, 0) / (idx + 1)).toFixed(1)) : 0,
    }));
  };

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentYear((prev) => {
        if (prev >= endYear) {
          setIsPlaying(false);
          return endYear;
        }
        return prev + 1;
      });
    }, 800);
    return () => clearInterval(interval);
  }, [isPlaying, endYear]);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`px-6 py-2 rounded-lg font-bold text-white transition ${
            isPlaying
              ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
              : "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
          }`}
        >
          {isPlaying ? "⏸ Pause" : "▶ Play"}
        </button>
        <div className="flex-1">
          <input
            type="range"
            min={startYear}
            max={endYear}
            value={currentYear}
            onChange={(e) => {
              setCurrentYear(parseInt(e.target.value));
              setIsPlaying(false);
            }}
            className="w-full h-2 bg-gradient-to-r from-blue-400 to-purple-600 rounded-lg appearance-none cursor-pointer"
          />
        </div>
        <span className="text-xl font-bold text-slate-800 min-w-20 text-right">{currentYear}</span>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <AreaChart
          data={getYearData()}
          margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
        >
          <defs>
            <linearGradient id="gradientEurope" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradientAsia" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradientAmericas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradientAfrica" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradientOceania" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis label={{ value: "Temperature (°C)", angle: -90, position: "insideLeft" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              border: "2px solid #10b981",
              borderRadius: "8px",
              color: "#fff",
            }}
            formatter={(value) => `${value}°C`}
          />
          <Area type="monotone" dataKey="europe" stackId="1" stroke="#3b82f6" fill="url(#gradientEurope)" animationDuration={500} />
          <Area type="monotone" dataKey="asia" stackId="1" stroke="#f59e0b" fill="url(#gradientAsia)" animationDuration={500} />
          <Area type="monotone" dataKey="americas" stackId="1" stroke="#10b981" fill="url(#gradientAmericas)" animationDuration={500} />
          <Area type="monotone" dataKey="africa" stackId="1" stroke="#ef4444" fill="url(#gradientAfrica)" animationDuration={500} />
          <Area type="monotone" dataKey="oceania" stackId="1" stroke="#8b5cf6" fill="url(#gradientOceania)" animationDuration={500} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnimatedAreaChart;
