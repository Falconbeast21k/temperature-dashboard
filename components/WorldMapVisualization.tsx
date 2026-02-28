"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { CityWeatherData } from "@/lib/utils";

interface WorldMapVisualizationProps {
  cities: CityWeatherData[];
  onCitySelect?: (cityName: string) => void;
}

// Custom icon factory for temperature-based colors
const createTemperatureIcon = (temp: number) => {
  let color = "#3b82f6"; // Blue for cold

  if (temp > 25) {
    color = "#ef4444"; // Red for hot
  } else if (temp > 15) {
    color = "#f59e0b"; // Amber for warm
  }

  return L.divIcon({
    className: "custom-city-marker",
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 3px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: bold;
        color: white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        cursor: pointer;
        transition: all 0.2s;
      ">
        ${Math.round(temp)}°
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

export const WorldMapVisualization: React.FC<WorldMapVisualizationProps> = ({
  cities,
  onCitySelect,
}) => {
  return (
    <div className="relative w-full h-96 sm:h-[500px] md:h-[600px] rounded-lg overflow-hidden border-2 border-blue-200 shadow-lg bg-slate-50">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        style={{ width: "100%", height: "100%", zIndex: 1 }}
        scrollWheelZoom={true}
        dragging={true}
        keyboard={true}
      >
        {/* OpenStreetMap Tile Layer */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* City Markers */}
        {cities.map((city) => (
          <Marker
            key={city.name}
            position={[city.lat, city.lon]}
            icon={createTemperatureIcon(city.currentTemp)}
            eventHandlers={{
              click: () => onCitySelect?.(city.name),
            }}
          >
            <Popup closeButton={true} className="city-popup">
              <div className="min-w-[200px] text-sm">
                <div className="font-bold text-blue-700 text-base mb-2">{city.name}</div>
                <div className="text-slate-600 text-xs mb-3">{city.country}</div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-red-50 p-2 rounded">
                    <span className="text-xs text-slate-600">Current</span>
                    <p className="font-bold text-red-600">{city.currentTemp}°C</p>
                  </div>
                  <div className="bg-blue-50 p-2 rounded">
                    <span className="text-xs text-slate-600">Avg</span>
                    <p className="font-bold text-blue-600">{city.averageTemp?.toFixed(1)}°C</p>
                  </div>
                  <div className="bg-purple-50 p-2 rounded">
                    <span className="text-xs text-slate-600">Max</span>
                    <p className="font-bold text-purple-600">{city.maxTemp}°C</p>
                  </div>
                  <div className="bg-cyan-50 p-2 rounded">
                    <span className="text-xs text-slate-600">Min</span>
                    <p className="font-bold text-cyan-600">{city.minTemp}°C</p>
                  </div>
                </div>

                <div className="flex gap-2 text-xs">
                  <span>💧 {city.currentHumidity}%</span>
                  <span>
                    {city.trend === "up" ? "📈" : city.trend === "down" ? "📉" : "➡️"}
                  </span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white p-3 sm:p-4 rounded-lg shadow-lg border border-slate-200 z-50 text-xs sm:text-sm pointer-events-auto">
        <p className="font-bold text-slate-700 mb-2">🌡️ Temperature Scale</p>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded-full border-2 border-white"
              style={{ backgroundColor: "#ef4444" }}
            ></div>
            <span>Hot (&gt;25°C)</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded-full border-2 border-white"
              style={{ backgroundColor: "#f59e0b" }}
            ></div>
            <span>Warm (15-25°C)</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded-full border-2 border-white"
              style={{ backgroundColor: "#3b82f6" }}
            ></div>
            <span>Cool (&lt;15°C)</span>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="absolute top-4 right-4 bg-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-lg border border-slate-200 z-50 text-xs sm:text-sm max-w-xs sm:max-w-sm pointer-events-auto">
        <p className="font-bold text-slate-700 mb-1">💡 Interactive Map</p>
        <p className="text-slate-600">Click on any city marker to view detailed information. Scroll to zoom, drag to explore.</p>
      </div>
    </div>
  );
};

export default WorldMapVisualization;
