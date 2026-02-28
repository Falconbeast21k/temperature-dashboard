"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CityWeatherData } from "@/lib/utils";
import ComparisonPanel from "@/components/ComparisonPanel";

export default function ComparePage() {
  const [cities, setCities] = useState<CityWeatherData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-white via-purple-50 to-white shadow-lg border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent">
                🔄 Compare Cities
              </h1>
              <p className="text-slate-600 text-sm md:text-base mt-2 font-medium">Analyze and compare temperature patterns across locations</p>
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
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-600"></div>
            </div>
            <p className="text-lg text-slate-600 font-semibold">Loading cities...</p>
            <p className="text-sm text-slate-500 mt-2">Preparing comparison data from {cities.length} locations</p>
          </div>
        ) : cities.length === 0 ? (
          <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 p-8 rounded-xl text-center">
            <p className="text-red-800 font-bold text-lg">⚠️ No weather data available</p>
          </div>
        ) : (
          <div className="card-gradient p-8 rounded-xl shadow-lg">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">📊 Multi-City Comparison Tool</h2>
              <p className="text-slate-600">Select up to 5 cities to compare their temperature statistics and trends</p>
            </div>
            <ComparisonPanel allCities={cities} maxComparisons={5} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white py-12 mt-16 border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-2">🌍 Temperature Dashboard</h3>
              <p className="text-slate-300 text-sm">Compare temperature patterns across cities worldwide with detailed analytics.</p>
            </div>
            <div>
              <h4 className="font-bold mb-3">Comparison Features</h4>
              <ul className="text-slate-300 text-sm space-y-1">
                <li>✓ Side-by-side analysis</li>
                <li>✓ Statistical comparison</li>
                <li>✓ Trend visualization</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-3">Max Cities</h4>
              <p className="text-slate-300 text-sm">Compare up to 5 cities</p>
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
