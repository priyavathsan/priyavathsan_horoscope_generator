import { RASIS } from "./constants";
import { computeTropicalAscendant } from "./ephemeris";
import { addNazhigai, fromTotalVinadi, normalizeDegrees, parseNazhigai, subtractNazhigai, toDms } from "./nazhigai";
import { getStarPadhamFromLongitude } from "./panchangam";
import { AyanamsaType, LagnaResult, LagnaTableEntry, TraditionalLagnaResult } from "./types";

/**
 * Calculates Navamsa Rasi index (0..11) from exact sidereal longitude [0, 360).
 * Explicitly implements the traditional Movable / Fixed / Dual rules:
 * - Movable (Chara: 0, 3, 6, 9): starts from same Rasi
 * - Fixed (Sthira: 1, 4, 7, 10): starts from 9th Rasi ((rasi + 8) % 12)
 * - Dual (Dwisvabhava: 2, 5, 8, 11): starts from 5th Rasi ((rasi + 4) % 12)
 */
export function getNavamsaRasiIndexFromLongitude(siderealLongitude: number): number {
  const lon = normalizeDegrees(siderealLongitude);
  const rasiIndex = Math.floor(lon / 30);
  const degInRasi = lon - rasiIndex * 30;
  // Each Navamsa is 3°20' = 30/9 degrees
  const navamsaPart = Math.min(8, Math.floor((degInRasi * 9) / 30));

  const rasi = RASIS[rasiIndex]!;
  let startRasi: number;
  switch (rasi.modality) {
    case "MOVABLE":
      startRasi = rasiIndex;
      break;
    case "FIXED":
      startRasi = (rasiIndex + 8) % 12;
      break;
    case "DUAL":
      startRasi = (rasiIndex + 4) % 12;
      break;
  }
  return (startRasi + navamsaPart) % 12;
}

/**
 * ENGINE 5: Lagna calculation (Astronomical Ascendant + optional Traditional Panchangam duration table)
 */
export function calculateLagna(params: {
  julianDayUt: number;
  latitude: number;
  longitude: number;
  ayanamsaType: AyanamsaType;
  ayanamsaValue: number;
  udhayathiTotalVinadi?: number;
  lagnaTable?: LagnaTableEntry[] | null;
}): LagnaResult {
  const { tropicalAscendant, localSiderealTimeHours, obliquityDegrees } = computeTropicalAscendant(
    params.julianDayUt,
    params.latitude,
    params.longitude,
  );

  const siderealAscendant = normalizeDegrees(tropicalAscendant - params.ayanamsaValue);
  const lagnaRasiIndex = Math.floor(siderealAscendant / 30);
  const lagnaRasi = RASIS[lagnaRasiIndex]!;
  const degreeInRasiVal = siderealAscendant - lagnaRasiIndex * 30;
  const navamsaIndex = getNavamsaRasiIndexFromLongitude(siderealAscendant);
  const starInfo = getStarPadhamFromLongitude(siderealAscendant);

  let traditionalLagna: TraditionalLagnaResult | undefined;
  let hasDiscrepancy: boolean | undefined;
  let discrepancyNote: string | undefined;

  if (params.lagnaTable && params.lagnaTable.length > 0 && params.udhayathiTotalVinadi !== undefined) {
    traditionalLagna = calculateTraditionalLagnaFromTable(
      params.lagnaTable,
      params.udhayathiTotalVinadi,
    );
    hasDiscrepancy = traditionalLagna.lagnaRasi.index !== lagnaRasi.index;
    if (hasDiscrepancy) {
      discrepancyNote = `Discrepancy detected: Astronomical Ascendant gives ${lagnaRasi.en} (${lagnaRasi.ta}), while the supplied Panchangam Lagna duration table gives ${traditionalLagna.lagnaRasi.en} (${traditionalLagna.lagnaRasi.ta}). Verify sunrise time, Ayanamsa, birthplace coordinates, and Panchangam convention.`;
    }
  }

  return {
    tropicalAscendant,
    tropicalAscendantDms: toDms(tropicalAscendant),
    ayanamsaType: params.ayanamsaType,
    ayanamsaValue: params.ayanamsaValue,
    ayanamsaDms: toDms(params.ayanamsaValue),
    siderealAscendant,
    siderealAscendantDms: toDms(siderealAscendant),
    lagnaRasi,
    degreeInRasi: toDms(degreeInRasiVal),
    navamsaRasi: RASIS[navamsaIndex]!,
    nakshatra: starInfo.nakshatra,
    padham: starInfo.padham,
    localSiderealTimeHours,
    obliquityDegrees,
    traditionalLagna,
    hasDiscrepancy,
    discrepancyNote,
  };
}

/**
 * Traditional Panchangam Lagna accumulation using exact base-60 Vinadi arithmetic.
 * Starts from the first supplied Lagna Rasi and does NOT assume the Sun's Rasi is sunrise Lagna.
 */
export function calculateTraditionalLagnaFromTable(
  table: LagnaTableEntry[],
  udhayathiTotalVinadi: number,
): TraditionalLagnaResult {
  if (table.length === 0) {
    throw new Error("Traditional Lagna table cannot be empty.");
  }

  let cumulative = fromTotalVinadi(0);
  let matchedIndex = table.length - 1;
  let foundMatch = false;

  const tableEntries = table.map((entry, idx) => {
    const duration = parseNazhigai(entry.duration);
    const start = cumulative;
    const end = addNazhigai(cumulative, duration);
    cumulative = end;

    const containsBirth =
      !foundMatch && udhayathiTotalVinadi >= start.totalVinadi && udhayathiTotalVinadi < end.totalVinadi;
    if (containsBirth) {
      foundMatch = true;
      matchedIndex = idx;
    }

    return {
      rasi: RASIS[entry.rasiIndex]!,
      duration,
      cumulativeStart: start,
      cumulativeEnd: end,
      containsBirth,
    };
  });

  if (!foundMatch && tableEntries.length > 0) {
    tableEntries[matchedIndex]!.containsBirth = true;
  }

  const matched = tableEntries[matchedIndex]!;
  const udhayathi = fromTotalVinadi(udhayathiTotalVinadi);
  const elapsedInLagna = subtractNazhigai(udhayathi, matched.cumulativeStart);
  const remainingInLagna = subtractNazhigai(matched.cumulativeEnd, udhayathi);

  return {
    tableEntries,
    lagnaRasi: matched.rasi,
    elapsedInLagna,
    remainingInLagna,
    note: foundMatch
      ? `Birth Udhayathi (${udhayathi.formatted}) falls inside ${matched.rasi.en} (${matched.rasi.ta}) between ${matched.cumulativeStart.formatted} and ${matched.cumulativeEnd.formatted}.`
      : `Birth Udhayathi (${udhayathi.formatted}) exceeds total supplied table duration (${cumulative.formatted}). Please supply additional Lagna durations.`,
  };
}
