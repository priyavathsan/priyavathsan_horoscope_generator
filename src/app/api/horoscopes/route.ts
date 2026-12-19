import { NextRequest, NextResponse } from "next/server";
import { horoscopeInputSchema } from "@/lib/astro";
import { createHoroscope, getStorageStatus, listHoroscopes } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get("q") ?? undefined;
    const { items, backend } = await listHoroscopes(search);
    return NextResponse.json({ items, backend, count: items.length });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list horoscopes" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = horoscopeInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const record = await createHoroscope(parsed.data);
    const status = await getStorageStatus();
    return NextResponse.json(
      { id: record.id, item: record, backend: status.backend },
      { status: 201 },
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create horoscope" },
      { status: 400 },
    );
  }
}
