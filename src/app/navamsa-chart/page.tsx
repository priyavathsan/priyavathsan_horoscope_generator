import React from "react";
import Link from "next/link";
import { listHoroscopes } from "@/lib/storage";
import { buildLiveSampleRecord } from "@/lib/sample";
import { SouthIndianChart } from "@/components/SouthIndianChart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function NavamsaChartPage({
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
            நவாம்ச கட்டம் — Navamsa Chart (D-9)
          </h1>
          <p className="text-sm text-temple-muted mt-1">
            Each Rasi is divided into 9 Navamsas of 3°20&apos; following exact movable, fixed, and dual Rasi starting rules.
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
              href={`/navamsa-chart?id=${h.id}`}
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

      {active.result.navamsaWarnings.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
          {active.result.navamsaWarnings.map((nw, i) => (
            <p key={i}>• {nw}</p>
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
            cells={active.result.navamsaChart}
            titleTa="நவாம்சம்"
            titleEn="NAVAMSA CHART"
            subtitle="D-9 Division (3°20')"
            centerLines={[
              active.name,
              `Navamsa Lagna: ${active.result.lagna.navamsaRasi.ta}`,
              `Moon Navamsa: ${active.result.nakshatra.navamsaRasi.ta}`,
            ]}
            language="bilingual"
            size={540}
          />
        </CardContent>
      </Card>
    </div>
  );
}
