"use client";

import React, { useEffect, useState } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { CityWeatherData } from "@/lib/utils";

interface AnimatedScatterProps {
  cities: CityWeatherData[];
  startYear?: number;
  endYear?: number;
}

export const AnimatedScatter: React.FC<AnimatedScatterProps> = ({ cities, startYear = 2016, endYear = 2026 }) => {
  const [currentYear, setCurrentYear] = useState(startYear);
  const [isPlaying, setIsPlaying] = useState(false);

  const getYearData = () => {
    return cities.map((city) => {
      const yearData = city.history.filter((record) => {
        const recordYear = new Date(record.date).getFullYear();
        return recordYear === currentYear;
      });

      const avgTemp = yearData.length > 0 ? yearData.reduce((sum, r) => sum + r.temp, 0) / yearData.length : city.currentTemp;
      const humidity = city.currentHumidity;

      return {
        x: humidity,
        y: avgTemp,
        z: Math.floor(Math.random() * 100) + 10,
        name: city.name,
      };
    });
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
        <ScatterChart
          margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
        >
          <defs>
            <linearGradient id="gradientScatter" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#d946ef" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
          <XAxis
            type="number"
            dataKey="x"
            name="Humidity %"
            label={{ value: "Humidity (%)", position: "insideBottomRight", offset: -5 }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="Temperature °C"
            label={{ value: "Temperature (°C)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={{
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              border: "2px solid #06b6d4",
              borderRadius: "8px",
              color: "#fff",
            }}
            formatter={(value) => {
              if (typeof value === "number" && value > 100) return `${value}`;
              return `${value}`;
            }}
            labelFormatter={() => `${currentYear}`}
          />
          <Scatter
            name="Temperature vs Humidity"
            data={getYearData()}
            fill="url(#gradientScatter)"
            fillOpacity={0.6}
            animationDuration={500}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnimatedScatter;
