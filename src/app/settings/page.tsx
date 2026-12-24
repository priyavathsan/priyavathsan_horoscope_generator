"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Database, Loader2, Save, Settings } from "lucide-react";
import { COMMON_TIMEZONES, DEFAULT_AYANAMSA_INFO } from "@/lib/astro";
import type { AyanamsaType, CalculationMode, DisplayLanguage, EphemerisSystem, NodeType } from "@/lib/astro/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";

export default function SettingsPage() {
  const [defaultAyanamsa, setDefaultAyanamsa] = useState<AyanamsaType>("LAHIRI");
  const [customAyanamsa, setCustomAyanamsa] = useState("");
  const [defaultNodeType, setDefaultNodeType] = useState<NodeType>("MEAN");
  const [defaultTimezone, setDefaultTimezone] = useState("Asia/Kolkata");
  const [defaultLanguage, setDefaultLanguage] = useState<DisplayLanguage>("bilingual");
  const [defaultCalculationMode, setDefaultCalculationMode] = useState<CalculationMode>("COMBINED");
  const [defaultEphemerisSystem, setDefaultEphemerisSystem] = useState<EphemerisSystem>("VAKYA");
  const [panchangamSource, setPanchangamSource] = useState("");
  const [storageInfo, setStorageInfo] = useState<{ backend: string; message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) {
          setDefaultAyanamsa(data.settings.defaultAyanamsa);
          setCustomAyanamsa(
            data.settings.customAyanamsa !== null && data.settings.customAyanamsa !== undefined
              ? String(data.settings.customAyanamsa)
              : "",
          );
          setDefaultNodeType(data.settings.defaultNodeType);
          setDefaultTimezone(data.settings.defaultTimezone);
          setDefaultLanguage(data.settings.defaultLanguage);
          setDefaultCalculationMode(data.settings.defaultCalculationMode);
          setDefaultEphemerisSystem(data.settings.defaultEphemerisSystem ?? "VAKYA");
          setPanchangamSource(data.settings.panchangamSource ?? "");
        }
        if (data.storage) setStorageInfo(data.storage);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultAyanamsa,
          customAyanamsa: customAyanamsa ? Number.parseFloat(customAyanamsa) : null,
          defaultNodeType,
          defaultTimezone,
          defaultLanguage,
          defaultCalculationMode,
          defaultEphemerisSystem,
          panchangamSource,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.storage) setStorageInfo(data.storage);
        setSavedOk(true);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-gold-300/70 pb-4">
        <h1 className="font-tamilSerif text-2xl sm:text-3xl font-bold text-maroon-800 flex items-center gap-2">
          <Settings className="h-6 w-6 text-gold-600" />
          அமைப்புகள் — Application Settings
        </h1>
        <p className="text-sm text-temple-muted mt-1">
          Configure default Ayanamsa, lunar node calculation, timezone, language, and inspect database connectivity.
        </p>
      </div>

      {storageInfo && (
        <Card className="border-gold-300 bg-ivory-100/80">
          <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Database className="h-5 w-5 text-maroon-700" />
              <div className="text-xs">
                <div className="font-bold text-maroon-800">Database Storage Status</div>
                <div className="text-temple-muted">{storageInfo.message}</div>
              </div>
            </div>
            <Badge variant={storageInfo.backend === "postgresql" ? "success" : "gold"}>
              {storageInfo.backend === "postgresql" ? "PostgreSQL Active" : "Local JSON Fallback"}
            </Badge>
          </CardContent>
        </Card>
      )}

      <Card className="temple-border">
        <CardHeader>
          <CardTitle>Default Calculation Preferences</CardTitle>
          <CardDescription>Stored persistently across sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 flex items-center justify-center gap-2 text-sm text-temple-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading settings...
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Default Ayanamsa</Label>
                  <Select value={defaultAyanamsa} onChange={(e) => setDefaultAyanamsa(e.target.value as AyanamsaType)}>
                    {Object.entries(DEFAULT_AYANAMSA_INFO).map(([k, v]) => (
                      <option key={k} value={k}>{v.labelEn}</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Custom Ayanamsa (°)</Label>
                  <Input
                    type="number"
                    step="any"
                    value={customAyanamsa}
                    onChange={(e) => setCustomAyanamsa(e.target.value)}
                    placeholder="e.g. 24.15"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Lunar Node (Rahu/Ketu)</Label>
                  <Select value={defaultNodeType} onChange={(e) => setDefaultNodeType(e.target.value as NodeType)}>
                    <option value="MEAN">Mean Node</option>
                    <option value="TRUE">True (Osculating) Node</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Default Timezone</Label>
                  <Select value={defaultTimezone} onChange={(e) => setDefaultTimezone(e.target.value)}>
                    {COMMON_TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Default Language</Label>
                  <Select value={defaultLanguage} onChange={(e) => setDefaultLanguage(e.target.value as DisplayLanguage)}>
                    <option value="bilingual">Bilingual (Tamil + English)</option>
                    <option value="tamil">Tamil (தமிழ்)</option>
                    <option value="english">English</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Default Panchangam System</Label>
                  <Select value={defaultEphemerisSystem} onChange={(e) => setDefaultEphemerisSystem(e.target.value as EphemerisSystem)}>
                    <option value="VAKYA">Vakya (Surya Siddhanta — Default)</option>
                    <option value="THIRUGANITHA">Thiruganitha (Drik / VSOP87)</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Default Calculation Mode</Label>
                  <Select value={defaultCalculationMode} onChange={(e) => setDefaultCalculationMode(e.target.value as CalculationMode)}>
                    <option value="COMBINED">Combined (Traditional + Ephemeris)</option>
                    <option value="TRADITIONAL">Traditional Panchangam Mode</option>
                    <option value="ASTRONOMICAL">Astronomical Verification Mode</option>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Default Panchangam Source Reference</Label>
                <Input value={panchangamSource} onChange={(e) => setPanchangamSource(e.target.value)} />
              </div>

              <div className="flex items-center justify-between pt-2">
                {savedOk ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Settings saved successfully.
                  </span>
                ) : (
                  <span />
                )}
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-gold-300" />}
                  Save Settings
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
