"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { CityWeatherData } from "@/lib/utils";
import HeatmapAnimation3D from "@/components/HeatmapAnimation3D";
import AnimatedBarChart from "@/components/AnimatedBarChart";
import AnimatedLineChart from "@/components/AnimatedLineChart";
import AnimatedAreaChart from "@/components/AnimatedAreaChart";
import AnimatedScatter from "@/components/AnimatedScatter";

const WorldMapVisualization = dynamic(
  () => import("@/components/WorldMapVisualization"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-96 md:h-[600px] bg-slate-100 rounded-lg flex items-center justify-center">
        <p className="text-slate-600">Loading map...</p>
      </div>
    ),
  }
);

type VisualizationType = "3d-heatmap" | "bar" | "line" | "area" | "scatter" | "world-map";

export default function ExplorePage() {
  const [cities, setCities] = useState<CityWeatherData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [vizType, setVizType] = useState<VisualizationType>("3d-heatmap");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/weather");
        if (!res.ok) throw new Error("Fetch failed");
        const data = await res.json();

        if (data.success && data.data) {
          setCities(Object.values(data.data) as CityWeatherData[]);
        }
      } catch (error) {
        console.error("Error loading weather:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-white via-indigo-50 to-white shadow-lg border-b border-indigo-100">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                🌍 Explore - Animated 3D Heatmap
              </h1>
              <p className="text-slate-600 text-sm md:text-base mt-2 font-medium">Watch temperature trends evolve from 2016 to 2026</p>
            </div>
            <nav className="flex gap-2 md:gap-3 flex-wrap">
              <Link href="/" className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 font-semibold shadow-md transition-all">
                📊 Dashboard
              </Link>
              <Link href="/explore" className="px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:from-indigo-600 hover:to-indigo-700 font-semibold shadow-md transition-all">
                🔍 Explore
              </Link>
              <Link href="/compare" className="px-4 py-2.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 font-semibold shadow-md transition-all">
                🔄 Compare
              </Link>
              <Link href="/export" className="px-4 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 font-semibold shadow-md transition-all">
                📥 Export
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {isLoading ? (
          <div className="text-center py-16">
            <div className="inline-block mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600"></div>
            </div>
            <p className="text-lg text-slate-600 font-semibold">Loading animation...</p>
            <p className="text-sm text-slate-500 mt-2">Preparing 3D temperature visualization</p>
          </div>
        ) : cities.length === 0 ? (
          <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 p-8 rounded-xl text-center">
            <p className="text-red-800 font-bold text-lg">⚠️ No weather data available</p>
          </div>
        ) : (
          <>
            {/* Visualization Type Selector */}
            <div className="card-gradient p-6 rounded-xl shadow-lg mb-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4">📊 Choose Visualization Type</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
                <button
                  onClick={() => setVizType("3d-heatmap")}
                  className={`p-4 rounded-lg font-bold transition transform hover:scale-105 text-xs md:text-sm ${
                    vizType === "3d-heatmap"
                      ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg"
                      : "bg-gradient-to-r from-slate-100 to-slate-200 text-slate-800 hover:from-slate-200 hover:to-slate-300"
                  }`}
                >
                  🎯 3D Heatmap
                </button>
                <button
                  onClick={() => setVizType("bar")}
                  className={`p-4 rounded-lg font-bold transition transform hover:scale-105 text-xs md:text-sm ${
                    vizType === "bar"
                      ? "bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg"
                      : "bg-gradient-to-r from-slate-100 to-slate-200 text-slate-800 hover:from-slate-200 hover:to-slate-300"
                  }`}
                >
                  📊 Bar Chart
                </button>
                <button
                  onClick={() => setVizType("line")}
                  className={`p-4 rounded-lg font-bold transition transform hover:scale-105 text-xs md:text-sm ${
                    vizType === "line"
                      ? "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg"
                      : "bg-gradient-to-r from-slate-100 to-slate-200 text-slate-800 hover:from-slate-200 hover:to-slate-300"
                  }`}
                >
                  📈 Line Chart
                </button>
                <button
                  onClick={() => setVizType("area")}
                  className={`p-4 rounded-lg font-bold transition transform hover:scale-105 text-xs md:text-sm ${
                    vizType === "area"
                      ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg"
                      : "bg-gradient-to-r from-slate-100 to-slate-200 text-slate-800 hover:from-slate-200 hover:to-slate-300"
                  }`}
                >
                  🌊 Area Chart
                </button>
                <button
                  onClick={() => setVizType("scatter")}
                  className={`p-4 rounded-lg font-bold transition transform hover:scale-105 text-xs md:text-sm ${
                    vizType === "scatter"
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg"
                      : "bg-gradient-to-r from-slate-100 to-slate-200 text-slate-800 hover:from-slate-200 hover:to-slate-300"
                  }`}
                >
                  ⚡ Scatter Plot
                </button>
                <button
                  onClick={() => setVizType("world-map")}
                  className={`p-4 rounded-lg font-bold transition transform hover:scale-105 text-xs md:text-sm ${
                    vizType === "world-map"
                      ? "bg-gradient-to-r from-green-500 to-teal-600 text-white shadow-lg"
                      : "bg-gradient-to-r from-slate-100 to-slate-200 text-slate-800 hover:from-slate-200 hover:to-slate-300"
                  }`}
                >
                  🗺️ World Map
                </button>
              </div>
            </div>

            <div className="card-gradient p-8 rounded-xl shadow-lg space-y-6">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-lg border border-indigo-200">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">
                  {vizType === "3d-heatmap" && "🎯 3D Heatmap - Global Temperature Distribution"}
                  {vizType === "bar" && "📊 Bar Chart - Top 15 Cities by Temperature"}
                  {vizType === "line" && "📈 Line Chart - Monthly Global Average"}
                  {vizType === "area" && "🌊 Area Chart - Regional Temperature Distribution"}
                  {vizType === "scatter" && "⚡ Scatter Plot - Temperature vs Humidity"}
                  {vizType === "world-map" && "🗺️ World Map - Geographic Temperature Data"}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">▶️</span>
                    <div>
                      <p className="font-semibold text-slate-800">Play Animation</p>
                      <p className="text-sm text-slate-600">Watch temperature evolution over 10 years</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">📊</span>
                    <div>
                      <p className="font-semibold text-slate-800">Use Slider</p>
                      <p className="text-sm text-slate-600">Navigate to any specific year</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">🎯</span>
                    <div>
                      <p className="font-semibold text-slate-800">Hover Over Points</p>
                      <p className="text-sm text-slate-600">See details for each data point</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">🔄</span>
                    <div>
                      <p className="font-semibold text-slate-800">Switch Types</p>
                      <p className="text-sm text-slate-600">Choose different visualization styles</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Render chosen visualization */}
              {vizType === "3d-heatmap" && <HeatmapAnimation3D cities={cities} startYear={2016} endYear={2026} />}
              {vizType === "bar" && <AnimatedBarChart cities={cities} startYear={2016} endYear={2026} />}
              {vizType === "line" && <AnimatedLineChart cities={cities} startYear={2016} endYear={2026} />}
              {vizType === "area" && <AnimatedAreaChart cities={cities} startYear={2016} endYear={2026} />}
              {vizType === "scatter" && <AnimatedScatter cities={cities} startYear={2016} endYear={2026} />}
              {vizType === "world-map" && <WorldMapVisualization cities={cities} />}
            </div>

            {/* Info Section */}
            <div className="mt-8 card-gradient p-8 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">📚 Visualization Guide</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-lg border border-indigo-200">
                  <p className="font-bold text-slate-900 mb-2">🎯 3D Heatmap</p>
                  <p className="text-sm text-slate-700">Interactive 3D visualization showing spatial temperature distribution across all global cities. Rotate and zoom to explore.</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-lg border border-blue-200">
                  <p className="font-bold text-slate-900 mb-2">📊 Bar Chart</p>
                  <p className="text-sm text-slate-700">Animated bar chart showing the top 15 warmest cities for each year. Watch rankings shift over the decade.</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200">
                  <p className="font-bold text-slate-900 mb-2">📈 Line Chart</p>
                  <p className="text-sm text-slate-700">Monthly global average temperature trend. See the seasonal patterns and overall warming trajectory.</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
                  <p className="font-bold text-slate-900 mb-2">🌊 Area Chart</p>
                  <p className="text-sm text-slate-700">Regional temperature distribution stacked by continent. See how temperatures vary across different regions.</p>
                </div>
                <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-4 rounded-lg border border-cyan-200">
                  <p className="font-bold text-slate-900 mb-2">⚡ Scatter Plot</p>
                  <p className="text-sm text-slate-700">Temperature vs Humidity correlation. Discover relationships between temperature and humidity levels.</p>
                </div>
                <div className="bg-gradient-to-br from-teal-50 to-green-50 p-4 rounded-lg border border-teal-200">
                  <p className="font-bold text-slate-900 mb-2">🗺️ World Map</p>
                  <p className="text-sm text-slate-700">Interactive geographic map showing all 170+ cities with temperature data. Click markers for detailed city information.</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white py-12 mt-16 border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-2">🌍 Temperature Dashboard</h3>
              <p className="text-slate-300 text-sm">Real-time global temperature tracking with 10-year historical data and AI-powered predictions.</p>
            </div>
            <div>
              <h4 className="font-bold mb-3">Visualization Types</h4>
              <ul className="text-slate-300 text-sm space-y-1">
                <li>✓ 3D Animated Heatmap</li>
                <li>✓ Interactive Charts</li>
                <li>✓ Global Distribution Maps</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-3">Data Span</h4>
              <p className="text-slate-300 text-sm">2016 - 2026 (10 years)</p>
            </div>
          </div>
          <div className="border-t border-slate-700 pt-8 text-center">
            <p className="text-slate-300">© 2026 Global Temperature Dashboard. Built with Next.js & React.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
