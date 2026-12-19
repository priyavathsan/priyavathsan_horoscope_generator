"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Sun } from "lucide-react";
import {
  NAKSHATRAS,
  PLANETS,
  calculateAdiyanthamParamaNazhigai,
  calculateNakshatraAndPadham,
  calculateUdhayathiAndElapsed,
  calculateVimshottariDasa,
} from "@/lib/astro";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";

export default function PanchangamInputPage() {
  const [nakshatra, setNakshatra] = useState(0);
  const [prevEnding, setPrevEnding] = useState("52.05");
  const [todayDur, setTodayDur] = useState("57.59");
  const [sunrise, setSunrise] = useState("05:51");
  const [birthTime, setBirthTime] = useState("09:42");

  const calc = useMemo(() => {
    try {
      const ad = calculateAdiyanthamParamaNazhigai(prevEnding, todayDur);
      const udh = calculateUdhayathiAndElapsed({
        sunrise,
        birthTime,
        timezone: "Asia/Kolkata",
        previousDayRemainingTotalVinadi: ad.previousDayRemaining.totalVinadi,
        adiyanthamTotalVinadi: ad.adiyanthamParamaNazhigai.totalVinadi,
      });
      const star = calculateNakshatraAndPadham({
        nakshatraIndex: nakshatra,
        adiyanthamTotalVinadi: ad.adiyanthamParamaNazhigai.totalVinadi,
        elapsedTotalVinadi: udh.birthNakshatraElapsed.totalVinadi,
      });
      const dasa = calculateVimshottariDasa({
        lordPlanet: star.nakshatra.lord,
        remainingNum: Math.max(0, udh.remainingNakshatraDuration.totalVinadi),
        totalDen: ad.adiyanthamParamaNazhigai.totalVinadi,
        birthUtc: new Date("2024-05-15T04:12:00Z"),
      });
      return { ok: true as const, ad, udh, star, dasa };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Invalid input" };
    }
  }, [nakshatra, prevEnding, todayDur, sunrise, birthTime]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gold-300/70 pb-4">
        <div>
          <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-maroon-800 flex items-center gap-2">
            <Sun className="h-6 w-6 text-gold-600" />
            பஞ்சாங்க கணித பலகை — Panchangam Input
          </h1>
          <p className="text-sm text-temple-muted mt-1">
            Interactive base-60 Nazhigai.Vinadi workbench for Adiyantham Parama Nazhigai, Udhayathi, Padham boundaries, and Dasa balance.
          </p>
        </div>
        <Link
          href="/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-maroon-700 px-4 py-2 text-xs font-semibold text-ivory-50 hover:bg-maroon-800"
        >
          Full Jathagam Form <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <Card className="temple-border">
        <CardHeader>
          <CardTitle>Base-60 Panchangam Inputs</CardTitle>
          <CardDescription>1 Nazhigai = 60 Vinadi = 24 minutes • 1 Vinadi = 24 seconds • 1 day = 60.00 Nazhigai</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label>Birth-Date Nakshatra</Label>
            <Select value={nakshatra} onChange={(e) => setNakshatra(Number(e.target.value))}>
              {NAKSHATRAS.map((n) => (
                <option key={n.index} value={n.index}>
                  {n.index + 1}. {n.en} ({n.ta}) — {PLANETS[n.lord].en.split(" ")[0]}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Previous Day Ending (Naz.Vin)</Label>
            <Input value={prevEnding} onChange={(e) => setPrevEnding(e.target.value)} placeholder="52.05" />
          </div>
          <div className="space-y-1.5">
            <Label>Today Star Duration (Naz.Vin)</Label>
            <Input value={todayDur} onChange={(e) => setTodayDur(e.target.value)} placeholder="57.59" />
          </div>
          <div className="space-y-1.5">
            <Label>Sunrise Time (24h)</Label>
            <Input type="time" value={sunrise} onChange={(e) => setSunrise(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Birth Time (24h)</Label>
            <Input type="time" value={birthTime} onChange={(e) => setBirthTime(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {calc.ok ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card><CardContent className="p-4">
              <div className="text-[10px] font-bold uppercase text-temple-muted">Prev Day Remaining</div>
              <div className="text-xl font-bold text-maroon-800 mt-1">{calc.ad.previousDayRemaining.formatted}</div>
              <div className="text-[11px] font-tamil text-temple-muted">{calc.ad.previousDayRemaining.labelTa}</div>
            </CardContent></Card>
            <Card><CardContent className="p-4">
              <div className="text-[10px] font-bold uppercase text-temple-muted">Adiyantham Parama</div>
              <div className="text-xl font-bold text-maroon-800 mt-1">{calc.ad.adiyanthamParamaNazhigai.formatted}</div>
              <div className="text-[11px] font-tamil text-temple-muted">{calc.ad.adiyanthamParamaNazhigai.labelTa}</div>
            </CardContent></Card>
            <Card><CardContent className="p-4">
              <div className="text-[10px] font-bold uppercase text-temple-muted">Elapsed / Balance</div>
              <div className="text-xl font-bold text-maroon-800 mt-1">
                {calc.udh.birthNakshatraElapsed.formatted} / {calc.udh.remainingNakshatraDuration.formatted}
              </div>
              <div className="text-[11px] text-temple-muted">Udhayathi: {calc.udh.udhayathiNazhigai.formatted}</div>
            </CardContent></Card>
            <Card><CardContent className="p-4">
              <div className="text-[10px] font-bold uppercase text-temple-muted">Dasa Balance (360d)</div>
              <div className="text-xl font-bold text-maroon-800 mt-1 font-tamil">
                {calc.dasa.lord.ta} {calc.dasa.traditionalBalance.years}Y {calc.dasa.traditionalBalance.months}M {calc.dasa.traditionalBalance.days}D
              </div>
              <div className="text-[11px] text-temple-muted">Padham {calc.star.padham} • {calc.star.janmaRasi.ta}</div>
            </CardContent></Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                Detailed Step-by-Step Integer Arithmetic Workings
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <ul className="space-y-1.5 font-mono bg-ivory-100 rounded-lg p-4 border border-temple-border">
                {calc.ad.workingLinesEn.map((l, i) => <li key={i}>• {l}</li>)}
              </ul>
              <ul className="space-y-1.5 font-tamil bg-[#FAF4E6] rounded-lg p-4 border border-gold-300 text-maroon-900">
                {calc.ad.workingLinesTa.map((l, i) => <li key={i}>• {l}</li>)}
              </ul>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{calc.error}</span>
        </div>
      )}
    </div>
  );
}
