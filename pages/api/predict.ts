import type { NextApiRequest, NextApiResponse } from "next";
import { getCityWeatherData } from "@/lib/cache";
import { linearRegression, predictTemperature, analyzeSeasonality } from "@/lib/predictions";
import type { PredictionResult } from "@/lib/predictions";

type ResponseData = {
  success: boolean;
  data?: PredictionResult & { seasonality?: number[] };
  error?: string;
};

export default function handler(req: NextApiRequest, res: NextApiResponse<ResponseData>) {
  try {
    const { city } = req.query;

    if (!city || typeof city !== "string") {
      return res.status(400).json({ success: false, error: "City parameter required" });
    }

    const cityData = getCityWeatherData(city);

    if (!cityData || cityData.history.length < 2) {
      return res.status(404).json({ success: false, error: "Insufficient data for prediction" });
    }

    // Calculate predictions using linear regression
    const prediction = linearRegression(cityData.history);

    if (!prediction) {
      return res.status(400).json({ success: false, error: "Could not calculate prediction" });
    }

    // Analyze seasonality
    const seasonality = analyzeSeasonality(cityData.history);

    return res.status(200).json({
      success: true,
      data: {
        ...prediction,
        seasonality,
      },
    });
  } catch (error) {
    console.error("Prediction API error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
