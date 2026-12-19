import { NextRequest, NextResponse } from "next/server";
import { horoscopeInputSchema } from "@/lib/astro";
import {
  deleteHoroscope,
  getHoroscopeById,
  updateHoroscope,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const item = await getHoroscopeById(id);
    if (!item) {
      return NextResponse.json({ error: "Horoscope not found" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch horoscope" },
      { status: 500 },
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = horoscopeInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const updated = await updateHoroscope(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Horoscope not found" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update horoscope" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const deleted = await deleteHoroscope(id);
    if (!deleted) {
      return NextResponse.json({ error: "Horoscope not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete horoscope" },
      { status: 500 },
    );
  }
}
