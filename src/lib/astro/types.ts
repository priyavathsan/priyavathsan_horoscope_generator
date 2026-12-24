import { z } from "zod";

export type Gender = "MALE" | "FEMALE" | "OTHER";
export type AyanamsaType = "LAHIRI" | "RAMAN" | "KP" | "CUSTOM";
export type CalculationMode = "TRADITIONAL" | "ASTRONOMICAL" | "COMBINED";
export type EphemerisSystem = "VAKYA" | "THIRUGANITHA";
export type NodeType = "MEAN" | "TRUE";
export type PlanetKey =
  | "SUN"
  | "MOON"
  | "MARS"
  | "MERCURY"
  | "JUPITER"
  | "VENUS"
  | "SATURN"
  | "RAHU"
  | "KETU";
export type NonMoonPlanetKey = Exclude<PlanetKey, "MOON">;
export type PlanetaryInputMode = "RASI_ONLY" | "EXACT";
export type PositionSource = "MANUAL" | "ASTRONOMICAL" | "ESTIMATED";
export type DisplayLanguage = "tamil" | "english" | "bilingual";

export interface NazhigaiVinadi {
  nazhigai: number;
  vinadi: number;
  totalVinadi: number;
  formatted: string; // e.g. "65.54"
  labelEn: string; // e.g. "65 Nazhigai 54 Vinadi"
  labelTa: string; // e.g. "65 நாழிகை 54 வினாடி"
}

export interface DmsValue {
  degrees: number;
  minutes: number;
  seconds: number;
  formatted: string; // e.g. "12° 34' 56\""
  totalDegrees: number;
}

export interface RasiInfo {
  index: number; // 0..11 (Mesham..Meenam)
  en: string;
  ta: string;
  sanskrit: string;
  lord: PlanetKey;
  modality: "MOVABLE" | "FIXED" | "DUAL";
  element: "FIRE" | "EARTH" | "AIR" | "WATER";
  gridRow: number; // 0..3 in South Indian 4x4 chart
  gridCol: number; // 0..3 in South Indian 4x4 chart
}

export interface NakshatraInfo {
  index: number; // 0..26
  en: string;
  ta: string;
  lord: PlanetKey;
  startLongitude: number; // index * 13.333333...
  endLongitude: number;
}

export interface PadhamMapping {
  nakshatraIndex: number;
  padham: 1 | 2 | 3 | 4;
  globalPadhamIndex: number; // 0..107
  rasiIndex: number; // 0..11
  navamsaIndex: number; // 0..11
  startLongitude: number;
  endLongitude: number;
}

export interface DasaLordInfo {
  planet: PlanetKey;
  en: string;
  ta: string;
  years: number;
  orderIndex: number; // 0..8
}

export interface PlanetInfo {
  key: PlanetKey;
  en: string;
  ta: string;
  tamilAbbr: string;
  englishAbbr: string;
  canRetrograde: boolean;
  color: string;
}

export interface LagnaTableEntry {
  rasiIndex: number; // 0..11
  duration: string; // Nazhigai.Vinadi e.g. "4.45"
}

export interface ManualPlanetInput {
  planet: NonMoonPlanetKey;
  inputMode: PlanetaryInputMode;
  rasi: number; // 0..11
  degree?: number | null;
  minutes?: number | null;
  seconds?: number | null;
  retrograde?: boolean;
}

export interface PanchangamFormInput {
  nakshatra: number; // 0..26
  todayStarDuration: string; // Nazhigai.Vinadi
  previousStarEnding: string; // Nazhigai.Vinadi
  sunrise: string; // HH:mm or HH:mm:ss
  source?: string | null;
  panchangamAyanamsa?: string | null;
}

export interface HoroscopeInput {
  name: string;
  gender: Gender;
  dob: string; // YYYY-MM-DD
  birthTime: string; // HH:mm or HH:mm:ss
  birthplace: string;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsa: AyanamsaType;
  customAyanamsa?: number | null;
  calculationMode: CalculationMode;
  ephemerisSystem?: EphemerisSystem;
  nodeType: NodeType;
  tamilYear?: string | null;
  tamilMonth?: string | null;
  tamilDate?: string | null;
  notes?: string | null;
  panchangam?: PanchangamFormInput | null;
  manualPlanets?: ManualPlanetInput[];
  lagnaTable?: LagnaTableEntry[] | null;
}

