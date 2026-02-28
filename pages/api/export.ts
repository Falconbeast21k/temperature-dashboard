import type { NextApiRequest, NextApiResponse } from "next";
import { getAllCities, getCityWeatherData } from "@/lib/cache";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { cities, format = "csv", start, end } = req.query;

    let cityList: string[] = [];
    if (cities && typeof cities === "string") {
      cityList = cities.split(",").map((c) => c.trim());
    } else {
      cityList = Object.keys(getAllCities());
    }

    if (cityList.length === 0) {
      return res.status(400).json({ success: false, error: "No cities specified" });
    }

    // Parse date range
    const startDate = start ? new Date(start as string) : new Date("2016-01-01");
    const endDate = end ? new Date(end as string) : new Date();

    if (format === "json") {
      // Export as JSON
      const data: Record<string, any> = {};

      cityList.forEach((cityName) => {
        const cityData = getCityWeatherData(cityName);
        if (cityData) {
          const filtered = {
            ...cityData,
            history: cityData.history.filter((record) => {
              const recordDate = new Date(record.date);
              return recordDate >= startDate && recordDate <= endDate;
            }),
          };
          data[cityName] = filtered;
        }
      });

      res.setHeader("Content-Type", "application/json");
      res.setHeader("Content-Disposition", `attachment; filename="temperature-data-${Date.now()}.json"`);
      res.status(200).send(JSON.stringify(data, null, 2));
    } else {
      // Export as CSV
      const rows: string[] = ["City,Country,Region,Date,Temperature,Humidity,Pressure,Feels_Like,Description"];

      cityList.forEach((cityName) => {
        const cityData = getCityWeatherData(cityName);
        if (cityData) {
          cityData.history.forEach((record) => {
            const recordDate = new Date(record.date);
            if (recordDate >= startDate && recordDate <= endDate) {
              const row = [
                `"${cityData.name}"`,
                `"${cityData.country}"`,
                `"${cityData.region}"`,
                record.date,
                record.temp,
                record.humidity || "",
                record.pressure || "",
                record.feelsLike || "",
                `"${record.description || ''}"`,
              ].join(",");
              rows.push(row);
            }
          });
        }
      });

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="temperature-data-${Date.now()}.csv"`);
      res.status(200).send(rows.join("\n"));
    }
  } catch (error) {
    console.error("Export API error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
