"use client";

import React, { useEffect, useRef, useState } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from "recharts";
import type { CityWeatherData } from "@/lib/utils";
import { getTemperatureColor } from "@/lib/cities";

interface HeatmapProps {
  cities: CityWeatherData[];
}

export const WorldHeatmap: React.FC<HeatmapProps> = ({ cities }) => {
  const [selectedCity, setSelectedCity] = useState<CityWeatherData | null>(null);

  // Prepare data for scatter plot: lat, lon, current temp
  const data = cities.map((city) => ({
    ...city,
    x: city.lon,
    y: city.lat,
    temperature: city.currentTemp,
  }));

  const handleCityClick = (city: CityWeatherData) => {
    setSelectedCity(city);
  };

  return (
    <div className="w-full">
      <div className="flex gap-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-2">Global Temperature Distribution</h3>
          <div className="bg-white p-4 rounded-lg border">
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                onClick={(e: any) => {
                  if (e && e.activeTooltipIndex !== undefined && e.activeTooltipIndex !== null) {
                    handleCityClick(data[e.activeTooltipIndex]);
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="x"
                  name="Longitude"
                  type="number"
                  label={{ value: "Longitude", position: "insideBottomRight", offset: -10 }}
                />
                <YAxis
                  dataKey="y"
                  name="Latitude"
                  label={{ value: "Latitude", angle: -90, position: "insideLeft" }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  contentStyle={{ backgroundColor: "#f9f9f9", border: "1px solid #ccc" }}
                  formatter={(value: any, name: string | undefined) => {
                    if (name === "temperature") return [value, "Temperature (°C)"];
                    return value;
                  }}
                  labelFormatter={() => ""}
                />
                <Scatter name="Cities" data={data} fill="#8884d8">
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getTemperatureColor(entry.temperature)}
                      radius={selectedCity?.name === entry.name ? 8 : 5}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {selectedCity && (
          <div className="w-64 bg-white p-4 rounded-lg border">
            <h4 className="font-semibold text-lg mb-2">{selectedCity.name}</h4>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Country:</span> {selectedCity.country}
              </p>
              <p>
                <span className="font-medium">Region:</span> {selectedCity.region}
              </p>
              <p>
                <span className="font-medium">Coordinates:</span> {selectedCity.lat.toFixed(2)}°, {selectedCity.lon.toFixed(2)}°
              </p>
              <p>
                <span className="font-medium">Current:</span> {selectedCity.currentTemp}°C
              </p>
              <p>
                <span className="font-medium">Humidity:</span> {selectedCity.currentHumidity}%
              </p>
              <p>
                <span className="font-medium">Updated:</span> {new Date(selectedCity.lastUpdated).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Temperature scale legend */}
      <div className="mt-4 p-3 bg-gray-50 rounded flex justify-around items-center text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-600"></div>
          <span>{"<-20°C"}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-cyan-500"></div>
          <span>0-10°C</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-400"></div>
          <span>10-20°C</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-400"></div>
          <span>20-30°C</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-500"></div>
          <span>30-40°C</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-600"></div>
          <span>{">40°C"}</span>
        </div>
      </div>
    </div>
  );
};

export default WorldHeatmap;
