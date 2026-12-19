import React from "react";
import Link from "next/link";
import { listHoroscopes } from "@/lib/storage";
import { buildLiveSampleRecord } from "@/lib/sample";
import { SouthIndianChart } from "@/components/SouthIndianChart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function RasiChartPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const sp = await searchParams;
  const { items } = await listHoroscopes();
  const active =
    (sp.id ? items.find((h) => h.id === sp.id) : items[0]) ?? buildLiveSampleRecord();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gold-300/70 pb-4">
        <div>
          <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-maroon-800">
            ராசி கட்டம் — South Indian Rasi Chart
          </h1>
          <p className="text-sm text-temple-muted mt-1">
            Standard fixed-Rasi 4×4 layout (Meenam → Mesham → … → Kumbam) with Tamil abbreviations.
          </p>
        </div>
        {active.id !== "sample" && (
          <Link
            href={`/print/${active.id}`}
            className="rounded-lg bg-maroon-700 px-3.5 py-2 text-xs font-semibold text-ivory-50 hover:bg-maroon-800"
          >
            Print / PDF
          </Link>
        )}
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-temple-muted">Select Jathagam:</span>
          {items.slice(0, 8).map((h) => (
            <Link
              key={h.id}
              href={`/rasi-chart?id=${h.id}`}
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

      <Card className="temple-border">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="font-tamil">{active.name}</CardTitle>
              <CardDescription>{active.dob} • {active.birthTime} • {active.birthplace}</CardDescription>
            </div>
            <Badge variant={active.id === "sample" ? "warning" : "gold"}>
              {active.id === "sample" ? "Live Sample Preview" : "Saved Record"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <SouthIndianChart
            cells={active.result.rasiChart}
            titleTa="ராசி"
            titleEn="RASI CHART"
            subtitle={`${active.dob} • ${active.birthTime}`}
            centerLines={[
              active.name,
              `ல: ${active.result.lagna.lagnaRasi.ta} ${active.result.lagna.degreeInRasi.degrees}°`,
              `${active.result.nakshatra.nakshatra.ta} - பாதம் ${active.result.nakshatra.padham}`,
              `${active.result.dasa.lord.ta} ${active.result.dasa.traditionalBalance.years}Y ${active.result.dasa.traditionalBalance.months}M ${active.result.dasa.traditionalBalance.days}D`,
            ]}
            language="bilingual"
            size={540}
          />
        </CardContent>
      </Card>
    </div>
  );
}
