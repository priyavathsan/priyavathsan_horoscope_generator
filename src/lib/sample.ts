import { calculateHoroscope, SavedHoroscopeRecord } from "./astro";

/**
 * Generates a live-calculated demonstration horoscope using the exact
 * traditional Panchangam test case (52.05 / 57.59 -> 65.54) — never hardcoded results!
 */
export function buildLiveSampleRecord(): SavedHoroscopeRecord {
  const input = {
    name: "Sample: Sri Ramaswamy",
    gender: "MALE" as const,
    dob: "2024-05-15",
    birthTime: "09:42",
    birthplace: "Srirangam / Tiruchirappalli, Tamil Nadu",
    latitude: 10.8624,
    longitude: 78.6901,
    timezone: "Asia/Kolkata",
    ayanamsa: "LAHIRI" as const,
    calculationMode: "COMBINED" as const,
    nodeType: "MEAN" as const,
    panchangam: {
      nakshatra: 0, // Ashwini (Ketu 7y)
      previousStarEnding: "52.05",
      todayStarDuration: "57.59",
      sunrise: "05:51",
      source: "Traditional Verification Example (Live Calculated)",
      panchangamAyanamsa: "Lahiri (Chitrapaksha)",
    },
    manualPlanets: [],
  };

  const result = calculateHoroscope(input);
  return {
    id: "sample",
    ...input,
    result,
    createdAt: result.calculatedAt,
    updatedAt: result.calculatedAt,
  };
}
