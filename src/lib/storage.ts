import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { getPrismaClient } from "./prisma";
import {
  calculateHoroscope,
  AyanamsaType,
  CalculationMode,
  DisplayLanguage,
  EphemerisSystem,
  Gender,
  HoroscopeCalculationResult,
  HoroscopeInput,
  LagnaTableEntry,
  ManualPlanetInput,
  NodeType,
  PanchangamFormInput,
  SavedHoroscopeRecord,
} from "./astro";

export interface AppSettingsData {
  defaultAyanamsa: AyanamsaType;
  customAyanamsa: number | null;
  defaultNodeType: NodeType;
  defaultTimezone: string;
  defaultLanguage: DisplayLanguage;
  defaultCalculationMode: CalculationMode;
  defaultEphemerisSystem: EphemerisSystem;
  panchangamSource: string;
}

export const DEFAULT_APP_SETTINGS: AppSettingsData = {
  defaultAyanamsa: "LAHIRI",
  customAyanamsa: null,
  defaultNodeType: "MEAN",
  defaultTimezone: "Asia/Kolkata",
  defaultLanguage: "bilingual",
  defaultCalculationMode: "COMBINED",
  defaultEphemerisSystem: "VAKYA",
  panchangamSource: "Sri Vaishnava Vakya Panchangam",
};

interface LocalStoreFile {
  horoscopes: SavedHoroscopeRecord[];
  settings: AppSettingsData;
}

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME,
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "jathagam-data")
  : path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "horoscopes.json");

const globalForStore = globalThis as unknown as {
  __jathagamLocalStore?: LocalStoreFile;
};

async function readLocalStore(): Promise<LocalStoreFile> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreFile>;
    const store: LocalStoreFile = {
      horoscopes: Array.isArray(parsed.horoscopes) ? parsed.horoscopes : [],
      settings: { ...DEFAULT_APP_SETTINGS, ...(parsed.settings ?? {}) },
    };
    globalForStore.__jathagamLocalStore = store;
    return store;
  } catch {
    if (globalForStore.__jathagamLocalStore) {
      return globalForStore.__jathagamLocalStore;
    }
    const empty: LocalStoreFile = {
      horoscopes: [],
      settings: { ...DEFAULT_APP_SETTINGS },
    };
    globalForStore.__jathagamLocalStore = empty;
    return empty;
  }
}

async function writeLocalStore(store: LocalStoreFile): Promise<void> {
  globalForStore.__jathagamLocalStore = store;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Read-only or restricted filesystem fallback: data remains in memory for this runtime instance.
  }
}

function mapPrismaRecordToSaved(row: {
  id: string;
  name: string;
  gender: string;
  dob: string;
  birthTime: string;
  birthplace: string;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsa: string;
  customAyanamsa: number | null;
  calculationMode: string;
  nodeType: string;
  tamilYear: string | null;
  tamilMonth: string | null;
  tamilDate: string | null;
  lagnaTableJson: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  panchangamInput: {
    nakshatra: number;
    todayStarDuration: string;
    previousStarEnding: string;
    sunrise: string;
    source: string | null;
    panchangamAyanamsa: string | null;
  } | null;
  planetaryPositions: Array<{
    planet: string;
    inputMode: string;
    rasi: number;
    degree: number | null;
    minutes: number | null;
    seconds: number | null;
    retrograde: boolean;
  }>;
  calculatedResult: {
    fullResultJson: string;
  } | null;
}): SavedHoroscopeRecord {
  const manualPlanets: ManualPlanetInput[] = row.planetaryPositions
    .filter((p) => p.planet !== "MOON")
    .map((p) => ({
      planet: p.planet as ManualPlanetInput["planet"],
      inputMode: p.inputMode as ManualPlanetInput["inputMode"],
      rasi: p.rasi,
      degree: p.degree,
      minutes: p.minutes,
      seconds: p.seconds,
      retrograde: p.retrograde,
    }));

  const lagnaTable: LagnaTableEntry[] | null = row.lagnaTableJson
    ? (JSON.parse(row.lagnaTableJson) as LagnaTableEntry[])
    : null;

  const panchangam: PanchangamFormInput | null = row.panchangamInput
    ? {
        nakshatra: row.panchangamInput.nakshatra,
        todayStarDuration: row.panchangamInput.todayStarDuration,
        previousStarEnding: row.panchangamInput.previousStarEnding,
        sunrise: row.panchangamInput.sunrise,
        source: row.panchangamInput.source,
        panchangamAyanamsa: row.panchangamInput.panchangamAyanamsa,
      }
    : null;

  const result: HoroscopeCalculationResult = row.calculatedResult
    ? (JSON.parse(row.calculatedResult.fullResultJson) as HoroscopeCalculationResult)
    : calculateHoroscope({
        name: row.name,
        gender: row.gender as Gender,
        dob: row.dob,
        birthTime: row.birthTime,
        birthplace: row.birthplace,
        latitude: row.latitude,
        longitude: row.longitude,
        timezone: row.timezone,
        ayanamsa: row.ayanamsa as AyanamsaType,
        customAyanamsa: row.customAyanamsa,
        calculationMode: row.calculationMode as CalculationMode,
        nodeType: row.nodeType as NodeType,
        tamilYear: row.tamilYear,
        tamilMonth: row.tamilMonth,
        tamilDate: row.tamilDate,
        notes: row.notes,
        panchangam,
        manualPlanets,
        lagnaTable,
      });

  return {
    id: row.id,
    name: row.name,
    gender: row.gender as Gender,
    dob: row.dob,
    birthTime: row.birthTime,
    birthplace: row.birthplace,
    latitude: row.latitude,
    longitude: row.longitude,
    timezone: row.timezone,
    ayanamsa: row.ayanamsa as AyanamsaType,
    customAyanamsa: row.customAyanamsa,
    calculationMode: row.calculationMode as CalculationMode,
    nodeType: row.nodeType as NodeType,
    tamilYear: row.tamilYear,
    tamilMonth: row.tamilMonth,
    tamilDate: row.tamilDate,
    notes: row.notes,
    lagnaTable,
    panchangam,
    manualPlanets,
    result,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    storageBackend: "postgresql",
  };
}

