import React from "react";
import { BirthDetailsForm } from "@/components/BirthDetailsForm";

export const dynamic = "force-dynamic";

export default function NewJathagamPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-gold-300/70 pb-4">
        <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-maroon-800">
          புதிய ஜாதகம் கணிக்க — New Jathagam
        </h1>
        <p className="text-sm text-temple-muted mt-1">
          Enter personal birth details, Panchangam Nazhigai.Vinadi timings, optional manual planetary overrides, and calculation settings.
        </p>
      </div>
      <BirthDetailsForm defaultFocus="personal" />
    </div>
  );
}
