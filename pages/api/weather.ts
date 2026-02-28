import type { NextApiRequest, NextApiResponse } from "next";
import { getAllCities, getCityWeatherData } from "@/lib/cache";
import type { CityWeatherData } from "@/lib/utils";

type ResponseData = {
  success: boolean;
  data?: any;
  error?: string;
};

export default function handler(req: NextApiRequest, res: NextApiResponse<ResponseData>) {
  try {
    const { city, format } = req.query;

    if (city && typeof city === "string") {
      // Get specific city
      const cityData = getCityWeatherData(city);

      if (!cityData) {
        return res.status(404).json({ success: false, error: "City not found" });
      }

      // Apply date range filter if provided
      let filteredData = cityData;
      if (req.query.start || req.query.end) {
        const start = req.query.start ? new Date(req.query.start as string) : new Date("2016-01-01");
        const end = req.query.end ? new Date(req.query.end as string) : new Date();

        filteredData = {
          ...cityData,
          history: cityData.history.filter((record) => {
            const recordDate = new Date(record.date);
            return recordDate >= start && recordDate <= end;
          }),
        };
      }

      return res.status(200).json({ success: true, data: filteredData });
    }

    // Get all cities
    const allData = getAllCities();

    if (format === "summary") {
      // Return summary without full history
      const summary: Record<string, Omit<CityWeatherData, "history"> & { recordCount: number }> = {};

      Object.entries(allData).forEach(([key, cityData]) => {
        const { history, ...rest } = cityData;
        summary[key] = { ...rest, recordCount: history.length };
      });

      return res.status(200).json({ success: true, data: summary });
    }

    return res.status(200).json({ success: true, data: allData });
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
