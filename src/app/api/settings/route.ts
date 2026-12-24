import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAppSettings, getStorageStatus, saveAppSettings } from "@/lib/storage";

export const dynamic = "force-dynamic";

const settingsUpdateSchema = z.object({
  defaultAyanamsa: z.enum(["LAHIRI", "RAMAN", "KP", "CUSTOM"]).optional(),
  customAyanamsa: z.coerce.number().min(-30).max(60).nullable().optional(),
  defaultNodeType: z.enum(["MEAN", "TRUE"]).optional(),
  defaultTimezone: z.string().min(1).max(100).optional(),
  defaultLanguage: z.enum(["tamil", "english", "bilingual"]).optional(),
  defaultCalculationMode: z.enum(["TRADITIONAL", "ASTRONOMICAL", "COMBINED"]).optional(),
  defaultEphemerisSystem: z.enum(["VAKYA", "THIRUGANITHA"]).optional(),
  panchangamSource: z.string().max(200).optional(),
});

export async function GET() {
  const [settings, storage] = await Promise.all([getAppSettings(), getStorageStatus()]);
  return NextResponse.json({ settings, storage });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid settings", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const settings = await saveAppSettings(parsed.data);
    const storage = await getStorageStatus();
    return NextResponse.json({ settings, storage });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save settings" },
      { status: 500 },
    );
  }
}
