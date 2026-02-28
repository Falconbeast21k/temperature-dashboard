"use client";

import React, { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { CityWeatherData } from "@/lib/utils";

interface AnimatedLineChartProps {
  cities: CityWeatherData[];
  startYear?: number;
  endYear?: number;
}

export const AnimatedLineChart: React.FC<AnimatedLineChartProps> = ({ cities, startYear = 2016, endYear = 2026 }) => {
  const [currentYear, setCurrentYear] = useState(startYear);
  const [isPlaying, setIsPlaying] = useState(false);

  const getYearData = () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyData: Record<string, any> = {};

    cities.forEach((city) => {
      const yearData = city.history.filter((record) => {
        const recordYear = new Date(record.date).getFullYear();
        return recordYear === currentYear;
      });

      yearData.forEach((record) => {
        const date = new Date(record.date);
        const monthKey = months[date.getMonth()];

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { month: monthKey, temps: [] };
        }
        monthlyData[monthKey].temps.push(record.temp);
      });
    });

    return months
      .map((month) => {
        const data = monthlyData[month];
        if (!data || data.temps.length === 0) return { month, avgGlobal: 0 };
        const avgGlobal = data.temps.reduce((a: number, b: number) => a + b, 0) / data.temps.length;
        return { month, avgGlobal: parseFloat(avgGlobal.toFixed(1)) };
      })
      .filter((d) => d.avgGlobal > 0);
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
        <LineChart
          data={getYearData()}
          margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
        >
          <defs>
            <linearGradient id="gradientLine" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <filter id="shadow">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3" />
            </filter>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis label={{ value: "Temperature (°C)", angle: -90, position: "insideLeft" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              border: "2px solid #8b5cf6",
              borderRadius: "8px",
              color: "#fff",
            }}
            formatter={(value) => `${value}°C`}
          />
          <line strokeWidth={3} />
          <Line
            type="monotone"
            dataKey="avgGlobal"
            stroke="url(#gradientLine)"
            strokeWidth={4}
            dot={{ fill: "#ec4899", r: 6 }}
            activeDot={{ r: 8 }}
            filter="url(#shadow)"
            animationDuration={500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnimatedLineChart;