export interface AuditLogEntry {
  step: number;
  engine: string;
  titleEn: string;
  titleTa: string;
  formula?: string;
  detailsEn: string;
  detailsTa?: string;
  severity?: "INFO" | "WARNING";
}

export interface PadhamBoundary {
  padham: 1 | 2 | 3 | 4;
  start: NazhigaiVinadi;
  end: NazhigaiVinadi;
  startRational: string;
  endRational: string;
  rasi: RasiInfo;
  navamsa: RasiInfo;
  isBirthPadham: boolean;
}

export interface AdiyanthamResult {
  previousStarEnding: NazhigaiVinadi;
  previousDayRemaining: NazhigaiVinadi;
  todayStarDuration: NazhigaiVinadi;
  adiyanthamParamaNazhigai: NazhigaiVinadi;
  warnings: string[];
  workingLinesEn: string[];
  workingLinesTa: string[];
}

export interface UdhayathiResult {
  sunrise: string;
  birthTime: string;
  timezone: string;
  elapsedMinutesFromSunrise: number;
  elapsedSecondsFromSunrise: number;
  isBeforeSunrise: boolean;
  isAfterMidnightBeforeSunrise: boolean;
  panchangamDateNote: string;
  udhayathiNazhigai: NazhigaiVinadi;
  previousDayRemaining: NazhigaiVinadi;
  birthNakshatraElapsed: NazhigaiVinadi;
  remainingNakshatraDuration: NazhigaiVinadi;
  isWithinProvidedNakshatra: boolean;
  warnings: string[];
}

export interface NakshatraCalculationResult {
  nakshatra: NakshatraInfo;
  padham: 1 | 2 | 3 | 4;
  janmaRasi: RasiInfo;
  navamsaRasi: RasiInfo;
  elapsedFractionRational: string; // e.g. "1053 / 3954"
  elapsedFractionDecimal: number;
  remainingFractionRational: string;
  remainingFractionDecimal: number;
  padhamBoundaries: PadhamBoundary[];
  astronomicalComparison?: {
    nakshatra: NakshatraInfo;
    padham: 1 | 2 | 3 | 4;
    janmaRasi: RasiInfo;
    matchesTraditionalStar: boolean;
    matchesTraditionalPadham: boolean;
  };
}

export interface MoonPositionResult {
  traditionalEstimated?: {
    longitude: number;
    dms: DmsValue;
    rasi: RasiInfo;
    degreeInRasi: DmsValue;
    navamsa: RasiInfo;
    nakshatra: NakshatraInfo;
    padham: 1 | 2 | 3 | 4;
    note: string;
  };
  astronomical: {
    longitude: number;
    dms: DmsValue;
    rasi: RasiInfo;
    degreeInRasi: DmsValue;
    navamsa: RasiInfo;
    nakshatra: NakshatraInfo;
    padham: 1 | 2 | 3 | 4;
  };
  differenceDegrees?: number;
  differenceFormatted?: string;
}

export interface TraditionalLagnaResult {
  tableEntries: Array<{
    rasi: RasiInfo;
    duration: NazhigaiVinadi;
    cumulativeStart: NazhigaiVinadi;
    cumulativeEnd: NazhigaiVinadi;
    containsBirth: boolean;
  }>;
  lagnaRasi: RasiInfo;
  elapsedInLagna: NazhigaiVinadi;
  remainingInLagna: NazhigaiVinadi;
  note: string;
}

