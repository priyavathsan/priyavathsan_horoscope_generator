import React from "react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-gold-400/40 bg-maroon-950 text-ivory-200">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-gold-500/25">
          <div>
            <div className="font-display text-base font-bold text-gold-300 leading-snug">
              Sri Ramanujar Jadhaga Service
            </div>
            <div className="font-display text-xs font-medium text-gold-200/90 mt-0.5">
              [Part of Sri Ramanujar Seva Trust, Vriddhachalam]
            </div>
            <p className="mt-1 text-xs text-ivory-200/80 font-tamil">
              பாரம்பரிய பஞ்சாங்கக் கணித முறைப்படி ஜாதகம் கணிக்கும் செயலி
            </p>
            <p className="mt-2 text-xs text-ivory-300/70 leading-relaxed">
              Combines exact base-60 Nazhigai.Vinadi integer arithmetic with sidereal astronomical ephemeris verification (VSOP87/ELP2000 &amp; Lahiri/Raman/KP Ayanamsa).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <Link href="/new" className="hover:text-gold-300 transition-colors">New Jathagam</Link>
            <Link href="/saved" className="hover:text-gold-300 transition-colors">Saved Jathagams</Link>
            <Link href="/panchangam" className="hover:text-gold-300 transition-colors">Panchangam Input</Link>
            <Link href="/planets" className="hover:text-gold-300 transition-colors">Planetary Input</Link>
            <Link href="/rasi-chart" className="hover:text-gold-300 transition-colors">Rasi Chart</Link>
            <Link href="/navamsa-chart" className="hover:text-gold-300 transition-colors">Navamsa Chart</Link>
            <Link href="/dasa-bhukti" className="hover:text-gold-300 transition-colors">Dasa Bhukti</Link>
            <Link href="/about" className="hover:text-gold-300 transition-colors">Methodology &amp; About</Link>
          </div>

          <div className="text-xs space-y-1.5">
            <div className="font-semibold text-gold-300">Astrology Practitioner</div>
            <div className="text-ivory-100 font-medium">Priyavathsan Sridharan Iyengar</div>
            <div className="text-ivory-300/80">
              Contact:{" "}
              <a href="tel:+919486483808" className="text-gold-200 hover:text-white underline underline-offset-2">
                +91-9486483808
              </a>
            </div>
            <div className="pt-1 text-[11px] text-ivory-300/60">
              Always cross-verify traditional Vakya/Thiruganitha Panchangam figures with your preferred authoritative source.
            </div>
          </div>
        </div>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-ivory-300/60">
          <span>© {new Date().getFullYear()} Sri Vaishnava Jyothida Jathagam Calculator</span>
          <span className="font-tamil text-gold-300/80">சுபம் • சுபஜெனனம்</span>
        </div>
      </div>
    </footer>
  );
}
