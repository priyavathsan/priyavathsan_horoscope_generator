"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Compass,
  Info,
  Loader2,
  MapPin,
  Orbit,
  Plus,
  Save,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import {
  CITY_PRESETS,
  COMMON_TIMEZONES,
  DEFAULT_AYANAMSA_INFO,
  NAKSHATRAS,
  PLANETS,
  RASIS,
  calculateAdiyanthamParamaNazhigai,
  calculateUdhayathiAndElapsed,
} from "@/lib/astro";
import type {
  AyanamsaType,
  CalculationMode,
  EphemerisSystem,
  Gender,
  HoroscopeInput,
  LagnaTableEntry,
  ManualPlanetInput,
  NodeType,
  NonMoonPlanetKey,
} from "@/lib/astro/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const NON_MOON_PLANETS: NonMoonPlanetKey[] = [
  "SUN",
  "MARS",
  "MERCURY",
  "JUPITER",
  "VENUS",
  "SATURN",
  "RAHU",
  "KETU",
];

interface PlanetRowState {
  enabled: boolean;
  inputMode: "RASI_ONLY" | "EXACT";
  rasi: number;
  degree: string;
  minutes: string;
  seconds: string;
  retrograde: boolean;
}

function createEmptyPlanetRows(
  initial?: ManualPlanetInput[],
): Record<NonMoonPlanetKey, PlanetRowState> {
  const map = {} as Record<NonMoonPlanetKey, PlanetRowState>;
  for (const key of NON_MOON_PLANETS) {
    const existing = initial?.find((p) => p.planet === key);
    map[key] = existing
      ? {
          enabled: true,
          inputMode: existing.inputMode,
          rasi: existing.rasi,
          degree: existing.degree !== null && existing.degree !== undefined ? String(existing.degree) : "0",
          minutes: existing.minutes !== null && existing.minutes !== undefined ? String(existing.minutes) : "0",
          seconds: existing.seconds !== null && existing.seconds !== undefined ? String(existing.seconds) : "0",
          retrograde: Boolean(existing.retrograde),
        }
      : {
          enabled: false,
          inputMode: "EXACT",
          rasi: 0,
          degree: "0",
          minutes: "0",
          seconds: "0",
          retrograde: false,
        };
  }
  return map;
}

interface BirthDetailsFormProps {
  initialData?: Partial<HoroscopeInput>;
  editId?: string;
  defaultFocus?: "personal" | "panchangam" | "planets";
}

