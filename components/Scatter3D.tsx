"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CityWeatherData } from "@/lib/utils";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from "recharts";

interface Scatter3DProps {
  cities: CityWeatherData[];
  selectedCity?: string;
  onCitySelect?: (cityName: string) => void;
}

export const Scatter3D: React.FC<Scatter3DProps> = ({ cities, selectedCity, onCitySelect }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [plotlyFailed, setPlotlyFailed] = useState(false);

  useEffect(() => {
    if (!containerRef.current || plotlyFailed) {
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
        
        if (!Plotly || !Plotly.newPlot) {
          throw new Error("Plotly not available");
        }

        const data = cities.map((city) => ({
          x: [city.lon],
          y: [city.lat],
          z: [city.currentTemp],
          mode: "markers",
          name: city.name,
          marker: {
            size: selectedCity === city.name ? 16 : 8,
            color:
              city.currentTemp > 30
                ? "#FF0000"
                : city.currentTemp > 20
                  ? "#FFD700"
                  : city.currentTemp > 10
                    ? "#90EE90"
                    : city.currentTemp > 0
                      ? "#00CED1"
                      : "#0000FF",
            opacity: selectedCity === city.name ? 1 : 0.7,
            line: {
              color: selectedCity === city.name ? "#000" : "transparent",
              width: selectedCity === city.name ? 2 : 0,
            },
          },
          text: city.name,
          hovertemplate: `<b>${city.name}</b><br>Lon: %{x:.2f}<br>Lat: %{y:.2f}<br>Temp: %{z:.1f}°C<extra></extra>`,
        }));

        const layout = {
          title: "3D Temperature Distribution by Location",
          scene: {
            xaxis: { title: "Longitude" },
            yaxis: { title: "Latitude" },
            zaxis: { title: "Temperature (°C)" },
            camera: {
              eye: { x: 1.2, y: 1.2, z: 1.2 },
            },
          },
          hovermode: "closest",
          height: 600,
        };

        try {
          Plotly.newPlot(containerRef.current!, data, layout, { responsive: true });

          if (containerRef.current) {
            (containerRef.current as any).on?.(
              "plotly_click",
              function (data: any) {
                if (data.points?.[0]) {
                  onCitySelect?.(data.points[0].name);
                }
              }
            );
          }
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
  }, [cities, selectedCity, onCitySelect, plotlyFailed]);

  // Fallback 2D chart when Plotly fails
  if (plotlyFailed) {
    return (
      <div className="w-full">
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-gray-600 mb-4">Showing 2D Temperature Distribution (3D view unavailable)</p>
          <div className="w-full h-96">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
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
                  formatter={(value: any) => value}
                  labelFormatter={() => ""}
                />
                <Scatter name="Cities" data={cities.map((c) => ({ x: c.lon, y: c.lat, name: c.name, temp: c.currentTemp }))}>
                  {cities.map((city, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={city.currentTemp > 30 ? "#FF0000" : city.currentTemp > 20 ? "#FFD700" : "#00CED1"}
                      onClick={() => onCitySelect?.(city.name)}
                      style={{ cursor: "pointer" }}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="bg-white p-4 rounded-lg border">
        {isLoading && <p className="text-gray-500">Loading 3D scatter plot...</p>}
        <div ref={containerRef} style={{ display: isLoading ? "none" : "block" }} />
      </div>
    </div>
  );
};

export default Scatter3D;
