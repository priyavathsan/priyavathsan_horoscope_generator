import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  FileText,
  FolderOpen,
  Grid2x2,
  Orbit,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { listHoroscopes, getStorageStatus } from "@/lib/storage";
import { LineageTribute } from "@/components/LineageTribute";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: Sun,
    title: "Adiyantham Parama Nazhigai",
    ta: "ஆதியந்த பரம நாழிகை",
    desc: "Exact base-60 integer Vinadi arithmetic — zero floating-point subtraction errors.",
    href: "/panchangam",
  },
  {
    icon: Sparkles,
    title: "Nakshatra, Padham & Dasa",
    ta: "நட்சத்திரம் & தசா புக்தி",
    desc: "108-Padham rational boundaries with Vimshottari Mahadasha & Antardasha timeline.",
    href: "/dasa-bhukti",
  },
  {
    icon: Grid2x2,
    title: "South Indian Rasi & Navamsa",
    ta: "ராசி & நவாம்ச கட்டங்கள்",
    desc: "Crisp fixed-Rasi 4×4 SVG charts with Tamil planet abbreviations and D-9 rules.",
    href: "/rasi-chart",
  },
  {
    icon: Orbit,
    title: "Sidereal Ephemeris Verification",
    ta: "கிரக கணித சரிபார்ப்பு",
    desc: "VSOP87/ELP2000 planetary positions with Lahiri, Raman, KP & Custom Ayanamsa.",
    href: "/planets",
  },
  {
    icon: Compass,
    title: "Lagna & Traditional Table",
    ta: "லக்ன கணிதம்",
    desc: "Exact astronomical Ascendant compared alongside optional Panchangam Lagna tables.",
    href: "/new",
  },
  {
    icon: FileText,
    title: "3-Page Tamil Unicode PDF",
    ta: "தமிழ் PDF அறிக்கை",
    desc: "Print-ready A4 reports using Noto Sans Tamil with complete calculations & charts.",
    href: "/saved",
  },
];

