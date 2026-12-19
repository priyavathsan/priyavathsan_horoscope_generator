import { DmsValue, NazhigaiVinadi } from "./types";

export const VINADI_PER_NAZHIGAI = 60;
export const NAZHIGAI_PER_DAY = 60;
export const VINADI_PER_DAY = NAZHIGAI_PER_DAY * VINADI_PER_NAZHIGAI; // 3600
export const MINUTES_PER_NAZHIGAI = 24;
export const SECONDS_PER_VINADI = 24;

/**
 * Exact integer rational number (BigInt) for division without floating-point drift.
 */
export interface Rational {
  num: bigint;
  den: bigint;
}

function absBigInt(x: bigint): bigint {
  return x < 0n ? -x : x;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function makeRational(num: bigint | number, den: bigint | number = 1n): Rational {
  let n = BigInt(num);
  let d = BigInt(den);
  if (d === 0n) throw new Error("Division by zero in rational arithmetic");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcdBigInt(n, d);
  return { num: n / g, den: d / g };
}

export function rationalToNumber(r: Rational): number {
  return Number(r.num) / Number(r.den);
}

export function formatRational(r: Rational): string {
  return `${r.num.toString()} / ${r.den.toString()}`;
}

export function fromTotalVinadi(totalVinadi: number): NazhigaiVinadi {
  if (!Number.isInteger(totalVinadi)) {
    throw new Error(`Total Vinadi must be an integer, received ${totalVinadi}`);
  }
  const sign = totalVinadi < 0 ? "-" : "";
  const abs = Math.abs(totalVinadi);
  const nazhigai = Math.floor(abs / VINADI_PER_NAZHIGAI);
  const vinadi = abs % VINADI_PER_NAZHIGAI;
  const formatted = `${sign}${nazhigai}.${String(vinadi).padStart(2, "0")}`;
  return {
    nazhigai: totalVinadi < 0 ? -nazhigai : nazhigai,
    vinadi,
    totalVinadi,
    formatted,
    labelEn: `${sign}${nazhigai} Nazhigai ${String(vinadi).padStart(2, "0")} Vinadi`,
    labelTa: `${sign}${nazhigai} நாழிகை ${String(vinadi).padStart(2, "0")} வினாடி`,
  };
}

/**
 * Parses Nazhigai.Vinadi string (e.g. "52.05", "57.59", "60", "9.5") strictly
 * using string splitting and integer arithmetic — never floating point subtraction.
 */
export function parseNazhigai(input: string): NazhigaiVinadi {
  const trimmed = input.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error(
      `Invalid Nazhigai.Vinadi value "${input}". Expected non-negative format like "52.05" or "57.59".`,
    );
  }
  const [nStr = "0", vStrRaw] = trimmed.split(".");
  const nazhigai = Number.parseInt(nStr, 10);
  const vinadi = vStrRaw !== undefined ? Number.parseInt(vStrRaw.padEnd(2, "0"), 10) : 0;

  if (!Number.isInteger(nazhigai) || nazhigai < 0) {
    throw new Error(`Nazhigai must be a non-negative integer, received "${nStr}".`);
  }
  if (!Number.isInteger(vinadi) || vinadi < 0 || vinadi >= VINADI_PER_NAZHIGAI) {
    throw new Error(`Vinadi must be between 00 and 59, received "${vStrRaw}" (${vinadi}).`);
  }

  return fromTotalVinadi(nazhigai * VINADI_PER_NAZHIGAI + vinadi);
}

/**
 * Exact base-60 addition in integer Vinadi.
 */
export function addNazhigai(a: NazhigaiVinadi, b: NazhigaiVinadi): NazhigaiVinadi {
  return fromTotalVinadi(a.totalVinadi + b.totalVinadi);
}

/**
 * Exact base-60 subtraction in integer Vinadi.
 */
export function subtractNazhigai(a: NazhigaiVinadi, b: NazhigaiVinadi): NazhigaiVinadi {
  return fromTotalVinadi(a.totalVinadi - b.totalVinadi);
}

/**
 * Formats a rational number of Vinadi as Nazhigai.Vinadi (rounding to nearest integer Vinadi for display only).
 */
export function formatRationalVinadi(r: Rational): NazhigaiVinadi {
  const rounded = Number((r.num * 2n + r.den) / (2n * r.den));
  return fromTotalVinadi(rounded);
}

