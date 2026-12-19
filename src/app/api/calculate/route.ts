import { NextRequest, NextResponse } from "next/server";
import { calculateHoroscope, horoscopeInputSchema } from "@/lib/astro";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = horoscopeInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const result = calculateHoroscope(parsed.data);
    return NextResponse.json({ result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Calculation error" },
      { status: 400 },
    );
  }
}
