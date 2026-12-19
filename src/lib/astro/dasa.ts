import { VIMSHOTTARI_DASA_SEQUENCE, getDasaLordInfo } from "./constants";
import { formatRational, makeRational, rationalToNumber } from "./nazhigai";
import { AntardashaPeriod, DasaResult, MahadashaPeriod, PlanetKey } from "./types";

const TRADITIONAL_DAYS_PER_YEAR = 360n;
const TRADITIONAL_DAYS_PER_MONTH = 30n;
const GREGORIAN_DAYS_PER_YEAR = 365.2425;

export interface Ymd {
  years: number;
  months: number;
  days: number;
}

/**
 * Converts a total number of traditional days (1 year = 12 months = 360 days) into Y/M/D.
 */
export function days360ToYmd(totalDays: number): Ymd {
  const safe = Math.max(0, totalDays);
  const years = Math.floor(safe / 360);
  const remAfterYears = safe - years * 360;
  const months = Math.floor(remAfterYears / 30);
  const days = remAfterYears - months * 30;
  return { years, months, days };
}

/**
 * Adds fractional Gregorian years (365.2425 days/year) to a Date and returns ISO YYYY-MM-DD.
 */
function addYearsToDate(baseDate: Date, years: number): Date {
  const ms = years * GREGORIAN_DAYS_PER_YEAR * 86400 * 1000;
  return new Date(baseDate.getTime() + ms);
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * ENGINE 6: Vimshottari Dasa & Bhukti (Antardasha) Calculator
 *
 * Uses exact BigInt rational arithmetic for Dasa balance:
 *   remainingDays360 = (remainingVinadi * lordYears * 360) / adiyanthamVinadi
 */
export function calculateVimshottariDasa(params: {
  lordPlanet: PlanetKey;
  remainingNum: bigint | number;
  totalDen: bigint | number;
  birthUtc: Date;
  referenceDate?: Date;
}): DasaResult {
  const lord = getDasaLordInfo(params.lordPlanet);
  const remRat = makeRational(params.remainingNum, params.totalDen);
  const totalRat = makeRational(BigInt(params.totalDen), BigInt(params.totalDen));
  const clampedNum =
    remRat.num < 0n ? 0n : remRat.num > remRat.den ? remRat.den : remRat.num;
  const safeRemRat = makeRational(clampedNum, remRat.den);
  const elapsedRat = makeRational(totalRat.den * safeRemRat.den - safeRemRat.num * totalRat.den, safeRemRat.den);

  const lordYearsBig = BigInt(lord.years);
  const exactDaysRat = makeRational(
    safeRemRat.num * lordYearsBig * TRADITIONAL_DAYS_PER_YEAR,
    safeRemRat.den,
  );
  const exactDays360 = rationalToNumber(exactDaysRat);

  // Exact integer floor & nearest-integer rounded traditional days (1y = 12m = 360d)
  const flooredDaysBig = exactDaysRat.num / exactDaysRat.den;
  const roundedDaysBig = (exactDaysRat.num * 2n + exactDaysRat.den) / (2n * exactDaysRat.den);
  const floorMode = days360ToYmd(Number(flooredDaysBig));
  const roundedMode = days360ToYmd(Number(roundedDaysBig));

  const elapsedExactDaysRat = makeRational(
    elapsedRat.num * lordYearsBig * TRADITIONAL_DAYS_PER_YEAR,
    elapsedRat.den,
  );
  const elapsedFlooredDays = Number(elapsedExactDaysRat.num / elapsedExactDaysRat.den);
  const elapsedBeforeBirthTraditional = days360ToYmd(elapsedFlooredDays);

  // Decimal fraction and calendar equivalent (365.2425 days/year)
  const remainingFractionDecimal = rationalToNumber(safeRemRat);
  const remainingYearsDecimal = remainingFractionDecimal * lord.years;
  const elapsedYearsDecimal = (1 - remainingFractionDecimal) * lord.years;
  const totalDaysGregorian = Math.round(remainingYearsDecimal * GREGORIAN_DAYS_PER_YEAR);

  // Calendar breakdown of the Gregorian equivalent
  const calYears = Math.floor(remainingYearsDecimal);
  const calMonthsFloat = (remainingYearsDecimal - calYears) * 12;
  const calMonths = Math.floor(calMonthsFloat);
  const calDays = Math.round((calMonthsFloat - calMonths) * 30.436875);

  const birthDate = params.birthUtc;
  const refDate = params.referenceDate ?? new Date();
  const refIso = toIsoDate(refDate);

  // Theoretical start of the birth Mahadasha before birth
  const firstStartTheoretical = addYearsToDate(birthDate, -elapsedYearsDecimal);
  const firstEnd = addYearsToDate(birthDate, remainingYearsDecimal);

  // Build full 9-Mahadasha timeline (120 years) starting from birth lord
  const startIdx = lord.orderIndex;
  const mahadashas: MahadashaPeriod[] = [];
  let cursor = firstStartTheoretical;

  let currentMahadasha: DasaResult["currentMahadasha"] = null;
  let currentAntardasha: DasaResult["currentAntardasha"] = null;

  for (let i = 0; i < 9; i++) {
    const mLord = VIMSHOTTARI_DASA_SEQUENCE[(startIdx + i) % 9]!;
    const mStart = i === 0 ? birthDate : cursor;
    const mTheoreticalStart = cursor;
    const mEnd = addYearsToDate(cursor, mLord.years);
    const effectiveYears = i === 0 ? remainingYearsDecimal : mLord.years;

    const mStartIso = toIsoDate(mStart);
    const mEndIso = toIsoDate(mEnd);
    const isMCurrent = refIso >= mStartIso && refIso < mEndIso;

    // Antardashas (Bhuktis) within this Mahadasha
    const antardashas: AntardashaPeriod[] = [];
    let aCursor = mTheoreticalStart;
    for (let j = 0; j < 9; j++) {
      const aLord = VIMSHOTTARI_DASA_SEQUENCE[(mLord.orderIndex + j) % 9]!;
      const aDurationYears = (mLord.years * aLord.years) / 120;
      const aEnd = addYearsToDate(aCursor, aDurationYears);

      // For the birth Mahadasha, skip Antardashas that ended completely before birth
      if (i === 0 && aEnd.getTime() <= birthDate.getTime()) {
        aCursor = aEnd;
        continue;
      }

      const displayStart = i === 0 && aCursor.getTime() < birthDate.getTime() ? birthDate : aCursor;
      const aStartIso = toIsoDate(displayStart);
      const aEndIso = toIsoDate(aEnd);
      const isACurrent = refIso >= aStartIso && refIso < aEndIso;

      const aTradDays = Math.round(aDurationYears * 360);
      antardashas.push({
        lord: aLord,
        mahadashaLord: mLord,
        startDate: aStartIso,
        endDate: aEndIso,
        durationYears: aDurationYears,
        durationTraditional: days360ToYmd(aTradDays),
        isCurrent: isACurrent,
      });

      if (isACurrent) {
        currentAntardasha = {
          mahadashaLord: mLord,
          lord: aLord,
          startDate: aStartIso,
          endDate: aEndIso,
        };
      }

      aCursor = aEnd;
    }

    mahadashas.push({
      lord: mLord,
      startDate: mStartIso,
      endDate: mEndIso,
      totalYears: mLord.years,
      effectiveYears,
      isBirthDasa: i === 0,
      isCurrent: isMCurrent,
      antardashas,
    });

    if (isMCurrent) {
      currentMahadasha = {
        lord: mLord,
        startDate: mStartIso,
        endDate: mEndIso,
      };
    }

    cursor = mEnd;
  }

  // Primary display uses roundedMode (exact nearest traditional day on 360-day year)
  const primary = roundedMode;
  const labelEn = `${lord.en} Dasa balance: ${primary.years} years, ${primary.months} months, ${primary.days} days`;
  const labelTa = `${lord.ta} தசை இருப்பு ${primary.years} வருடம் ${primary.months} மாதம் ${primary.days} நாள்`;

  return {
    lord,
    remainingFractionRational: formatRational(safeRemRat),
    remainingFractionDecimal,
    traditionalBalance: {
      years: primary.years,
      months: primary.months,
      days: primary.days,
      totalDays360: Number(roundedDaysBig),
      exactDays360,
      roundedMode,
      floorMode,
      labelEn,
      labelTa,
    },
    calendarEquivalent: {
      years: calYears,
      months: calMonths,
      days: calDays,
      totalDaysGregorian,
      firstDasaEndDate: toIsoDate(firstEnd),
      firstDasaStartDateTheoretical: toIsoDate(firstStartTheoretical),
    },
    elapsedBeforeBirthTraditional,
    currentMahadasha,
    currentAntardasha,
    mahadashas,
    referenceDate: refIso,
  };
}

// Keep unused constant exported for clarity/documentation tests
export { TRADITIONAL_DAYS_PER_MONTH, TRADITIONAL_DAYS_PER_YEAR };