export default async function HomePage() {
  const [{ items }, storage] = await Promise.all([listHoroscopes(), getStorageStatus()]);
  const recent = items.slice(0, 4);

  return (
    <div className="space-y-12 pb-10">
      {/* Hero Banner */}
      <section className="maroon-hero-gradient text-ivory-50 border-b-2 border-gold-400/70 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #D4A843 0%, transparent 40%), radial-gradient(circle at 80% 80%, #D4A843 0%, transparent 45%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14 relative z-10">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-5">
            {/* Thiruman Emblem Pill */}
            <div className="rounded-2xl bg-white/95 border-2 border-gold-400 px-5 py-2.5 shadow-gold">
              <img
                src="/images/thiruman.jpg"
                alt="Sri Vaishnava Thiruman Emblem"
                className="h-12 sm:h-16 w-auto mx-auto object-contain"
              />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-maroon-950/60 px-4 py-1 text-xs text-gold-200">
              <span className="font-tamil">ஸ்ரீமதே ராமாநுஜாய நம:</span>
              <span className="text-gold-400">•</span>
              <span>{storage.backend === "postgresql" ? "PostgreSQL Active" : "Local Mode Ready"}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight gold-gradient-text">
              Sri Ramanujar Jadhaga Service
            </h1>
            <p className="font-display text-sm sm:text-lg font-semibold text-gold-200 -mt-3">
              [Part of Sri Ramanujar Seva Trust, Vriddhachalam]
            </p>

            <p className="font-tamil text-base sm:text-xl text-gold-100 font-medium">
              பாரம்பரிய பஞ்சாங்கக் கணித முறைப்படி ஜாதகம் கணிக்கும் செயலி
            </p>

            <p className="text-sm sm:text-base text-ivory-200/85 max-w-2xl leading-relaxed">
              Automate traditional South Indian Tamil horoscope preparation with exact integer base-60 Nazhigai.Vinadi arithmetic, sidereal ephemeris verification, Vimshottari Dasa Bhukti timelines, fixed-Rasi SVG charts, and 3-page Tamil Unicode PDF reports.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/new"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 px-6 py-3 text-sm font-bold text-maroon-950 shadow-gold hover:brightness-105 transition-all"
              >
                <PlusCircle className="h-4 w-4" />
                New Jathagam
              </Link>
              <Link
                href="/saved"
                className="inline-flex items-center gap-2 rounded-xl border border-gold-300/60 bg-maroon-950/50 px-6 py-3 text-sm font-semibold text-ivory-50 hover:bg-maroon-900/70 transition-colors"
              >
                <FolderOpen className="h-4 w-4 text-gold-300" />
                Saved Jathagams ({items.length})
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-ivory-200/30 bg-white/5 px-5 py-3 text-sm font-medium text-gold-100 hover:bg-white/10 transition-colors"
              >
                <BookOpen className="h-4 w-4 text-gold-300" />
                Calculation Methodology
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 space-y-12">
        {/* Sacred Lineage & Practitioner Tribute (from user's pics & attached layout) */}
        <LineageTribute />

        {/* 9 Calculation Engines Feature Grid */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-maroon-800">
              Complete Vedic Calculation Suite
            </h2>
            <p className="text-sm text-temple-muted mt-1">
              Every module is built with strict TypeScript, zero base-60 floating-point drift, and transparent audit trails.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Link key={f.title} href={f.href} className="group">
                  <Card className="h-full transition-all duration-200 hover:border-gold-400 hover:shadow-temple-lg">
                    <CardHeader className="border-b-0 pb-2">
                      <div className="h-10 w-10 rounded-lg bg-maroon-50 border border-gold-300 flex items-center justify-center text-maroon-700 mb-2 group-hover:bg-maroon-700 group-hover:text-gold-200 transition-colors">
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-base">{f.title}</CardTitle>
                      <p className="font-tamil text-xs font-medium text-gold-700">{f.ta}</p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-xs text-temple-muted leading-relaxed">{f.desc}</p>
                      <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-maroon-700 group-hover:translate-x-0.5 transition-transform">
                        Open module <ArrowRight className="h-3 w-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recent Saved Horoscopes */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-maroon-800">
                Recent Saved Jathagams
              </h2>
              <p className="text-xs text-temple-muted">
                Quick access to previously calculated horoscopes stored in{" "}
                {storage.backend === "postgresql" ? "PostgreSQL" : "local JSON fallback"}.
              </p>
            </div>
            <Link
              href="/saved"
              className="text-xs font-semibold text-maroon-700 hover:underline inline-flex items-center gap-1"
            >
              View all ({items.length}) <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <Card className="temple-border">
              <CardContent className="p-8 text-center space-y-3">
                <Calculator className="h-10 w-10 mx-auto text-gold-500" />
                <h3 className="font-semibold text-maroon-800">No saved Jathagams yet</h3>
                <p className="text-xs text-temple-muted max-w-md mx-auto">
                  Create your first horoscope or load the built-in traditional verification example (52.05 / 57.59 → 65.54) to see all charts, Dasa timelines, and PDF exports in action.
                </p>
                <Link
                  href="/new"
                  className="inline-flex items-center gap-2 rounded-lg bg-maroon-700 px-4 py-2 text-xs font-semibold text-ivory-50 hover:bg-maroon-800"
                >
                  <PlusCircle className="h-4 w-4 text-gold-300" />
                  Create First Jathagam
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {recent.map((h) => (
                <Link key={h.id} href={`/horoscopes/${h.id}`}>
                  <Card className="h-full hover:border-gold-400 transition-colors">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="gold" className="text-[10px]">
                          {h.result.nakshatra.janmaRasi.ta}
                        </Badge>
                        <span className="text-[10px] text-temple-muted font-mono">{h.dob}</span>
                      </div>
                      <CardTitle className="text-base truncate font-tamil">{h.name}</CardTitle>
                      <CardDescription className="text-[11px] truncate">{h.birthplace}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-2 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-temple-muted">Star:</span>
                        <span className="font-tamil font-medium">
                          {h.result.nakshatra.nakshatra.ta} - {h.result.nakshatra.padham}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-temple-muted">Lagna:</span>
                        <span className="font-tamil font-medium">{h.result.lagna.lagnaRasi.ta}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-temple-muted">Dasa:</span>
                        <span className="font-tamil font-medium">
                          {h.result.dasa.lord.ta} {h.result.dasa.traditionalBalance.years}Y {h.result.dasa.traditionalBalance.months}M
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Methodology Strip */}
        <Card className="temple-border bg-ivory-100/80">
          <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-maroon-700 text-gold-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-maroon-800">
                  Dual-Mode Verification: Traditional Panchangam + Astronomical Ephemeris
                </h3>
                <p className="text-xs text-temple-muted max-w-3xl">
                  Unlike naive calculators that mix decimal subtraction with Vinadi values or overwrite manual Panchangam inputs, our engine strictly keeps traditional base-60 calculations separate from astronomical verification, highlights every discrepancy, and never invents Navamsa placements for Rasi-only inputs.
                </p>
              </div>
            </div>
            <Link
              href="/about"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-maroon-700 bg-white px-4 py-2 text-xs font-semibold text-maroon-800 hover:bg-maroon-50 transition-colors"
            >
              Read Methodology <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
