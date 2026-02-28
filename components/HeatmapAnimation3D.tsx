"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CityWeatherData } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface HeatmapAnimation3DProps {
  cities: CityWeatherData[];
  startYear?: number;
  endYear?: number;
}

export const HeatmapAnimation3D: React.FC<HeatmapAnimation3DProps> = ({ cities, startYear = 2016, endYear = 2026 }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentYear, setCurrentYear] = useState(startYear);
  const [isLoading, setIsLoading] = useState(true);
  const [plotlyFailed, setPlotlyFailed] = useState(false);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Group temperature data by year and month
  const getTemperaturesByYear = (year: number) => {
    return cities.map((city) => {
      const yearData = city.history.filter((record) => {
        const recordYear = new Date(record.date).getFullYear();
        return recordYear === year;
      });

      const avgTemp = yearData.length > 0 ? yearData.reduce((sum, r) => sum + r.temp, 0) / yearData.length : city.currentTemp;

      return {
        ...city,
        yearlyAvg: avgTemp,
      };
    });
  };

  useEffect(() => {
    if (plotlyFailed) {
      setIsLoading(false);
      return;
    }

    // Try to load Plotly with timeout
    const timeoutId = setTimeout(() => {
      setPlotlyFailed(true);
      setIsLoading(false);
    }, 5000);

    import("plotly.js-dist")
      .then((PlotlyModule: any) => {
        clearTimeout(timeoutId);
        const Plotly = PlotlyModule?.default || PlotlyModule;
        
        if (!Plotly?.newPlot) {
          throw new Error("Plotly not available");
        }

        const currentData = getTemperaturesByYear(currentYear);

        const data = [
          {
            x: currentData.map((c) => c.lon),
            y: currentData.map((c) => c.lat),
            z: currentData.map((c) => c.yearlyAvg),
            mode: "markers",
            type: "scatter3d",
            marker: {
              size: 8,
              color: currentData.map((c) => c.yearlyAvg),
              colorscale: [
                [0, "#0000FF"],
                [0.2, "#00CED1"],
                [0.4, "#90EE90"],
                [0.6, "#FFD700"],
                [0.8, "#FF8C00"],
                [1, "#FF0000"],
              ],
              showscale: true,
              colorbar: {
                title: "Temp (°C)",
              },
            },
            text: currentData.map((c) => `${c.name}: ${c.yearlyAvg.toFixed(1)}°C`),
            hovertemplate: "%{text}<extra></extra>",
          },
        ];

        const layout = {
          title: `Global Temperature Distribution - ${currentYear}`,
          scene: {
            xaxis: { title: "Longitude", range: [-180, 180] },
            yaxis: { title: "Latitude", range: [-90, 90] },
            zaxis: { title: "Avg Temperature (°C)", range: [-20, 45] },
            camera: {
              eye: { x: 1.2, y: 1.2, z: 1.2 },
            },
          },
          height: 600,
          hovermode: "closest",
        };

        try {
          Plotly.newPlot(containerRef.current!, data, layout, { responsive: true });
        } catch (error) {
          console.error("Plotly render error:", error);
          setPlotlyFailed(true);
        }

        setIsLoading(false);
      })
      .catch((error: any) => {
        clearTimeout(timeoutId);
        console.error("Plotly load error:", error);
        setPlotlyFailed(true);
        setIsLoading(false);
      });

    return () => clearTimeout(timeoutId);
  }, [currentYear, cities, plotlyFailed]);

  const handlePlay = () => {
    if (isPlaying) {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      let year = currentYear;

      playIntervalRef.current = setInterval(() => {
        year += 1;
        if (year > endYear) {
          year = startYear;
        }
        setCurrentYear(year);
      }, 1000);
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current);
    }
    setIsPlaying(false);
    setCurrentYear(parseInt(e.target.value));
  };

  // Fallback 2D visualization when Plotly fails
  if (plotlyFailed) {
    const currentData = getTemperaturesByYear(currentYear);
    const chartData = currentData
      .sort((a, b) => b.yearlyAvg - a.yearlyAvg)
      .slice(0, 15)
      .map((c) => ({ name: c.name, temperature: c.yearlyAvg }));

    return (
      <div className="w-full space-y-4">
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-gray-600 mb-4">Showing 2D Top Cities (3D view unavailable)</p>
          <div className="w-full h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 0, bottom: 100 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis label={{ value: "Temperature (°C)", angle: -90, position: "insideLeft" }} />
                <Tooltip formatter={(value: any) => `${value.toFixed(1)}°C`} />
                <Legend />
                <Bar dataKey="temperature" fill="#8884d8" name={`Temperature - ${currentYear}`} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border space-y-3">
          <div className="flex items-center gap-3">
            <button
              onClick={handlePlay}
              className={`px-4 py-2 rounded font-medium ${
                isPlaying
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              {isPlaying ? "Stop" : "Play"} Animation
            </button>
            <span className="text-lg font-semibold">{currentYear}</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Year Range</span>
              <span>
                {startYear} - {endYear}
              </span>
            </div>
            <input
              type="range"
              min={startYear}
              max={endYear}
              value={currentYear}
              onChange={handleSliderChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-sm text-gray-600">
              <span>{startYear}</span>
              <span>{endYear}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="bg-white p-4 rounded-lg border">
        {isLoading && <p className="text-gray-500">Loading animation...</p>}
        <div ref={containerRef} style={{ display: isLoading ? "none" : "block" }} />
      </div>

      <div className="bg-white p-4 rounded-lg border space-y-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handlePlay}
            className={`px-4 py-2 rounded font-medium ${
              isPlaying
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-blue-500 text-white hover:bg-blue-600"
            }`}
          >
            {isPlaying ? "Stop" : "Play"} Animation
          </button>
          <span className="text-lg font-semibold">{currentYear}</span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Year Range</span>
            <span>
              {startYear} - {endYear}
            </span>
          </div>
          <input
            type="range"
            min={startYear}
            max={endYear}
            value={currentYear}
            onChange={handleSliderChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-sm text-gray-600">
            <span>{startYear}</span>
            <span>{endYear}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeatmapAnimation3D;