export async function getStorageStatus(): Promise<{
  backend: "postgresql" | "local-json";
  message: string;
}> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return {
      backend: "local-json",
      message: IS_SERVERLESS
        ? "DATABASE_URL is not configured. Using temporary serverless storage (/tmp). Connect PostgreSQL for permanent saves."
        : "DATABASE_URL is not configured. Using local JSON storage (data/horoscopes.json).",
    };
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return {
      backend: "postgresql",
      message: "Connected to PostgreSQL via Prisma ORM.",
    };
  } catch {
    return {
      backend: "local-json",
      message: IS_SERVERLESS
        ? "PostgreSQL unreachable. Using temporary serverless storage (/tmp). Verify DATABASE_URL for permanent saves."
        : "PostgreSQL unreachable. Automatically using local JSON fallback (data/horoscopes.json).",
    };
  }
}

export async function listHoroscopes(search?: string): Promise<{
  items: SavedHoroscopeRecord[];
  backend: "postgresql" | "local-json";
}> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const rows = await prisma.horoscope.findMany({
        where: search?.trim()
          ? {
              OR: [
                { name: { contains: search.trim(), mode: "insensitive" } },
                { birthplace: { contains: search.trim(), mode: "insensitive" } },
              ],
            }
          : undefined,
        include: {
          panchangamInput: true,
          planetaryPositions: true,
          calculatedResult: true,
        },
        orderBy: { createdAt: "desc" },
      });
      return {
        items: rows.map(mapPrismaRecordToSaved),
        backend: "postgresql",
      };
    } catch {
      // fallback below
    }
  }

  const store = await readLocalStore();
  let items = store.horoscopes.map((h) => ({ ...h, storageBackend: "local-json" as const }));
  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.birthplace.toLowerCase().includes(q) ||
        h.result.nakshatra.nakshatra.en.toLowerCase().includes(q) ||
        h.result.nakshatra.nakshatra.ta.toLowerCase().includes(q),
    );
  }
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { items, backend: "local-json" };
}

export async function getHoroscopeById(id: string): Promise<SavedHoroscopeRecord | null> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const row = await prisma.horoscope.findUnique({
        where: { id },
        include: {
          panchangamInput: true,
          planetaryPositions: true,
          calculatedResult: true,
        },
      });
      if (row) return mapPrismaRecordToSaved(row);
    } catch {
      // fallback below
    }
  }

  const store = await readLocalStore();
  const found = store.horoscopes.find((h) => h.id === id);
  return found ? { ...found, storageBackend: "local-json" } : null;
}

