"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Grid2x2,
  LayoutDashboard,
  Orbit,
  Printer,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
  User,
} from "lucide-react";
import type { DisplayLanguage, SavedHoroscopeRecord } from "@/lib/astro/types";
import { SouthIndianChart } from "./SouthIndianChart";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

type TabId =
  | "overview"
  | "birth"
  | "nakshatra"
  | "lagna"
  | "dasa"
  | "rasi"
  | "navamsa"
  | "planets"
  | "details";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "birth", label: "Birth Details", icon: User },
  { id: "nakshatra", label: "Nakshatra", icon: Star },
  { id: "lagna", label: "Lagna", icon: Compass },
  { id: "dasa", label: "Dasa Bhukti", icon: Sparkles },
  { id: "rasi", label: "Rasi Chart", icon: Grid2x2 },
  { id: "navamsa", label: "Navamsa Chart", icon: Compass },
  { id: "planets", label: "Planetary Positions", icon: Orbit },
  { id: "details", label: "Detailed Calculations", icon: Calculator },
];

export function HoroscopeResultsView({
  initialRecord,
}: {
  initialRecord: SavedHoroscopeRecord;
}) {
  const router = useRouter();
  const [record, setRecord] = useState(initialRecord);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [lang, setLang] = useState<DisplayLanguage>("bilingual");
  const [expandedDasa, setExpandedDasa] = useState<string | null>(
    initialRecord.result.dasa.currentMahadasha?.lord.planet ??
      initialRecord.result.dasa.lord.planet,
  );
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const { result } = record;

  const handleRecalculate = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/horoscopes/${record.id}/recalculate`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.item) {
        setRecord(data.item);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSwitchSystem = async (nextSystem: "VAKYA" | "THIRUGANITHA") => {
    setBusy(true);
    try {
      const res = await fetch(`/api/horoscopes/${record.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: record.name,
          gender: record.gender,
          dob: record.dob,
          birthTime: record.birthTime,
          birthplace: record.birthplace,
          latitude: record.latitude,
          longitude: record.longitude,
          timezone: record.timezone,
          ayanamsa: record.ayanamsa,
          customAyanamsa: record.customAyanamsa,
          calculationMode: record.calculationMode,
          ephemerisSystem: nextSystem,
          nodeType: record.nodeType,
          tamilYear: record.tamilYear,
          tamilMonth: record.tamilMonth,
          tamilDate: record.tamilDate,
          notes: record.notes,
          panchangam: record.panchangam,
          manualPlanets: record.manualPlanets ?? [],
          lagnaTable: record.lagnaTable,
        }),
      });
      const data = await res.json();
      if (res.ok && data.item) {
        setRecord(data.item);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete horoscope for "${record.name}"?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/horoscopes/${record.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/saved");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyTamil = async () => {
    const text =
      lang === "english"
        ? result.tamilText.englishFullText
        : result.tamilText.tamilFullText;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="rounded-2xl border border-gold-400/50 maroon-hero-gradient p-5 sm:p-6 text-ivory-50 shadow-temple-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-gold-500/20 text-gold-200 border-gold-400/40">
                {result.ephemerisSystem === "THIRUGANITHA" ? "THIRUGANITHA (DRIK)" : "VAKYA (SURYA SIDDHANTA)"}
              </Badge>
              <Badge className="bg-gold-500/15 text-gold-100 border-gold-400/30">
                {result.calculationMode}
              </Badge>
              <Badge className="bg-white/10 text-ivory-100 border-white/20">
                {result.ayanamsaType}: {result.ayanamsaDms.formatted}
              </Badge>
              {record.storageBackend && (
                <Badge className="bg-white/10 text-gold-200 border-white/15">
                  {record.storageBackend === "postgresql" ? "PostgreSQL" : "Local JSON"}
                </Badge>
              )}
            </div>
            <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-gold-200">
              {record.name}
            </h1>
            <p className="text-xs sm:text-sm text-ivory-200/85">
              {record.dob} • {record.birthTime} ({record.timezone}) • {record.birthplace}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* System switcher */}
            <div className="inline-flex rounded-lg border border-gold-400/40 bg-maroon-950/60 p-0.5 text-xs">
              {(["VAKYA", "THIRUGANITHA"] as const).map((sys) => {
                const activeSys = (result.ephemerisSystem ?? "THIRUGANITHA") === sys;
                return (
                  <button
                    key={sys}
                    type="button"
                    disabled={busy}
                    onClick={() => handleSwitchSystem(sys)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      activeSys
                        ? "bg-gold-500 text-maroon-950 font-semibold"
                        : "text-ivory-200 hover:text-white"
                    }`}
                  >
                    {sys === "VAKYA" ? "Vakya" : "Thiruganitha"}
                  </button>
                );
              })}
            </div>

            {/* Language switcher */}
            <div className="inline-flex rounded-lg border border-gold-400/40 bg-maroon-950/60 p-0.5 text-xs">
              {(["bilingual", "tamil", "english"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1 rounded-md capitalize transition-colors ${
                    lang === l
                      ? "bg-gold-500 text-maroon-950 font-semibold"
                      : "text-ivory-200 hover:text-white"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <Link
              href={`/print/${record.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gold-500 px-3.5 py-2 text-xs font-semibold text-maroon-950 hover:bg-gold-400 transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              PDF / Print
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRecalculate}
              disabled={busy}
              className="bg-white/10 border-gold-300/40 text-ivory-50 hover:bg-white/20"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
              Recalculate
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDelete}
              disabled={busy}
              className="bg-red-950/60 border-red-400/40 text-red-200 hover:bg-red-900"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Warnings Banner */}
      {result.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-700" />
            Calculation Notices &amp; Verification Warnings ({result.warnings.length})
          </div>
          <ul className="list-disc pl-5 text-xs text-amber-900 space-y-1">
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 9-Tab Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-temple-border">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors border ${
                active
                  ? "bg-maroon-700 text-ivory-50 border-gold-400/50 shadow-sm"
                  : "bg-ivory-50 text-temple-ink border-temple-border hover:bg-ivory-200"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-gold-300" : "text-gold-600"}`} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Quick KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-[11px] font-semibold uppercase text-temple-muted">
                  Birth Nakshatra &amp; Padham
                </div>
                <div className="mt-1 font-tamil text-lg font-bold text-maroon-800">
                  {result.nakshatra.nakshatra.ta} — {result.nakshatra.padham}
                </div>
                <div className="text-xs text-temple-muted">
                  {result.nakshatra.nakshatra.en} • Padham {result.nakshatra.padham}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-[11px] font-semibold uppercase text-temple-muted">
                  Janma Rasi
                </div>
                <div className="mt-1 font-tamil text-lg font-bold text-maroon-800">
                  {result.nakshatra.janmaRasi.ta}
                </div>
                <div className="text-xs text-temple-muted">
                  {result.nakshatra.janmaRasi.en} • Navamsa: {result.nakshatra.navamsaRasi.ta}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-[11px] font-semibold uppercase text-temple-muted">
                  Lagna (Ascendant)
                </div>
                <div className="mt-1 font-tamil text-lg font-bold text-maroon-800">
                  {result.lagna.lagnaRasi.ta}
                </div>
                <div className="text-xs text-temple-muted">
                  {result.lagna.lagnaRasi.en} • {result.lagna.degreeInRasi.formatted}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-[11px] font-semibold uppercase text-temple-muted">
                  Dasa Balance at Birth
                </div>
                <div className="mt-1 font-tamil text-lg font-bold text-maroon-800">
                  {result.dasa.lord.ta} தசை
                </div>
                <div className="text-xs text-temple-muted">
                  {result.dasa.traditionalBalance.years}Y {result.dasa.traditionalBalance.months}M{" "}
                  {result.dasa.traditionalBalance.days}D (Traditional 360d)
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Traditional Tamil Horoscope Particulars Card */}
          <Card className="temple-border">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="font-tamilSerif">
                    பாரம்பரிய தமிழ் ஜாதக விவரம் (Traditional Particulars)
                  </CardTitle>
                  <CardDescription>
                    Auto-generated traditional Tamil Swasthi Sri birth statement
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={handleCopyTamil}>
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy Text"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {lang !== "english" && (
                  <div className="rounded-xl border border-gold-300 bg-[#FAF4E6] p-5 font-tamil text-sm sm:text-base leading-[1.9] text-maroon-900 whitespace-pre-line font-medium">
                    {result.tamilText.tamilFullText}
                  </div>
                )}
                {lang !== "tamil" && (
                  <div className="rounded-xl border border-temple-border bg-white p-5 text-sm leading-[1.85] text-temple-ink whitespace-pre-line">
                    {result.tamilText.englishFullText}
                  </div>
                )}
              </div>
              {result.tamilText.derivedCalendar.isApproximate && (
                <p className="mt-2 text-[11px] text-temple-muted">
                  Note: Tamil year, month, and date are derived automatically from the sidereal solar longitude; override them in the birth form for exact regional Vakya calendar dates.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Side-by-side Rasi & Navamsa Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Rasi Chart (ராசி கட்டம்)</CardTitle>
              </CardHeader>
              <CardContent>
                <SouthIndianChart
                  cells={result.rasiChart}
                  titleTa="ராசி"
                  titleEn="RASI"
                  subtitle={`${record.dob} • ${record.birthTime}`}
                  centerLines={[record.name, `${result.nakshatra.nakshatra.ta} ${result.nakshatra.padham}`]}
                  language={lang}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Navamsa Chart (நவாம்ச கட்டம்)</CardTitle>
              </CardHeader>
              <CardContent>
                <SouthIndianChart
                  cells={result.navamsaChart}
                  titleTa="நவாம்சம்"
                  titleEn="NAVAMSA"
                  subtitle="D-9 Division (3°20')"
                  centerLines={[`Lagna: ${result.lagna.navamsaRasi.ta}`, `Moon: ${result.nakshatra.navamsaRasi.ta}`]}
                  language={lang}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: Birth Details */}
      {activeTab === "birth" && (
        <Card>
          <CardHeader>
            <CardTitle>Birth &amp; Panchangam Input Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase text-gold-700">Personal &amp; Coordinates</h4>
              <div className="divide-y divide-temple-border/60 rounded-lg border border-temple-border bg-white">
                {[
                  ["Name", record.name],
                  ["Gender", record.gender],
                  ["Date of Birth", record.dob],
                  ["Time of Birth", record.birthTime],
                  ["Birthplace", record.birthplace],
                  ["Latitude / Longitude", `${record.latitude}°N, ${record.longitude}°E`],
                  ["Time Zone", record.timezone],
                  ["UTC Instant", result.birthUtcIso],
                  ["Julian Day (UT)", result.julianDayUt.toFixed(6)],
                  ["Astronomical Sunrise", result.astronomicalSunriseLocal ?? "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-3 py-2 text-xs">
                    <span className="text-temple-muted">{k}</span>
                    <span className="font-medium text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase text-gold-700">Panchangam &amp; Settings</h4>
              <div className="divide-y divide-temple-border/60 rounded-lg border border-temple-border bg-white">
                {[
                  ["Calculation Mode", result.calculationMode],
                  ["Ayanamsa", `${result.ayanamsaType} (${result.ayanamsaDms.formatted})`],
                  ["Node Type", `${result.nodeType} Node`],
                  ["Panchangam Sunrise", record.panchangam?.sunrise ?? "Not provided"],
                  ["Prev Day Ending", record.panchangam?.previousStarEnding ?? "Not provided"],
                  ["Today Star Duration", record.panchangam?.todayStarDuration ?? "Not provided"],
                  ["Panchangam Source", record.panchangam?.source ?? "—"],
                  ["Panchangam Ayanamsa", record.panchangam?.panchangamAyanamsa ?? "—"],
                  ["Ephemeris", result.ephemerisSource],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-3 py-2 text-xs">
                    <span className="text-temple-muted shrink-0">{k}</span>
                    <span className="font-medium text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: Nakshatra */}
      {activeTab === "nakshatra" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Traditional vs Astronomical Star Comparison</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="rounded-lg border border-gold-300 bg-gold-50 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-gold-800">Primary Result ({result.calculationMode === "ASTRONOMICAL" ? "Astronomical" : "Traditional Panchangam"})</div>
                  <div className="mt-1 font-tamil text-lg font-bold text-maroon-800">
                    {result.nakshatra.nakshatra.ta} ({result.nakshatra.nakshatra.en}) — Padham {result.nakshatra.padham}
                  </div>
                  <div className="mt-0.5 text-temple-muted">
                    Janma Rasi: <strong>{result.nakshatra.janmaRasi.ta} ({result.nakshatra.janmaRasi.en})</strong> • Navamsa: <strong>{result.nakshatra.navamsaRasi.ta}</strong>
                  </div>
                  <div className="mt-1 font-mono text-[11px]">
                    Elapsed fraction: {result.nakshatra.elapsedFractionRational} ({(result.nakshatra.elapsedFractionDecimal * 100).toFixed(4)}%)
                  </div>
                </div>

                {result.nakshatra.astronomicalComparison && (
                  <div className={`rounded-lg border p-3.5 ${result.nakshatra.astronomicalComparison.matchesTraditionalPadham ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
                    <div className="text-[10px] font-bold uppercase">
                      Astronomical Ephemeris Verification ({result.ayanamsaType})
                    </div>
                    <div className="mt-1 font-tamil text-base font-bold">
                      {result.nakshatra.astronomicalComparison.nakshatra.ta} ({result.nakshatra.astronomicalComparison.nakshatra.en}) — Padham {result.nakshatra.astronomicalComparison.padham}
                    </div>
                    <div className="mt-1 text-[11px]">
                      {result.nakshatra.astronomicalComparison.matchesTraditionalPadham
                        ? "Matches traditional Panchangam star and Padham exactly."
                        : "Differs from traditional Panchangam timing. Review sunrise, Ayanamsa, or birth time."}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Moon Longitude Comparison (Engine 4)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {result.moon.traditionalEstimated && (
                  <div className="rounded-lg border border-temple-border bg-white p-3">
                    <div className="font-semibold text-maroon-800">Method A: Traditional Proportional Estimate</div>
                    <div className="font-mono text-sm mt-1">{result.moon.traditionalEstimated.dms.formatted}</div>
                    <div className="text-temple-muted">
                      {result.moon.traditionalEstimated.rasi.en} {result.moon.traditionalEstimated.degreeInRasi.formatted} • Navamsa: {result.moon.traditionalEstimated.navamsa.en}
                    </div>
                    <div className="text-[10px] text-amber-800 mt-1">{result.moon.traditionalEstimated.note}</div>
                  </div>
                )}
                <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-3">
                  <div className="font-semibold text-sky-900">Method B: Astronomical Ephemeris Longitude</div>
                  <div className="font-mono text-sm mt-1">{result.moon.astronomical.dms.formatted}</div>
                  <div className="text-sky-900/80">
                    {result.moon.astronomical.rasi.en} {result.moon.astronomical.degreeInRasi.formatted} • Navamsa: {result.moon.astronomical.navamsa.en}
                  </div>
                </div>
                {result.moon.differenceFormatted && (
                  <div className="text-xs font-medium text-maroon-800">
                    Difference (Astronomical − Estimated): <span className="font-mono">{result.moon.differenceFormatted}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Exact Rational Padham Boundaries (Adiyantham / 4)</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-temple-border">
                <thead>
                  <tr className="bg-ivory-200 text-maroon-900">
                    <th className="p-2 border border-temple-border">Padham</th>
                    <th className="p-2 border border-temple-border">Start Boundary</th>
                    <th className="p-2 border border-temple-border">End Boundary</th>
                    <th className="p-2 border border-temple-border">Exact Rational</th>
                    <th className="p-2 border border-temple-border">Rasi</th>
                    <th className="p-2 border border-temple-border">Navamsa</th>
                  </tr>
                </thead>
                <tbody>
                  {result.nakshatra.padhamBoundaries.map((b) => (
                    <tr key={b.padham} className={b.isBirthPadham ? "bg-gold-100/90 font-semibold" : "bg-white"}>
                      <td className="p-2 border border-temple-border text-center">
                        Padham {b.padham} {b.isBirthPadham && <Badge variant="gold">Birth</Badge>}
                      </td>
                      <td className="p-2 border border-temple-border text-center font-mono">{b.start.formatted}</td>
                      <td className="p-2 border border-temple-border text-center font-mono">{b.end.formatted}</td>
                      <td className="p-2 border border-temple-border text-center font-mono text-[11px]">{b.startRational} → {b.endRational}</td>
                      <td className="p-2 border border-temple-border text-center font-tamil">{b.rasi.ta} ({b.rasi.en})</td>
                      <td className="p-2 border border-temple-border text-center font-tamil">{b.navamsa.ta} ({b.navamsa.en})</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 4: Lagna */}
      {activeTab === "lagna" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Astronomical Ascendant (Lagna) Calculation</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                ["Tropical Ascendant", result.lagna.tropicalAscendantDms.formatted],
                ["Ayanamsa Correction", `${result.lagna.ayanamsaType} (−${result.lagna.ayanamsaDms.formatted})`],
                ["Sidereal Ascendant", result.lagna.siderealAscendantDms.formatted],
                ["Lagna Rasi", `${result.lagna.lagnaRasi.ta} (${result.lagna.lagnaRasi.en})`],
                ["Degree within Rasi", result.lagna.degreeInRasi.formatted],
                ["Lagna Navamsa", `${result.lagna.navamsaRasi.ta} (${result.lagna.navamsaRasi.en})`],
                ["Lagna Nakshatra", `${result.lagna.nakshatra.ta} (${result.lagna.nakshatra.en}) - ${result.lagna.padham}`],
                ["Local Sidereal Time", `${result.lagna.localSiderealTimeHours.toFixed(4)} hrs`],
                ["Mean Obliquity (ε)", `${result.lagna.obliquityDegrees.toFixed(5)}°`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-temple-border bg-white p-3">
                  <div className="text-[10px] uppercase font-semibold text-temple-muted">{k}</div>
                  <div className="mt-1 font-semibold text-maroon-800 text-sm font-tamil">{v}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          {result.lagna.traditionalLagna ? (
            <Card>
              <CardHeader>
                <CardTitle>Traditional Panchangam Lagna Table Accumulation</CardTitle>
                <CardDescription>{result.lagna.traditionalLagna.note}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {result.lagna.hasDiscrepancy && result.lagna.discrepancyNote && (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                    {result.lagna.discrepancyNote}
                  </div>
                )}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse border border-temple-border">
                    <thead>
                      <tr className="bg-ivory-200 text-maroon-900">
                        <th className="p-2 border border-temple-border">Rasi</th>
                        <th className="p-2 border border-temple-border">Duration</th>
                        <th className="p-2 border border-temple-border">Start</th>
                        <th className="p-2 border border-temple-border">End</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.lagna.traditionalLagna.tableEntries.map((entry, idx) => (
                        <tr key={idx} className={entry.containsBirth ? "bg-gold-100 font-semibold" : "bg-white"}>
                          <td className="p-2 border border-temple-border font-tamil">{entry.rasi.ta} ({entry.rasi.en}) {entry.containsBirth && "★"}</td>
                          <td className="p-2 border border-temple-border text-center font-mono">{entry.duration.formatted}</td>
                          <td className="p-2 border border-temple-border text-center font-mono">{entry.cumulativeStart.formatted}</td>
                          <td className="p-2 border border-temple-border text-center font-mono">{entry.cumulativeEnd.formatted}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-5 text-xs text-temple-muted">
                No traditional Panchangam Lagna duration table was supplied for this horoscope. You can add one in the New/Edit form to compare both methods side by side.
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* TAB 5: Dasa Bhukti */}
      {activeTab === "dasa" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-[10px] font-bold uppercase text-temple-muted">
                  Traditional Balance (360d/yr)
                </div>
                <div className="mt-1 font-tamil text-xl font-bold text-maroon-800">
                  {result.dasa.lord.ta} தசை
                </div>
                <div className="text-sm font-semibold mt-0.5">
                  {result.dasa.traditionalBalance.years}Y {result.dasa.traditionalBalance.months}M {result.dasa.traditionalBalance.days}D
                </div>
                <div className="text-[11px] text-temple-muted mt-1 font-mono">
                  Fraction: {result.dasa.remainingFractionRational} ({result.dasa.traditionalBalance.exactDays360.toFixed(3)}d)
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-[10px] font-bold uppercase text-temple-muted">
                  Gregorian Calendar Equivalent
                </div>
                <div className="mt-1 text-base font-bold text-maroon-800">
                  Ends {result.dasa.calendarEquivalent.firstDasaEndDate}
                </div>
                <div className="text-xs text-temple-muted mt-0.5">
                  Approx {result.dasa.calendarEquivalent.years}Y {result.dasa.calendarEquivalent.months}M {result.dasa.calendarEquivalent.days}D ({result.dasa.calendarEquivalent.totalDaysGregorian} calendar days)
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-[10px] font-bold uppercase text-temple-muted">
                  Current Running Period ({result.dasa.referenceDate})
                </div>
                {result.dasa.currentMahadasha && result.dasa.currentAntardasha ? (
                  <>
                    <div className="mt-1 font-tamil text-base font-bold text-maroon-800">
                      {result.dasa.currentMahadasha.lord.ta} / {result.dasa.currentAntardasha.lord.ta}
                    </div>
                    <div className="text-xs text-temple-muted mt-0.5">
                      {result.dasa.currentMahadasha.lord.en.split(" ")[0]} Maha — {result.dasa.currentAntardasha.lord.en.split(" ")[0]} Bhukti
                    </div>
                    <div className="text-[11px] font-mono text-gold-700 mt-1">
                      {result.dasa.currentAntardasha.startDate} → {result.dasa.currentAntardasha.endDate}
                    </div>
                  </>
                ) : (
                  <div className="mt-1 text-xs text-temple-muted">Outside 120-year window</div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gold-600" />
                Complete 120-Year Vimshottari Mahadasha &amp; Antardasha Timeline
              </CardTitle>
              <CardDescription>Click any Mahadasha row to expand its Antardasha (Bhukti) sub-periods.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {result.dasa.mahadashas.map((m) => {
                const isOpen = expandedDasa === m.lord.planet;
                return (
                  <div
                    key={`${m.lord.planet}-${m.startDate}`}
                    className={`rounded-xl border overflow-hidden ${
                      m.isCurrent ? "border-gold-500 bg-gold-50/50" : "border-temple-border bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedDasa(isOpen ? null : m.lord.planet)}
                      className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-ivory-100/70 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-tamil font-bold text-maroon-800">{m.lord.ta}</span>
                        <span className="text-sm font-medium">{m.lord.en}</span>
                        {m.isBirthDasa && <Badge variant="muted">Birth Dasa</Badge>}
                        {m.isCurrent && <Badge variant="gold">Current</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono text-temple-muted">
                        <span>{m.startDate} → {m.endDate}</span>
                        <span>({m.effectiveYears.toFixed(2)}y)</span>
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </div>
                    </button>
                    {isOpen && (
                      <div className="border-t border-temple-border/60 p-3 bg-ivory-50/60 overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="text-left text-maroon-800 border-b border-temple-border/60">
                              <th className="py-1.5 px-2">Bhukti (Antardasha)</th>
                              <th className="py-1.5 px-2">Start</th>
                              <th className="py-1.5 px-2">End</th>
                              <th className="py-1.5 px-2">Duration (360d)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {m.antardashas.map((a) => (
                              <tr key={`${a.lord.planet}-${a.startDate}`} className={a.isCurrent ? "bg-gold-100 font-semibold" : "border-b border-temple-border/30 last:border-0"}>
                                <td className="py-1.5 px-2 font-tamil">
                                  {a.lord.ta} ({a.lord.en.split(" ")[0]}) {a.isCurrent && <Badge variant="gold">Running</Badge>}
                                </td>
                                <td className="py-1.5 px-2 font-mono">{a.startDate}</td>
                                <td className="py-1.5 px-2 font-mono">{a.endDate}</td>
                                <td className="py-1.5 px-2 font-mono">
                                  {a.durationTraditional.years}y {a.durationTraditional.months}m {a.durationTraditional.days}d
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 6: Rasi Chart */}
      {activeTab === "rasi" && (
        <Card>
          <CardHeader>
            <CardTitle>South Indian Fixed-Rasi Chart (ராசி கட்டம்)</CardTitle>
          </CardHeader>
          <CardContent>
            <SouthIndianChart
              cells={result.rasiChart}
              titleTa="ராசி"
              titleEn="RASI CHART"
              subtitle={`${record.dob} • ${record.birthTime}`}
              centerLines={[
                record.name,
                `ல: ${result.lagna.lagnaRasi.ta} ${result.lagna.degreeInRasi.degrees}°`,
                `${result.nakshatra.nakshatra.ta} - பாதம் ${result.nakshatra.padham}`,
                `${result.dasa.lord.ta} ${result.dasa.traditionalBalance.years}Y ${result.dasa.traditionalBalance.months}M ${result.dasa.traditionalBalance.days}D`,
              ]}
              language={lang}
              size={520}
            />
          </CardContent>
        </Card>
      )}

      {/* TAB 7: Navamsa Chart */}
      {activeTab === "navamsa" && (
        <Card>
          <CardHeader>
            <CardTitle>South Indian Navamsa Chart (நவாம்ச கட்டம் — D9)</CardTitle>
            <CardDescription>Computed using exact movable, fixed, and dual Rasi starting rules (3°20&apos; per Navamsa).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.navamsaWarnings.length > 0 && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
                {result.navamsaWarnings.map((nw, i) => (
                  <p key={i}>• {nw}</p>
                ))}
              </div>
            )}
            <SouthIndianChart
              cells={result.navamsaChart}
              titleTa="நவாம்சம்"
              titleEn="NAVAMSA CHART"
              subtitle="D-9 Division (3°20')"
              centerLines={[
                record.name,
                `Navamsa Lagna: ${result.lagna.navamsaRasi.ta}`,
                `Moon Navamsa: ${result.nakshatra.navamsaRasi.ta}`,
              ]}
              language={lang}
              size={520}
            />
          </CardContent>
        </Card>
      )}

      {/* TAB 8: Planetary Positions */}
      {activeTab === "planets" && (
        <Card>
          <CardHeader>
            <CardTitle>Planetary Positions (கிரக நிலைகள்)</CardTitle>
            <CardDescription>
              Sidereal longitudes ({result.ayanamsaType}: {result.ayanamsaDms.formatted}) • Rahu/Ketu {result.nodeType} Node
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-temple-border">
              <thead>
                <tr className="bg-maroon-700 text-ivory-50">
                  <th className="p-2.5 text-left border border-maroon-800">Planet</th>
                  <th className="p-2.5 text-left border border-maroon-800">Rasi</th>
                  <th className="p-2.5 text-left border border-maroon-800">Deg in Rasi</th>
                  <th className="p-2.5 text-left border border-maroon-800">Full Longitude</th>
                  <th className="p-2.5 text-left border border-maroon-800">Nakshatra / Padham</th>
                  <th className="p-2.5 text-left border border-maroon-800">Navamsa</th>
                  <th className="p-2.5 text-center border border-maroon-800">Motion</th>
                  <th className="p-2.5 text-center border border-maroon-800">Source</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-gold-50/70">
                  <td className="p-2.5 border border-temple-border font-bold font-tamil text-maroon-800">ல Lagna (Asc)</td>
                  <td className="p-2.5 border border-temple-border font-tamil">{result.lagna.lagnaRasi.ta} ({result.lagna.lagnaRasi.en})</td>
                  <td className="p-2.5 border border-temple-border font-mono">{result.lagna.degreeInRasi.formatted}</td>
                  <td className="p-2.5 border border-temple-border font-mono">{result.lagna.siderealAscendantDms.formatted}</td>
                  <td className="p-2.5 border border-temple-border font-tamil">{result.lagna.nakshatra.ta} - {result.lagna.padham}</td>
                  <td className="p-2.5 border border-temple-border font-tamil">{result.lagna.navamsaRasi.ta}</td>
                  <td className="p-2.5 border border-temple-border text-center">—</td>
                  <td className="p-2.5 border border-temple-border text-center"><Badge variant="info">ASTRO</Badge></td>
                </tr>
                {result.planets.map((p) => (
                  <tr key={p.planet.key} className="bg-white even:bg-ivory-100/50">
                    <td className="p-2.5 border border-temple-border font-semibold whitespace-nowrap">
                      <span className="font-tamil mr-1.5" style={{ color: p.planet.color }}>{p.planet.tamilAbbr}</span>
                      {p.planet.en}
                    </td>
                    <td className="p-2.5 border border-temple-border font-tamil">
                      {p.rasi.ta} ({p.rasi.en})
                    </td>
                    <td className="p-2.5 border border-temple-border font-mono">
                      {p.degreeInRasi ? p.degreeInRasi.formatted : <span className="text-amber-800">Rasi-only</span>}
                    </td>
                    <td className="p-2.5 border border-temple-border font-mono">
                      {p.longitudeDms ? p.longitudeDms.formatted : "—"}
                    </td>
                    <td className="p-2.5 border border-temple-border font-tamil">
                      {p.nakshatra ? `${p.nakshatra.ta} (${p.nakshatra.en}) - ${p.padham}` : "—"}
                    </td>
                    <td className="p-2.5 border border-temple-border font-tamil">
                      {p.navamsaRasi ? `${p.navamsaRasi.ta} (${p.navamsaRasi.en})` : <Badge variant="warning">Unavailable</Badge>}
                    </td>
                    <td className="p-2.5 border border-temple-border text-center">
                      {p.retrograde ? <Badge variant="warning">Retro (வ)</Badge> : <span className="text-temple-muted">Direct</span>}
                    </td>
                    <td className="p-2.5 border border-temple-border text-center">
                      <Badge variant={p.source === "MANUAL" ? "gold" : p.source === "ESTIMATED" ? "warning" : "info"}>
                        {p.source}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* TAB 9: Detailed Calculations (Audit Log) */}
      {activeTab === "details" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Step-by-Step Calculation Audit Log</CardTitle>
              <CardDescription>
                Every step executed across all 9 Vedic and astronomical calculation engines.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.auditLog.map((entry) => (
                <div
                  key={entry.step}
                  className={`rounded-xl border p-4 text-xs space-y-1.5 ${
                    entry.severity === "WARNING"
                      ? "border-amber-300 bg-amber-50"
                      : "border-temple-border bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-maroon-700 text-ivory-50 text-[10px] font-bold">
                        {entry.step}
                      </span>
                      <span className="font-bold text-maroon-800">{entry.titleEn}</span>
                      <span className="font-tamil text-gold-700">({entry.titleTa})</span>
                    </div>
                    <Badge variant={entry.severity === "WARNING" ? "warning" : "muted"}>
                      {entry.engine}
                    </Badge>
                  </div>
                  {entry.formula && (
                    <div className="font-mono text-[11px] text-gold-800 bg-gold-50/70 rounded px-2 py-1 border border-gold-200">
                      Formula: {entry.formula}
                    </div>
                  )}
                  <p className="text-temple-ink leading-relaxed">{entry.detailsEn}</p>
                  {entry.detailsTa && (
                    <p className="font-tamil text-maroon-900/90 leading-relaxed">{entry.detailsTa}</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
