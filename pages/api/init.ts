import type { NextApiRequest, NextApiResponse } from "next";
import { getAllCities, updateCityWeatherData } from "@/lib/cache";
import { CITIES } from "@/lib/cities";
import { generateMockHistoricalData } from "@/lib/mockData";

type ResponseData = {
  success: boolean;
  message?: string;
  citiesInitialized?: number;
  error?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse<ResponseData>) {
  try {
    // Check if data already exists
    const existingCities = getAllCities();
    const citiesWithData = Object.values(existingCities).filter((city) => city.history.length > 0);

    if (citiesWithData.length > 0) {
      return res.status(200).json({
        success: true,
        message: `Weather data already initialized for ${citiesWithData.length} cities`,
        citiesInitialized: citiesWithData.length,
      });
    }

    // Initialize all cities with mock data
    console.log("Initializing weather data for all cities...");

    for (const city of CITIES) {
      try {
        // Generate realistic mock data
        const mockTemps = generateMockHistoricalData(15 + Math.random() * 20, 3650);

        updateCityWeatherData(city.name, {
          name: city.name,
          lat: city.lat,
          lon: city.lon,
          country: city.country,
          region: city.region,
          currentTemp: mockTemps[mockTemps.length - 1]?.temp || 20,
          currentHumidity: Math.round(Math.random() * 50 + 30),
          history: mockTemps,
          lastUpdated: new Date().toISOString(),
        });
      } catch (error) {
        console.error(`Error initializing ${city.name}:`, error);
      }
    }

    const initialized = getAllCities();
    const count = Object.values(initialized).filter((c) => c.history.length > 0).length;

    res.status(200).json({
      success: true,
      message: `Successfully initialized ${count} cities`,
      citiesInitialized: count,
    });
  } catch (error) {
    console.error("Init API error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
