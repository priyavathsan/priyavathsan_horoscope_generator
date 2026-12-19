import {
  NAKSHATRAS,
  NAKSHATRA_SPAN_DEG,
  RASIS,
  getPadhamMapping,
} from "./constants";
import {
  VINADI_PER_DAY,
  addNazhigai,
  formatRational,
  formatRationalVinadi,
  fromTotalVinadi,
  makeRational,
  normalizeDegrees,
  parseNazhigai,
  parseTimeToSeconds,
  rationalToNumber,
  secondsToNazhigai,
  subtractNazhigai,
  toDms,
} from "./nazhigai";
import {
  AdiyanthamResult,
  MoonPositionResult,
  NakshatraCalculationResult,
  PadhamBoundary,
  UdhayathiResult,
} from "./types";

/**
 * ENGINE 1: Adiyantham Parama Nazhigai (Traditional base-60 exact integer arithmetic)
 *
 * Formula:
 *   Previous day remaining = 60.00 - Previous day ending
 *   Adiyantham Parama Nazhigai = Previous day remaining + Today's Nakshatra duration
 */
export function calculateAdiyanthamParamaNazhigai(
  previousStarEndingStr: string,
  todayStarDurationStr: string,
): AdiyanthamResult {
  const previousStarEnding = parseNazhigai(previousStarEndingStr);
  const todayStarDuration = parseNazhigai(todayStarDurationStr);
  const warnings: string[] = [];

  if (previousStarEnding.totalVinadi > VINADI_PER_DAY) {
    warnings.push(
      `Previous day's Nakshatra ending (${previousStarEnding.formatted}) exceeds 60.00 Nazhigai. Verify Panchangam data (it may represent a next-day carryover).`,
    );
  }
  if (todayStarDuration.totalVinadi <= 0) {
    throw new Error("Today's Nakshatra duration must be greater than 0.00 Nazhigai.");
  }
  if (todayStarDuration.totalVinadi < 40 * 60 || todayStarDuration.totalVinadi > 75 * 60) {
    warnings.push(
      `Today's Nakshatra duration (${todayStarDuration.formatted}) is outside the usual astronomical range (~50–68 Nazhigai). Double-check the Panchangam entry.`,
    );
  }

  const fullDay = fromTotalVinadi(VINADI_PER_DAY); // 60.00 = 3600 Vinadi
  const previousDayRemaining = subtractNazhigai(fullDay, previousStarEnding);
  const adiyanthamParamaNazhigai = addNazhigai(previousDayRemaining, todayStarDuration);

  if (adiyanthamParamaNazhigai.totalVinadi <= 0) {
    throw new Error(
      `Calculated Adiyantham Parama Nazhigai (${adiyanthamParamaNazhigai.formatted}) must be positive.`,
    );
  }

  if (adiyanthamParamaNazhigai.totalVinadi < 48 * 60 || adiyanthamParamaNazhigai.totalVinadi > 72 * 60) {
    warnings.push(
      `Adiyantham Parama Nazhigai (${adiyanthamParamaNazhigai.formatted}) is outside the typical range (50–70 Nazhigai). Verify both inputs.`,
    );
  }

  const workingLinesEn = [
    `1 Nazhigai = 60 Vinadi | 1 full day = 60.00 Nazhigai (3600 Vinadi)`,
    `Previous day's Nakshatra ending = ${previousStarEnding.formatted} (${previousStarEnding.totalVinadi} Vinadi)`,
    `Previous day's remaining = 60.00 - ${previousStarEnding.formatted} = 3600 - ${previousStarEnding.totalVinadi} = ${previousDayRemaining.totalVinadi} Vinadi = ${previousDayRemaining.formatted} (${previousDayRemaining.labelEn})`,
    `Today's Nakshatra duration = ${todayStarDuration.formatted} (${todayStarDuration.totalVinadi} Vinadi)`,
    `Adiyantham Parama Nazhigai = ${previousDayRemaining.formatted} + ${todayStarDuration.formatted} = ${previousDayRemaining.totalVinadi} + ${todayStarDuration.totalVinadi} = ${adiyanthamParamaNazhigai.totalVinadi} Vinadi = ${adiyanthamParamaNazhigai.formatted} (${adiyanthamParamaNazhigai.labelEn})`,
  ];

  const workingLinesTa = [
    `1 நாழிகை = 60 வினாடி | 1 முழு நாள் = 60.00 நாழிகை (3600 வினாடி)`,
    `முந்தைய நாள் நட்சத்திர முடிவு = ${previousStarEnding.formatted} (${previousStarEnding.totalVinadi} வினாடி)`,
    `முந்தைய நாள் மீதம் = 60.00 - ${previousStarEnding.formatted} = ${previousDayRemaining.formatted} (${previousDayRemaining.labelTa})`,
    `அன்றைய நட்சத்திர இருப்பு = ${todayStarDuration.formatted} (${todayStarDuration.totalVinadi} வினாடி)`,
    `ஆதியந்த பரம நாழிகை = ${previousDayRemaining.formatted} + ${todayStarDuration.formatted} = ${adiyanthamParamaNazhigai.formatted} (${adiyanthamParamaNazhigai.labelTa})`,
  ];

  return {
    previousStarEnding,
    previousDayRemaining,
    todayStarDuration,
    adiyanthamParamaNazhigai,
    warnings,
    workingLinesEn,
    workingLinesTa,
  };
}

