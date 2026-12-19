import { NextRequest, NextResponse } from "next/server";
import { recalculateHoroscopeById } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const item = await recalculateHoroscopeById(id);
    if (!item) {
      return NextResponse.json({ error: "Horoscope not found" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to recalculate horoscope" },
      { status: 500 },
    );
  }
}
