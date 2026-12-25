import { EphemerisPlanetData } from "./ephemeris";
import { normalizeDegrees } from "./nazhigai";
import { PlanetKey } from "./types";

/**
 * Classical Surya Siddhanta / Vakya Siddhanta Planetary Engine.
 *
 * Uses classical Mahayuga mean motions, Kalpa apsis revolutions,
 * variable Manda & Sighra epicycles (Ch. 2, verses 34–37), and
 * the 4-step Sphuta procedure (half Sighra -> half Manda -> full Manda -> full Sighra).
 *
 * Note: Longitudes produced by Surya Siddhanta are directly sidereal (Nirayana).
 * Regional printed Tamil Vakya Panchangams (e.g. Pambu, Srirangam, Ahobila Matha)
 * use regional Vakya tables / Bija Samskaras, so slow planets (Jupiter/Saturn)
 * can differ by a few degrees from textbook Surya Siddhanta or Thiruganitha (Drik).
 */

const MAHAYUGA_DAYS = 1577917828;
const MAHAYUGA_YEARS = 4320000;
const KALPA_YEARS = 4320000000;
const ELAPSED_KALI_YEARS = 1955880000; // Years elapsed in Kalpa at start of Kali Yuga

// Midnight at Ujjain (75.777° E) on Feb 18, 3102 BCE (JD 588465.5 local -> UTC)
const KALI_JD_UTC = 588465.5 - 75.777 / 360;

// Bija-corrected Surya Siddhanta revolutions per Mahayuga
// (Ranganatha Jupiter -8 Bija: 364212; Saturn Bija: 146586 aligned with Vakya Sani Peyarchi)
const REV_PER_MAHAYUGA = {
  SUN: 4320000,
  MOON: 57753336,
  MOON_APOGEE: 488203,
  RAHU: 232238,
  MARS: 2296832,
  MERCURY_SIGHRA: 17937060,
  JUPITER: 364212,
  VENUS_SIGHRA: 7022376,
  SATURN: 146586,
} as const;

// Apsis (Mandocca) revolutions per Kalpa (Surya Siddhanta Ch. 1, verses 41–42)
const APSIS_REV_PER_KALPA = {
  SUN: 387,
  MARS: 204,
  MERCURY: 368,
  JUPITER: 900,
  VENUS: 535,
  SATURN: 39,
} as const;

// Epicycle circumferences [even quadrant end, odd quadrant end] in degrees (Ch. 2, 34–37)
const MANDA_EPICYCLE: Record<
  "SUN" | "MOON" | "MARS" | "MERCURY" | "JUPITER" | "VENUS" | "SATURN",
  [number, number]
> = {
  SUN: [14, 13 + 40 / 60],
  MOON: [32, 31 + 40 / 60],
  MARS: [75, 72],
  MERCURY: [30, 28],
  JUPITER: [33, 32],
  VENUS: [12, 11],
  SATURN: [49, 48],
};

const SIGHRA_EPICYCLE: Record<
  "MARS" | "MERCURY" | "JUPITER" | "VENUS" | "SATURN",
  [number, number]
> = {
  MARS: [235, 232],
  MERCURY: [133, 132],
  JUPITER: [70, 72],
  VENUS: [262, 260],
  SATURN: [39, 40],
};

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

function variableEpicycle([even, odd]: [number, number], kendraDeg: number): number {
  return even - (even - odd) * Math.abs(Math.sin(toRad(kendraDeg)));
}

function mandaPhala(planetLon: number, apogeeLon: number, params: [number, number]): number {
  const kendra = normalizeDegrees(apogeeLon - planetLon);
  const c = variableEpicycle(params, kendra);
  const val = Math.max(-1, Math.min(1, (c / 360) * Math.sin(toRad(kendra))));
  return toDeg(Math.asin(val));
}

function sighraPhala(planetLon: number, sighraLon: number, params: [number, number]): number {
  const kendra = normalizeDegrees(sighraLon - planetLon);
  const c = variableEpicycle(params, kendra);
  const bhuja = (c / 360) * Math.sin(toRad(kendra));
  const koti = (c / 360) * Math.cos(toRad(kendra));
  return toDeg(Math.atan2(bhuja, 1 + koti));
}