export async function createHoroscope(
  input: HoroscopeInput,
): Promise<SavedHoroscopeRecord> {
  const result = calculateHoroscope(input);
  const now = new Date().toISOString();
  const prisma = getPrismaClient();

  if (prisma) {
    try {
      const created = await prisma.horoscope.create({
        data: {
          name: input.name,
          gender: input.gender,
          dob: input.dob,
          birthTime: input.birthTime,
          birthplace: input.birthplace,
          latitude: input.latitude,
          longitude: input.longitude,
          timezone: input.timezone,
          ayanamsa: input.ayanamsa,
          customAyanamsa: input.customAyanamsa ?? null,
          calculationMode: input.calculationMode,
          nodeType: input.nodeType,
          tamilYear: input.tamilYear ?? null,
          tamilMonth: input.tamilMonth ?? null,
          tamilDate: input.tamilDate ?? null,
          lagnaTableJson: input.lagnaTable ? JSON.stringify(input.lagnaTable) : null,
          notes: input.notes ?? null,
          panchangamInput: input.panchangam
            ? {
                create: {
                  nakshatra: input.panchangam.nakshatra,
                  todayStarDuration: input.panchangam.todayStarDuration,
                  previousStarEnding: input.panchangam.previousStarEnding,
                  sunrise: input.panchangam.sunrise,
                  source: input.panchangam.source ?? null,
                  panchangamAyanamsa: input.panchangam.panchangamAyanamsa ?? null,
                  isBeforeSunrise: result.udhayathi?.isBeforeSunrise ?? false,
                },
              }
            : undefined,
          planetaryPositions: {
            create: (input.manualPlanets ?? []).map((p) => {
              const calc = result.planets.find((cp) => cp.planet.key === p.planet);
              return {
                planet: p.planet,
                inputMode: p.inputMode,
                rasi: p.rasi,
                degree: p.degree ?? null,
                minutes: p.minutes ?? null,
                seconds: p.seconds ?? null,
                retrograde: Boolean(p.retrograde),
                source: "MANUAL",
                longitude: calc?.longitude ?? null,
              };
            }),
          },
          calculatedResult: {
            create: {
              adiyantham: result.adiyantham?.adiyanthamParamaNazhigai.formatted ?? null,
              previousRemaining: result.adiyantham?.previousDayRemaining.formatted ?? null,
              udhayathiNazhigai: result.udhayathi?.udhayathiNazhigai.formatted ?? null,
              elapsedDuration: result.udhayathi?.birthNakshatraElapsed.formatted ?? null,
              remainingDuration: result.udhayathi?.remainingNakshatraDuration.formatted ?? null,
              nakshatra: result.nakshatra.nakshatra.en,
              nakshatraTamil: result.nakshatra.nakshatra.ta,
              padham: result.nakshatra.padham,
              moonRasi: result.nakshatra.janmaRasi.en,
              moonRasiTamil: result.nakshatra.janmaRasi.ta,
              traditionalMoonLon: result.moon.traditionalEstimated?.longitude ?? null,
              astronomicalMoonLon: result.moon.astronomical.longitude,
              lagna: result.lagna.lagnaRasi.en,
              lagnaTamil: result.lagna.lagnaRasi.ta,
              lagnaDegree: result.lagna.degreeInRasi.totalDegrees,
              lagnaNavamsa: result.lagna.navamsaRasi.en,
              dasaLord: result.dasa.lord.en,
              dasaLordTamil: result.dasa.lord.ta,
              dasaYears: result.dasa.traditionalBalance.years,
              dasaMonths: result.dasa.traditionalBalance.months,
              dasaDays: result.dasa.traditionalBalance.days,
              ayanamsa: result.ayanamsaType,
              ayanamsaValue: result.ayanamsaValue,
              auditLogJson: JSON.stringify(result.auditLog),
              fullResultJson: JSON.stringify(result),
            },
          },
        },
        include: {
          panchangamInput: true,
          planetaryPositions: true,
          calculatedResult: true,
        },
      });
      return mapPrismaRecordToSaved(created);
    } catch {
      // fallback below
    }
  }

  const record: SavedHoroscopeRecord = {
    id: crypto.randomUUID(),
    ...input,
    result,
    createdAt: now,
    updatedAt: now,
    storageBackend: "local-json",
  };
  const store = await readLocalStore();
  store.horoscopes.unshift(record);
  await writeLocalStore(store);
  return record;
}

