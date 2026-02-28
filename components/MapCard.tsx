"use client";

import React, { useState, useRef, useEffect } from "react";
import type { CityWeatherData } from "@/lib/utils";

interface MapCardProps {
  cities: CityWeatherData[];
  onCitySelect: (cityName: string) => void;
}

export const MapCard: React.FC<MapCardProps> = ({ cities, onCitySelect }) => {
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; city: CityWeatherData } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const latToY = (lat: number, height: number) => {
    const merc = Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI;
    return (height / 2) * (1 - merc);
  };

  const lonToX = (lon: number, width: number) => {
    return ((lon + 180) / 360) * width;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.fillStyle = "#f0f9ff";
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 0.5;
    for (let i = -180; i <= 180; i += 30) {
      const x = lonToX(i, width);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let i = -90; i <= 90; i += 30) {
      const y = latToY(i, height);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw equator and prime meridian
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lonToX(0, width), 0);
    ctx.lineTo(lonToX(0, width), height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, latToY(0, height));
    ctx.lineTo(width, latToY(0, height));
    ctx.stroke();

    // Draw city points
    cities.forEach((city) => {
      const x = lonToX(city.lon, width);
      const y = latToY(city.lat, height);

      const isHovered = hoveredCity === city.name;
      const radius = isHovered ? 8 : 5;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

      if (city.currentTemp > 25) {
        gradient.addColorStop(0, "#ff6b6b");
        gradient.addColorStop(1, "#ff4444");
      } else if (city.currentTemp > 15) {
        gradient.addColorStop(0, "#ffd93d");
        gradient.addColorStop(1, "#ffb700");
      } else {
        gradient.addColorStop(0, "#4dabf7");
        gradient.addColorStop(1, "#1971c2");
      }

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      if (isHovered) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }, [cities, hoveredCity]);

  const handleCanvasHover = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let found: CityWeatherData | null = null;

    for (const city of cities) {
      const cx = lonToX(city.lon, canvas.width);
      const cy = latToY(city.lat, canvas.height);
      const distance = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);

      if (distance < 10) {
        found = city;
        break;
      }
    }

    if (found) {
      setHoveredCity(found.name);
      setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top, city: found });
    } else {
      setHoveredCity(null);
      setTooltip(null);
    }
  };

  const handleCanvasTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !e.touches[0]) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;

    let found: CityWeatherData | null = null;

    for (const city of cities) {
      const cx = lonToX(city.lon, canvas.width);
      const cy = latToY(city.lat, canvas.height);
      const distance = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);

      if (distance < 15) {
        found = city;
        break;
      }
    }

    if (found) {
      setHoveredCity(found.name);
      setTooltip({ x, y, city: found });
    } else {
      setHoveredCity(null);
      setTooltip(null);
    }
  };

  return (
    <div className="w-full">
      <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">🗺️ Global City Locations</h2>
      <p className="text-slate-600 mb-4 sm:mb-6 text-xs sm:text-sm">Hover over pinpoints to see city data • {cities.length} cities tracked</p>

      <div className="relative bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border-2 border-blue-200 overflow-hidden w-full">
        <canvas
          ref={canvasRef}
          width={1000}
          height={500}
          onMouseMove={handleCanvasHover}
          onMouseLeave={() => {
            setHoveredCity(null);
            setTooltip(null);
          }}
          onTouchMove={handleCanvasTouchMove}
          onTouchEnd={() => {
            setHoveredCity(null);
            setTooltip(null);
          }}
          className="w-full h-auto cursor-pointer touch-none"
          style={{ maxHeight: "500px", minHeight: "250px" }}
        />

        {tooltip && (
          <div
            className="absolute bg-gradient-to-r from-slate-900 to-slate-800 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-xl pointer-events-none z-10 text-xs sm:text-sm"
            style={{
              left: `${Math.min(tooltip.x + 10, 300)}px`,
              top: `${Math.min(tooltip.y + 10, 300)}px`,
            }}
          >
            <p className="font-bold text-sm sm:text-base">{tooltip.city.name}</p>
            <p className="text-xs text-blue-200">{tooltip.city.country}</p>
            <p className="text-sm sm:text-base font-semibold mt-1">
              <span className={tooltip.city.currentTemp > 25 ? "text-red-400" : tooltip.city.currentTemp > 15 ? "text-yellow-300" : "text-cyan-300"}>
                {tooltip.city.currentTemp}°C
              </span>
            </p>
            <p className="text-xs text-slate-300 mt-1">💧 {tooltip.city.currentHumidity}%</p>
          </div>
        )}
      </div>

      <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <p className="text-sm text-slate-700">
          <span className="font-bold">🌡️ Color Scale:</span> <span className="text-red-600">🔴 Hot (&gt;25°C)</span> •{" "}
          <span className="text-yellow-600">🟡 Warm (15-25°C)</span> • <span className="text-blue-600">🔵 Cool (&lt;15°C)</span>
        </p>
      </div>
    </div>
  );
};

export default MapCard;
