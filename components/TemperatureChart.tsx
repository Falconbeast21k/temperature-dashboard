"use client";

import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import type { CityWeatherData } from "@/lib/utils";

interface TemperatureChartProps {
  cityData1: CityWeatherData | null;
  cityData2?: CityWeatherData | null;
  startDate?: string;
  endDate?: string;
  chartType?: "line" | "bar" | "area";
  unit?: "C" | "F";
  predictions?: {
    dates: string[];
    predictions: number[];
    confidence: { upper: number[]; lower: number[] };
  };
}

const celsiusToFahrenheit = (celsius: number) => (celsius * 9) / 5 + 32;

export const TemperatureChart: React.FC<TemperatureChartProps> = ({
  cityData1,
  cityData2,
  startDate,
  endDate,
  chartType = "line",
  unit = "C",
  predictions,
}) => {
  const data = useMemo(() => {
    if (!cityData1) return [];

    const start = startDate ? new Date(startDate) : new Date("2016-01-01");
    const end = endDate ? new Date(endDate) : new Date();

    let filteredHistory1 = cityData1.history.filter((record) => {
      const recordDate = new Date(record.date);
      return recordDate >= start && recordDate <= end;
    });

    // Aggregate data by month for better visualization
    const monthlyData: Record<string, any> = {};

    filteredHistory1.forEach((record) => {
      const date = new Date(record.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          temps1: [],
          temps2: [],
        };
      }
      monthlyData[monthKey].temps1.push(unit === "F" ? celsiusToFahrenheit(record.temp) : record.temp);
    });

    // Add city 2 data if provided
    if (cityData2) {
      let filteredHistory2 = cityData2.history.filter((record) => {
        const recordDate = new Date(record.date);
        return recordDate >= start && recordDate <= end;
      });

      filteredHistory2.forEach((record) => {
        const date = new Date(record.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = {
            month: monthKey,
            temps1: [],
            temps2: [],
          };
        }
        monthlyData[monthKey].temps2.push(unit === "F" ? celsiusToFahrenheit(record.temp) : record.temp);
      });
    }

    // Calculate averages
    const chartData = Object.values(monthlyData)
      .map((entry) => ({
        month: entry.month,
        [cityData1.name]: entry.temps1.length > 0 ? Math.round((entry.temps1.reduce((a: number, b: number) => a + b, 0) / entry.temps1.length) * 10) / 10 : undefined,
        ...(cityData2 && {
          [cityData2.name]: entry.temps2.length > 0 ? Math.round((entry.temps2.reduce((a: number, b: number) => a + b, 0) / entry.temps2.length) * 10) / 10 : undefined,
        }),
      }))
      .sort((a, b) => a.month.localeCompare(b.month));

    // Add predictions if provided
    if (predictions) {
      predictions.dates.forEach((date, i) => {
        chartData.push({
          month: date,
          [cityData1.name]: Math.round(predictions.predictions[i] * 10) / 10,
          [`${cityData1.name} (Forecast)`]: Math.round(predictions.predictions[i] * 10) / 10,
        });
      });
    }

    return chartData;
  }, [cityData1, cityData2, startDate, endDate, unit, predictions]);

  if (!cityData1) {
    return <div className="p-4 text-gray-500">No data available</div>;
  }

  const ChartComponent = chartType === "bar" ? BarChart : chartType === "area" ? AreaChart : LineChart;
  const DataComponent = chartType === "bar" ? Bar : chartType === "area" ? Area : Line;

  const tempUnit = unit === "F" ? "°F" : "°C";

  return (
    <div className="w-full h-96">
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis
            label={{
              value: `Temperature (${tempUnit})`,
              angle: -90,
              position: "insideLeft",
            }}
          />
          <Tooltip
            formatter={(value: number | undefined) => value ? `${value}${tempUnit}` : "N/A"}
            labelFormatter={(label) => `Month: ${label}`}
          />
          <Legend />
          <DataComponent
            type="monotone"
            dataKey={cityData1.name}
            stroke="#8884d8"
            fill="#8884d8"
            strokeWidth={2}
          />
          {cityData2 && (
            <DataComponent
              type="monotone"
              dataKey={cityData2.name}
              stroke="#82ca9d"
              fill="#82ca9d"
              strokeWidth={2}
            />
          )}
          {predictions && (
            <DataComponent
              type="monotone"
              dataKey={`${cityData1.name} (Forecast)`}
              stroke="#ffc658"
              fill="none"
              strokeDasharray="5 5"
              strokeWidth={2}
            />
          )}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
};

export default TemperatureChart;
