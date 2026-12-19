import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getHoroscopeById } from "@/lib/storage";
import { HoroscopeReportPdf } from "@/components/HoroscopeReportPdf";

export const dynamic = "force-dynamic";

export default async function PrintHoroscopePage({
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
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-4">
      <div className="no-print">
        <Link
          href={`/horoscopes/${record.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-maroon-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Horoscope Results
        </Link>
      </div>
      <HoroscopeReportPdf record={record} />
    </div>
  );
}