export function BirthDetailsForm({
  initialData,
  editId,
  defaultFocus = "personal",
}: BirthDetailsFormProps) {
  const router = useRouter();

  // Personal details
  const [name, setName] = useState(initialData?.name ?? "");
  const [gender, setGender] = useState<Gender>(initialData?.gender ?? "MALE");
  const [dob, setDob] = useState(initialData?.dob ?? "2024-05-15");
  const [birthTime, setBirthTime] = useState(initialData?.birthTime ?? "09:42");
  const [birthplace, setBirthplace] = useState(initialData?.birthplace ?? "Chennai");
  const [latitude, setLatitude] = useState(String(initialData?.latitude ?? 13.0827));
  const [longitude, setLongitude] = useState(String(initialData?.longitude ?? 80.2707));
  const [timezone, setTimezone] = useState(initialData?.timezone ?? "Asia/Kolkata");
  const [cityQuery, setCityQuery] = useState(initialData?.birthplace ?? "Chennai");
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  // Tamil Calendar optional overrides
  const [tamilYear, setTamilYear] = useState(initialData?.tamilYear ?? "");
  const [tamilMonth, setTamilMonth] = useState(initialData?.tamilMonth ?? "");
  const [tamilDate, setTamilDate] = useState(initialData?.tamilDate ?? "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");

  // Panchangam inputs
  const [includePanchangam, setIncludePanchangam] = useState(
    initialData?.panchangam !== null,
  );
  const [nakshatra, setNakshatra] = useState<number>(initialData?.panchangam?.nakshatra ?? 0);
  const [todayStarDuration, setTodayStarDuration] = useState(
    initialData?.panchangam?.todayStarDuration ?? "57.59",
  );
  const [previousStarEnding, setPreviousStarEnding] = useState(
    initialData?.panchangam?.previousStarEnding ?? "52.05",
  );
  const [sunrise, setSunrise] = useState(initialData?.panchangam?.sunrise ?? "05:51");
  const [panchangamSource, setPanchangamSource] = useState(
    initialData?.panchangam?.source ?? "Sri Vaishnava Vakya / Thiruganitha Panchangam",
  );
  const [panchangamAyanamsa, setPanchangamAyanamsa] = useState(
    initialData?.panchangam?.panchangamAyanamsa ?? "Lahiri (Chitrapaksha)",
  );

  // Manual planetary overrides
  const [planetRows, setPlanetRows] = useState<Record<NonMoonPlanetKey, PlanetRowState>>(() =>
    createEmptyPlanetRows(initialData?.manualPlanets),
  );

  // Optional traditional Lagna duration table
  const [useLagnaTable, setUseLagnaTable] = useState(
    Boolean(initialData?.lagnaTable && initialData.lagnaTable.length > 0),
  );
  const [lagnaTable, setLagnaTable] = useState<LagnaTableEntry[]>(
    initialData?.lagnaTable && initialData.lagnaTable.length > 0
      ? initialData.lagnaTable
      : [
          { rasiIndex: 1, duration: "4.30" },
          { rasiIndex: 2, duration: "5.15" },
          { rasiIndex: 3, duration: "5.35" },
        ],
  );

  // Settings
  const [ayanamsa, setAyanamsa] = useState<AyanamsaType>(initialData?.ayanamsa ?? "LAHIRI");
  const [customAyanamsa, setCustomAyanamsa] = useState(
    initialData?.customAyanamsa !== undefined && initialData?.customAyanamsa !== null
      ? String(initialData.customAyanamsa)
      : "24.15",
  );
  const [calculationMode, setCalculationMode] = useState<CalculationMode>(
    initialData?.calculationMode ?? "COMBINED",
  );
  const [ephemerisSystem, setEphemerisSystem] = useState<EphemerisSystem>(
    initialData?.ephemerisSystem ?? "VAKYA",
  );
  const [nodeType, setNodeType] = useState<NodeType>(initialData?.nodeType ?? "MEAN");

  // UI states
  const [loadingSunrise, setLoadingSunrise] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sunriseHint, setSunriseHint] = useState<string | null>(null);

  // Autocomplete cities
  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return CITY_PRESETS.slice(0, 10);
    return CITY_PRESETS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q),
    ).slice(0, 10);
  }, [cityQuery]);

  // Live base-60 Panchangam preview
  const livePreview = useMemo(() => {
    if (!includePanchangam) return null;
    try {
      const ad = calculateAdiyanthamParamaNazhigai(previousStarEnding, todayStarDuration);
      const udh = calculateUdhayathiAndElapsed({
        sunrise,
        birthTime,
        timezone,
        previousDayRemainingTotalVinadi: ad.previousDayRemaining.totalVinadi,
        adiyanthamTotalVinadi: ad.adiyanthamParamaNazhigai.totalVinadi,
      });
      return { ok: true as const, ad, udh };
    } catch (e) {
      return {
        ok: false as const,
        error: e instanceof Error ? e.message : "Invalid base-60 value",
      };
    }
  }, [includePanchangam, previousStarEnding, todayStarDuration, sunrise, birthTime, timezone]);

  const handleSelectCity = (city: (typeof CITY_PRESETS)[number]) => {
    const label = `${city.name}, ${city.state}`;
    setBirthplace(label);
    setCityQuery(label);
    setLatitude(String(city.latitude));
    setLongitude(String(city.longitude));
    setTimezone(city.timezone);
    setShowCityDropdown(false);
  };

  const handleFetchSunrise = async () => {
    setLoadingSunrise(true);
    setSunriseHint(null);
    try {
      const res = await fetch(
        `/api/sunrise?dob=${encodeURIComponent(dob)}&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}&tz=${encodeURIComponent(timezone)}`,
      );
      const data = await res.json();
      if (!res.ok || !data.sunriseHHmm) {
        setSunriseHint("Could not compute astronomical sunrise for these coordinates.");
      } else {
        setSunrise(data.sunriseHHmm);
        setSunriseHint(`Astronomical sunrise loaded: ${data.sunrise} (${timezone})`);
      }
    } catch {
      setSunriseHint("Failed to compute sunrise.");
    } finally {
      setLoadingSunrise(false);
    }
  };

  const loadSpecSample = () => {
    setName("Sri Ramaswamy (Sample)");
    setGender("MALE");
    setDob("2024-05-15");
    setBirthTime("09:42");
    setBirthplace("Srirangam / Tiruchirappalli, Tamil Nadu");
    setCityQuery("Srirangam / Tiruchirappalli, Tamil Nadu");
    setLatitude("10.8624");
    setLongitude("78.6901");
    setTimezone("Asia/Kolkata");
    setIncludePanchangam(true);
    setNakshatra(0); // Ashwini (Ketu 7y) to match Test 4 7-year Dasa!
    setPreviousStarEnding("52.05");
    setTodayStarDuration("57.59");
    setSunrise("05:51"); // 09:42 - 05:51 = 231 min = 9.38 Nazhigai (approx)
    setPanchangamSource("Traditional Example (65.54 / 17.33 / 48.21)");
    setCalculationMode("COMBINED");
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (calculationMode === "TRADITIONAL" && !includePanchangam) {
      setErrorMsg("Panchangam inputs are mandatory in Traditional Panchangam mode.");
      return;
    }

    const manualPlanets: ManualPlanetInput[] = [];
    for (const key of NON_MOON_PLANETS) {
      const row = planetRows[key];
      if (!row.enabled) continue;
      if (row.inputMode === "RASI_ONLY") {
        manualPlanets.push({
          planet: key,
          inputMode: "RASI_ONLY",
          rasi: row.rasi,
          retrograde: PLANETS[key].canRetrograde ? row.retrograde : false,
        });
      } else {
        manualPlanets.push({
          planet: key,
          inputMode: "EXACT",
          rasi: row.rasi,
          degree: Number.parseInt(row.degree || "0", 10),
          minutes: Number.parseInt(row.minutes || "0", 10),
          seconds: Number.parseFloat(row.seconds || "0"),
          retrograde: PLANETS[key].canRetrograde ? row.retrograde : false,
        });
      }
    }

    const payload: HoroscopeInput = {
      name: name.trim(),
      gender,
      dob,
      birthTime,
      birthplace: birthplace.trim() || cityQuery.trim(),
      latitude: Number.parseFloat(latitude),
      longitude: Number.parseFloat(longitude),
      timezone,
      ayanamsa,
      customAyanamsa: ayanamsa === "CUSTOM" ? Number.parseFloat(customAyanamsa) : null,
      calculationMode,
      ephemerisSystem,
      nodeType,
      tamilYear: tamilYear.trim() || null,
      tamilMonth: tamilMonth.trim() || null,
      tamilDate: tamilDate.trim() || null,
      notes: notes.trim() || null,
      panchangam: includePanchangam
        ? {
            nakshatra,
            todayStarDuration: todayStarDuration.trim(),
            previousStarEnding: previousStarEnding.trim(),
            sunrise: sunrise.trim(),
            source: panchangamSource.trim() || null,
            panchangamAyanamsa: panchangamAyanamsa.trim() || null,
          }
        : null,
      manualPlanets,
      lagnaTable: useLagnaTable ? lagnaTable : null,
    };

    setSubmitting(true);
    try {
      const url = editId ? `/api/horoscopes/${editId}` : "/api/horoscopes";
      const method = editId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstDetail = data.details?.fieldErrors
          ? Object.entries(data.details.fieldErrors)
              .map(([k, v]) => `${k}: ${(v as string[]).join(", ")}`)
              .join(" | ")
          : "";
        setErrorMsg(firstDetail || data.error || "Unable to calculate horoscope.");
        return;
      }
      router.push(`/horoscopes/${data.item.id}`);
      router.refresh();
    } catch {
      setErrorMsg("Network error while saving horoscope.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Quick action banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-300 bg-gold-50/90 px-4 py-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gold-800">
          <Sparkles className="h-4 w-4 text-gold-600 shrink-0" />
          <span>
            Enter birth details &amp; Panchangam timings below, or load the exact verification example (<strong>52.05 / 57.59 → 65.54</strong>).
          </span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={loadSpecSample}>
          Load Sample Example
        </Button>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* SECTION A: Personal Details */}
      <Card id="personal" className={defaultFocus === "personal" ? "ring-1 ring-gold-400/50" : ""}>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold-600" />
                A. Personal &amp; Birth Details
              </CardTitle>
              <CardDescription className="font-tamil text-xs">
                பெயர், பிறந்த தேதி, நேரம், பிறந்த இடம் மற்றும் அட்சாம்ச / தீர்க்காம்ச விவரங்கள்
              </CardDescription>
            </div>
            <Badge variant="gold">Required</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <Label htmlFor="name">Name (பெயர்) *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. ஸ்ரீராம் / Sri Ramaswamy"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gender">Gender (பாலினம்)</Label>
              <Select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
              >
                <option value="MALE">Male (ஆண்)</option>
                <option value="FEMALE">Female (பெண்)</option>
                <option value="OTHER">Other (மற்றவை)</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="dob">Date of Birth *</Label>
              <Input
                id="dob"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="birthTime">Time of Birth (24h) *</Label>
              <Input
                id="birthTime"
                type="time"
                step={1}
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="timezone">Time Zone *</Label>
              <Select
                id="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              >
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz} {tz === "Asia/Kolkata" ? "(IST — India Default)" : ""}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 space-y-1.5 relative">
              <Label htmlFor="birthplace">Place of Birth (Autocomplete) *</Label>
              <Input
                id="birthplace"
                value={cityQuery}
                onFocus={() => setShowCityDropdown(true)}
                onBlur={() => setTimeout(() => setShowCityDropdown(false), 180)}
                onChange={(e) => {
                  setCityQuery(e.target.value);
                  setBirthplace(e.target.value);
                  setShowCityDropdown(true);
                }}
                placeholder="Type city (e.g. Chennai, Srirangam, Madurai...)"
                required
                autoComplete="off"
              />
              {showCityDropdown && filteredCities.length > 0 && (
                <div className="absolute z-30 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-lg border border-temple-border bg-white shadow-temple-lg">
                  {filteredCities.map((c) => (
                    <button
                      key={`${c.name}-${c.state}`}
                      type="button"
                      onMouseDown={() => handleSelectCity(c)}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-ivory-100 flex items-center justify-between gap-2 border-b border-temple-border/30 last:border-0"
                    >
                      <span className="font-medium text-maroon-800">
                        {c.name}, {c.state}
                      </span>
                      <span className="text-[10px] text-temple-muted">
                        {c.latitude.toFixed(2)}°N, {c.longitude.toFixed(2)}°E
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="latitude">Latitude (°N/+)</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="longitude">Longitude (°E/+)</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-temple-border/50">
            <div className="space-y-1.5">
              <Label htmlFor="tamilYear">Tamil Year (optional override)</Label>
              <Input
                id="tamilYear"
                value={tamilYear}
                onChange={(e) => setTamilYear(e.target.value)}
                placeholder="Auto-derived (e.g. குரோதி)"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tamilMonth">Tamil Month (optional)</Label>
              <Input
                id="tamilMonth"
                value={tamilMonth}
                onChange={(e) => setTamilMonth(e.target.value)}
                placeholder="Auto-derived (e.g. வைகாசி)"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tamilDate">Tamil Date (optional)</Label>
              <Input
                id="tamilDate"
                value={tamilDate}
                onChange={(e) => setTamilDate(e.target.value)}
                placeholder="Auto-derived (e.g. 2)"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SECTION B: Panchangam Inputs */}
      <Card id="panchangam" className={defaultFocus === "panchangam" ? "ring-1 ring-gold-400/60" : ""}>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-4 w-4 text-gold-600" />
                B. Panchangam Inputs (Traditional Base-60)
              </CardTitle>
              <CardDescription className="font-tamil text-xs">
                ஆதியந்த பரம நாழிகை மற்றும் உதயாதி நாழிகை கணிப்பிற்கான பஞ்சாங்கத் தரவுகள் (Nazhigai.Vinadi)
              </CardDescription>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer bg-ivory-100 border border-temple-border rounded-lg px-3 py-1.5">
              <input
                type="checkbox"
                checked={includePanchangam}
                onChange={(e) => setIncludePanchangam(e.target.checked)}
                className="accent-maroon-700"
              />
              Include Panchangam Data
            </label>
          </div>
        </CardHeader>

        {includePanchangam && (
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="nakshatra">Birth-Date Nakshatra *</Label>
                <Select
                  id="nakshatra"
                  value={nakshatra}
                  onChange={(e) => setNakshatra(Number(e.target.value))}
                >
                  {NAKSHATRAS.map((n) => (
                    <option key={n.index} value={n.index}>
                      {n.index + 1}. {n.en} — {n.ta} ({PLANETS[n.lord].en.split(" ")[0]})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prevEnding">Prev Day Nakshatra Ending *</Label>
                <Input
                  id="prevEnding"
                  value={previousStarEnding}
                  onChange={(e) => setPreviousStarEnding(e.target.value)}
                  placeholder="e.g. 52.05"
                  required={includePanchangam}
                />
                <p className="text-[10px] text-temple-muted">Format: Nazhigai.Vinadi (Vinadi 00–59)</p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="todayDur">Today Nakshatra Duration *</Label>
                <Input
                  id="todayDur"
                  value={todayStarDuration}
                  onChange={(e) => setTodayStarDuration(e.target.value)}
                  placeholder="e.g. 57.59"
                  required={includePanchangam}
                />
                <p className="text-[10px] text-temple-muted">Format: Nazhigai.Vinadi (Vinadi 00–59)</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="sunrise">Sunrise Time *</Label>
                  <button
                    type="button"
                    onClick={handleFetchSunrise}
                    disabled={loadingSunrise}
                    className="text-[10px] font-semibold text-maroon-700 hover:underline inline-flex items-center gap-1"
                  >
                    {loadingSunrise ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sun className="h-3 w-3" />}
                    Auto-fill
                  </button>
                </div>
                <Input
                  id="sunrise"
                  type="time"
                  step={1}
                  value={sunrise}
                  onChange={(e) => setSunrise(e.target.value)}
                  required={includePanchangam}
                />
                {sunriseHint && (
                  <p className="text-[10px] text-emerald-700">{sunriseHint}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="panchangamSource">Panchangam Source / Reference</Label>
                <Input
                  id="panchangamSource"
                  value={panchangamSource}
                  onChange={(e) => setPanchangamSource(e.target.value)}
                  placeholder="e.g. Sri Ahobila Matha / Pambu / Drik Panchang"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="panchangamAyanamsa">Panchangam Ayanamsa (if known)</Label>
                <Input
                  id="panchangamAyanamsa"
                  value={panchangamAyanamsa}
                  onChange={(e) => setPanchangamAyanamsa(e.target.value)}
                  placeholder="e.g. Lahiri / Vakya / KP"
                />
              </div>
            </div>

            {/* Live base-60 preview box */}
            {livePreview && (
              <div
                className={
                  livePreview.ok
                    ? "rounded-xl border border-gold-300 bg-ivory-100/90 p-4 space-y-2"
                    : "rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-800"
                }
              >
                {livePreview.ok ? (
                  <>
                    <div className="flex items-center gap-2 text-xs font-semibold text-maroon-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      Live Base-60 Integer Vinadi Preview
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="rounded-lg bg-white border border-temple-border/70 p-2.5">
                        <div className="text-[10px] text-temple-muted">Prev Remaining</div>
                        <div className="font-bold text-maroon-800 text-sm">
                          {livePreview.ad.previousDayRemaining.formatted}
                        </div>
                        <div className="text-[10px] text-temple-muted">
                          {livePreview.ad.previousDayRemaining.totalVinadi} Vinadi
                        </div>
                      </div>
                      <div className="rounded-lg bg-white border border-temple-border/70 p-2.5">
                        <div className="text-[10px] text-temple-muted">Adiyantham</div>
                        <div className="font-bold text-maroon-800 text-sm">
                          {livePreview.ad.adiyanthamParamaNazhigai.formatted}
                        </div>
                        <div className="text-[10px] text-temple-muted">
                          {livePreview.ad.adiyanthamParamaNazhigai.totalVinadi} Vinadi
                        </div>
                      </div>
                      <div className="rounded-lg bg-white border border-temple-border/70 p-2.5">
                        <div className="text-[10px] text-temple-muted">Udhayathi</div>
                        <div className="font-bold text-maroon-800 text-sm">
                          {livePreview.udh.udhayathiNazhigai.formatted}
                        </div>
                        <div className="text-[10px] text-temple-muted">
                          {livePreview.udh.isBeforeSunrise ? "Before Sunrise" : "Same Day"}
                        </div>
                      </div>
                      <div className="rounded-lg bg-white border border-temple-border/70 p-2.5">
                        <div className="text-[10px] text-temple-muted">Elapsed / Balance</div>
                        <div className="font-bold text-maroon-800 text-sm">
                          {livePreview.udh.birthNakshatraElapsed.formatted} /{" "}
                          {livePreview.udh.remainingNakshatraDuration.formatted}
                        </div>
                        <div className="text-[10px] text-temple-muted">
                          {livePreview.udh.isWithinProvidedNakshatra ? "Valid range" : "Check star!"}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{livePreview.error}</span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* SECTION C: Optional Manual Planetary Positions */}
      <Card id="planets" className={defaultFocus === "planets" ? "ring-1 ring-gold-400/60" : ""}>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Orbit className="h-4 w-4 text-gold-600" />
                C. Manual Planetary Positions (Optional Overrides)
              </CardTitle>
              <CardDescription>
                Unchecked planets are computed automatically from the sidereal ephemeris. Checked manual entries are never overwritten.
              </CardDescription>
            </div>
            <Badge variant="muted">Excluding Moon</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Select <strong>Rasi-only</strong> only when degrees are unknown. Rasi-only entries will be excluded from the Navamsa chart with an explicit warning rather than inventing a placement.
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-temple-border bg-ivory-100 text-maroon-800">
                  <th className="text-left py-2 px-2">Override</th>
                  <th className="text-left py-2 px-2">Planet</th>
                  <th className="text-left py-2 px-2">Input Mode</th>
                  <th className="text-left py-2 px-2">Rasi</th>
                  <th className="text-left py-2 px-2">Deg</th>
                  <th className="text-left py-2 px-2">Min</th>
                  <th className="text-left py-2 px-2">Sec</th>
                  <th className="text-center py-2 px-2">Retro (வ)</th>
                </tr>
              </thead>
              <tbody>
                {NON_MOON_PLANETS.map((key) => {
                  const info = PLANETS[key];
                  const row = planetRows[key];
                  const updateRow = (patch: Partial<PlanetRowState>) =>
                    setPlanetRows((prev) => ({
                      ...prev,
                      [key]: { ...prev[key], ...patch },
                    }));
                  return (
                    <tr key={key} className="border-b border-temple-border/50 hover:bg-ivory-100/50">
                      <td className="py-2 px-2">
                        <input
                          type="checkbox"
                          checked={row.enabled}
                          onChange={(e) => updateRow({ enabled: e.target.checked })}
                          className="accent-maroon-700 h-4 w-4"
                        />
                      </td>
                      <td className="py-2 px-2 font-medium whitespace-nowrap">
                        <span style={{ color: info.color }} className="font-tamil mr-1">
                          {info.tamilAbbr}
                        </span>
                        {info.en}
                      </td>
                      <td className="py-2 px-2">
                        <Select
                          disabled={!row.enabled}
                          value={row.inputMode}
                          onChange={(e) =>
                            updateRow({ inputMode: e.target.value as "RASI_ONLY" | "EXACT" })
                          }
                          className="h-8 text-xs min-w-[115px]"
                        >
                          <option value="EXACT">Exact Longitude</option>
                          <option value="RASI_ONLY">Rasi Only</option>
                        </Select>
                      </td>
                      <td className="py-2 px-2">
                        <Select
                          disabled={!row.enabled}
                          value={row.rasi}
                          onChange={(e) => updateRow({ rasi: Number(e.target.value) })}
                          className="h-8 text-xs min-w-[145px]"
                        >
                          {RASIS.map((r) => (
                            <option key={r.index} value={r.index}>
                              {r.en} ({r.ta})
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="py-2 px-2">
                        <Input
                          disabled={!row.enabled || row.inputMode === "RASI_ONLY"}
                          type="number"
                          min={0}
                          max={29}
                          value={row.degree}
                          onChange={(e) => updateRow({ degree: e.target.value })}
                          className="h-8 text-xs w-16"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <Input
                          disabled={!row.enabled || row.inputMode === "RASI_ONLY"}
                          type="number"
                          min={0}
                          max={59}
                          value={row.minutes}
                          onChange={(e) => updateRow({ minutes: e.target.value })}
                          className="h-8 text-xs w-16"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <Input
                          disabled={!row.enabled || row.inputMode === "RASI_ONLY"}
                          type="number"
                          min={0}
                          max={59.99}
                          step="0.01"
                          value={row.seconds}
                          onChange={(e) => updateRow({ seconds: e.target.value })}
                          className="h-8 text-xs w-16"
                        />
                      </td>
                      <td className="py-2 px-2 text-center">
                        {info.canRetrograde ? (
                          <input
                            type="checkbox"
                            disabled={!row.enabled}
                            checked={row.retrograde}
                            onChange={(e) => updateRow({ retrograde: e.target.checked })}
                            className="accent-maroon-700 h-4 w-4"
                          />
                        ) : (
                          <span className="text-temple-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Optional Traditional Lagna Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-gold-600" />
                Optional: Traditional Panchangam Lagna Duration Table
              </CardTitle>
              <CardDescription>
                Supply sunrise Lagna durations in Nazhigai.Vinadi to compare traditional Lagna against the astronomical Ascendant.
              </CardDescription>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer bg-ivory-100 border border-temple-border rounded-lg px-3 py-1.5">
              <input
                type="checkbox"
                checked={useLagnaTable}
                onChange={(e) => setUseLagnaTable(e.target.checked)}
                className="accent-maroon-700"
              />
              Enable Lagna Table
            </label>
          </div>
        </CardHeader>
        {useLagnaTable && (
          <CardContent className="space-y-3">
            {lagnaTable.map((entry, idx) => (
              <div key={idx} className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-temple-muted w-16">
                  #{idx + 1} {idx === 0 ? "(Sunrise)" : ""}
                </span>
                <Select
                  value={entry.rasiIndex}
                  onChange={(e) =>
                    setLagnaTable((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, rasiIndex: Number(e.target.value) } : item,
                      ),
                    )
                  }
                  className="h-9 w-48 text-xs"
                >
                  {RASIS.map((r) => (
                    <option key={r.index} value={r.index}>
                      {r.en} ({r.ta})
                    </option>
                  ))}
                </Select>
                <Input
                  value={entry.duration}
                  onChange={(e) =>
                    setLagnaTable((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, duration: e.target.value } : item,
                      ),
                    )
                  }
                  placeholder="e.g. 4.45"
                  className="h-9 w-28 text-xs"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setLagnaTable((prev) => prev.filter((_, i) => i !== idx))}
                  disabled={lagnaTable.length <= 1}
                >
                  <Trash2 className="h-4 w-4 text-red-700" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const last = lagnaTable[lagnaTable.length - 1];
                const nextRasi = last ? (last.rasiIndex + 1) % 12 : 0;
                setLagnaTable((prev) => [...prev, { rasiIndex: nextRasi, duration: "5.00" }]);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add Next Lagna
            </Button>
          </CardContent>
        )}
      </Card>

      {/* SECTION D: Calculation Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-gold-600" />
            D. Calculation Settings &amp; Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ayanamsa">Ayanamsa</Label>
              <Select
                id="ayanamsa"
                value={ayanamsa}
                onChange={(e) => setAyanamsa(e.target.value as AyanamsaType)}
              >
                {Object.entries(DEFAULT_AYANAMSA_INFO).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.labelEn}
                  </option>
                ))}
              </Select>
            </div>
            {ayanamsa === "CUSTOM" && (
              <div className="space-y-1.5">
                <Label htmlFor="customAyanamsa">Custom Ayanamsa (°)</Label>
                <Input
                  id="customAyanamsa"
                  type="number"
                  step="any"
                  value={customAyanamsa}
                  onChange={(e) => setCustomAyanamsa(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="ephemerisSystem">Panchangam System</Label>
              <Select
                id="ephemerisSystem"
                value={ephemerisSystem}
                onChange={(e) => setEphemerisSystem(e.target.value as EphemerisSystem)}
              >
                <option value="VAKYA">Vakya (Surya Siddhanta — Default)</option>
                <option value="THIRUGANITHA">Thiruganitha (Drik / VSOP87)</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="calcMode">Calculation Mode</Label>
              <Select
                id="calcMode"
                value={calculationMode}
                onChange={(e) => setCalculationMode(e.target.value as CalculationMode)}
              >
                <option value="COMBINED">Combined (Traditional + Ephemeris)</option>
                <option value="TRADITIONAL">Traditional Panchangam Mode</option>
                <option value="ASTRONOMICAL">Astronomical Verification Mode</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nodeType">Rahu / Ketu Node Type</Label>
              <Select
                id="nodeType"
                value={nodeType}
                onChange={(e) => setNodeType(e.target.value as NodeType)}
              >
                <option value="MEAN">Mean Node (Traditional)</option>
                <option value="TRUE">True (Osculating) Node</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Dasa System</Label>
              <Input value="Vimshottari (120 Years)" disabled />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes / Remarks (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Family notes, Panchangam page reference, or astrologer remarks..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Submit Bar */}
      <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-400/60 bg-ivory-50/95 backdrop-blur-md px-5 py-3.5 shadow-temple-lg">
        <div className="text-xs text-temple-muted">
          System: <strong className="text-maroon-800">{ephemerisSystem}</strong> • Mode:{" "}
          <strong className="text-maroon-800">{calculationMode}</strong> • Ayanamsa:{" "}
          <strong className="text-maroon-800">{ayanamsa}</strong>
        </div>
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" size="lg" disabled={submitting} className="font-semibold">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Calculating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-gold-300" />
                {editId ? "Update & Recalculate" : "Save & Calculate Horoscope"}
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
