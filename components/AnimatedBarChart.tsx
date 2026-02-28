"use client";

import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { CityWeatherData } from "@/lib/utils";

interface AnimatedBarChartProps {
  cities: CityWeatherData[];
  startYear?: number;
  endYear?: number;
}

export const AnimatedBarChart: React.FC<AnimatedBarChartProps> = ({ cities, startYear = 2016, endYear = 2026 }) => {
  const [currentYear, setCurrentYear] = useState(startYear);
  const [isPlaying, setIsPlaying] = useState(false);

  const getYearData = () => {
    return cities
      .map((city) => {
        const yearData = city.history.filter((record) => {
          const recordYear = new Date(record.date).getFullYear();
          return recordYear === currentYear;
        });
        const avgTemp = yearData.length > 0 ? yearData.reduce((sum, r) => sum + r.temp, 0) / yearData.length : city.currentTemp;
        return { name: city.name, temperature: parseFloat(avgTemp.toFixed(1)), country: city.country };
      })
      .sort((a, b) => b.temperature - a.temperature)
      .slice(0, 15);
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
        <BarChart
          data={getYearData()}
          margin={{ top: 20, right: 30, left: 0, bottom: 80 }}
        >
          <defs>
            <linearGradient id="gradientBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
          <XAxis
            dataKey="name"
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 12 }}
          />
          <YAxis label={{ value: "Temperature (°C)", angle: -90, position: "insideLeft" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              border: "2px solid #3b82f6",
              borderRadius: "8px",
              color: "#fff",
            }}
            formatter={(value) => `${value}°C`}
          />
          <Bar
            dataKey="temperature"
            fill="url(#gradientBar)"
            radius={[8, 8, 0, 0]}
            animationDuration={500}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnimatedBarChart;
