"use client";

import React, { useRef, useState } from "react";
import { Download, Loader2, Printer } from "lucide-react";
import type { SavedHoroscopeRecord } from "@/lib/astro/types";
import { SouthIndianChart } from "./SouthIndianChart";
import { Button } from "./ui/button";

interface HoroscopeReportPdfProps {
  record: SavedHoroscopeRecord;
  language?: "tamil" | "english" | "bilingual";
  showControls?: boolean;
}

/**
 * 3-Page A4 Traditional Tamil Horoscope Report.
 * Uses native browser HarfBuzz shaping for accurate Tamil Unicode rendering
 * both for direct Print/Save-as-PDF and for high-DPI downloadable PDF via html2canvas + jsPDF.
 */
export function HoroscopeReportPdf({
  record,
  language = "bilingual",
  showControls = true,
}: HoroscopeReportPdfProps) {
  const { result } = record;
  const page1Ref = useRef<HTMLDivElement>(null);
  const page2Ref = useRef<HTMLDivElement>(null);
  const page3Ref = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);

  const handleDownloadPdf = async () => {
    setGenerating(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      // Ensure Tamil webfonts are completely loaded before capturing
      if (document.fonts) {
        await document.fonts.ready;
      }
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pages = [page1Ref.current, page2Ref.current, page3Ref.current].filter(
        Boolean,
      ) as HTMLDivElement[];

      for (let i = 0; i < pages.length; i++) {
        const el = pages[i]!;
        const canvas = await html2canvas(el, {
          scale: 2,
          backgroundColor: "#FFFDF8",
          useCORS: true,
          logging: false,
        });
        const imgData = canvas.toDataURL("image/jpeg", 0.94);
        if (i > 0) pdf.addPage();
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
        const w = canvas.width * ratio;
        const h = canvas.height * ratio;
        const x = (pageWidth - w) / 2;
        pdf.addImage(imgData, "JPEG", x, 0, w, h, undefined, "FAST");
      }

      const safeName = record.name.replace(/[^a-zA-Z0-9\u0B80-\u0BFF]+/g, "_").slice(0, 40);
      pdf.save(`Jathagam_${safeName}_${record.dob}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Direct PDF generation failed. Please use the Print A4 button and choose 'Save as PDF'.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {showControls && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-300 bg-ivory-50 px-4 py-3 shadow-sm">
          <div className="text-xs text-temple-muted">
            3-Page A4 Report with Tamil Unicode (<strong className="text-maroon-800">Noto Sans Tamil</strong>) &amp; Vector SVG Charts
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print A4
            </Button>
            <Button size="sm" onClick={handleDownloadPdf} disabled={generating}>
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4 text-gold-300" />
              )}
              {generating ? "Generating PDF..." : "Download PDF"}
            </Button>
          </div>
        </div>
      )}

      {/* PAGE 1: Header, Birth Particulars, Charts */}
      <section
        ref={page1Ref}
        className="print-page mx-auto w-full max-w-[794px] bg-[#FFFDF8] border border-gold-400 rounded-xl shadow-temple p-7 text-[#2B1810]"
        style={{ minHeight: 1120 }}
      >
        <div className="border-2 border-maroon-800 rounded-lg p-5 h-full flex flex-col justify-between" style={{ borderStyle: "double", minHeight: 1060 }}>
          <div>
            {/* Thiruman Header */}
            <div className="text-center border-b border-gold-400 pb-3 mb-4">
              <img
                src="/images/thiruman.jpg"
                alt="Thiruman"
                className="h-11 mx-auto object-contain mix-blend-multiply mb-1"
              />
              <div className="font-tamil text-[11px] text-maroon-700 font-semibold">
                ஸ்ரீமதே ராமாநுஜாய நம: • சுபம்
              </div>
              <h1 className="font-display text-lg font-bold text-maroon-800 mt-0.5 leading-snug">
                Sri Ramanujar Jadhaga Service
              </h1>
              <p className="font-display text-xs font-semibold text-maroon-700 leading-snug mb-0.5">
                [Part of Sri Ramanujar Seva Trust, Vriddhachalam]
              </p>
              <p className="text-[11px] text-gold-700 font-semibold tracking-wider uppercase">
                Traditional South Indian Vedic Horoscope (Page 1 of 3)
              </p>
              <div className="mt-2 pt-2 border-t border-gold-300/60 space-y-0.5">
                <p
                  className="text-[12px] font-semibold text-maroon-900 leading-relaxed"
                  style={{ fontFamily: "'Noto Sans Devanagari', 'Nirmala UI', 'Mangal', serif" }}
                >
                  जननी जन्मसौख्यानां वर्धिनी कुलसम्पदाम् । पदवी पूर्वपुण्यानां लिख्यते जन्मपत्रिका ॥
                </p>
                <p className="font-tamil text-[11px] font-medium text-maroon-800/90 leading-relaxed">
                  ஜனநீ ஜன்மஸௌக்யாநாம் வர்திநீ குலஸம்பதாம் । பதவீ பூர்வபுண்யாநாம் லிக்யதே ஜன்மபத்ரிகா ॥
                </p>
              </div>
            </div>

            {/* Key Summary Grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs bg-ivory-100 border border-temple-border rounded-lg p-3.5 mb-4">
              <div><strong className="text-maroon-800">Name:</strong> {record.name}</div>
              <div><strong className="text-maroon-800">Gender:</strong> {record.gender}</div>
              <div><strong className="text-maroon-800">DOB / Time:</strong> {record.dob} • {record.birthTime}</div>
              <div><strong className="text-maroon-800">Timezone:</strong> {record.timezone}</div>
              <div className="col-span-2"><strong className="text-maroon-800">Birthplace:</strong> {record.birthplace} ({record.latitude.toFixed(4)}°N, {record.longitude.toFixed(4)}°E)</div>
              <div>
                <strong className="text-maroon-800">Nakshatra:</strong>{" "}
                <span className="font-tamil">{result.nakshatra.nakshatra.ta}</span> ({result.nakshatra.nakshatra.en}) — Padham {result.nakshatra.padham}
              </div>
              <div>
                <strong className="text-maroon-800">Janma Rasi:</strong>{" "}
                <span className="font-tamil">{result.nakshatra.janmaRasi.ta}</span> ({result.nakshatra.janmaRasi.en})
              </div>
              <div>
                <strong className="text-maroon-800">Lagna:</strong>{" "}
                <span className="font-tamil">{result.lagna.lagnaRasi.ta}</span> ({result.lagna.lagnaRasi.en}) {result.lagna.degreeInRasi.formatted}
              </div>
              <div>
                <strong className="text-maroon-800">Dasa Balance:</strong>{" "}
                <span className="font-tamil">{result.dasa.lord.ta}</span> {result.dasa.traditionalBalance.years}Y {result.dasa.traditionalBalance.months}M {result.dasa.traditionalBalance.days}D
              </div>
            </div>

            {/* Traditional Tamil Particulars */}
            <div className="rounded-lg border border-gold-300 bg-[#FAF4E6] px-4 py-3 mb-5">
              <div className="font-tamil text-[12px] leading-[1.75] text-maroon-900 whitespace-pre-line text-center font-medium">
                {language === "english" ? result.tamilText.englishFullText : result.tamilText.tamilFullText}
              </div>
            </div>

            {/* Rasi & Navamsa Charts Side by Side */}
            <div className="grid grid-cols-2 gap-4 items-start">
              <SouthIndianChart
                cells={result.rasiChart}
                titleTa="ராசி"
                titleEn="RASI CHART"
                subtitle={`${record.dob} • ${record.birthTime}`}
                centerLines={[record.name, `${result.nakshatra.nakshatra.ta} - ${result.nakshatra.padham}`]}
                language={language}
                size={340}
              />
              <SouthIndianChart
                cells={result.navamsaChart}
                titleTa="நவாம்சம்"
                titleEn="NAVAMSA CHART"
                subtitle="D-9 Division (3°20')"
                centerLines={[`Lagna: ${result.lagna.navamsaRasi.ta}`, `Moon: ${result.nakshatra.navamsaRasi.ta}`]}
                language={language}
                size={340}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-gold-300 flex items-center justify-between text-[10px] text-temple-muted">
            <span>Practitioner: Priyavathsan Sridharan Iyengar (+91-9486483808)</span>
            <span>{result.ayanamsaType} Ayanamsa: {result.ayanamsaDms.formatted}</span>
          </div>
        </div>
      </section>

      {/* PAGE 2: Planetary Positions & Detailed Calculations */}
      <section
        ref={page2Ref}
        className="print-page mx-auto w-full max-w-[794px] bg-[#FFFDF8] border border-gold-400 rounded-xl shadow-temple p-7 text-[#2B1810]"
        style={{ minHeight: 1120 }}
      >
        <div className="border-2 border-maroon-800 rounded-lg p-5 flex flex-col justify-between" style={{ borderStyle: "double", minHeight: 1060 }}>
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-gold-400 pb-2">
              <div>
                <h2 className="font-tamilSerif text-lg font-bold text-maroon-800">
                  கிரக நிலைகள் மற்றும் விரிவான கணித விவரங்கள்
                </h2>
                <p className="text-xs text-temple-muted">
                  Planetary Positions &amp; Detailed Panchangam Calculations — {record.name}
                </p>
              </div>
              <span className="text-[11px] font-semibold text-gold-700">Page 2 of 3</span>
            </div>

            {/* Planetary Positions Table */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-maroon-800 mb-2">
                Planetary Positions ({result.ephemerisSystem === "THIRUGANITHA" ? `Thiruganitha / Drik — ${result.ayanamsaType}` : "Vakya Panchangam — Surya Siddhanta"})
              </h3>
              <table className="w-full text-[11px] border-collapse border border-temple-border">
                <thead>
                  <tr className="bg-maroon-700 text-ivory-50">
                    <th className="p-2 text-left border border-maroon-800">Planet</th>
                    <th className="p-2 text-left border border-maroon-800">Rasi</th>
                    <th className="p-2 text-left border border-maroon-800">Degree</th>
                    <th className="p-2 text-left border border-maroon-800">Nakshatra / Padham</th>
                    <th className="p-2 text-left border border-maroon-800">Navamsa</th>
                    <th className="p-2 text-center border border-maroon-800">Source</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-gold-50/60">
                    <td className="p-2 border border-temple-border font-semibold font-tamil">லக்னம் (Lagna)</td>
                    <td className="p-2 border border-temple-border font-tamil">{result.lagna.lagnaRasi.ta} ({result.lagna.lagnaRasi.en})</td>
                    <td className="p-2 border border-temple-border font-mono">{result.lagna.degreeInRasi.formatted}</td>
                    <td className="p-2 border border-temple-border font-tamil">{result.lagna.nakshatra.ta} - {result.lagna.padham}</td>
                    <td className="p-2 border border-temple-border font-tamil">{result.lagna.navamsaRasi.ta}</td>
                    <td className="p-2 border border-temple-border text-center">ASTRO</td>
                  </tr>
                  {result.planets.map((p) => (
                    <tr key={p.planet.key} className="even:bg-ivory-100/60">
                      <td className="p-2 border border-temple-border font-medium font-tamil">
                        {p.planet.ta} {p.retrograde ? "(வ)" : ""}
                      </td>
                      <td className="p-2 border border-temple-border font-tamil">
                        {p.rasi.ta} ({p.rasi.en})
                      </td>
                      <td className="p-2 border border-temple-border font-mono">
                        {p.degreeInRasi ? p.degreeInRasi.formatted : "Rasi-only"}
                      </td>
                      <td className="p-2 border border-temple-border font-tamil">
                        {p.nakshatra ? `${p.nakshatra.ta} - ${p.padham}` : "—"}
                      </td>
                      <td className="p-2 border border-temple-border font-tamil">
                        {p.navamsaRasi ? p.navamsaRasi.ta : "N/A*"}
                      </td>
                      <td className="p-2 border border-temple-border text-center text-[10px]">
                        {p.source}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Adiyantham & Udhayathi Detailed Workings */}
            {result.adiyantham && result.udhayathi && (
              <div className="rounded-lg border border-temple-border bg-ivory-100/70 p-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-maroon-800">
                  Adiyantham Parama Nazhigai &amp; Udhayathi Workings (Exact Integer Vinadi)
                </h3>
                <ul className="text-[11px] space-y-1 font-mono text-temple-ink">
                  {result.adiyantham.workingLinesEn.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-temple-border/60 grid grid-cols-3 gap-3 text-[11px]">
                  <div><strong>Sunrise:</strong> {result.udhayathi.sunrise}</div>
                  <div><strong>Udhayathi:</strong> {result.udhayathi.udhayathiNazhigai.formatted}</div>
                  <div><strong>Elapsed:</strong> {result.udhayathi.birthNakshatraElapsed.formatted}</div>
                  <div><strong>Balance:</strong> {result.udhayathi.remainingNakshatraDuration.formatted}</div>
                  <div><strong>Fraction:</strong> {result.nakshatra.elapsedFractionRational}</div>
                  <div><strong>Day Note:</strong> {result.udhayathi.isBeforeSunrise ? "Before Sunrise" : "Same Day"}</div>
                </div>
              </div>
            )}

            {/* Padham Boundaries */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-maroon-800 mb-2">
                Padham Boundaries — {result.nakshatra.nakshatra.en} ({result.nakshatra.nakshatra.ta})
              </h3>
              <table className="w-full text-[11px] border-collapse border border-temple-border">
                <thead>
                  <tr className="bg-ivory-200 text-maroon-900">
                    <th className="p-1.5 border border-temple-border">Padham</th>
                    <th className="p-1.5 border border-temple-border">Start</th>
                    <th className="p-1.5 border border-temple-border">End</th>
                    <th className="p-1.5 border border-temple-border">Rasi</th>
                    <th className="p-1.5 border border-temple-border">Navamsa</th>
                  </tr>
                </thead>
                <tbody>
                  {result.nakshatra.padhamBoundaries.map((b) => (
                    <tr key={b.padham} className={b.isBirthPadham ? "bg-gold-100 font-bold" : ""}>
                      <td className="p-1.5 border border-temple-border text-center">Padham {b.padham} {b.isBirthPadham ? "★" : ""}</td>
                      <td className="p-1.5 border border-temple-border text-center font-mono">{b.start.formatted}</td>
                      <td className="p-1.5 border border-temple-border text-center font-mono">{b.end.formatted}</td>
                      <td className="p-1.5 border border-temple-border text-center font-tamil">{b.rasi.ta} ({b.rasi.en})</td>
                      <td className="p-1.5 border border-temple-border text-center font-tamil">{b.navamsa.ta} ({b.navamsa.en})</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dasa Calculation Summary */}
            <div className="rounded-lg border border-gold-300 bg-[#FAF4E6] p-4 text-[11px] space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-maroon-800">
                Vimshottari Dasa Balance Calculation
              </h3>
              <p>
                <strong>Dasa Lord:</strong> {result.dasa.lord.en} ({result.dasa.lord.ta}) — Full Period: {result.dasa.lord.years} years
              </p>
              <p>
                <strong>Exact Remaining Fraction:</strong> {result.dasa.remainingFractionRational} ({(result.dasa.remainingFractionDecimal * 100).toFixed(4)}%)
              </p>
              <p>
                <strong>Traditional Balance (360d/yr):</strong> {result.dasa.traditionalBalance.years}Y {result.dasa.traditionalBalance.months}M {result.dasa.traditionalBalance.days}D ({result.dasa.traditionalBalance.exactDays360.toFixed(3)} days)
              </p>
              <p>
                <strong>Gregorian Calendar End Date:</strong> {result.dasa.calendarEquivalent.firstDasaEndDate}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-gold-300 flex items-center justify-between text-[10px] text-temple-muted">
            <span>Traditional Tamil Horoscope Report</span>
            <span>Page 2 of 3</span>
          </div>
        </div>
      </section>

      {/* PAGE 3: Dasa Bhukti Timeline & Calculation Notes */}
      <section
        ref={page3Ref}
        className="print-page mx-auto w-full max-w-[794px] bg-[#FFFDF8] border border-gold-400 rounded-xl shadow-temple p-7 text-[#2B1810]"
        style={{ minHeight: 1120 }}
      >
        <div className="border-2 border-maroon-800 rounded-lg p-5 flex flex-col justify-between" style={{ borderStyle: "double", minHeight: 1060 }}>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gold-400 pb-2">
              <div>
                <h2 className="font-tamilSerif text-lg font-bold text-maroon-800">
                  விம்ஷோத்தரி தசா புக்தி கால அட்டவணை
                </h2>
                <p className="text-xs text-temple-muted">
                  Mahadasha &amp; Antardasha Timeline — {record.name}
                </p>
              </div>
              <span className="text-[11px] font-semibold text-gold-700">Page 3 of 3</span>
            </div>

            {/* Compact 9-Mahadasha Overview Grid (3x3) */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              {result.dasa.mahadashas.map((m, idx) => {
                const currentIdx = result.dasa.mahadashas.findIndex((d) => d.isCurrent);
                const isNext = currentIdx >= 0 && idx === currentIdx + 1;
                return (
                  <div
                    key={`${m.lord.planet}-${m.startDate}`}
                    className={`rounded-lg border p-2 ${
                      m.isCurrent
                        ? "border-gold-500 bg-gold-50"
                        : isNext
                          ? "border-maroon-200 bg-maroon-50/40"
                          : "border-temple-border bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 border-b border-temple-border/60 pb-1 mb-1">
                      <span className="font-bold text-maroon-800 font-tamil text-[10px] leading-normal py-0.5">
                        {m.lord.ta} ({m.lord.en.split(" ")[0]}) {m.isBirthDasa ? "★" : ""}
                      </span>
                      {m.isCurrent && (
                        <span className="rounded bg-gold-500/20 px-1 py-0.5 text-[7.5px] font-bold uppercase text-maroon-900 shrink-0">
                          Current
                        </span>
                      )}
                      {isNext && (
                        <span className="rounded bg-maroon-700/10 px-1 py-0.5 text-[7.5px] font-bold uppercase text-maroon-800 shrink-0">
                          Next
                        </span>
                      )}
                    </div>
                    <div className="text-[8.5px] font-mono text-temple-muted mb-1">
                      {m.startDate} → {m.endDate}
                    </div>
                    <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 text-[8px] leading-snug">
                      {m.antardashas.map((a) => (
                        <div
                          key={`${a.lord.planet}-${a.startDate}`}
                          className={`whitespace-nowrap ${a.isCurrent ? "font-bold text-maroon-800" : "text-temple-muted"}`}
                        >
                          {a.lord.ta}: {a.endDate.slice(0, 7)}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Detailed Start & End Dates for All Bhuktis in Current Dasa and Next Dasa */}
            {(() => {
              const currentIdx = result.dasa.mahadashas.findIndex((m) => m.isCurrent);
              const focusDashas =
                currentIdx >= 0
                  ? [
                      { label: "Current Dasa (நடப்பு தசை)", dasa: result.dasa.mahadashas[currentIdx]! },
                      ...(currentIdx + 1 < result.dasa.mahadashas.length
                        ? [{ label: "Next Dasa (அடுத்த தசை)", dasa: result.dasa.mahadashas[currentIdx + 1]! }]
                        : []),
                    ]
                  : [];

              if (focusDashas.length === 0) return null;

              return (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-maroon-800">
                    All Bhuktis — Start &amp; End Dates (Current &amp; Next Dasa)
                  </h3>
                  <div className={`grid gap-3 ${focusDashas.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
                    {focusDashas.map(({ label, dasa }) => (
                      <div
                        key={`focus-${dasa.lord.planet}-${dasa.startDate}`}
                        className="rounded-lg border border-gold-400/80 overflow-hidden bg-white"
                      >
                        <div className="bg-maroon-700 text-ivory-50 px-2.5 py-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[9px] text-gold-200 font-semibold uppercase tracking-wide leading-normal">
                              {label}
                            </div>
                            <div className="font-tamil text-[11.5px] font-bold leading-normal pt-0.5">
                              {dasa.lord.ta} தசை ({dasa.lord.en.split(" ")[0]})
                            </div>
                          </div>
                          <div className="text-[9px] font-mono text-gold-100 text-right shrink-0">
                            {dasa.startDate}
                            <br />→ {dasa.endDate}
                          </div>
                        </div>
                        <table className="w-full text-[9.5px] border-collapse">
                          <thead>
                            <tr className="bg-ivory-200 text-maroon-900">
                              <th className="py-1 px-2 text-left border-b border-temple-border">Bhukti (புக்தி)</th>
                              <th className="py-1 px-1.5 text-center border-b border-temple-border">Start Date</th>
                              <th className="py-1 px-1.5 text-center border-b border-temple-border">End Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dasa.antardashas.map((a) => (
                              <tr
                                key={`bhukti-${dasa.lord.planet}-${a.lord.planet}-${a.startDate}`}
                                className={
                                  a.isCurrent
                                    ? "bg-gold-100 font-bold text-maroon-900"
                                    : "even:bg-ivory-50 border-b border-temple-border/40 last:border-0"
                                }
                              >
                                <td className="py-1 px-2 font-tamil">
                                  {a.lord.ta} ({a.lord.en.split(" ")[0]}){a.isCurrent ? " ★" : ""}
                                </td>
                                <td className="py-1 px-1.5 text-center font-mono whitespace-nowrap">
                                  {a.startDate}
                                </td>
                                <td className="py-1 px-1.5 text-center font-mono whitespace-nowrap">
                                  {a.endDate}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="rounded-lg border border-temple-border bg-ivory-100 p-3.5 text-[10.5px] space-y-1">
              <h3 className="font-bold uppercase tracking-wider text-maroon-800 text-xs">
                Panchangam System, Ayanamsa &amp; Ephemeris Metadata
              </h3>
              <p><strong>Panchangam System:</strong> {result.ephemerisSystem === "THIRUGANITHA" ? "Thiruganitha (Drik / VSOP87)" : "Vakya Panchangam (Classical Surya Siddhanta)"}</p>
              <p><strong>Ayanamsa:</strong> {result.ayanamsaType} ({result.ayanamsaDms.formatted} / {result.ayanamsaValue.toFixed(5)}°)</p>
              <p><strong>Node Type:</strong> {result.nodeType} Lunar Node (Rahu/Ketu strictly 180° opposite)</p>
              <p><strong>Ephemeris:</strong> {result.ephemerisSource}</p>
              <p><strong>Birth UTC Instant:</strong> {result.birthUtcIso} (JD UT: {result.julianDayUt.toFixed(6)})</p>
              <p><strong>Calculation Mode:</strong> {result.calculationMode}</p>
              {result.warnings.length > 0 && (
                <div className="pt-1 text-amber-900">
                  <strong>Notices:</strong> {result.warnings.join(" | ")}
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-gold-300 flex items-center justify-between text-[10px] text-temple-muted">
            <span>Generated on {new Date(result.calculatedAt).toLocaleString()}</span>
            <span>Priyavathsan Sridharan Iyengar • +91-9486483808</span>
          </div>
        </div>
      </section>
    </div>
  );
}
