import React from "react";
import { BirthDetailsForm } from "@/components/BirthDetailsForm";

export const dynamic = "force-dynamic";

export default function PlanetsInputPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-gold-300/70 pb-4">
        <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-maroon-800">
          கிரக நிலை உள்ளீடு — Planetary Position Input
        </h1>
        <p className="text-sm text-temple-muted mt-1">
          Enter manual planetary positions (Rasi-only or exact Degrees/Minutes/Seconds) or let the sidereal ephemeris compute them automatically.
        </p>
      </div>
      <BirthDetailsForm defaultFocus="planets" />
    </div>
  );
}
