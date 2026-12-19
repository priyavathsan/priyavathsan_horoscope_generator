import React from "react";
import { Phone } from "lucide-react";

const LINEAGE_CARDS = [
  {
    name: "Srimad Ramanujar",
    nameTa: "ஸ்ரீமத் ராமாநுஜர்",
    role: "Vedic Scholar",
    caption: "Inspiration for Vedic knowledge",
    image: "/images/ramanuja.jpg",
    objectPosition: "object-top",
    phone: null,
  },
  {
    name: "Sri Agasthiya Maha Rishi",
    nameTa: "ஸ்ரீ அகஸ்திய மகா ரிஷி",
    role: "Siddha Sage",
    caption: "Ancient author of Tamil astrology",
    image: "/images/agathiyar.jpg",
    objectPosition: "object-top",
    phone: null,
  },
  {
    name: "Priyavathsan Sridharan Iyengar",
    nameTa: "பிரியவத்சன் ஸ்ரீதரன் ஐயங்கார்",
    role: "Astrology Practitioner",
    caption: "Contact: +91-9486483808",
    image: "/images/priyavathsan.png",
    objectPosition: "object-top",
    phone: "+919486483808",
  },
];

export function LineageTribute({ compact = false }: { compact?: boolean }) {
  return (
    <section className="w-full">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-gold-50 px-3.5 py-1 text-xs font-medium text-gold-800 mb-2">
          <span className="font-tamil">குரு பரம்பரை • ஜோதிட வழிபாடு</span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-maroon-800">
          Sacred Lineage &amp; Practitioner
        </h2>
        <p className="text-sm text-temple-muted mt-1 max-w-2xl mx-auto">
          Guided by Sri Vaishnava Vedic heritage and ancient Tamil Siddha Jyothisha wisdom.
        </p>
      </div>

      {/* Matches the requested 3-card dark-caption gallery framed with antique temple gold */}
      <div className="rounded-2xl border border-gold-500/45 bg-gradient-to-b from-maroon-950 via-[#1a0d12] to-[#120b0e] p-4 sm:p-6 shadow-temple-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LINEAGE_CARDS.map((card) => (
            <article
              key={card.name}
              className="group overflow-hidden rounded-xl border border-gold-400/40 bg-[#141722] shadow-md transition-all duration-300 hover:border-gold-300/80 hover:-translate-y-0.5 flex flex-col"
            >
              <div
                className={
                  compact
                    ? "relative aspect-[4/4] w-full overflow-hidden bg-black/40"
                    : "relative aspect-[4/4.2] w-full overflow-hidden bg-black/40"
                }
              >
                <img
                  src={card.image}
                  alt={card.name}
                  className={`h-full w-full object-cover ${card.objectPosition} transition-transform duration-500 group-hover:scale-[1.03]`}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#141722] via-[#141722]/40 to-transparent" />
              </div>

              <div className="px-4 py-4 text-center border-t border-gold-400/20 bg-[#141722] flex-1 flex flex-col justify-center">
                <h3 className="text-base sm:text-[17px] font-bold text-gold-300 tracking-wide">
                  {card.name}
                </h3>
                <p className="font-tamil text-xs text-gold-200/75 mt-0.5">{card.nameTa}</p>
                <p className="text-xs font-medium text-slate-300 mt-1.5">{card.role}</p>
                {card.phone ? (
                  <a
                    href={`tel:${card.phone}`}
                    className="mt-1.5 inline-flex items-center justify-center gap-1.5 text-xs text-gold-200/90 hover:text-gold-100 transition-colors"
                  >
                    <Phone className="h-3 w-3 text-gold-400" />
                    <span>{card.caption}</span>
                  </a>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-400">{card.caption}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