/**
 * ENGINE 2: Udhayathi Nazhigai & Birth Nakshatra Elapsed Time
 *
 * Explicitly distinguishes civil midnight from the traditional sunrise Panchangam day boundary.
 */
export function calculateUdhayathiAndElapsed(params: {
  sunrise: string;
  birthTime: string;
  timezone: string;
  previousDayRemainingTotalVinadi: number;
  adiyanthamTotalVinadi: number;
  overrideUdhayathiNazhigai?: string; // optional for direct formula unit testing
}): UdhayathiResult {
  const {
    sunrise,
    birthTime,
    timezone,
    previousDayRemainingTotalVinadi,
    adiyanthamTotalVinadi,
    overrideUdhayathiNazhigai,
  } = params;

  const warnings: string[] = [];
  const sunriseSec = parseTimeToSeconds(sunrise);
  const birthSec = parseTimeToSeconds(birthTime);

  const isBeforeSunrise = birthSec < sunriseSec;
  const isAfterMidnightBeforeSunrise = isBeforeSunrise; // birth is between 00:00 and sunrise

  let elapsedSecondsFromSunrise: number;
  let panchangamDateNote: string;

  if (isBeforeSunrise) {
    // Civil midnight crossed, still belongs to the previous Panchangam day (Vara starts at sunrise)
    elapsedSecondsFromSunrise = 86400 - sunriseSec + birthSec;
    panchangamDateNote =
      "Birth occurred after civil midnight and before local sunrise. In traditional Panchangam reckoning, the day (Vara) runs from sunrise to next sunrise, so this birth belongs to the previous Panchangam day.";
    warnings.push(panchangamDateNote);
  } else {
    elapsedSecondsFromSunrise = birthSec - sunriseSec;
    panchangamDateNote =
      "Birth occurred at or after sunrise — same Panchangam day as civil date.";
  }

  const udhayathiNazhigai = overrideUdhayathiNazhigai
    ? parseNazhigai(overrideUdhayathiNazhigai)
    : secondsToNazhigai(elapsedSecondsFromSunrise);

  const previousDayRemaining = fromTotalVinadi(previousDayRemainingTotalVinadi);
  const birthNakshatraElapsed = addNazhigai(previousDayRemaining, udhayathiNazhigai);
  const adiyantham = fromTotalVinadi(adiyanthamTotalVinadi);
  const remainingNakshatraDuration = subtractNazhigai(adiyantham, birthNakshatraElapsed);

  let isWithinProvidedNakshatra = true;
  if (birthNakshatraElapsed.totalVinadi < 0) {
    isWithinProvidedNakshatra = false;
    warnings.push(
      `Birth Nakshatra elapsed time (${birthNakshatraElapsed.formatted}) is negative — birth occurred before this Nakshatra started. Select the previous Nakshatra.`,
    );
  } else if (birthNakshatraElapsed.totalVinadi > adiyanthamTotalVinadi) {
    isWithinProvidedNakshatra = false;
    warnings.push(
      `Birth Nakshatra elapsed time (${birthNakshatraElapsed.formatted}) exceeds Adiyantham Parama Nazhigai (${adiyantham.formatted}). The entered birth-date Nakshatra had already ended — select the next Nakshatra.`,
    );
  }

  return {
    sunrise,
    birthTime,
    timezone,
    elapsedMinutesFromSunrise: elapsedSecondsFromSunrise / 60,
    elapsedSecondsFromSunrise,
    isBeforeSunrise,
    isAfterMidnightBeforeSunrise,
    panchangamDateNote,
    udhayathiNazhigai,
    previousDayRemaining,
    birthNakshatraElapsed,
    remainingNakshatraDuration,
    isWithinProvidedNakshatra,
    warnings,
  };
}

/**
 * Helper: given a sidereal longitude [0, 360), returns Nakshatra, Padham, Rasi, and Navamsa.
 */
export function getStarPadhamFromLongitude(siderealLongitude: number) {
  const lon = normalizeDegrees(siderealLongitude);
  // Global padham index 0..107
  const globalPadham = Math.min(107, Math.floor((lon * 108) / 360));
  const nakshatraIndex = Math.floor(globalPadham / 4);
  const padham = ((globalPadham % 4) + 1) as 1 | 2 | 3 | 4;
  const mapping = getPadhamMapping(nakshatraIndex, padham);
  const nakshatra = NAKSHATRAS[nakshatraIndex]!;
  const janmaRasi = RASIS[mapping.rasiIndex]!;
  const navamsaRasi = RASIS[mapping.navamsaIndex]!;
  return { nakshatra, padham, janmaRasi, navamsaRasi, globalPadham };
}

/**
 * ENGINE 3: Nakshatra & Padham determination using exact integer BigInt rational division.
 */
