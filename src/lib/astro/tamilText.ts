import { TAMIL_MONTHS, TAMIL_WEEKDAYS, TAMIL_YEARS_60 } from "./constants";
import {
  AdiyanthamResult,
  DasaResult,
  LagnaResult,
  NakshatraCalculationResult,
  TamilHoroscopeText,
  UdhayathiResult,
} from "./types";

function deriveApproximateTamilCalendar(params: {
  dob: string;
  sunSiderealLongitude: number;
  userTamilYear?: string | null;
  userTamilMonth?: string | null;
  userTamilDate?: string | null;
}) {
  const [yStr = "2000", mStr = "1", dStr = "1"] = params.dob.split("-");
  const y = Number.parseInt(yStr, 10);
  const m = Number.parseInt(mStr, 10);
  const d = Number.parseInt(dStr, 10);
  const gDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const weekday = TAMIL_WEEKDAYS[gDate.getUTCDay()] ?? TAMIL_WEEKDAYS[0]!;

  // Sun's sidereal Rasi determines the Tamil solar month (Chithirai = Mesham 0 .. Panguni = Meenam 11)
  const sunRasiIndex = Math.floor(((params.sunSiderealLongitude % 360) + 360) % 360 / 30);
  const degInMonth = (((params.sunSiderealLongitude % 360) + 360) % 360) - sunRasiIndex * 30;
  const approxMonth = TAMIL_MONTHS[sunRasiIndex] ?? TAMIL_MONTHS[0]!;
  // Approx solar day within Tamil month (~1° per day)
  const approxTamilDay = Math.max(1, Math.min(32, Math.floor(degInMonth) + 1));

  // Tamil 60-year cycle: 1987-04-14 began Prabhava (index 0)
  // If before Chithirai (around mid-April), it belongs to previous Tamil year
  const isBeforeTamilNewYear = m < 4 || (m === 4 && d < 14 && sunRasiIndex === 11);
  const effectiveYear = isBeforeTamilNewYear ? y - 1 : y;
  const cycleIndex = (((effectiveYear - 1987) % 60) + 60) % 60;
  const approxYearName = TAMIL_YEARS_60[cycleIndex] ?? "பிரபவ";

  const hasUserOverrides = Boolean(
    params.userTamilYear?.trim() || params.userTamilMonth?.trim() || params.userTamilDate?.trim(),
  );

  return {
    weekdayTa: weekday.ta,
    weekdayEn: weekday.en,
    tamilYear: params.userTamilYear?.trim() || approxYearName,
    tamilMonth: params.userTamilMonth?.trim() || approxMonth.ta,
    tamilDate: params.userTamilDate?.trim() || String(approxTamilDay),
    isApproximate: !hasUserOverrides,
  };
}

function formatTime12Or24Ta(timeStr: string): string {
  const parts = timeStr.split(":");
  const h = Number.parseInt(parts[0] ?? "0", 10);
  const m = Number.parseInt(parts[1] ?? "0", 10);
  const s = parts[2] ? Number.parseInt(parts[2], 10) : 0;
  const period = h < 12 ? "காலை" : h < 16 ? "மதியம்" : h < 19 ? "மாலை" : "இரவு";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const secStr = s > 0 ? `:${String(s).padStart(2, "0")}` : "";
  return `${period} ${h12}:${String(m).padStart(2, "0")}${secStr}`;
}

export function generateTamilHoroscopeText(params: {
  name: string;
  dob: string;
  birthTime: string;
  sunrise?: string;
  sunSiderealLongitude: number;
  userTamilYear?: string | null;
  userTamilMonth?: string | null;
  userTamilDate?: string | null;
  adiyantham?: AdiyanthamResult;
  udhayathi?: UdhayathiResult;
  nakshatra: NakshatraCalculationResult;
  lagna: LagnaResult;
  dasa: DasaResult;
}): TamilHoroscopeText {
  const cal = deriveApproximateTamilCalendar({
    dob: params.dob,
    sunSiderealLongitude: params.sunSiderealLongitude,
    userTamilYear: params.userTamilYear,
    userTamilMonth: params.userTamilMonth,
    userTamilDate: params.userTamilDate,
  });

  const sunriseDisplay = params.udhayathi?.sunrise ?? params.sunrise ?? "—";
  const udhayathiDisplay = params.udhayathi?.udhayathiNazhigai.formatted ?? "—";
  const adiyanthamDisplay = params.adiyantham?.adiyanthamParamaNazhigai.formatted ?? "—";
  const elapsedDisplay = params.udhayathi?.birthNakshatraElapsed.formatted ?? "—";
  const remainingDisplay = params.udhayathi?.remainingNakshatraDuration.formatted ?? "—";
  const tb = params.dasa.traditionalBalance;

  const tamilLines: string[] = [
    `ஸ்வஸ்திஸ்ரீ ${cal.tamilYear} வருடம் ${cal.tamilMonth} ${cal.tamilDate}`,
    `${cal.weekdayTa}`,
    `சூரியோதயம் ${sunriseDisplay}`,
    `உதயாதி நாழிகை ${udhayathiDisplay}`,
    `${formatTime12Or24Ta(params.birthTime)} (${params.birthTime})`,
    `${params.lagna.lagnaRasi.ta} லக்கினத்தில்,`,
    `${params.nakshatra.janmaRasi.ta} இராசியில்,`,
    `${params.nakshatra.navamsaRasi.ta} நவாம்சத்தில்,`,
    `${params.nakshatra.nakshatra.ta} நட்சத்திரம் ${params.nakshatra.padham} ஆம் பாதத்தில்,`,
    `அதன் ஆதியந்த பரம நாழிகை ${adiyanthamDisplay} க்கு,`,
    `${elapsedDisplay} கழிய,`,
    `${remainingDisplay} இருக்க,`,
    `${params.dasa.lord.ta} தசை இருப்பு ${tb.years} வருடம் ${tb.months} மாதம் ${tb.days} நாள் இருக்க,`,
    `${params.name} சுபஜெனனம்.`,
  ];

  const englishLines: string[] = [
    `Swasthi Sri ${cal.tamilYear} Year, ${cal.tamilMonth} ${cal.tamilDate} (Gregorian: ${params.dob})`,
    `${cal.weekdayEn}`,
    `Sunrise: ${sunriseDisplay}`,
    `Udhayathi Nazhigai: ${udhayathiDisplay}`,
    `Birth Time: ${params.birthTime}`,
    `In ${params.lagna.lagnaRasi.en} Lagna (${params.lagna.degreeInRasi.formatted}),`,
    `In ${params.nakshatra.janmaRasi.en} Rasi,`,
    `In ${params.nakshatra.navamsaRasi.en} Navamsa,`,
    `In ${params.nakshatra.nakshatra.en} Nakshatra, Padham ${params.nakshatra.padham},`,
    `For Adiyantham Parama Nazhigai ${adiyanthamDisplay},`,
    `Elapsed: ${elapsedDisplay}, Remaining: ${remainingDisplay},`,
    `With ${params.dasa.lord.en} Dasa balance of ${tb.years} years, ${tb.months} months, ${tb.days} days,`,
    `Auspicious birth (Subha Jenanam) of ${params.name}.`,
  ];

  return {
    tamilLines,
    tamilFullText: tamilLines.join("\n"),
    englishLines,
    englishFullText: englishLines.join("\n"),
    derivedCalendar: cal,
  };
}
