"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calculator,
  Compass,
  FolderOpen,
  Grid2x2,
  Home,
  Menu,
  Orbit,
  PlusCircle,
  Settings,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", ta: "முகப்பு", icon: Home },
  { href: "/new", label: "New Jathagam", ta: "புதிய ஜாதகம்", icon: PlusCircle },
  { href: "/panchangam", label: "Panchangam", ta: "பஞ்சாங்கம்", icon: Sun },
  { href: "/planets", label: "Planets", ta: "கிரக நிலை", icon: Orbit },
  { href: "/rasi-chart", label: "Rasi", ta: "ராசி", icon: Grid2x2 },
  { href: "/navamsa-chart", label: "Navamsa", ta: "நவாம்சம்", icon: Compass },
  { href: "/dasa-bhukti", label: "Dasa", ta: "தசா புக்தி", icon: Sparkles },
  { href: "/calculations", label: "Sheet", ta: "கணித தாள்", icon: Calculator },
  { href: "/saved", label: "Saved", ta: "சேமிப்பு", icon: FolderOpen },
  { href: "/settings", label: "Settings", ta: "அமைப்பு", icon: Settings },
  { href: "/about", label: "About", ta: "பற்றி", icon: BookOpen },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gold-400/50 bg-ivory-50/95 backdrop-blur-md shadow-sm">
      {/* Top Sri Vaishnava banner strip */}
      <div className="maroon-hero-gradient text-gold-100 border-b border-gold-500/40">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="font-tamil text-gold-200 tracking-wide">
              ஸ்ரீமதே ராமாநுஜாய நம:
            </span>
            <span className="hidden sm:inline text-gold-300/60">|</span>
            <span className="hidden sm:inline text-gold-100/90">
              Traditional South Indian Panchangam &amp; Sidereal Vedic Horoscope Engine
            </span>
          </div>
          <a
            href="tel:+919486483808"
            className="text-gold-200 hover:text-white transition-colors shrink-0 font-medium"
          >
            +91-9486483808
          </a>
        </div>
      </div>

      {/* Main branding + nav row */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link href="/" className="flex items-center gap-3 min-w-0 group">
            <div className="relative h-11 w-20 sm:w-24 shrink-0 overflow-hidden rounded-lg border border-gold-400/50 bg-white p-0.5 shadow-sm">
              <img
                src="/images/thiruman.jpg"
                alt="Sri Vaishnava Thiruman Emblem"
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-bold text-maroon-800 truncate group-hover:text-maroon-600 transition-colors leading-tight">
                Sri Ramanujar Jadhaga Service
              </div>
              <div className="text-[10px] sm:text-xs font-medium text-temple-muted truncate leading-tight">
                [Part of Sri Ramanujar Seva Trust, Vriddhachalam]
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/new"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-maroon-700 px-3.5 py-2 text-xs font-semibold text-ivory-50 border border-gold-400/40 hover:bg-maroon-800 transition-colors shadow-sm"
            >
              <PlusCircle className="h-3.5 w-3.5 text-gold-300" />
              New Jathagam
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="xl:hidden inline-flex items-center justify-center rounded-lg border border-temple-border bg-ivory-100 p-2 text-maroon-800 hover:bg-ivory-200"
              aria-label="Toggle navigation menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop secondary horizontal nav */}
        <nav className="hidden xl:flex items-center gap-1 pb-2 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-maroon-700 text-ivory-50 shadow-sm"
                    : "text-temple-ink/85 hover:bg-ivory-200 hover:text-maroon-800",
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", active ? "text-gold-300" : "text-gold-600")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Mobile / tablet collapsible menu */}
        {open && (
          <nav className="xl:hidden pb-4 pt-2 border-t border-temple-border/60 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium border transition-colors",
                    active
                      ? "bg-maroon-700 text-ivory-50 border-gold-400/40"
                      : "bg-ivory-50 text-temple-ink border-temple-border/70 hover:bg-ivory-200",
                  )}
                >
                  <Icon className={cn("h-3.5 w-3.5 shrink-0", active ? "text-gold-300" : "text-gold-600")} />
                  <div className="min-w-0">
                    <div className="truncate">{item.label}</div>
                    <div className={cn("font-tamil text-[10px] truncate", active ? "text-gold-200" : "text-temple-muted")}>
                      {item.ta}
                    </div>
                  </div>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
