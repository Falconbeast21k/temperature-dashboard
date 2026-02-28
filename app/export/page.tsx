"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CityWeatherData } from "@/lib/utils";

export default function ExportPage() {
  const [cities, setCities] = useState<CityWeatherData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [format, setFormat] = useState<"csv" | "json">("csv");
  const [startDate, setStartDate] = useState("2016-01-01");
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/weather?format=summary");
        if (!res.ok) throw new Error("Fetch failed");
        const data = await res.json();

        if (data.success && data.data) {
          const citiesList = Object.values(data.data) as CityWeatherData[];
          setCities(citiesList);
          setSelectedCities(citiesList.slice(0, 5).map((c) => c.name));
        }
      } catch (error) {
        console.error("Error loading weather:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const toggleCity = (cityName: string) => {
    setSelectedCities((prev) =>
      prev.includes(cityName) ? prev.filter((c) => c !== cityName) : [...prev, cityName]
    );
  };

  const handleExport = async () => {
    if (selectedCities.length === 0) {
      alert("Please select at least one city");
      return;
    }

    setIsExporting(true);
    try {
      const params = new URLSearchParams({
        cities: selectedCities.join(","),
        format,
        start: startDate,
        end: endDate,
      });

      const res = await fetch(`/api/export?${params}`);
      if (!res.ok) throw new Error("Export failed");

      const contentType = res.headers.get("content-type");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;

      const ext = format === "json" ? ".json" : ".csv";
      a.download = `temperature-data-${Date.now()}${ext}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export error:", error);
      alert("Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-white via-green-50 to-white shadow-lg border-b border-green-100">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
                📥 Export Data
              </h1>
              <p className="text-slate-600 text-sm md:text-base mt-2 font-medium">Download temperature data as CSV or JSON</p>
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
      <main className="max-w-4xl mx-auto px-4 py-12">
        {isLoading ? (
          <div className="text-center py-16">
            <div className="inline-block mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-200 border-t-green-600"></div>
            </div>
            <p className="text-lg text-slate-600 font-semibold">Loading cities...</p>
            <p className="text-sm text-slate-500 mt-2">Preparing data export from {cities.length} locations</p>
          </div>
        ) : (
          <div className="card-gradient p-8 rounded-xl shadow-lg space-y-8">
            {/* Format Selection */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-lg border border-blue-200">
              <h2 className="text-2xl font-bold mb-4 text-slate-800">📋 Export Format</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center gap-3 cursor-pointer p-4 bg-white rounded-lg border-2 transition hover:border-blue-400 hover:shadow-md"
                  style={{borderColor: format === "csv" ? "#3b82f6" : "#e5e7eb"}}>
                  <input
                    type="radio"
                    name="format"
                    value="csv"
                    checked={format === "csv"}
                    onChange={(e) => setFormat(e.target.value as "csv")}
                    className="w-5 h-5 cursor-pointer"
                  />
                  <div>
                    <p className="font-bold text-slate-900">📊 CSV</p>
                    <p className="text-xs text-slate-600">Excel, Google Sheets</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 cursor-pointer p-4 bg-white rounded-lg border-2 transition hover:border-blue-400 hover:shadow-md"
                  style={{borderColor: format === "json" ? "#3b82f6" : "#e5e7eb"}}>
                  <input
                    type="radio"
                    name="format"
                    value="json"
                    checked={format === "json"}
                    onChange={(e) => setFormat(e.target.value as "json")}
                    className="w-5 h-5 cursor-pointer"
                  />
                  <div>
                    <p className="font-bold text-slate-900">{ "{}"} JSON</p>
                    <p className="text-xs text-slate-600">APIs, Programs, Databases</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Date Range Selection */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-lg border border-purple-200">
              <h2 className="text-2xl font-bold mb-4 text-slate-800">📅 Date Range</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">📍 Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-purple-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">📍 End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-purple-500 font-medium"
                  />
                </div>
              </div>
            </div>

            {/* City Selection */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200">
              <h2 className="text-2xl font-bold mb-4 text-slate-800">
                🌐 Select Cities <span className="text-green-600">({selectedCities.length}/{cities.length})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto p-4 bg-white rounded-lg border border-green-100">
                {cities.map((city) => (
                  <label key={city.name} className="flex items-center gap-3 cursor-pointer p-3 hover:bg-green-50 rounded-lg transition">
                    <input
                      type="checkbox"
                      checked={selectedCities.includes(city.name)}
                      onChange={() => toggleCity(city.name)}
                      className="w-5 h-5 cursor-pointer rounded"
                    />
                    <span className="text-sm font-medium text-slate-800">
                      {city.name} <span className="text-slate-500">({city.country})</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Export Button */}
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={handleExport}
                disabled={isExporting || selectedCities.length === 0}
                className={`flex-1 min-w-48 py-3.5 rounded-lg font-bold text-white transition shadow-lg ${
                  isExporting || selectedCities.length === 0
                    ? "bg-gradient-to-r from-slate-400 to-slate-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transform hover:scale-105"
                }`}
              >
                {isExporting ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Exporting...
                  </span>
                ) : (
                  `📥 Download ${format.toUpperCase()}`
                )}
              </button>
              <button
                onClick={() => setSelectedCities(cities.map((c) => c.name))}
                className="px-6 py-3.5 bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-300 rounded-lg font-bold text-blue-700 hover:from-blue-100 hover:to-blue-200 transition shadow-md"
              >
                ✓ Select All
              </button>
              <button
                onClick={() => setSelectedCities([])}
                className="px-6 py-3.5 bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 rounded-lg font-bold text-red-700 hover:from-red-100 hover:to-red-200 transition shadow-md"
              >
                ✕ Clear All
              </button>
            </div>

            {/* Info */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border-l-4 border-indigo-500 p-6 rounded-lg">
              <p className="font-bold text-slate-900 mb-3 text-lg">ℹ️ Export Information</p>
              <ul className="space-y-2 text-sm text-slate-800">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span><span className="font-semibold">CSV</span>: City, Country, Region, Date, Temperature, Humidity, Pressure, Feels Like, Description</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span><span className="font-semibold">JSON</span>: All historical records with complete metadata for each city</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Both formats compatible with <span className="font-semibold">Python, R, Pandas, Excel, Power BI, Tableau</span></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>File naming: <code className="bg-slate-200 px-2 py-1 rounded text-xs font-mono">temperature-data-[timestamp].[csv|json]</code></span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white py-12 mt-16 border-t border-slate-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-2">🌍 Temperature Dashboard</h3>
              <p className="text-slate-300 text-sm">Export global temperature data in your preferred format.</p>
            </div>
            <div>
              <h4 className="font-bold mb-3">Supported Formats</h4>
              <ul className="text-slate-300 text-sm space-y-1">
                <li>✓ CSV Files</li>
                <li>✓ JSON Files</li>
                <li>✓ Date Filtering</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-3">Data Coverage</h4>
              <p className="text-slate-300 text-sm">40+ Global Cities, 2016-2026</p>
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