/**
 * Parses HH:mm or HH:mm:ss into total integer seconds since civil midnight (0..86399).
 */
export function parseTimeToSeconds(timeStr: string): number {
  const match = timeStr.trim().match(/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);
  if (!match) {
    throw new Error(`Invalid time "${timeStr}". Expected 24-hour HH:mm or HH:mm:ss.`);
  }
  const h = Number.parseInt(match[1] ?? "0", 10);
  const m = Number.parseInt(match[2] ?? "0", 10);
  const s = match[3] ? Number.parseInt(match[3], 10) : 0;
  return h * 3600 + m * 60 + s;
}

/**
 * Converts elapsed seconds (from sunrise) into exact Nazhigai.Vinadi.
 * 1 Vinadi = 24 seconds. Rounds to nearest integer Vinadi using exact integer arithmetic.
 */
export function secondsToNazhigai(elapsedSeconds: number): NazhigaiVinadi {
  if (elapsedSeconds < 0) {
    throw new Error(`Elapsed seconds cannot be negative: ${elapsedSeconds}`);
  }
  // Exact rounding of elapsedSeconds / 24
  const totalVinadi = Math.floor((elapsedSeconds + 12) / SECONDS_PER_VINADI);
  return fromTotalVinadi(totalVinadi);
}

export function normalizeDegrees(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function toDms(totalDegrees: number): DmsValue {
  const normalized = ((totalDegrees % 360) + 360) % 360;
  const isNeg = totalDegrees < 0 && totalDegrees > -360;
  const val = isNeg ? Math.abs(totalDegrees) : totalDegrees >= 0 ? totalDegrees : normalized;
  let totalSec = Math.round(val * 3600);
  const degrees = Math.floor(totalSec / 3600);
  totalSec -= degrees * 3600;
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec - minutes * 60;
  const sign = isNeg ? "-" : "";
  return {
    degrees,
    minutes,
    seconds,
    totalDegrees,
    formatted: `${sign}${degrees}° ${String(minutes).padStart(2, "0")}' ${String(seconds).padStart(2, "0")}"`,
  };
}

export function dmsToDecimal(deg: number, min: number = 0, sec: number = 0): number {
  return deg + min / 60 + sec / 3600;
}

/**
 * Converts a Gregorian calendar date+time in a given IANA timezone into a UTC Date.
 * Uses Node's native Intl.DateTimeFormat — supports Asia/Kolkata and every IANA timezone with DST.
 */
export function localDateTimeToUtc(dob: string, timeStr: string, timezone: string): Date {
  const dateParts = dob.split("-").map((p) => Number.parseInt(p, 10));
  const year = dateParts[0] ?? 2000;
  const month = dateParts[1] ?? 1;
  const day = dateParts[2] ?? 1;

  const tMatch = timeStr.trim().match(/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);
  if (!tMatch) {
    throw new Error(`Invalid birth time "${timeStr}"`);
  }
  const hour = Number.parseInt(tMatch[1] ?? "0", 10);
  const minute = Number.parseInt(tMatch[2] ?? "0", 10);
  const second = tMatch[3] ? Number.parseInt(tMatch[3], 10) : 0;

  // Initial UTC guess treating wall clock as UTC
  const naiveUtc = Date.UTC(year, month - 1, day, hour, minute, second);

  const getOffsetMinutes = (utcMs: number): number => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(new Date(utcMs));
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== "literal") map[p.type] = Number.parseInt(p.value, 10);
    }
    const h = map.hour === 24 ? 0 : (map.hour ?? 0);
    const asUtc = Date.UTC(map.year ?? year, (map.month ?? month) - 1, map.day ?? day, h, map.minute ?? 0, map.second ?? 0);
    return (asUtc - utcMs) / 60000;
  };

  // Refine twice to handle DST transitions cleanly
  const offset1 = getOffsetMinutes(naiveUtc);
  const utc1 = naiveUtc - offset1 * 60000;
  const offset2 = getOffsetMinutes(utc1);
  return new Date(naiveUtc - offset2 * 60000);
}

/**
 * Formats a UTC Date as local HH:mm:ss string in the specified IANA timezone.
 */
export function formatUtcInTimezone(date: Date, timezone: string): string {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  return formatter.format(date);
}