function computeVakyaSiderealLongitudes(date: Date): Record<PlanetKey, number> {
  const jdUtc = date.getTime() / 86400000 + 2440587.5;
  const ahargana = jdUtc - KALI_JD_UTC;
  const yearsSinceKali = ahargana * (MAHAYUGA_YEARS / MAHAYUGA_DAYS);

  const meanLon = (rev: number) =>
    normalizeDegrees(((ahargana * rev) / MAHAYUGA_DAYS) * 360);
  const apogeeLon = (kalpaRev: number) =>
    normalizeDegrees((((ELAPSED_KALI_YEARS + yearsSinceKali) * kalpaRev) / KALPA_YEARS) * 360);

  const meanSun = meanLon(REV_PER_MAHAYUGA.SUN);
  const meanMoon = meanLon(REV_PER_MAHAYUGA.MOON);
  // Moon's apogee starts at 90° (end of Mithuna / start of Kataka) at Kali Yuga epoch
  const moonApogee = normalizeDegrees(90 + meanLon(REV_PER_MAHAYUGA.MOON_APOGEE));
  // Rahu moves retrograde and starts at 180° (start of Thula) at Kali Yuga epoch
  const rahu = normalizeDegrees(180 - meanLon(REV_PER_MAHAYUGA.RAHU));

  const out = {} as Record<PlanetKey, number>;

  out.SUN = normalizeDegrees(
    meanSun + mandaPhala(meanSun, apogeeLon(APSIS_REV_PER_KALPA.SUN), MANDA_EPICYCLE.SUN),
  );
  out.MOON = normalizeDegrees(
    meanMoon + mandaPhala(meanMoon, moonApogee, MANDA_EPICYCLE.MOON),
  );

  for (const key of ["MARS", "MERCURY", "JUPITER", "VENUS", "SATURN"] as const) {
    const isInferior = key === "MERCURY" || key === "VENUS";
    const m = isInferior ? meanSun : meanLon(REV_PER_MAHAYUGA[key]);
    const s = isInferior ? meanLon(REV_PER_MAHAYUGA[`${key}_SIGHRA`]) : meanSun;
    const apogee = apogeeLon(APSIS_REV_PER_KALPA[key]);

    // Standard 4-step Surya Siddhanta Sphuta procedure (Ch. 2, verses 43–45)
    const sp1 = sighraPhala(m, s, SIGHRA_EPICYCLE[key]);
    const m1 = normalizeDegrees(m + sp1 / 2);
    const mp1 = mandaPhala(m1, apogee, MANDA_EPICYCLE[key]);
    const m2 = normalizeDegrees(m1 + mp1 / 2);
    const mp2 = mandaPhala(m2, apogee, MANDA_EPICYCLE[key]);
    const m3 = normalizeDegrees(m + mp2);
    const sp2 = sighraPhala(m3, s, SIGHRA_EPICYCLE[key]);
    out[key] = normalizeDegrees(m3 + sp2);
  }

  out.RAHU = rahu;
  out.KETU = normalizeDegrees(rahu + 180);

  return out;
}

/**
 * Computes sidereal planetary longitudes and retrograde statuses using
 * classical Surya Siddhanta / Vakya Panchangam formulas.
 */
export function computeAllVakyaPlanets(
  birthUtc: Date,
  ayanamsaDeg: number,
): Record<PlanetKey, EphemerisPlanetData> {
  const dtHours = 6;
  const before = new Date(birthUtc.getTime() - dtHours * 3600 * 1000);
  const after = new Date(birthUtc.getTime() + dtHours * 3600 * 1000);

  const lNow = computeVakyaSiderealLongitudes(birthUtc);
  const lBef = computeVakyaSiderealLongitudes(before);
  const lAft = computeVakyaSiderealLongitudes(after);

  const result = {} as Record<PlanetKey, EphemerisPlanetData>;

  for (const key of [
    "SUN",
    "MOON",
    "MARS",
    "MERCURY",
    "JUPITER",
    "VENUS",
    "SATURN",
    "RAHU",
    "KETU",
  ] as const) {
    let diff = lAft[key] - lBef[key];
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const speed = diff / ((dtHours * 2) / 24);
    const isNode = key === "RAHU" || key === "KETU";
    const retrograde = !isNode && key !== "SUN" && key !== "MOON" && speed < 0;

    result[key] = {
      siderealLongitude: lNow[key],
      tropicalLongitude: normalizeDegrees(lNow[key] + ayanamsaDeg),
      retrograde,
      speedDegPerDay: isNode ? -0.05295 : speed,
    };
  }

  return result;
}

export const VAKYA_EPHEMERIS_SOURCE_LABEL =
  "Vakya Panchangam (Bija-corrected Surya Siddhanta — Kali Ahargana, Manda & Sighra epicycles, Nirayana)";
