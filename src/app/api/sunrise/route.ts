import { NextRequest, NextResponse } from "next/server";
import { computeLocalSunrise } from "@/lib/astro";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const dob = req.nextUrl.searchParams.get("dob") ?? "";
  const lat = Number.parseFloat(req.nextUrl.searchParams.get("lat") ?? "NaN");
  const lon = Number.parseFloat(req.nextUrl.searchParams.get("lon") ?? "NaN");
  const tz = req.nextUrl.searchParams.get("tz") ?? "Asia/Kolkata";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json(
      { error: "Valid dob (YYYY-MM-DD), lat, and lon query parameters are required." },
      { status: 400 },
    );
  }

  const sunrise = computeLocalSunrise(dob, lat, lon, tz);
  return NextResponse.json({
    dob,
    latitude: lat,
    longitude: lon,
    timezone: tz,
    sunrise,
    sunriseHHmm: sunrise ? sunrise.slice(0, 5) : null,
  });
}
