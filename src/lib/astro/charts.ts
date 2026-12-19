import { PLANETS, PLANET_ORDER, RASIS, SOUTH_INDIAN_RASI_ORDER } from "./constants";
import { EphemerisPlanetData } from "./ephemeris";
import { getNavamsaRasiIndexFromLongitude } from "./lagna";
import { dmsToDecimal, normalizeDegrees, toDms } from "./nazhigai";
import { getStarPadhamFromLongitude } from "./panchangam";
import {
  CalculatedPlanetPosition,
  CalculationMode,
  ChartCell,
  ManualPlanetInput,
  PlanetKey,
} from "./types";

/**
 * ENGINE 7: Planetary Position Engine
 * Merges astronomical ephemeris positions with user-supplied manual overrides.
 * Never overwrites manual values. Flags Rasi-only manual entries clearly so Navamsa is never invented.
 */
export function buildPlanetaryPositions(params: {
  ephemerisPlanets: Record<PlanetKey, EphemerisPlanetData>;
  manualPlanets?: ManualPlanetInput[];
  calculationMode: CalculationMode;
  moonLonToUse: number;
  moonSource: "ASTRONOMICAL" | "ESTIMATED";
}): {
  planets: CalculatedPlanetPosition[];
  navamsaWarnings: string[];
} {
  const manualMap = new Map<PlanetKey, ManualPlanetInput>();
  for (const mp of params.manualPlanets ?? []) {
    manualMap.set(mp.planet, mp);
  }

  // Ensure Rahu and Ketu stay 180° opposite if user manually entered only one of them
  const manualRahu = manualMap.get("RAHU");
  const manualKetu = manualMap.get("KETU");
  if (manualRahu && !manualKetu) {
    manualMap.set("KETU", {
      planet: "KETU",
      inputMode: manualRahu.inputMode,
      rasi: (manualRahu.rasi + 6) % 12,
      degree: manualRahu.degree,
      minutes: manualRahu.minutes,
      seconds: manualRahu.seconds,
      retrograde: false,
    });
  } else if (manualKetu && !manualRahu) {
    manualMap.set("RAHU", {
      planet: "RAHU",
      inputMode: manualKetu.inputMode,
      rasi: (manualKetu.rasi + 6) % 12,
      degree: manualKetu.degree,
      minutes: manualKetu.minutes,
      seconds: manualKetu.seconds,
      retrograde: false,
    });
  }

  const navamsaWarnings: string[] = [];
  const planets: CalculatedPlanetPosition[] = [];

  for (const key of PLANET_ORDER) {
    const info = PLANETS[key];

    if (key === "MOON") {
      const lon = normalizeDegrees(params.moonLonToUse);
      const rasiIndex = Math.floor(lon / 30);
      const degInRasi = lon - rasiIndex * 30;
      const star = getStarPadhamFromLongitude(lon);
      const navIdx = getNavamsaRasiIndexFromLongitude(lon);
      planets.push({
        planet: info,
        source: params.moonSource,
        inputMode: "EXACT",
        longitude: lon,
        longitudeDms: toDms(lon),
        rasi: RASIS[rasiIndex]!,
        degreeInRasi: toDms(degInRasi),
        retrograde: false,
        nakshatra: star.nakshatra,
        padham: star.padham,
        navamsaRasi: RASIS[navIdx]!,
        speedDegPerDay: params.ephemerisPlanets.MOON.speedDegPerDay,
      });
      continue;
    }

    const manual = manualMap.get(key);
    if (manual) {
      if (manual.inputMode === "RASI_ONLY") {
        const warning = `${info.en} (${info.ta}) was entered as Rasi-only (${RASIS[manual.rasi]!.en}). Exact longitude is unavailable, so Navamsa placement cannot be determined accurately.`;
        navamsaWarnings.push(warning);
        planets.push({
          planet: info,
          source: "MANUAL",
          inputMode: "RASI_ONLY",
          longitude: null,
          longitudeDms: null,
          rasi: RASIS[manual.rasi]!,
          degreeInRasi: null,
          retrograde: info.canRetrograde ? Boolean(manual.retrograde) : false,
          nakshatra: null,
          padham: null,
          navamsaRasi: null,
          navamsaWarning: warning,
        });
      } else {
        const d = manual.degree ?? 0;
        const m = manual.minutes ?? 0;
        const s = manual.seconds ?? 0;
        const degInRasi = dmsToDecimal(d, m, s);
        const lon = normalizeDegrees(manual.rasi * 30 + degInRasi);
        const star = getStarPadhamFromLongitude(lon);
        const navIdx = getNavamsaRasiIndexFromLongitude(lon);
        planets.push({
          planet: info,
          source: "MANUAL",
          inputMode: "EXACT",
          longitude: lon,
          longitudeDms: toDms(lon),
          rasi: RASIS[manual.rasi]!,
          degreeInRasi: toDms(degInRasi),
          retrograde: info.canRetrograde ? Boolean(manual.retrograde) : false,
          nakshatra: star.nakshatra,
          padham: star.padham,
          navamsaRasi: RASIS[navIdx]!,
        });
      }
      continue;
    }

    // Astronomical ephemeris fallback/primary position
    const ep = params.ephemerisPlanets[key];
    const lon = normalizeDegrees(ep.siderealLongitude);
    const rasiIndex = Math.floor(lon / 30);
    const degInRasi = lon - rasiIndex * 30;
    const star = getStarPadhamFromLongitude(lon);
    const navIdx = getNavamsaRasiIndexFromLongitude(lon);
    planets.push({
      planet: info,
      source: "ASTRONOMICAL",
      inputMode: "EXACT",
      longitude: lon,
      longitudeDms: toDms(lon),
      rasi: RASIS[rasiIndex]!,
      degreeInRasi: toDms(degInRasi),
      retrograde: ep.retrograde,
      nakshatra: star.nakshatra,
      padham: star.padham,
      navamsaRasi: RASIS[navIdx]!,
      speedDegPerDay: ep.speedDegPerDay,
    });
  }

  return { planets, navamsaWarnings };
}

