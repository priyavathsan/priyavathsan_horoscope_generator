import { describe, expect, it } from "vitest";
import {
  NAKSHATRAS,
  PADHAM_SEQUENCE_108,
  RASIS,
  SOUTH_INDIAN_RASI_ORDER,
  VIMSHOTTARI_DASA_SEQUENCE,
  buildSouthIndianNavamsaChart,
  buildSouthIndianRasiChart,
  calculateAdiyanthamParamaNazhigai,
  calculateHoroscope,
  calculateTraditionalLagnaFromTable,
  calculateUdhayathiAndElapsed,
  calculateVimshottariDasa,
  getNavamsaRasiIndexFromLongitude,
  parseNazhigai,
  subtractNazhigai,
} from "../src/lib/astro";

describe("Traditional South Indian Vedic Jathagam Calculator — Mandatory Tests", () => {
  // Test 1: Previous ending = 52.05, Today's duration = 57.59 => Expected Adiyantham = 65.54
  it("Test 1: calculates Adiyantham Parama Nazhigai using exact base-60 Vinadi integer arithmetic", () => {
    const res = calculateAdiyanthamParamaNazhigai("52.05", "57.59");
    expect(res.previousDayRemaining.formatted).toBe("7.55");
    expect(res.previousDayRemaining.totalVinadi).toBe(475);
    expect(res.adiyanthamParamaNazhigai.formatted).toBe("65.54");
    expect(res.adiyanthamParamaNazhigai.totalVinadi).toBe(3954);
    expect(res.adiyanthamParamaNazhigai.labelEn).toBe("65 Nazhigai 54 Vinadi");
  });

  // Test 2: Previous remaining = 7.55, Udhayathi = 9.38 => Expected elapsed = 17.33
  it("Test 2: calculates birth Nakshatra elapsed time (7.55 + 9.38 = 17.33)", () => {
    const adiyantham = calculateAdiyanthamParamaNazhigai("52.05", "57.59");
    const udh = calculateUdhayathiAndElapsed({
      sunrise: "06:00",
      birthTime: "09:51",
      timezone: "Asia/Kolkata",
      previousDayRemainingTotalVinadi: adiyantham.previousDayRemaining.totalVinadi,
      adiyanthamTotalVinadi: adiyantham.adiyanthamParamaNazhigai.totalVinadi,
      overrideUdhayathiNazhigai: "9.38",
    });
    expect(udh.birthNakshatraElapsed.formatted).toBe("17.33");
    expect(udh.birthNakshatraElapsed.totalVinadi).toBe(1053);
  });

  // Test 3: 65.54 - 17.33 = 48.21
  it("Test 3: subtracts elapsed from Adiyantham cleanly in base-60 (65.54 - 17.33 = 48.21)", () => {
    const a = parseNazhigai("65.54");
    const b = parseNazhigai("17.33");
    const rem = subtractNazhigai(a, b);
    expect(rem.formatted).toBe("48.21");
    expect(rem.totalVinadi).toBe(2901);
  });

  // Test 4: 48.21 / 65.54 for a 7-year Dasa => approx 5 years, 1 month, 19-20 days
  it("Test 4: computes Vimshottari Dasa balance accurately using exact rational BigInt math", () => {
    const rem = parseNazhigai("48.21"); // 2901
    const tot = parseNazhigai("65.54"); // 3954
    const dasa = calculateVimshottariDasa({
      lordPlanet: "KETU",
      remainingNum: rem.totalVinadi,
      totalDen: tot.totalVinadi,
      birthUtc: new Date("2020-05-15T04:21:00Z"),
      referenceDate: new Date("2026-01-01T00:00:00Z"),
    });
    expect(dasa.lord.years).toBe(7);
    expect(dasa.traditionalBalance.years).toBe(5);
    expect(dasa.traditionalBalance.months).toBe(1);
    // Exact 2901/3954 * 7 * 360 = 1848.89226... days -> 5y 1m 19d rounded (within 1 day of 20d)
    expect(dasa.traditionalBalance.days).toBeGreaterThanOrEqual(18);
    expect(dasa.traditionalBalance.days).toBeLessThanOrEqual(20);
    expect(dasa.mahadashas).toHaveLength(9);
    expect(dasa.currentMahadasha?.lord.planet).toBe("VENUS");
  });

  // Test 5: Verify all 27 Nakshatra and 108 Padham mappings
  it("Test 5: verifies all 27 Nakshatra and exact 108 Padham mappings", () => {
    expect(NAKSHATRAS).toHaveLength(27);
    expect(PADHAM_SEQUENCE_108).toHaveLength(108);
    // Ashwini 1 -> Mesham (0), Navamsa Mesham (0)
    expect(PADHAM_SEQUENCE_108[0]?.rasiIndex).toBe(0);
    expect(PADHAM_SEQUENCE_108[0]?.navamsaIndex).toBe(0);
    // Krittika 1 -> Mesham (0), Krittika 2 -> Rishabam (1)
    expect(PADHAM_SEQUENCE_108[8]?.rasiIndex).toBe(0);
    expect(PADHAM_SEQUENCE_108[9]?.rasiIndex).toBe(1);
    // Revati 4 -> Meenam (11), Navamsa Meenam (11)
    expect(PADHAM_SEQUENCE_108[107]?.rasiIndex).toBe(11);
    expect(PADHAM_SEQUENCE_108[107]?.navamsaIndex).toBe(11);
    // Every Rasi contains exactly 9 Padhams
    for (let r = 0; r < 12; r++) {
      expect(PADHAM_SEQUENCE_108.filter((p) => p.rasiIndex === r)).toHaveLength(9);
      expect(PADHAM_SEQUENCE_108.filter((p) => p.navamsaIndex === r)).toHaveLength(9);
    }
  });

  // Test 6: Verify all 9 Vimshottari Dasa lords & total 120 years
  it("Test 6: verifies all 9 Vimshottari Dasa lords and 120-year sum", () => {
    expect(VIMSHOTTARI_DASA_SEQUENCE).toHaveLength(9);
    const totalYears = VIMSHOTTARI_DASA_SEQUENCE.reduce((s, d) => s + d.years, 0);
    expect(totalYears).toBe(120);
    // Repeating 9-lord sequence across all 27 stars
    expect(NAKSHATRAS[0]?.lord).toBe("KETU");
    expect(NAKSHATRAS[9]?.lord).toBe("KETU");
    expect(NAKSHATRAS[18]?.lord).toBe("KETU");
    expect(NAKSHATRAS[8]?.lord).toBe("MERCURY");
    expect(NAKSHATRAS[26]?.lord).toBe("MERCURY");
  });

  // Test 7: Verify South Indian Rasi chart layout & placement
  it("Test 7: verifies South Indian 4x4 fixed Rasi chart order and planet placement", () => {
    expect(SOUTH_INDIAN_RASI_ORDER).toEqual([11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(RASIS[11]?.gridRow).toBe(0);
    expect(RASIS[11]?.gridCol).toBe(0); // Meenam top-left
    expect(RASIS[0]?.gridRow).toBe(0);
    expect(RASIS[0]?.gridCol).toBe(1); // Mesham
    expect(RASIS[5]?.gridRow).toBe(3);
    expect(RASIS[5]?.gridCol).toBe(3); // Kanni bottom-right

    const full = calculateHoroscope({
      name: "Test Native",
      gender: "MALE",
      dob: "1995-08-15",
      birthTime: "09:30",
      birthplace: "Chennai",
      latitude: 13.0827,
      longitude: 80.2707,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "ASTRONOMICAL",
      nodeType: "MEAN",
      manualPlanets: [],
    });

    const chart = buildSouthIndianRasiChart({
      lagnaRasiIndex: full.lagna.lagnaRasi.index,
      planets: full.planets,
    });
    expect(chart).toHaveLength(12);
    expect(chart.filter((c) => c.hasLagna)).toHaveLength(1);
    const totalPlanetsPlaced = chart.reduce((s, c) => s + c.planets.length, 0);
    expect(totalPlanetsPlaced).toBe(9);
  });

  // Test 8: Verify Navamsa movable, fixed, and dual boundary calculations
  it("Test 8: verifies Navamsa rules for Movable, Fixed, and Dual Rasis", () => {
    // Mesham (Movable, 0): 0° -> Mesham (0), 3°20' -> Rishabam (1), 29°59' -> Dhanusu (8)
    expect(getNavamsaRasiIndexFromLongitude(0.0)).toBe(0);
    expect(getNavamsaRasiIndexFromLongitude(3.34)).toBe(1);
    expect(getNavamsaRasiIndexFromLongitude(29.99)).toBe(8);

    // Rishabam (Fixed, 1): starts from 9th sign Makaram (9)
    expect(getNavamsaRasiIndexFromLongitude(30.0)).toBe(9);
    expect(getNavamsaRasiIndexFromLongitude(33.34)).toBe(10);

    // Mithunam (Dual, 2): starts from 5th sign Thulam (6)
    expect(getNavamsaRasiIndexFromLongitude(60.0)).toBe(6);

    // Meenam (Dual, 11): end 359.99° -> Meenam (11)
    expect(getNavamsaRasiIndexFromLongitude(359.99)).toBe(11);

    // Rasi-only manual input must NOT invent a Navamsa placement
    const res = calculateHoroscope({
      name: "Manual Rasi Test",
      gender: "FEMALE",
      dob: "2000-01-01",
      birthTime: "10:00",
      birthplace: "Madurai",
      latitude: 9.9252,
      longitude: 78.1198,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "COMBINED",
      nodeType: "MEAN",
      manualPlanets: [
        { planet: "JUPITER", inputMode: "RASI_ONLY", rasi: 0, retrograde: false },
      ],
    });
    const jup = res.planets.find((p) => p.planet.key === "JUPITER");
    expect(jup?.navamsaRasi).toBeNull();
    expect(jup?.navamsaWarning).toBeTruthy();
    const navChart = buildSouthIndianNavamsaChart({
      navamsaLagnaRasiIndex: res.lagna.navamsaRasi.index,
      planets: res.planets,
    });
    const navCount = navChart.reduce((s, c) => s + c.planets.length, 0);
    expect(navCount).toBe(8); // Jupiter excluded because Rasi-only
  });

  // Test 9: Verify Lagna calculation differs properly across birthplaces and times
  it("Test 9: computes different Lagna values for different birthplaces and times", () => {
    const chennaiMorning = calculateHoroscope({
      name: "A",
      gender: "MALE",
      dob: "1998-06-21",
      birthTime: "06:30",
      birthplace: "Chennai",
      latitude: 13.0827,
      longitude: 80.2707,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "ASTRONOMICAL",
      nodeType: "MEAN",
      manualPlanets: [],
    });
    const chennaiEvening = calculateHoroscope({
      name: "B",
      gender: "MALE",
      dob: "1998-06-21",
      birthTime: "18:30",
      birthplace: "Chennai",
      latitude: 13.0827,
      longitude: 80.2707,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "ASTRONOMICAL",
      nodeType: "MEAN",
      manualPlanets: [],
    });
    const londonSameMoment = calculateHoroscope({
      name: "C",
      gender: "MALE",
      dob: "1998-06-21",
      birthTime: "06:30",
      birthplace: "London",
      latitude: 51.5072,
      longitude: -0.1276,
      timezone: "Europe/London",
      ayanamsa: "LAHIRI",
      calculationMode: "ASTRONOMICAL",
      nodeType: "MEAN",
      manualPlanets: [],
    });

    expect(chennaiMorning.lagna.lagnaRasi.index).not.toBe(chennaiEvening.lagna.lagnaRasi.index);
    expect(chennaiMorning.lagna.siderealAscendant).not.toBeCloseTo(
      londonSameMoment.lagna.siderealAscendant,
      0,
    );

    // Traditional Lagna table check
    const tradLagna = calculateTraditionalLagnaFromTable(
      [
        { rasiIndex: 2, duration: "4.30" },
        { rasiIndex: 3, duration: "5.20" },
        { rasiIndex: 4, duration: "5.10" },
      ],
      parseNazhigai("6.00").totalVinadi,
    );
    expect(tradLagna.lagnaRasi.index).toBe(3); // Kadagam
  });

  // Test 10: Verify births before sunrise and after midnight
  it("Test 10: handles births before sunrise and after midnight with explicit Panchangam day warning", () => {
    const res = calculateHoroscope({
      name: "Pre-Sunrise Birth",
      gender: "MALE",
      dob: "2023-03-10",
      birthTime: "02:30",
      birthplace: "Srirangam",
      latitude: 10.8624,
      longitude: 78.6901,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "COMBINED",
      nodeType: "MEAN",
      panchangam: {
        nakshatra: 13, // Chitra
        todayStarDuration: "57.59",
        previousStarEnding: "52.05",
        sunrise: "06:15",
        source: "Test Panchangam",
      },
      manualPlanets: [],
    });

    expect(res.udhayathi?.isBeforeSunrise).toBe(true);
    expect(res.udhayathi?.isAfterMidnightBeforeSunrise).toBe(true);
    expect(res.udhayathi?.elapsedMinutesFromSunrise).toBe((24 - 6.25 + 2.5) * 60);
    expect(res.warnings.some((w) => w.toLowerCase().includes("sunrise"))).toBe(true);
    expect(res.tamilText.tamilFullText).toContain("ஸ்வஸ்திஸ்ரீ");
    expect(res.tamilText.tamilFullText).toContain("சுபஜெனனம்.");
  });

  // Bonus validation test: Vinadi >= 60 rejected cleanly
  it("rejects invalid base-60 Vinadi values (>= 60)", () => {
    expect(() => parseNazhigai("52.60")).toThrow();
    expect(() => parseNazhigai("10.99")).toThrow();
    expect(() => parseNazhigai("-5.10")).toThrow();
  });

  // Test 11: Vakya (Surya Siddhanta) default vs Thiruganitha (Drik) on 1991-12-18 13:55 IST
  it("supports Vakya (Surya Siddhanta) as default where Budhan is Direct on 1991-12-18 13:55 IST", () => {
    const vakyaRes = calculateHoroscope({
      name: "Priya",
      gender: "FEMALE",
      dob: "1991-12-18",
      birthTime: "13:55",
      birthplace: "Chennai",
      latitude: 13.0827,
      longitude: 80.2707,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "COMBINED",
      nodeType: "MEAN",
      manualPlanets: [],
    });
    const drikRes = calculateHoroscope({
      name: "Priya",
      gender: "FEMALE",
      dob: "1991-12-18",
      birthTime: "13:55",
      birthplace: "Chennai",
      latitude: 13.0827,
      longitude: 80.2707,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "COMBINED",
      ephemerisSystem: "THIRUGANITHA",
      nodeType: "MEAN",
      manualPlanets: [],
    });

    expect(vakyaRes.ephemerisSystem).toBe("VAKYA");
    const vakyaMercury = vakyaRes.planets.find((p) => p.planet.key === "MERCURY");
    const drikMercury = drikRes.planets.find((p) => p.planet.key === "MERCURY");
    expect(vakyaMercury?.retrograde).toBe(false);
    expect(vakyaMercury?.rasi.en).toBe("Viruchigam");
    expect(drikMercury?.retrograde).toBe(true);
    expect(drikRes.ephemerisSystem).toBe("THIRUGANITHA");
  });

  // Test 12: Verify Bija-corrected Vakya Jupiter (Meenam) and Saturn (Dhanusu) on 1987-12-26 14:50 IST
  it("places Jupiter in Meenam and Saturn in Dhanusu on 1987-12-26 14:50 IST in Vakya mode", () => {
    const res = calculateHoroscope({
      name: "1987-12-26 Native",
      gender: "MALE",
      dob: "1987-12-26",
      birthTime: "14:50",
      birthplace: "Chennai",
      latitude: 13.0827,
      longitude: 80.2707,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "COMBINED",
      ephemerisSystem: "VAKYA",
      nodeType: "MEAN",
      manualPlanets: [],
    });
    const jup = res.planets.find((p) => p.planet.key === "JUPITER");
    const sat = res.planets.find((p) => p.planet.key === "SATURN");
    const moon = res.planets.find((p) => p.planet.key === "MOON");
    expect(jup?.rasi.en).toBe("Meenam");
    expect(sat?.rasi.en).toBe("Dhanusu");
    expect(moon?.rasi.en).toBe("Kumbam");
    expect(res.lagna.lagnaRasi.en).toBe("Mesham");
  });

  // Test 13: Auto-advance to next Nakshatra when elapsed > Adiyantham
  it("automatically selects next Nakshatra when birth time exceeds today's Nakshatra ending", () => {
    const res = calculateHoroscope({
      name: "Auto Advance Test",
      gender: "MALE",
      dob: "1987-12-26",
      birthTime: "14:50",
      birthplace: "Chennai",
      latitude: 13.0827,
      longitude: 80.2707,
      timezone: "Asia/Kolkata",
      ayanamsa: "LAHIRI",
      calculationMode: "COMBINED",
      ephemerisSystem: "VAKYA",
      nodeType: "MEAN",
      panchangam: {
        nakshatra: 23, // Shatabhisha (ended at 04.00)
        previousStarEnding: "07.50",
        todayStarDuration: "04.00",
        sunrise: "06:28",
      },
      manualPlanets: [],
    });

    expect(res.nakshatra.nakshatra.en).toBe("Purva Bhadrapada");
    expect(res.udhayathi?.birthNakshatraElapsed.formatted).toBe("16.55");
    expect(res.udhayathi?.isWithinProvidedNakshatra).toBe(true);
    expect(res.dasa.lord.planet).toBe("JUPITER");
    expect(res.dasa.traditionalBalance.years).toBeGreaterThan(0);
    expect(res.warnings.some((w) => w.includes("select the next Nakshatra"))).toBe(false);
  });
});