export interface LagnaResult {
  tropicalAscendant: number;
  tropicalAscendantDms: DmsValue;
  ayanamsaType: AyanamsaType;
  ayanamsaValue: number;
  ayanamsaDms: DmsValue;
  siderealAscendant: number;
  siderealAscendantDms: DmsValue;
  lagnaRasi: RasiInfo;
  degreeInRasi: DmsValue;
  navamsaRasi: RasiInfo;
  nakshatra: NakshatraInfo;
  padham: 1 | 2 | 3 | 4;
  localSiderealTimeHours: number;
  obliquityDegrees: number;
  traditionalLagna?: TraditionalLagnaResult;
  hasDiscrepancy?: boolean;
  discrepancyNote?: string;
}

export interface AntardashaPeriod {
  lord: DasaLordInfo;
  mahadashaLord: DasaLordInfo;
  startDate: string; // ISO YYYY-MM-DD
  endDate: string;
  durationYears: number;
  durationTraditional: { years: number; months: number; days: number };
  isCurrent: boolean;
}

export interface MahadashaPeriod {
  lord: DasaLordInfo;
  startDate: string;
  endDate: string;
  totalYears: number;
  effectiveYears: number;
  isBirthDasa: boolean;
  isCurrent: boolean;
  antardashas: AntardashaPeriod[];
}

export interface DasaResult {
  lord: DasaLordInfo;
  remainingFractionRational: string;
  remainingFractionDecimal: number;
  traditionalBalance: {
    years: number;
    months: number;
    days: number;
    totalDays360: number;
    exactDays360: number;
    roundedMode: { years: number; months: number; days: number };
    floorMode: { years: number; months: number; days: number };
    labelEn: string;
    labelTa: string;
  };
  calendarEquivalent: {
    years: number;
    months: number;
    days: number;
    totalDaysGregorian: number;
    firstDasaEndDate: string;
    firstDasaStartDateTheoretical: string;
  };
  elapsedBeforeBirthTraditional: { years: number; months: number; days: number };
  currentMahadasha: {
    lord: DasaLordInfo;
    startDate: string;
    endDate: string;
  } | null;
  currentAntardasha: {
    mahadashaLord: DasaLordInfo;
    lord: DasaLordInfo;
    startDate: string;
    endDate: string;
  } | null;
  mahadashas: MahadashaPeriod[];
  referenceDate: string;
}

export interface CalculatedPlanetPosition {
  planet: PlanetInfo;
  source: PositionSource;
  inputMode: PlanetaryInputMode;
  longitude: number | null; // null if rasi-only manual input
  longitudeDms: DmsValue | null;
  rasi: RasiInfo;
  degreeInRasi: DmsValue | null;
  retrograde: boolean;
  nakshatra: NakshatraInfo | null;
  padham: (1 | 2 | 3 | 4) | null;
  navamsaRasi: RasiInfo | null;
  navamsaWarning?: string;
  speedDegPerDay?: number;
}

export interface ChartCell {
  rasi: RasiInfo;
  gridRow: number;
  gridCol: number;
  hasLagna: boolean;
  lagnaDegreeLabel?: string;
  planets: Array<{
    key: PlanetKey;
    tamilAbbr: string;
    englishAbbr: string;
    retrograde: boolean;
    color: string;
    degreeLabel?: string;
    source: PositionSource;
  }>;
}

export interface TamilHoroscopeText {
  tamilLines: string[];
  tamilFullText: string;
  englishLines: string[];
  englishFullText: string;
  derivedCalendar: {
    weekdayTa: string;
    weekdayEn: string;
    tamilYear: string;
    tamilMonth: string;
    tamilDate: string;
    isApproximate: boolean;
  };
}

export interface HoroscopeCalculationResult {
  calculatedAt: string;
  calculationMode: CalculationMode;
  ephemerisSystem?: EphemerisSystem;
  ayanamsaType: AyanamsaType;
  ayanamsaValue: number;
  ayanamsaDms: DmsValue;
  nodeType: NodeType;
  ephemerisSource: string;
  birthUtcIso: string;
  julianDayUt: number;
  astronomicalSunriseLocal?: string;
  adiyantham?: AdiyanthamResult;
  udhayathi?: UdhayathiResult;
  nakshatra: NakshatraCalculationResult;
  moon: MoonPositionResult;
  lagna: LagnaResult;
  dasa: DasaResult;
  planets: CalculatedPlanetPosition[];
  rasiChart: ChartCell[];
  navamsaChart: ChartCell[];
  navamsaWarnings: string[];
  tamilText: TamilHoroscopeText;
  warnings: string[];
  auditLog: AuditLogEntry[];
}

