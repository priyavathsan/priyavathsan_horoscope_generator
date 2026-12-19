import * as Astronomy from "astronomy-engine";
import { AyanamsaType, NodeType, PlanetKey } from "./types";
import { formatUtcInTimezone, normalizeDegrees } from "./nazhigai";

/**
 * Computes Julian Day (UT) from a JS UTC Date.
 */
export function dateToJulianDayUt(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Approximate TT-UT (Delta-T) correction in seconds for high-precision precession/node calculations.
 */
function estimateDeltaTSeconds(year: number): number {
  if (year >= 2005 && year <= 2050) {
    const t = year - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  if (year >= 1986 && year < 2005) {
    const t = year - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t;
  }
  const t = (year - 2000) / 100;
  return 64 + 102 * t + 25.3 * t * t;
}

/**
 * Sidereal Ayanamsa computation in degrees (J2000.0 basis with IAU precession).
 * - LAHIRI (Chitrapaksha): 23° 51' 11.12" at J2000.0 UT (23.8530889°), matching IAE/Swiss Ephemeris closely.
 * - RAMAN (B.V. Raman): ~1° 26' 42" less than Lahiri (~22.408° at J2000.0).
 * - KP (Krishnamurti): Chitrapaksha - 0° 05' 50" (standard KP offset).
 * - CUSTOM: User-specified decimal degrees.
 */
export function getAyanamsaDegrees(
  julianDayUt: number,
  ayanamsaType: AyanamsaType,
  customAyanamsa?: number | null,
): number {
  if (ayanamsaType === "CUSTOM") {
    if (customAyanamsa === undefined || customAyanamsa === null || !Number.isFinite(customAyanamsa)) {
      throw new Error("Custom Ayanamsa value is required when Ayanamsa is set to CUSTOM.");
    }
    return customAyanamsa;
  }

  const T = (julianDayUt - 2451545.0) / 36525.0;
  // General precession in longitude (arcseconds) — IAU 1976 polynomial
  const precessionDeg = (5029.0966 * T + 1.11113 * T * T - 0.000006 * T * T * T) / 3600;
  // Lahiri / Chitrapaksha value at J2000.0 (2000-01-01 12:00 UT)
  const lahiriJ2000 = 23 + 51 / 60 + 11.12 / 3600;
  const lahiri = lahiriJ2000 + precessionDeg;

  switch (ayanamsaType) {
    case "LAHIRI":
      return lahiri;
    case "RAMAN":
      // B.V. Raman ayanamsa offset (~1° 26' 42" below Lahiri at modern epochs)
      return lahiri - (1 + 26 / 60 + 42 / 3600);
    case "KP":
      // Krishnamurti Padhdhati offset (Lahiri - 0° 05' 50")
      return lahiri - (5 / 60 + 50 / 3600);
    default:
      return lahiri;
  }
}

/**
 * Computes Mean Obliquity of the Ecliptic (Meeus Ch. 22) in degrees.
 */
export function getMeanObliquityDegrees(julianDayUt: number): number {
  const T = (julianDayUt - 2451545.0) / 36525.0;
  const arcsec =
    23 * 3600 +
    26 * 60 +
    21.448 -
    46.815 * T -
    0.00059 * T * T +
    0.001813 * T * T * T;
  return arcsec / 3600;
}

/**
 * Computes Greenwich Mean Sidereal Time (GMST) in degrees (Meeus Eq. 12.4).
 */
export function getGmstDegrees(julianDayUt: number): number {
  const T = (julianDayUt - 2451545.0) / 36525.0;
  const gmst =
    280.46061837 +
    360.98564736629 * (julianDayUt - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000;
  return normalizeDegrees(gmst);
}

/**
 * Computes Tropical Ascendant (Lagna) longitude in degrees [0, 360).
 * Formula: atan2(cos(LST), -(sin(eps)*tan(lat) + cos(eps)*sin(LST)))
 */
export function computeTropicalAscendant(
  julianDayUt: number,
  latitudeDeg: number,
  longitudeDeg: number,
): {
  tropicalAscendant: number;
  localSiderealTimeHours: number;
  obliquityDegrees: number;
} {
  const gmstDeg = getGmstDegrees(julianDayUt);
  const lstDeg = normalizeDegrees(gmstDeg + longitudeDeg); // East longitude positive
  const lstRad = (lstDeg * Math.PI) / 180;
  const obliquityDegrees = getMeanObliquityDegrees(julianDayUt);
  const epsRad = (obliquityDegrees * Math.PI) / 180;
  const latRad = (latitudeDeg * Math.PI) / 180;

  const y = Math.cos(lstRad);
  const x = -(Math.sin(epsRad) * Math.tan(latRad) + Math.cos(epsRad) * Math.sin(lstRad));
  const ascRad = Math.atan2(y, x);
  const tropicalAscendant = normalizeDegrees((ascRad * 180) / Math.PI);

  return {
    tropicalAscendant,
    localSiderealTimeHours: lstDeg / 15,
    obliquityDegrees,
  };
}

/**
 * Computes Tropical Lunar Ascending Node (Rahu) using Meeus Ch. 47.
 * Supports both Mean Node and True (osculating) Node.
 */
export function computeLunarNodeTropical(julianDayUt: number, nodeType: NodeType): number {
  const year = 2000 + (julianDayUt - 2451545.0) / 365.25;
  const deltaT = estimateDeltaTSeconds(year);
  const jdTt = julianDayUt + deltaT / 86400;
  const T = (jdTt - 2451545.0) / 36525.0;

  // Mean longitude of Moon's ascending node (Meeus Ch. 47)
  const omega = normalizeDegrees(
    125.0445479 -
      1934.1362891 * T +
      0.0020754 * T * T +
      (T * T * T) / 467441 -
      (T * T * T * T) / 60616000,
  );

  if (nodeType === "MEAN") {
    return omega;
  }

  // True (osculating) node periodic correction (Meeus / Astronomical Almanac main terms)
  const D = ((297.8501921 + 445267.1114034 * T) * Math.PI) / 180;
  const M = ((357.5291092 + 35999.0502909 * T) * Math.PI) / 180;
  const Mp = ((134.9633964 + 477198.8675055 * T) * Math.PI) / 180;
  const F = ((93.272095 + 483202.0175233 * T) * Math.PI) / 180;

  const correction =
    -1.4979 * Math.sin(2 * (D - F)) -
    0.15 * Math.sin(M) -
    0.1226 * Math.sin(2 * D) +
    0.1176 * Math.sin(2 * F) -
    0.0801 * Math.sin(2 * (Mp - F));

  return normalizeDegrees(omega + correction);
}

/**
 * Computes geocentric apparent tropical ecliptic longitude (degrees) for a planet via astronomy-engine.
 */
function getTropicalLongitudeForBody(body: Astronomy.Body, date: Date): number {
  const vec = Astronomy.GeoVector(body, date, true);
  const ecl = Astronomy.Ecliptic(vec);
  return normalizeDegrees(ecl.elon);
}

function getAngularSpeedDegPerDay(body: Astronomy.Body, date: Date): number {
  const dtHours = 6;
  const before = new Date(date.getTime() - dtHours * 3600 * 1000);
  const after = new Date(date.getTime() + dtHours * 3600 * 1000);
  const l1 = getTropicalLongitudeForBody(body, before);
  const l2 = getTropicalLongitudeForBody(body, after);
  let diff = l2 - l1;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff / ((dtHours * 2) / 24);
}

export interface EphemerisPlanetData {
  tropicalLongitude: number;
  siderealLongitude: number;
  retrograde: boolean;
  speedDegPerDay: number;
}

/**
 * Computes sidereal longitudes and retrograde statuses for all 9 Vedic grahas
 * using VSOP87 / ELP2000-based astronomy-engine + Meeus lunar node theory.
 */
export function computeAllEphemerisPlanets(
  birthUtc: Date,
  ayanamsaDeg: number,
  nodeType: NodeType,
): Record<PlanetKey, EphemerisPlanetData> {
  const jdUt = dateToJulianDayUt(birthUtc);
  const bodyMap: Record<Exclude<PlanetKey, "RAHU" | "KETU">, Astronomy.Body> = {
    SUN: Astronomy.Body.Sun,
    MOON: Astronomy.Body.Moon,
    MARS: Astronomy.Body.Mars,
    MERCURY: Astronomy.Body.Mercury,
    JUPITER: Astronomy.Body.Jupiter,
    VENUS: Astronomy.Body.Venus,
    SATURN: Astronomy.Body.Saturn,
  };

  const result = {} as Record<PlanetKey, EphemerisPlanetData>;

  for (const key of Object.keys(bodyMap) as Array<Exclude<PlanetKey, "RAHU" | "KETU">>) {
    const body = bodyMap[key];
    const trop = getTropicalLongitudeForBody(body, birthUtc);
    const sid = normalizeDegrees(trop - ayanamsaDeg);
    const speed = getAngularSpeedDegPerDay(body, birthUtc);
    const retrograde = key !== "SUN" && key !== "MOON" && speed < 0;
    result[key] = {
      tropicalLongitude: trop,
      siderealLongitude: sid,
      retrograde,
      speedDegPerDay: speed,
    };
  }

  // Rahu and Ketu (always strictly 180° opposite)
  const rahuTrop = computeLunarNodeTropical(jdUt, nodeType);
  const rahuSid = normalizeDegrees(rahuTrop - ayanamsaDeg);
  const ketuTrop = normalizeDegrees(rahuTrop + 180);
  const ketuSid = normalizeDegrees(rahuSid + 180);

  result.RAHU = {
    tropicalLongitude: rahuTrop,
    siderealLongitude: rahuSid,
    retrograde: false, // Nodes are traditionally always retrograde in motion; flag kept false for display clarity
    speedDegPerDay: -0.05295,
  };
  result.KETU = {
    tropicalLongitude: ketuTrop,
    siderealLongitude: ketuSid,
    retrograde: false,
    speedDegPerDay: -0.05295,
  };

  return result;
}

/**
 * Computes astronomical local sunrise time (HH:mm:ss) for a given Gregorian DOB, coordinates, and timezone.
 */
export function computeLocalSunrise(
  dob: string,
  latitude: number,
  longitude: number,
  timezone: string,
): string | null {
  try {
    const parts = dob.split("-").map((p) => Number.parseInt(p, 10));
    const y = parts[0] ?? 2000;
    const m = parts[1] ?? 1;
    const d = parts[2] ?? 1;
    // Start searching from midnight UTC of that date minus 12 hours to cover all timezones cleanly
    const searchStart = new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - 12 * 3600 * 1000);
    const observer = new Astronomy.Observer(latitude, longitude, 0);

    // Search up to 2 sunrise events to pick the one matching the local DOB
    const first = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, searchStart, 2);
    if (!first) return null;

    const dateFmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    if (dateFmt.format(first.date) === dob) {
      return formatUtcInTimezone(first.date, timezone);
    }

    const nextStart = new Date(first.date.getTime() + 6 * 3600 * 1000);
    const second = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, nextStart, 2);
    if (second && dateFmt.format(second.date) === dob) {
      return formatUtcInTimezone(second.date, timezone);
    }

    return formatUtcInTimezone(first.date, timezone);
  } catch {
    return null;
  }
}

export const EPHEMERIS_SOURCE_LABEL =
  "astronomy-engine (VSOP87 / ELP2000-82 geocentric apparent ecliptic + Meeus Ch.47 lunar nodes)";