export async function updateHoroscope(
  id: string,
  input: HoroscopeInput,
): Promise<SavedHoroscopeRecord | null> {
  const result = calculateHoroscope(input);
  const now = new Date().toISOString();
  const prisma = getPrismaClient();

  if (prisma) {
    try {
      const existing = await prisma.horoscope.findUnique({ where: { id } });
      if (existing) {
        await prisma.planetaryPosition.deleteMany({ where: { horoscopeId: id } });
        const updated = await prisma.horoscope.update({
          where: { id },
          data: {
            name: input.name,
            gender: input.gender,
            dob: input.dob,
            birthTime: input.birthTime,
            birthplace: input.birthplace,
            latitude: input.latitude,
            longitude: input.longitude,
            timezone: input.timezone,
            ayanamsa: input.ayanamsa,
            customAyanamsa: input.customAyanamsa ?? null,
            calculationMode: input.calculationMode,
            nodeType: input.nodeType,
            tamilYear: input.tamilYear ?? null,
            tamilMonth: input.tamilMonth ?? null,
            tamilDate: input.tamilDate ?? null,
            lagnaTableJson: input.lagnaTable ? JSON.stringify(input.lagnaTable) : null,
            notes: input.notes ?? null,
            panchangamInput: input.panchangam
              ? {
                  upsert: {
                    create: {
                      nakshatra: input.panchangam.nakshatra,
                      todayStarDuration: input.panchangam.todayStarDuration,
                      previousStarEnding: input.panchangam.previousStarEnding,
                      sunrise: input.panchangam.sunrise,
                      source: input.panchangam.source ?? null,
                      panchangamAyanamsa: input.panchangam.panchangamAyanamsa ?? null,
                      isBeforeSunrise: result.udhayathi?.isBeforeSunrise ?? false,
                    },
                    update: {
                      nakshatra: input.panchangam.nakshatra,
                      todayStarDuration: input.panchangam.todayStarDuration,
                      previousStarEnding: input.panchangam.previousStarEnding,
                      sunrise: input.panchangam.sunrise,
                      source: input.panchangam.source ?? null,
                      panchangamAyanamsa: input.panchangam.panchangamAyanamsa ?? null,
                      isBeforeSunrise: result.udhayathi?.isBeforeSunrise ?? false,
                    },
                  },
                }
              : { delete: undefined },
            planetaryPositions: {
              create: (input.manualPlanets ?? []).map((p) => {
                const calc = result.planets.find((cp) => cp.planet.key === p.planet);
                return {
                  planet: p.planet,
                  inputMode: p.inputMode,
                  rasi: p.rasi,
                  degree: p.degree ?? null,
                  minutes: p.minutes ?? null,
                  seconds: p.seconds ?? null,
                  retrograde: Boolean(p.retrograde),
                  source: "MANUAL",
                  longitude: calc?.longitude ?? null,
                };
              }),
            },
            calculatedResult: {
              upsert: {
                create: {
                  adiyantham: result.adiyantham?.adiyanthamParamaNazhigai.formatted ?? null,
                  previousRemaining: result.adiyantham?.previousDayRemaining.formatted ?? null,
                  udhayathiNazhigai: result.udhayathi?.udhayathiNazhigai.formatted ?? null,
                  elapsedDuration: result.udhayathi?.birthNakshatraElapsed.formatted ?? null,
                  remainingDuration: result.udhayathi?.remainingNakshatraDuration.formatted ?? null,
                  nakshatra: result.nakshatra.nakshatra.en,
                  nakshatraTamil: result.nakshatra.nakshatra.ta,
                  padham: result.nakshatra.padham,
                  moonRasi: result.nakshatra.janmaRasi.en,
                  moonRasiTamil: result.nakshatra.janmaRasi.ta,
                  traditionalMoonLon: result.moon.traditionalEstimated?.longitude ?? null,
                  astronomicalMoonLon: result.moon.astronomical.longitude,
                  lagna: result.lagna.lagnaRasi.en,
                  lagnaTamil: result.lagna.lagnaRasi.ta,
                  lagnaDegree: result.lagna.degreeInRasi.totalDegrees,
                  lagnaNavamsa: result.lagna.navamsaRasi.en,
                  dasaLord: result.dasa.lord.en,
                  dasaLordTamil: result.dasa.lord.ta,
                  dasaYears: result.dasa.traditionalBalance.years,
                  dasaMonths: result.dasa.traditionalBalance.months,
                  dasaDays: result.dasa.traditionalBalance.days,
                  ayanamsa: result.ayanamsaType,
                  ayanamsaValue: result.ayanamsaValue,
                  auditLogJson: JSON.stringify(result.auditLog),
                  fullResultJson: JSON.stringify(result),
                },
                update: {
                  adiyantham: result.adiyantham?.adiyanthamParamaNazhigai.formatted ?? null,
                  previousRemaining: result.adiyantham?.previousDayRemaining.formatted ?? null,
                  udhayathiNazhigai: result.udhayathi?.udhayathiNazhigai.formatted ?? null,
                  elapsedDuration: result.udhayathi?.birthNakshatraElapsed.formatted ?? null,
                  remainingDuration: result.udhayathi?.remainingNakshatraDuration.formatted ?? null,
                  nakshatra: result.nakshatra.nakshatra.en,
                  nakshatraTamil: result.nakshatra.nakshatra.ta,
                  padham: result.nakshatra.padham,
                  moonRasi: result.nakshatra.janmaRasi.en,
                  moonRasiTamil: result.nakshatra.janmaRasi.ta,
                  traditionalMoonLon: result.moon.traditionalEstimated?.longitude ?? null,
                  astronomicalMoonLon: result.moon.astronomical.longitude,
                  lagna: result.lagna.lagnaRasi.en,
                  lagnaTamil: result.lagna.lagnaRasi.ta,
                  lagnaDegree: result.lagna.degreeInRasi.totalDegrees,
                  lagnaNavamsa: result.lagna.navamsaRasi.en,
                  dasaLord: result.dasa.lord.en,
                  dasaLordTamil: result.dasa.lord.ta,
                  dasaYears: result.dasa.traditionalBalance.years,
                  dasaMonths: result.dasa.traditionalBalance.months,
                  dasaDays: result.dasa.traditionalBalance.days,
                  ayanamsa: result.ayanamsaType,
                  ayanamsaValue: result.ayanamsaValue,
                  auditLogJson: JSON.stringify(result.auditLog),
                  fullResultJson: JSON.stringify(result),
                  calculatedAt: new Date(),
                },
              },
            },
          },
          include: {
            panchangamInput: true,
            planetaryPositions: true,
            calculatedResult: true,
          },
        });
        return mapPrismaRecordToSaved(updated);
      }
    } catch {
      // fallback below
    }
  }

  const store = await readLocalStore();
  const idx = store.horoscopes.findIndex((h) => h.id === id);
  if (idx === -1) return null;
  const existing = store.horoscopes[idx]!;
  const updated: SavedHoroscopeRecord = {
    ...existing,
    ...input,
    id,
    result,
    updatedAt: now,
    storageBackend: "local-json",
  };
  store.horoscopes[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

export async function recalculateHoroscopeById(
  id: string,
): Promise<SavedHoroscopeRecord | null> {
  const existing = await getHoroscopeById(id);
  if (!existing) return null;
  return updateHoroscope(id, {
    name: existing.name,
    gender: existing.gender,
    dob: existing.dob,
    birthTime: existing.birthTime,
    birthplace: existing.birthplace,
    latitude: existing.latitude,
    longitude: existing.longitude,
    timezone: existing.timezone,
    ayanamsa: existing.ayanamsa,
    customAyanamsa: existing.customAyanamsa,
    calculationMode: existing.calculationMode,
    ephemerisSystem: existing.ephemerisSystem ?? "VAKYA",
    nodeType: existing.nodeType,
    tamilYear: existing.tamilYear,
    tamilMonth: existing.tamilMonth,
    tamilDate: existing.tamilDate,
    notes: existing.notes,
    panchangam: existing.panchangam,
    manualPlanets: existing.manualPlanets ?? [],
    lagnaTable: existing.lagnaTable,
  });
}

export async function deleteHoroscope(id: string): Promise<boolean> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      await prisma.horoscope.delete({ where: { id } });
      return true;
    } catch {
      // fallback below
    }
  }

  const store = await readLocalStore();
  const before = store.horoscopes.length;
  store.horoscopes = store.horoscopes.filter((h) => h.id !== id);
  if (store.horoscopes.length === before) return false;
  await writeLocalStore(store);
  return true;
}

export async function getAppSettings(): Promise<AppSettingsData> {
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const row = await prisma.appSetting.findUnique({ where: { key: "defaults" } });
      if (row) {
        return { ...DEFAULT_APP_SETTINGS, ...(JSON.parse(row.value) as Partial<AppSettingsData>) };
      }
    } catch {
      // fallback
    }
  }
  const store = await readLocalStore();
  return store.settings;
}

export async function saveAppSettings(data: Partial<AppSettingsData>): Promise<AppSettingsData> {
  const current = await getAppSettings();
  const merged: AppSettingsData = { ...current, ...data };
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      await prisma.appSetting.upsert({
        where: { key: "defaults" },
        create: { key: "defaults", value: JSON.stringify(merged) },
        update: { value: JSON.stringify(merged) },
      });
    } catch {
      // fallback
    }
  }
  const store = await readLocalStore();
  store.settings = merged;
  await writeLocalStore(store);
  return merged;
}
