import React from "react";
import Link from "next/link";
import { listHoroscopes } from "@/lib/storage";
import { buildLiveSampleRecord } from "@/lib/sample";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function CalculationsSheetPage({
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
      <div className="border-b border-gold-300/70 pb-4">
        <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-maroon-800">
          விரிவான கணித தாள் — Detailed Calculation Sheet
        </h1>
        <p className="text-sm text-temple-muted mt-1">
          Transparent step-by-step audit trail across all 9 Vedic &amp; astronomical calculation engines.
        </p>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-temple-muted">Select Jathagam:</span>
          {items.slice(0, 8).map((h) => (
            <Link
              key={h.id}
              href={`/calculations?id=${h.id}`}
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
          <CardTitle className="font-tamil">{active.name}</CardTitle>
          <CardDescription>
            {active.dob} • {active.birthTime} • {active.birthplace} • {active.ayanamsa}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {active.result.auditLog.map((entry) => (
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
                <div className="font-mono text-[11px] bg-gold-50 border border-gold-200 rounded px-2 py-1 text-gold-800">
                  {entry.formula}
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
  );
}
