"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { CityWeatherData } from "@/lib/utils";
import LocationCard from "@/components/LocationCard";
import WorldHeatmap from "@/components/WorldHeatmap";
import Scatter3D from "@/components/Scatter3D";
import TemperatureChart from "@/components/TemperatureChart";
import MapCard from "@/components/MapCard";
import CityGlossary from "@/components/CityGlossary";
import CityDetailModal from "@/components/CityDetailModal";

const WorldMapVisualization = dynamic(
  () => import("@/components/WorldMapVisualization"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-96 sm:h-[500px] md:h-[600px] bg-slate-200 rounded-lg flex items-center justify-center">
        <p className="text-slate-600 font-medium">Loading interactive map...</p>
      </div>
    ),
  }
);

export default function Home() {
  const [cities, setCities] = useState<CityWeatherData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCityForModal, setSelectedCityForModal] = useState<CityWeatherData | null>(null);

  useEffect(() => {
    // Initialize weather data
    const initializeData = async () => {
      try {
        const res = await fetch("/api/init");
        if (!res.ok) throw new Error("Init failed");
      } catch (error) {
        console.error("Error initializing:", error);
      }

      // Fetch weather data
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

    initializeData();
  }, []);

  const selectedCityData = cities.find((c) => c.name === selectedCity);

  const handleCityGlossaryClick = (cityName: string) => {
    const cityData = cities.find((c) => c.name === cityName);
    if (cityData) {
      setSelectedCityForModal(cityData);
      setModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 shadow-xl border-b-4 border-blue-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white drop-shadow-lg">
                🌍 Temperature Dashboard
              </h1>
              <p className="text-blue-100 text-xs sm:text-sm md:text-base mt-1 sm:mt-2 font-semibold drop-shadow">Real-time data with 10-year historical analysis</p>
            </div>
            <nav className="flex flex-wrap gap-2 sm:gap-3 w-full sm:w-auto">
              <Link href="/" className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white text-blue-700 rounded-lg hover:bg-blue-50 font-bold shadow-md transition text-xs sm:text-sm active:scale-95 min-h-[44px] flex items-center justify-center border-2 border-blue-700">
                📊 Dashboard
              </Link>
              <Link href="/explore" className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white text-indigo-700 rounded-lg hover:bg-indigo-50 font-bold shadow-md transition text-xs sm:text-sm active:scale-95 min-h-[44px] flex items-center justify-center border-2 border-indigo-700">
                🔍 Explore
              </Link>
              <Link href="/compare" className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white text-purple-700 rounded-lg hover:bg-purple-50 font-bold shadow-md transition text-xs sm:text-sm active:scale-95 min-h-[44px] flex items-center justify-center border-2 border-purple-700">
                🔄 Compare
              </Link>
              <Link href="/export" className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white text-green-700 rounded-lg hover:bg-green-50 font-bold shadow-md transition text-xs sm:text-sm active:scale-95 min-h-[44px] flex items-center justify-center border-2 border-green-700">
                📥 Export
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-8 md:py-12 space-y-4 sm:space-y-6 md:space-y-8">
        {isLoading ? (
          <div className="text-center py-12 sm:py-16">
            <div className="inline-block mb-4">
              <div className="animate-spin rounded-full h-12 sm:h-16 w-12 sm:w-16 border-4 border-blue-200 border-t-blue-600"></div>
            </div>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 font-semibold">Loading weather data...</p>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">Initializing 170+ cities from around the world</p>
          </div>
        ) : cities.length === 0 ? (
          <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 p-6 sm:p-8 rounded-xl text-center">
            <p className="text-red-800 font-bold text-lg">⚠️ No weather data available</p>
            <p className="text-red-700 text-sm mt-2">Please configure API key in .env.local</p>
          </div>
        ) : (
          <>
            {/* Overview Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-xl hover:shadow-2xl transition-shadow border-2 border-blue-900">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-blue-100 text-xs sm:text-sm font-bold mb-2">🌐 Total Cities</p>
                    <p className="text-2xl sm:text-4xl font-bold text-white">{cities.length}</p>
                  </div>
                  <div className="text-4xl sm:text-5xl opacity-30 flex-shrink-0">🌍</div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-600 to-red-700 text-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-xl hover:shadow-2xl transition-shadow border-2 border-red-900">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-red-100 text-xs sm:text-sm font-bold mb-2">🔥 Warmest</p>
                    <p className="text-2xl sm:text-4xl font-bold text-white">{Math.max(...cities.map((c) => c.currentTemp)).toFixed(0)}°</p>
                  </div>
                  <div className="text-4xl sm:text-5xl opacity-30 flex-shrink-0">🌡️</div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-cyan-600 to-blue-700 text-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-xl hover:shadow-2xl transition-shadow border-2 border-cyan-900">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-cyan-100 text-xs sm:text-sm font-bold mb-2">❄️ Coldest</p>
                    <p className="text-2xl sm:text-4xl font-bold text-white">{Math.min(...cities.map((c) => c.currentTemp)).toFixed(0)}°</p>
                  </div>
                  <div className="text-4xl sm:text-5xl opacity-30 flex-shrink-0">🧊</div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-600 to-pink-700 text-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-xl hover:shadow-2xl transition-shadow border-2 border-purple-900">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-purple-100 text-xs sm:text-sm font-bold mb-2">📈 Average</p>
                    <p className="text-2xl sm:text-4xl font-bold text-white">
                      {(cities.reduce((sum, c) => sum + c.currentTemp, 0) / cities.length).toFixed(1)}°
                    </p>
                  </div>
                  <div className="text-4xl sm:text-5xl opacity-20 flex-shrink-0">📊</div>
                </div>
              </div>
            </div>

            {/* World Heatmap */}
            <div className="card-gradient p-5 sm:p-6 md:p-8 rounded-lg sm:rounded-xl shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-slate-800">🗺️ Global Temperature Distribution</h2>
              <p className="text-slate-600 mb-4 sm:mb-6 text-xs sm:text-sm">Interactive map showing current temperature across all cities</p>
              <WorldMapVisualization cities={cities} onCitySelect={handleCityGlossaryClick} />
            </div>

            {/* Temperature Heatmap */}
            <div className="card-gradient p-5 sm:p-6 md:p-8 rounded-lg sm:rounded-xl shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-slate-800">🔥 Regional Heatmap Analysis</h2>
              <p className="text-slate-600 mb-4 sm:mb-6 text-xs sm:text-sm">Temperature intensity by region</p>
              <WorldHeatmap cities={cities} />
            </div>

            {/* 3D Scatter Plot */}
            <div className="card-gradient p-5 sm:p-6 md:p-8 rounded-lg sm:rounded-xl shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-slate-800">📊 3D Temperature by Location</h2>
              <p className="text-slate-600 mb-4 sm:mb-6 text-xs sm:text-sm">Click on points to see detailed city information</p>
              <Scatter3D cities={cities} onCitySelect={setSelectedCity} selectedCity={selectedCity} />
            </div>

            {/* World Map with Pinpoints */}
            <div className="card-gradient p-5 sm:p-6 md:p-8 rounded-lg sm:rounded-xl shadow-lg">
              <MapCard cities={cities} onCitySelect={handleCityGlossaryClick} />
            </div>

            {/* Temperature Chart for Selected City */}
            {selectedCityData && (
              <div className="card-gradient p-5 sm:p-6 md:p-8 rounded-lg sm:rounded-xl shadow-lg">
                <h2 className="text-xl sm:text-2xl font-bold mb-2 text-slate-800">📈 {selectedCityData.name} - Historical Trends</h2>
                <p className="text-slate-600 mb-4 sm:mb-6 text-xs sm:text-sm">10-year temperature history and analysis</p>
                <TemperatureChart cityData1={selectedCityData} chartType="area" />
              </div>
            )}

            {/* Featured Cities */}
            <div className="card-gradient p-6 sm:p-8 rounded-lg sm:rounded-xl shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-slate-800">⭐ Featured Cities Worldwide</h2>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                {cities.slice(0, 8).map((city) => (
                  <LocationCard
                    key={city.name}
                    city={city}
                    onSelect={setSelectedCity}
                    isSelected={selectedCity === city.name}
                  />
                ))}
              </div>
            </div>

            {/* City Glossary */}
            <div className="card-gradient p-5 sm:p-6 md:p-8 rounded-lg sm:rounded-xl shadow-lg">
              <CityGlossary cities={cities} onCityClick={handleCityGlossaryClick} />
            </div>
          </>
        )}
      </main>

      {/* City Detail Modal */}
      <CityDetailModal city={selectedCityForModal} isOpen={modalOpen} onClose={() => setModalOpen(false)} />

      {/* Footer */}
      <footer className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white py-8 sm:py-12 mt-12 sm:mt-16 border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 mb-6 sm:mb-8">
            <div>
              <h3 className="font-bold text-lg mb-3 sm:mb-4">🌍 Temperature Dashboard</h3>
              <p className="text-slate-300 text-xs sm:text-sm">Real-time global temperature tracking with 10-year historical data and AI-powered predictions.</p>
            </div>
            <div>
              <h4 className="font-bold mb-2 sm:mb-3 text-sm sm:text-base">Features</h4>
              <ul className="text-slate-300 text-xs sm:text-sm space-y-1 sm:space-y-2">
                <li>✓ 170+ Global Cities</li>
                <li>✓ 10-Year History</li>
                <li>✓ Predictive Analytics</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-2 sm:mb-3 text-sm sm:text-base">Data Range</h4>
              <p className="text-slate-300 text-xs sm:text-sm">2016 - 2026</p>
            </div>
          </div>
          <div className="border-t border-slate-700 pt-6 sm:pt-8 text-center">
            <p className="text-slate-300 text-xs sm:text-sm">© 2026 Global Temperature Dashboard. Built with Next.js & React.</p>
            <p className="text-slate-500 text-xs sm:text-sm mt-2">Optimized for all devices • Mobile-first design</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
