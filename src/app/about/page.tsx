import React from "react";
import { LineageTribute } from "@/components/LineageTribute";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      <div className="border-b border-gold-300/70 pb-4 text-center">
        <h1 className="font-tamilSerif text-3xl font-bold text-maroon-800">
          கணித முறை மற்றும் செயலி பற்றி
        </h1>
        <p className="text-sm text-temple-muted mt-1">
          About Sri Vaishnava Jyothida Jathagam Calculator &amp; Complete Calculation Methodology
        </p>
      </div>

      <LineageTribute compact />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <CardHeader><CardTitle className="text-base">1. Adiyantham Parama Nazhigai</CardTitle></CardHeader>
          <CardContent className="text-xs text-temple-ink space-y-2 leading-relaxed">
            <p>
              <strong>1 Nazhigai = 60 Vinadi = 24 minutes</strong> • <strong>1 Vinadi = 24 seconds</strong> • <strong>1 full day = 60.00 Nazhigai (3600 Vinadi)</strong>.
            </p>
            <p className="font-mono bg-ivory-100 rounded p-2 border border-temple-border">
              Prev Remaining = 3600 − Prev Ending (Vinadi)<br />
              Adiyantham = Prev Remaining + Today Duration
            </p>
            <p>All arithmetic is performed strictly in integer Vinadi and BigInt rationals to eliminate floating-point errors.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">2. Udhayathi &amp; Day Boundary</CardTitle></CardHeader>
          <CardContent className="text-xs text-temple-ink space-y-2 leading-relaxed">
            <p>
              Traditional Panchangam days (Vara) run from <strong>sunrise to next sunrise</strong>, not civil midnight.
            </p>
            <p className="font-mono bg-ivory-100 rounded p-2 border border-temple-border">
              Udhayathi = (Birth − Sunrise) ÷ 24 sec/Vinadi<br />
              Elapsed = Prev Remaining + Udhayathi
            </p>
            <p>Births after midnight and before sunrise are explicitly flagged with Panchangam day transition notices.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">3. Nakshatra, 108 Padhams &amp; Dasa</CardTitle></CardHeader>
          <CardContent className="text-xs text-temple-ink space-y-2 leading-relaxed">
            <p>
              Each of the 27 Nakshatras is divided into 4 equal Padhams (Adiyantham ÷ 4) using exact rational cross-multiplication.
            </p>
            <p>
              Vimshottari Dasa balance uses the exact remaining fraction across the 120-year 9-lord sequence, reporting both traditional 360-day-year (1Y = 12M = 360D) values and Gregorian calendar dates separately.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">4. Ephemeris, Ayanamsa &amp; Navamsa</CardTitle></CardHeader>
          <CardContent className="text-xs text-temple-ink space-y-2 leading-relaxed">
            <p>
              Astronomical planetary longitudes are computed using MIT-licensed <strong>astronomy-engine</strong> (VSOP87 / ELP2000-82 theories) plus Meeus Ch.47 Mean/True lunar nodes, supporting <strong>Lahiri (default)</strong>, <strong>B.V. Raman</strong>, <strong>KP</strong>, and <strong>Custom</strong> Ayanamsa.
            </p>
            <p>
              Navamsa strictly enforces Movable (same sign), Fixed (9th sign), and Dual (5th sign) rules at 3°20&apos; per division. Rasi-only manual entries are never assigned invented Navamsas.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
