import {
  buildPlanetaryPositions,
  buildSouthIndianNavamsaChart,
  buildSouthIndianRasiChart,
} from "./charts";
import { calculateVimshottariDasa } from "./dasa";
import {
  EPHEMERIS_SOURCE_LABEL,
  computeAllEphemerisPlanets,
  computeLocalSunrise,
  dateToJulianDayUt,
  getAyanamsaDegrees,
} from "./ephemeris";
import {
  VAKYA_EPHEMERIS_SOURCE_LABEL,
  computeAllVakyaPlanets,
} from "./vakya";
import { calculateLagna } from "./lagna";
import { localDateTimeToUtc, toDms } from "./nazhigai";
import {
  calculateAdiyanthamParamaNazhigai,
  calculateMoonPosition,
  calculateNakshatraAndPadham,
  calculateUdhayathiAndElapsed,
  getStarPadhamFromLongitude,
} from "./panchangam";
import { generateTamilHoroscopeText } from "./tamilText";
import {
  AuditLogEntry,
  HoroscopeCalculationResult,
  HoroscopeInput,
} from "./types";

/**
 * Master orchestrator running all 9 Vedic & astronomical calculation engines
 * and recording a complete step-by-step audit trail.
 */
export function calculateHoroscope(
  input: HoroscopeInput,
  options?: { referenceDate?: Date },
): HoroscopeCalculationResult {
  const auditLog: AuditLogEntry[] = [];
  const warnings: string[] = [];
  let stepCounter = 1;

  const pushAudit = (entry: Omit<AuditLogEntry, "step">) => {
    auditLog.push({ step: stepCounter++, ...entry });
    if (entry.severity === "WARNING") warnings.push(entry.detailsEn);
  };

  // Convert local birth date/time to UTC instant
  const birthUtc = localDateTimeToUtc(input.dob, input.birthTime, input.timezone);
  const julianDayUt = dateToJulianDayUt(birthUtc);
  const ayanamsaValue = getAyanamsaDegrees(julianDayUt, input.ayanamsa, input.customAyanamsa);
  const ayanamsaDms = toDms(ayanamsaValue);

  pushAudit({
    engine: "Time & Ayanamsa",
    titleEn: "Birth Instant & Sidereal Ayanamsa",
    titleTa: "பிறப்பு நேரம் மற்றும் அயனாம்சம்",
    detailsEn: `Local: ${input.dob} ${input.birthTime} (${input.timezone}) → UTC: ${birthUtc.toISOString()} | JD(UT): ${julianDayUt.toFixed(6)} | ${input.ayanamsa} Ayanamsa: ${ayanamsaDms.formatted} (${ayanamsaValue.toFixed(5)}°)`,
  });

  // Compute astronomical sunrise helper
  const astronomicalSunriseLocal = computeLocalSunrise(
    input.dob,
    input.latitude,
    input.longitude,
    input.timezone,
  );

  // Planetary positions engine: Vakya (Classical Surya Siddhanta) by default, or Thiruganitha (Drik / VSOP87)
  const ephemerisSystem = input.ephemerisSystem ?? "VAKYA";
  const ephemerisPlanets =
    ephemerisSystem === "VAKYA"
      ? computeAllVakyaPlanets(birthUtc, ayanamsaValue)
      : computeAllEphemerisPlanets(birthUtc, ayanamsaValue, input.nodeType);
  const ephemerisSourceLabel =
    ephemerisSystem === "VAKYA"
      ? VAKYA_EPHEMERIS_SOURCE_LABEL
      : EPHEMERIS_SOURCE_LABEL;
  const astroMoonLon = ephemerisPlanets.MOON.siderealLongitude;
  const astroMoonStar = getStarPadhamFromLongitude(astroMoonLon);

  pushAudit({
    engine: "Panchangam System",
    titleEn: ephemerisSystem === "VAKYA" ? "Vakya Panchangam (Surya Siddhanta)" : "Thiruganitha / Drik Ephemeris",
    titleTa: ephemerisSystem === "VAKYA" ? "வாக்கிய பஞ்சாங்கம் (சூர்ய சித்தாந்தம்)" : "திருக்கணித பஞ்சாங்கம் (த்ரிக் கணிதம்)",
    detailsEn:
      ephemerisSystem === "VAKYA"
        ? "Planetary longitudes and retrograde (Vakra) statuses computed using classical Surya Siddhanta (Kali Ahargana, Manda & Sighra epicycles, Nirayana). Note: Printed regional Tamil Vakya editions (e.g. Pambu, Srirangam, Ahobila Matha) may apply regional Bija corrections and differ slightly for slow planets (Jupiter/Saturn)."
        : `Planetary longitudes and retrograde statuses computed using ${EPHEMERIS_SOURCE_LABEL} with ${input.ayanamsa} Ayanamsa.`,
  });

  const hasPanchangam =
    input.panchangam !== undefined &&
    input.panchangam !== null &&
    input.panchangam.todayStarDuration.trim().length > 0 &&
    input.panchangam.previousStarEnding.trim().length > 0 &&
    input.panchangam.sunrise.trim().length > 0;

  let adiyantham: HoroscopeCalculationResult["adiyantham"];
  let udhayathi: HoroscopeCalculationResult["udhayathi"];

  if (input.calculationMode === "TRADITIONAL" && !hasPanchangam) {
    throw new Error("Panchangam inputs are mandatory in Traditional Panchangam mode.");
  }

  if (hasPanchangam && input.panchangam) {
    adiyantham = calculateAdiyanthamParamaNazhigai(
      input.panchangam.previousStarEnding,
      input.panchangam.todayStarDuration,
    );
    pushAudit({
      engine: "Engine 1: Adiyantham",
      titleEn: "Adiyantham Parama Nazhigai",
      titleTa: "ஆதியந்த பரம நாழிகை",
      formula: "(60.00 - Prev Ending) + Today Duration [exact integer Vinadi]",
      detailsEn: adiyantham.workingLinesEn.join(" | "),
      detailsTa: adiyantham.workingLinesTa.join(" | "),
    });
    for (const w of adiyantham.warnings) {
      pushAudit({
        engine: "Engine 1: Adiyantham",
        titleEn: "Panchangam Consistency Warning",
        titleTa: "பஞ்சாங்க எச்சரிக்கை",
        detailsEn: w,
        severity: "WARNING",
      });
    }

    udhayathi = calculateUdhayathiAndElapsed({
      sunrise: input.panchangam.sunrise,
      birthTime: input.birthTime,
      timezone: input.timezone,
      previousDayRemainingTotalVinadi: adiyantham.previousDayRemaining.totalVinadi,
      adiyanthamTotalVinadi: adiyantham.adiyanthamParamaNazhigai.totalVinadi,
    });
    pushAudit({
      engine: "Engine 2: Udhayathi",
      titleEn: "Udhayathi Nazhigai & Elapsed Nakshatra",
      titleTa: "உதயாதி நாழிகை மற்றும் கழிந்த நாழிகை",
      formula: "Udhayathi = (Birth - Sunrise) / 24s per Vinadi; Elapsed = Prev Rem + Udhayathi",
      detailsEn: `Sunrise ${udhayathi.sunrise}, Birth ${udhayathi.birthTime} → Udhayathi ${udhayathi.udhayathiNazhigai.formatted} (${udhayathi.udhayathiNazhigai.totalVinadi} Vinadi). Elapsed = ${udhayathi.previousDayRemaining.formatted} + ${udhayathi.udhayathiNazhigai.formatted} = ${udhayathi.birthNakshatraElapsed.formatted}. Remaining = ${udhayathi.remainingNakshatraDuration.formatted}.`,
    });
    for (const w of udhayathi.warnings) {
      pushAudit({
        engine: "Engine 2: Udhayathi",
        titleEn: "Day Boundary / Range Notice",
        titleTa: "நாள் எல்லை / வரம்பு அறிவிப்பு",
        detailsEn: w,
        severity: "WARNING",
      });
    }
  }

  // ENGINE 3: Nakshatra & Padham
  const useTraditionalPanchangam =
    Boolean(adiyantham && udhayathi && input.panchangam) &&
    input.calculationMode !== "ASTRONOMICAL";

  let nakshatraResult: HoroscopeCalculationResult["nakshatra"];

  if (useTraditionalPanchangam && adiyantham && udhayathi && input.panchangam) {
    nakshatraResult = calculateNakshatraAndPadham({
      nakshatraIndex: input.panchangam.nakshatra,
      adiyanthamTotalVinadi: adiyantham.adiyanthamParamaNazhigai.totalVinadi,
      elapsedTotalVinadi: udhayathi.birthNakshatraElapsed.totalVinadi,
      astronomicalMoonLon: astroMoonLon,
    });
    pushAudit({
      engine: "Engine 3: Nakshatra & Padham",
      titleEn: "Traditional Nakshatra & Padham (Exact Rational)",
      titleTa: "நட்சத்திரம் மற்றும் பாதம்",
      formula: "Padham duration = Adiyantham / 4",
      detailsEn: `Traditional: ${nakshatraResult.nakshatra.en} (${nakshatraResult.nakshatra.ta}) Padham ${nakshatraResult.padham}, Rasi ${nakshatraResult.janmaRasi.en} (${nakshatraResult.janmaRasi.ta}), Navamsa ${nakshatraResult.navamsaRasi.en}. Elapsed fraction: ${nakshatraResult.elapsedFractionRational} (${(nakshatraResult.elapsedFractionDecimal * 100).toFixed(3)}%).`,
    });
    if (
      nakshatraResult.astronomicalComparison &&
      !nakshatraResult.astronomicalComparison.matchesTraditionalPadham
    ) {
      pushAudit({
        engine: "Engine 3: Verification",
        titleEn: "Traditional vs Ephemeris Star/Padham Difference",
        titleTa: "பஞ்சாங்கம் மற்றும் கணித நட்சத்திர வேறுபாடு",
        detailsEn: `Traditional Panchangam gives ${nakshatraResult.nakshatra.en} Padham ${nakshatraResult.padham}, while astronomical verification (${input.ayanamsa}) gives ${nakshatraResult.astronomicalComparison.nakshatra.en} Padham ${nakshatraResult.astronomicalComparison.padham}. Check sunrise, Panchangam Ayanamsa (Vakya vs Thiruganitha), or birth time.`,
        severity: "WARNING",
      });
    }
  } else {
    // Pure astronomical Nakshatra calculation using exact arcseconds inside 13°20' span
    const spanDeg = 360 / 27;
    const posInStar = astroMoonLon % spanDeg;
    const scale = 360000; // 0.01 arcsecond integer precision
    const totalDen = Math.round(spanDeg * scale);
    const elapsedNum = Math.round(posInStar * scale);
    nakshatraResult = calculateNakshatraAndPadham({
      nakshatraIndex: astroMoonStar.nakshatra.index,
      adiyanthamTotalVinadi: totalDen,
      elapsedTotalVinadi: elapsedNum,
      astronomicalMoonLon: astroMoonLon,
    });
    pushAudit({
      engine: "Engine 3: Nakshatra & Padham",
      titleEn: "Astronomical Nakshatra & Padham",
      titleTa: "கணித நட்சத்திரம் மற்றும் பாதம்",
      detailsEn: `Ephemeris Moon longitude ${toDms(astroMoonLon).formatted} → ${nakshatraResult.nakshatra.en} (${nakshatraResult.nakshatra.ta}) Padham ${nakshatraResult.padham}, Rasi ${nakshatraResult.janmaRasi.en}.`,
    });
  }

  // ENGINE 4: Moon Position
  const moonResult = calculateMoonPosition({
    astronomicalMoonLon: astroMoonLon,
    traditional:
      useTraditionalPanchangam && input.panchangam
        ? {
            nakshatraIndex: input.panchangam.nakshatra,
            elapsedFraction: nakshatraResult.elapsedFractionDecimal,
          }
        : undefined,
  });

  pushAudit({
    engine: "Engine 4: Moon Position",
    titleEn: "Moon Longitude Comparison",
    titleTa: "சந்திரன் நிலை",
    detailsEn: moonResult.traditionalEstimated
      ? `Traditional proportional estimate: ${moonResult.traditionalEstimated.dms.formatted} | Astronomical (${input.ayanamsa}): ${moonResult.astronomical.dms.formatted} | Δ: ${moonResult.differenceFormatted}`
      : `Astronomical (${input.ayanamsa}): ${moonResult.astronomical.dms.formatted} (${moonResult.astronomical.rasi.en} ${moonResult.astronomical.degreeInRasi.formatted})`,
  });

  // ENGINE 5: Lagna
  const lagnaResult = calculateLagna({
    julianDayUt,
    latitude: input.latitude,
    longitude: input.longitude,
    ayanamsaType: input.ayanamsa,
    ayanamsaValue,
    udhayathiTotalVinadi: udhayathi?.udhayathiNazhigai.totalVinadi,
    lagnaTable: input.lagnaTable,
  });

  pushAudit({
    engine: "Engine 5: Lagna",
    titleEn: "Ascendant (Lagna) Calculation",
    titleTa: "லக்ன கணிதம்",
    formula: "Sidereal Lagna = Tropical Ascendant - Ayanamsa",
    detailsEn: `Tropical Asc: ${lagnaResult.tropicalAscendantDms.formatted} - Ayanamsa: ${lagnaResult.ayanamsaDms.formatted} = Sidereal Lagna: ${lagnaResult.siderealAscendantDms.formatted} → ${lagnaResult.lagnaRasi.en} (${lagnaResult.lagnaRasi.ta}) ${lagnaResult.degreeInRasi.formatted} | Navamsa: ${lagnaResult.navamsaRasi.en} (${lagnaResult.navamsaRasi.ta}).`,
  });
  if (lagnaResult.hasDiscrepancy && lagnaResult.discrepancyNote) {
    pushAudit({
      engine: "Engine 5: Lagna",
      titleEn: "Traditional vs Astronomical Lagna Discrepancy",
      titleTa: "லக்ன வேறுபாடு எச்சரிக்கை",
      detailsEn: lagnaResult.discrepancyNote,
      severity: "WARNING",
    });
  }

  // ENGINE 6: Vimshottari Dasa
  let remNum: bigint | number;
  let totalDen: bigint | number;
  if (useTraditionalPanchangam && adiyantham && udhayathi) {
    remNum = Math.max(0, udhayathi.remainingNakshatraDuration.totalVinadi);
    totalDen = adiyantham.adiyanthamParamaNazhigai.totalVinadi;
  } else {
    const spanDeg = 360 / 27;
    const posInStar = astroMoonLon % spanDeg;
    const scale = 360000;
    totalDen = Math.round(spanDeg * scale);
    remNum = Math.max(0, totalDen - Math.round(posInStar * scale));
  }

  const dasaResult = calculateVimshottariDasa({
    lordPlanet: nakshatraResult.nakshatra.lord,
    remainingNum: remNum,
    totalDen,
    birthUtc,
    referenceDate: options?.referenceDate,
  });

  pushAudit({
    engine: "Engine 6: Vimshottari Dasa",
    titleEn: "Dasa Balance at Birth",
    titleTa: "ஜனன தசை இருப்பு",
    formula: "Remaining Dasa = (Remaining / Total) × Lord Years × 360 traditional days",
    detailsEn: `${dasaResult.lord.en} (${dasaResult.lord.years}y) × (${dasaResult.remainingFractionRational}) = ${dasaResult.traditionalBalance.exactDays360.toFixed(3)} days → Traditional (360d/y): ${dasaResult.traditionalBalance.years}y ${dasaResult.traditionalBalance.months}m ${dasaResult.traditionalBalance.days}d | Calendar equivalent ends ${dasaResult.calendarEquivalent.firstDasaEndDate}.`,
  });

  // ENGINE 7: Planetary Positions
  // In pure TRADITIONAL mode with Panchangam, display Moon using traditional proportional estimate when requested,
  // otherwise use exact astronomical Moon longitude (always clearly labeled).
  const useEstimatedMoon =
    input.calculationMode === "TRADITIONAL" && Boolean(moonResult.traditionalEstimated);
  const moonLonForChart = useEstimatedMoon
    ? moonResult.traditionalEstimated!.longitude
    : moonResult.astronomical.longitude;

  const { planets, navamsaWarnings } = buildPlanetaryPositions({
    ephemerisPlanets,
    manualPlanets: input.manualPlanets,
    calculationMode: input.calculationMode,
    moonLonToUse: moonLonForChart,
    moonSource: useEstimatedMoon ? "ESTIMATED" : "ASTRONOMICAL",
  });

  for (const nw of navamsaWarnings) {
    pushAudit({
      engine: "Engine 9: Navamsa",
      titleEn: "Navamsa Incomplete Data Warning",
      titleTa: "நவாம்ச எச்சரிக்கை",
      detailsEn: nw,
      severity: "WARNING",
    });
  }

  // ENGINE 8 & 9: Rasi & Navamsa Charts
  const lagnaForChartIndex =
    input.calculationMode === "TRADITIONAL" && lagnaResult.traditionalLagna
      ? lagnaResult.traditionalLagna.lagnaRasi.index
      : lagnaResult.lagnaRasi.index;

  const rasiChart = buildSouthIndianRasiChart({
    lagnaRasiIndex: lagnaForChartIndex,
    lagnaDegreeLabel: `${lagnaResult.degreeInRasi.degrees}°${String(lagnaResult.degreeInRasi.minutes).padStart(2, "0")}'`,
    planets,
  });

  const navamsaChart = buildSouthIndianNavamsaChart({
    navamsaLagnaRasiIndex: lagnaResult.navamsaRasi.index,
    planets,
  });

  // Traditional Tamil Horoscope Generator
  const sunPlanet = planets.find((p) => p.planet.key === "SUN");
  const sunSidLon =
    sunPlanet?.longitude ?? ephemerisPlanets.SUN.siderealLongitude;

  const tamilText = generateTamilHoroscopeText({
    name: input.name,
    dob: input.dob,
    birthTime: input.birthTime,
    sunrise: input.panchangam?.sunrise ?? astronomicalSunriseLocal ?? undefined,
    sunSiderealLongitude: sunSidLon,
    userTamilYear: input.tamilYear,
    userTamilMonth: input.tamilMonth,
    userTamilDate: input.tamilDate,
    adiyantham,
    udhayathi,
    nakshatra: nakshatraResult,
    lagna: lagnaResult,
    dasa: dasaResult,
  });

  return {
    calculatedAt: new Date().toISOString(),
    calculationMode: input.calculationMode,
    ephemerisSystem,
    ayanamsaType: input.ayanamsa,
    ayanamsaValue,
    ayanamsaDms,
    nodeType: input.nodeType,
    ephemerisSource: ephemerisSourceLabel,
    birthUtcIso: birthUtc.toISOString(),
    julianDayUt,
    astronomicalSunriseLocal: astronomicalSunriseLocal ?? undefined,
    adiyantham,
    udhayathi,
    nakshatra: nakshatraResult,
    moon: moonResult,
    lagna: lagnaResult,
    dasa: dasaResult,
    planets,
    rasiChart,
    navamsaChart,
    navamsaWarnings,
    tamilText,
    warnings,
    auditLog,
  };
}
