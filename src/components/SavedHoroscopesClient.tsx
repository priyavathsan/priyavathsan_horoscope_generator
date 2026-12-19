"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  PlusCircle,
  Printer,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import type { SavedHoroscopeRecord } from "@/lib/astro/types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";

export function SavedHoroscopesClient({
  initialItems,
  backend,
}: {
  initialItems: SavedHoroscopeRecord[];
  backend: "postgresql" | "local-json";
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = items.filter((h) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      h.name.toLowerCase().includes(q) ||
      h.birthplace.toLowerCase().includes(q) ||
      h.result.nakshatra.nakshatra.en.toLowerCase().includes(q) ||
      h.result.nakshatra.nakshatra.ta.toLowerCase().includes(q)
    );
  });

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete horoscope for "${name}"?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/horoscopes/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((x) => x.id !== id));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRecalc = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/horoscopes/${id}/recalculate`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.item) {
        setItems((prev) => prev.map((x) => (x.id === id ? data.item : x)));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="h-4 w-4 text-temple-muted absolute left-3 top-3" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, birthplace, or Nakshatra..."
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={backend === "postgresql" ? "success" : "gold"}>
            Storage: {backend === "postgresql" ? "PostgreSQL (Prisma)" : "Local JSON Fallback"}
          </Badge>
          <Link
            href="/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-maroon-700 px-3.5 py-2 text-xs font-semibold text-ivory-50 hover:bg-maroon-800"
          >
            <PlusCircle className="h-3.5 w-3.5 text-gold-300" />
            New Jathagam
          </Link>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center space-y-2 text-sm text-temple-muted">
            <p className="font-semibold text-maroon-800">No matching Jathagams found.</p>
            <p className="text-xs">Create a new Jathagam to save calculations, charts, and audit logs.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-maroon-700 text-ivory-50 text-left">
                  <th className="p-3">Name</th>
                  <th className="p-3">DOB / Time</th>
                  <th className="p-3">Birthplace</th>
                  <th className="p-3">Nakshatra / Rasi</th>
                  <th className="p-3">Lagna</th>
                  <th className="p-3">Dasa Balance</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((h) => (
                  <tr key={h.id} className="border-b border-temple-border/60 hover:bg-ivory-100/70">
                    <td className="p-3 font-semibold font-tamil text-maroon-900">
                      <Link href={`/horoscopes/${h.id}`} className="hover:underline">
                        {h.name}
                      </Link>
                    </td>
                    <td className="p-3 font-mono whitespace-nowrap">
                      {h.dob} • {h.birthTime}
                    </td>
                    <td className="p-3">{h.birthplace}</td>
                    <td className="p-3 font-tamil">
                      {h.result.nakshatra.nakshatra.ta} - {h.result.nakshatra.padham}
                      <div className="text-[10px] text-temple-muted">
                        {h.result.nakshatra.janmaRasi.ta} ({h.result.nakshatra.janmaRasi.en})
                      </div>
                    </td>
                    <td className="p-3 font-tamil">{h.result.lagna.lagnaRasi.ta}</td>
                    <td className="p-3 font-tamil whitespace-nowrap">
                      {h.result.dasa.lord.ta} {h.result.dasa.traditionalBalance.years}Y{" "}
                      {h.result.dasa.traditionalBalance.months}M {h.result.dasa.traditionalBalance.days}D
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/horoscopes/${h.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-temple-border bg-white text-maroon-800 hover:bg-ivory-200"
                          title="View Results"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href={`/print/${h.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-temple-border bg-white text-maroon-800 hover:bg-ivory-200"
                          title="Print / PDF"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </Link>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          disabled={busyId === h.id}
                          onClick={() => handleRecalc(h.id)}
                          title="Recalculate"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${busyId === h.id ? "animate-spin" : ""}`} />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 text-red-700 hover:bg-red-50"
                          disabled={busyId === h.id}
                          onClick={() => handleDelete(h.id, h.name)}
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
