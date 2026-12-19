import React from "react";
import { listHoroscopes } from "@/lib/storage";
import { SavedHoroscopesClient } from "@/components/SavedHoroscopesClient";

export const dynamic = "force-dynamic";

export default async function SavedHoroscopesPage() {
  const { items, backend } = await listHoroscopes();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-gold-300/70 pb-4">
        <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-maroon-800">
          சேமிக்கப்பட்ட ஜாதகங்கள் — Saved Jathagams
        </h1>
        <p className="text-sm text-temple-muted mt-1">
          View, search, print PDF, recalculate, or manage all stored horoscope records.
        </p>
      </div>
      <SavedHoroscopesClient initialItems={items} backend={backend} />
    </div>
  );
}
