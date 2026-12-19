import React from "react";
import Link from "next/link";
import { listHoroscopes } from "@/lib/storage";
import { buildLiveSampleRecord } from "@/lib/sample";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function DasaBhuktiPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const sp = await searchParams;
  const { items } = await listHoroscopes();
  const active =
    (sp.id ? items.find((h) => h.id === sp.id) : items[0]) ?? buildLiveSampleRecord();
  const { dasa } = active.result;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-gold-300/70 pb-4">
        <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-maroon-800">
          விம்ஷோத்தரி தசா புக்தி — Dasa Bhukti Timeline
        </h1>
        <p className="text-sm text-temple-muted mt-1">
          Full 120-year Vimshottari Mahadasha and Antardasha schedule with exact rational balance at birth.
        </p>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-temple-muted">Select Jathagam:</span>
          {items.slice(0, 8).map((h) => (
            <Link
              key={h.id}
              href={`/dasa-bhukti?id=${h.id}`}
              className={`rounded-full px-3 py-1 border transition-colors ${
                active.id === h.id
                  ? "bg-maroon-700 text-ivory-50 border-gold-400"
                  : "bg-ivory-50 text-maroon-800 border-temple-border hover:bg-ivory-200"
              }`}
            >
              {h.name}
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="p-4">
          <div className="text-[10px] font-bold uppercase text-temple-muted">Horoscope</div>
          <div className="font-tamil text-lg font-bold text-maroon-800 mt-1">{active.name}</div>
          <div className="text-xs text-temple-muted">{active.dob} • {active.result.nakshatra.nakshatra.ta}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-[10px] font-bold uppercase text-temple-muted">Traditional Balance (360d/yr)</div>
          <div className="font-tamil text-lg font-bold text-maroon-800 mt-1">
            {dasa.lord.ta} — {dasa.traditionalBalance.years}Y {dasa.traditionalBalance.months}M {dasa.traditionalBalance.days}D
          </div>
          <div className="text-xs font-mono text-temple-muted">Fraction: {dasa.remainingFractionRational}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-[10px] font-bold uppercase text-temple-muted">Current Period</div>
          <div className="font-tamil text-lg font-bold text-maroon-800 mt-1">
            {dasa.currentMahadasha?.lord.ta ?? "—"} / {dasa.currentAntardasha?.lord.ta ?? "—"}
          </div>
          <div className="text-xs font-mono text-temple-muted">
            {dasa.currentAntardasha ? `${dasa.currentAntardasha.startDate} → ${dasa.currentAntardasha.endDate}` : "—"}
          </div>
        </CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {dasa.mahadashas.map((m) => (
          <Card key={`${m.lord.planet}-${m.startDate}`} className={m.isCurrent ? "border-gold-500 ring-1 ring-gold-400/50" : ""}>
            <CardHeader className="py-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base font-tamil flex items-center gap-2">
                  {m.lord.ta} ({m.lord.en})
                  {m.isBirthDasa && <Badge variant="muted">Birth</Badge>}
                  {m.isCurrent && <Badge variant="gold">Current</Badge>}
                </CardTitle>
                <CardDescription className="font-mono text-xs">
                  {m.startDate} → {m.endDate}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-maroon-800 border-b border-temple-border/60">
                    <th className="py-1 px-2">Bhukti</th>
                    <th className="py-1 px-2">Start</th>
                    <th className="py-1 px-2">End</th>
                  </tr>
                </thead>
                <tbody>
                  {m.antardashas.map((a) => (
                    <tr key={`${a.lord.planet}-${a.startDate}`} className={a.isCurrent ? "bg-gold-100 font-semibold" : "border-b border-temple-border/30 last:border-0"}>
                      <td className="py-1 px-2 font-tamil">{a.lord.ta} ({a.lord.en.split(" ")[0]})</td>
                      <td className="py-1 px-2 font-mono">{a.startDate}</td>
                      <td className="py-1 px-2 font-mono">{a.endDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
