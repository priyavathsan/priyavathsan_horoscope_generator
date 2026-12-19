import React from "react";
import { notFound } from "next/navigation";
import { getHoroscopeById } from "@/lib/storage";
import { HoroscopeResultsView } from "@/components/HoroscopeResultsView";

export const dynamic = "force-dynamic";

export default async function HoroscopeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const record = await getHoroscopeById(id);
  if (!record) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <HoroscopeResultsView initialRecord={record} />
    </div>
  );
}