/**
 * ENGINE 8: South Indian fixed-Rasi 4x4 chart cell builder.
 */
export function buildSouthIndianRasiChart(params: {
  lagnaRasiIndex: number;
  lagnaDegreeLabel?: string;
  planets: CalculatedPlanetPosition[];
}): ChartCell[] {
  return SOUTH_INDIAN_RASI_ORDER.map((rasiIdx) => {
    const rasi = RASIS[rasiIdx]!;
    const cellPlanets = params.planets
      .filter((p) => p.rasi.index === rasiIdx)
      .map((p) => ({
        key: p.planet.key,
        tamilAbbr: p.planet.tamilAbbr,
        englishAbbr: p.planet.englishAbbr,
        retrograde: p.retrograde,
        color: p.planet.color,
        degreeLabel: p.degreeInRasi ? `${p.degreeInRasi.degrees}°${String(p.degreeInRasi.minutes).padStart(2, "0")}'` : undefined,
        source: p.source,
      }));

    return {
      rasi,
      gridRow: rasi.gridRow,
      gridCol: rasi.gridCol,
      hasLagna: params.lagnaRasiIndex === rasiIdx,
      lagnaDegreeLabel: params.lagnaRasiIndex === rasiIdx ? params.lagnaDegreeLabel : undefined,
      planets: cellPlanets,
    };
  });
}

/**
 * ENGINE 9: South Indian fixed-Rasi 4x4 Navamsa chart cell builder.
 * Omits Rasi-only manual entries that lack exact degree rather than inventing Navamsa placement.
 */
export function buildSouthIndianNavamsaChart(params: {
  navamsaLagnaRasiIndex: number;
  planets: CalculatedPlanetPosition[];
}): ChartCell[] {
  return SOUTH_INDIAN_RASI_ORDER.map((rasiIdx) => {
    const rasi = RASIS[rasiIdx]!;
    const cellPlanets = params.planets
      .filter((p) => p.navamsaRasi !== null && p.navamsaRasi.index === rasiIdx)
      .map((p) => ({
        key: p.planet.key,
        tamilAbbr: p.planet.tamilAbbr,
        englishAbbr: p.planet.englishAbbr,
        retrograde: p.retrograde,
        color: p.planet.color,
        degreeLabel: p.degreeInRasi ? `${p.degreeInRasi.degrees}°${String(p.degreeInRasi.minutes).padStart(2, "0")}'` : undefined,
        source: p.source,
      }));

    return {
      rasi,
      gridRow: rasi.gridRow,
      gridCol: rasi.gridCol,
      hasLagna: params.navamsaLagnaRasiIndex === rasiIdx,
      planets: cellPlanets,
    };
  });
}