export interface SavedHoroscopeRecord {
  id: string;
  name: string;
  gender: Gender;
  dob: string;
  birthTime: string;
  birthplace: string;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsa: AyanamsaType;
  customAyanamsa?: number | null;
  calculationMode: CalculationMode;
  ephemerisSystem?: EphemerisSystem;
  nodeType: NodeType;
  tamilYear?: string | null;
  tamilMonth?: string | null;
  tamilDate?: string | null;
  notes?: string | null;
  lagnaTable?: LagnaTableEntry[] | null;
  panchangam?: PanchangamFormInput | null;
  manualPlanets?: ManualPlanetInput[];
  result: HoroscopeCalculationResult;
  createdAt: string;
  updatedAt: string;
  storageBackend?: "postgresql" | "local-json";
}

// ---------- Zod Validation Schemas ----------

export const nazhigaiStringSchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, "Use Nazhigai.Vinadi format (e.g. 52.05 or 57.59)")
  .refine((val) => {
    const parts = val.split(".");
    if (parts.length === 1) return true;
    const vinadiStr = (parts[1] ?? "0").padEnd(2, "0");
    const vinadi = Number(vinadiStr);
    return vinadi >= 0 && vinadi <= 59;
  }, "Vinadi must be between 00 and 59");

export const timeStringSchema = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Use 24-hour HH:mm or HH:mm:ss format");

export const panchangamInputSchema = z.object({
  nakshatra: z.coerce.number().int().min(0).max(26),
  todayStarDuration: nazhigaiStringSchema,
  previousStarEnding: nazhigaiStringSchema,
  sunrise: timeStringSchema,
  source: z.string().max(200).optional().nullable(),
  panchangamAyanamsa: z.string().max(100).optional().nullable(),
});

export const manualPlanetSchema = z.object({
  planet: z.enum(["SUN", "MARS", "MERCURY", "JUPITER", "VENUS", "SATURN", "RAHU", "KETU"]),
  inputMode: z.enum(["RASI_ONLY", "EXACT"]),
  rasi: z.coerce.number().int().min(0).max(11),
  degree: z.coerce.number().int().min(0).max(29).optional().nullable(),
  minutes: z.coerce.number().int().min(0).max(59).optional().nullable(),
  seconds: z.coerce.number().min(0).max(59.999).optional().nullable(),
  retrograde: z.boolean().optional().default(false),
});

export const lagnaTableEntrySchema = z.object({
  rasiIndex: z.coerce.number().int().min(0).max(11),
  duration: nazhigaiStringSchema,
});

export const horoscopeInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(150),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).default("MALE"),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format"),
  birthTime: timeStringSchema,
  birthplace: z.string().trim().min(1, "Birthplace is required").max(200),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  timezone: z.string().trim().min(1).default("Asia/Kolkata"),
  ayanamsa: z.enum(["LAHIRI", "RAMAN", "KP", "CUSTOM"]).default("LAHIRI"),
  customAyanamsa: z.coerce.number().min(-30).max(60).optional().nullable(),
  calculationMode: z.enum(["TRADITIONAL", "ASTRONOMICAL", "COMBINED"]).default("COMBINED"),
  ephemerisSystem: z.enum(["VAKYA", "THIRUGANITHA"]).default("VAKYA"),
  nodeType: z.enum(["MEAN", "TRUE"]).default("MEAN"),
  tamilYear: z.string().max(100).optional().nullable(),
  tamilMonth: z.string().max(100).optional().nullable(),
  tamilDate: z.string().max(50).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  panchangam: panchangamInputSchema.optional().nullable(),
  manualPlanets: z.array(manualPlanetSchema).optional().default([]),
  lagnaTable: z.array(lagnaTableEntrySchema).optional().nullable(),
});