export function calculateNakshatraAndPadham(params: {
  nakshatraIndex: number;
  adiyanthamTotalVinadi: number;
  elapsedTotalVinadi: number;
  astronomicalMoonLon?: number;
}): NakshatraCalculationResult {
  const { nakshatraIndex, adiyanthamTotalVinadi, elapsedTotalVinadi, astronomicalMoonLon } = params;
  const nakshatra = NAKSHATRAS[nakshatraIndex];
  if (!nakshatra) {
    throw new Error(`Invalid Nakshatra index: ${nakshatraIndex}`);
  }

  const A = BigInt(adiyanthamTotalVinadi);
  const E = BigInt(Math.max(0, elapsedTotalVinadi));
  const rem = BigInt(Math.max(0, adiyanthamTotalVinadi - Math.max(0, elapsedTotalVinadi)));

  // Determine Padham using exact cross-multiplication: 4 * E compared with k * A
  let padham: 1 | 2 | 3 | 4;
  if (4n * E < A) padham = 1;
  else if (4n * E < 2n * A) padham = 2;
  else if (4n * E < 3n * A) padham = 3;
  else padham = 4;

  const padhamBoundaries: PadhamBoundary[] = ([1, 2, 3, 4] as const).map((p) => {
    const startR = makeRational(A * BigInt(p - 1), 4n);
    const endR = makeRational(A * BigInt(p), 4n);
    const map = getPadhamMapping(nakshatraIndex, p);
    return {
      padham: p,
      start: formatRationalVinadi(startR),
      end: formatRationalVinadi(endR),
      startRational: formatRational(startR),
      endRational: formatRational(endR),
      rasi: RASIS[map.rasiIndex]!,
      navamsa: RASIS[map.navamsaIndex]!,
      isBirthPadham: p === padham,
    };
  });

  const mapping = getPadhamMapping(nakshatraIndex, padham);
  const elapsedFrac = makeRational(E, A);
  const remainingFrac = makeRational(rem, A);

  let astronomicalComparison: NakshatraCalculationResult["astronomicalComparison"];
  if (astronomicalMoonLon !== undefined) {
    const astro = getStarPadhamFromLongitude(astronomicalMoonLon);
    astronomicalComparison = {
      nakshatra: astro.nakshatra,
      padham: astro.padham,
      janmaRasi: astro.janmaRasi,
      matchesTraditionalStar: astro.nakshatra.index === nakshatra.index,
      matchesTraditionalPadham:
        astro.nakshatra.index === nakshatra.index && astro.padham === padham,
    };
  }

  return {
    nakshatra,
    padham,
    janmaRasi: RASIS[mapping.rasiIndex]!,
    navamsaRasi: RASIS[mapping.navamsaIndex]!,
    elapsedFractionRational: formatRational(elapsedFrac),
    elapsedFractionDecimal: rationalToNumber(elapsedFrac),
    remainingFractionRational: formatRational(remainingFrac),
    remainingFractionDecimal: rationalToNumber(remainingFrac),
    padhamBoundaries,
    astronomicalComparison,
  };
}

/**
 * ENGINE 4: Moon Position (Traditional proportional estimate vs Astronomical ephemeris)
 */
export function calculateMoonPosition(params: {
  astronomicalMoonLon: number;
  traditional?: {
    nakshatraIndex: number;
    elapsedFraction: number;
  };
}): MoonPositionResult {
  const astroLon = normalizeDegrees(params.astronomicalMoonLon);
  const astroInfo = getStarPadhamFromLongitude(astroLon);
  const astroDegInRasi = astroLon % 30;

  const result: MoonPositionResult = {
    astronomical: {
      longitude: astroLon,
      dms: toDms(astroLon),
      rasi: astroInfo.janmaRasi,
      degreeInRasi: toDms(astroDegInRasi),
      navamsa: astroInfo.navamsaRasi,
      nakshatra: astroInfo.nakshatra,
      padham: astroInfo.padham,
    },
  };

  if (params.traditional) {
    const clampedFrac = Math.min(1, Math.max(0, params.traditional.elapsedFraction));
    const star = NAKSHATRAS[params.traditional.nakshatraIndex]!;
    const estLon = normalizeDegrees(star.startLongitude + clampedFrac * NAKSHATRA_SPAN_DEG);
    const estInfo = getStarPadhamFromLongitude(estLon);
    const estDegInRasi = estLon % 30;

    let diff = astroLon - estLon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;

    result.traditionalEstimated = {
      longitude: estLon,
      dms: toDms(estLon),
      rasi: estInfo.janmaRasi,
      degreeInRasi: toDms(estDegInRasi),
      navamsa: estInfo.navamsaRasi,
      nakshatra: estInfo.nakshatra,
      padham: estInfo.padham,
      note: "Proportional linear estimate from Panchangam Nakshatra timings (assumes uniform Moon motion). Not an exact ephemeris longitude.",
    };
    result.differenceDegrees = diff;
    result.differenceFormatted = `${diff >= 0 ? "+" : "-"}${toDms(Math.abs(diff)).formatted}`;
  }

  return result;
}
