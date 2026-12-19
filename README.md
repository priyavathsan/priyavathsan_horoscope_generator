# Sri Ramanujar Jadhaga Service
**[Part of Sri Ramanujar Seva Trust, Vriddhachalam]**
## Traditional South Indian Vedic Jathagam Calculator

A full-stack Next.js (App Router), TypeScript, Tailwind CSS, Prisma & PostgreSQL web application that automates traditional South Indian Tamil horoscope preparation with **exact base-60 integer Vinadi arithmetic**, **sidereal astronomical ephemeris verification**, **South Indian 4×4 SVG Rasi & Navamsa charts**, **Vimshottari Dasa Bhukti timelines**, and **3-page A4 Tamil Unicode PDF export**.

---

## Key Features

1. **Engine 1 — Adiyantham Parama Nazhigai**: Exact base-60 integer Vinadi arithmetic (`1 Nazhigai = 60 Vinadi`, `1 day = 60.00 = 3600 Vinadi`).
2. **Engine 2 — Udhayathi Nazhigai & Elapsed Time**: Distinguishes sunrise Panchangam day boundaries from civil midnight.
3. **Engine 3 — Nakshatra & 108-Padham Mapping**: Exact `BigInt` rational division (`Adiyantham / 4`) with separate ephemeris verification.
4. **Engine 4 — Moon Position**: Side-by-side traditional proportional estimation vs astronomical ephemeris longitude.
5. **Engine 5 — Lagna**: Exact sidereal Ascendant + optional traditional Panchangam Lagna duration table comparison.
6. **Engine 6 — Vimshottari Dasa & Bhukti**: Exact rational balance (360-day traditional year vs Gregorian calendar dates), full 120-year Mahadasha & Antardasha timeline.
7. **Engine 7 — Planetary Positions**: `astronomy-engine` (VSOP87/ELP2000-82) + Meeus Ch.47 Mean/True lunar nodes, supporting Lahiri (default), B.V. Raman, KP, and Custom Ayanamsa, plus non-destructive manual overrides (`EXACT` vs `RASI_ONLY`).
8. **Engine 8 & 9 — Rasi & Navamsa SVG Charts**: Standard fixed-Rasi 4×4 South Indian layout with Tamil abbreviations and Movable/Fixed/Dual Navamsa rules.
9. **Traditional Tamil Horoscope Text**: Automatic `ஸ்வஸ்திஸ்ரீ ... சுபஜெனனம்` statement in Tamil and English.
10. **3-Page A4 Tamil Unicode PDF**: Uses `Noto Sans Tamil` with native HarfBuzz shaping via Print A4 and high-DPI downloadable PDF (`html2canvas` + `jsPDF`).
11. **PostgreSQL + Prisma ORM (with Local JSON Fallback)**: Full schema in `prisma/schema.prisma`, automatically falling back to `data/horoscopes.json` if PostgreSQL is not yet running locally.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment configuration
cp .env.example .env

# 3. Generate Prisma client
npm run prisma:generate

# 4. (Optional when PostgreSQL is running) Push schema / run migration
npm run prisma:migrate

# 5. Run automated unit tests (all 10 mandatory test cases + validation)
npm test

# 6. Start development server
npm run dev
```

Open **http://localhost:3000**.

---

## Environment Variables (`.env`)

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (`postgresql://postgres:postgres@localhost:5432/jathagam_db?schema=public`). If empty or unreachable, the app seamlessly uses `data/horoscopes.json`. |
| `DEFAULT_TIMEZONE` | Default birthplace timezone (`Asia/Kolkata`). |
| `DEFAULT_AYANAMSA` | Default Ayanamsa (`LAHIRI`, `RAMAN`, `KP`, or `CUSTOM`). |
| `DEFAULT_LANGUAGE` | Default display mode (`bilingual`, `tamil`, `english`). |

---

## Ephemeris & Licensing Note

To keep builds 100% portable on Windows/Linux/macOS with zero native C++ addon compilation failures and permissive licensing, planetary longitudes use MIT-licensed **`astronomy-engine`** (VSOP87 / ELP2000-82 apparent geocentric ecliptic) combined with **Meeus Ch.47** lunar node theory (Mean and True node) and IAU precession-based **Lahiri (Chitrapaksha)**, **B.V. Raman**, **KP**, and **Custom** Ayanamsas.

---

## Deployment

- **Vercel / Node.js Hosting**: Configure `DATABASE_URL` to a managed PostgreSQL instance (Neon, Supabase, RDS, etc.), run `npx prisma migrate deploy`, then `npm run build && npm start`.
- **Docker / Self-hosted**: Build the Next.js production bundle with `npm run build` and serve with `npm start` behind a reverse proxy.

---

## Project Structure

- `src/lib/astro/` — Pure TypeScript calculation engines (zero UI coupling)
- `src/lib/prisma.ts` — Prisma Client singleton
- `src/lib/storage.ts` — PostgreSQL + automatic local JSON fallback persistence
- `src/components/` — Temple-inspired UI, SVG charts, form, results tabs, PDF report
- `src/app/` — All 12 App Router pages + `/print/[id]` + REST API routes (`/api/**`)
- `prisma/schema.prisma` — PostgreSQL relational schema
- `tests/astro.test.ts` — Automated Vitest test suite
- `public/images/` — Lineage portraits & Sri Vaishnava Thiruman emblem
