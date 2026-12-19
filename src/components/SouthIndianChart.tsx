"use client";

import React from "react";
import { ChartCell } from "@/lib/astro/types";

interface SouthIndianChartProps {
  cells: ChartCell[];
  titleTa: string;
  titleEn: string;
  subtitle?: string;
  centerLines?: string[];
  language?: "tamil" | "english" | "bilingual";
  showDegrees?: boolean;
  showRasiNames?: boolean;
  size?: number;
  className?: string;
}

/**
 * Pure SVG traditional South Indian 4×4 fixed-Rasi chart.
 *
 * Fixed order:
 * Row 0: Meenam (11) | Mesham (0)   | Rishabam (1) | Mithunam (2)
 * Row 1: Kumbam (10) |   [center]   |   [center]   | Kadagam (3)
 * Row 2: Makaram (9) |   [center]   |   [center]   | Simmam (4)
 * Row 3: Dhanusu (8) | Viruchigam(7)| Thulam (6)   | Kanni (5)
 */
export function SouthIndianChart({
  cells,
  titleTa,
  titleEn,
  subtitle,
  centerLines = [],
  language = "bilingual",
  showDegrees = true,
  showRasiNames = true,
  size = 440,
  className = "",
}: SouthIndianChartProps) {
  const pad = 12;
  const inner = size - pad * 2;
  const cellSize = inner / 4;

  const showTa = language === "tamil" || language === "bilingual";
  const showEn = language === "english" || language === "bilingual";

  return (
    <div className={`w-full max-w-[${size}px] mx-auto ${className}`} style={{ maxWidth: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full h-auto block select-none rounded-lg shadow-sm"
        role="img"
        aria-label={`${titleEn} - ${titleTa}`}
        style={{ background: "#FFFDF6" }}
      >
        <defs>
          <linearGradient id="goldFrame" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#966B08" />
            <stop offset="50%" stopColor="#D4A843" />
            <stop offset="100%" stopColor="#8A5A08" />
          </linearGradient>
          <linearGradient id="centerParchment" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="100%" stopColor="#F5ECD8" />
          </linearGradient>
        </defs>

        {/* Outer ornamental frame */}
        <rect
          x={2}
          y={2}
          width={size - 4}
          height={size - 4}
          rx={6}
          fill="#FFFDF6"
          stroke="#6B1420"
          strokeWidth={2.5}
        />
        <rect
          x={7}
          y={7}
          width={size - 14}
          height={size - 14}
          rx={3}
          fill="none"
          stroke="url(#goldFrame)"
          strokeWidth={1.6}
        />

        {/* Grid background for all 12 Rasi cells */}
        {cells.map((cell) => {
          const x = pad + cell.gridCol * cellSize;
          const y = pad + cell.gridRow * cellSize;
          const isLagna = cell.hasLagna;

          // Build items to lay out inside the cell (Lagna first + planets)
          const entries: Array<{
            label: string;
            deg?: string;
            color: string;
            isLagna?: boolean;
            isManual?: boolean;
            retro?: boolean;
          }> = [];

          if (isLagna) {
            entries.push({
              label: showTa ? "ல" : "Asc",
              deg: showDegrees ? cell.lagnaDegreeLabel : undefined,
              color: "#6B1420",
              isLagna: true,
            });
          }

          for (const p of cell.planets) {
            const labelBase = showTa && showEn
              ? p.tamilAbbr
              : showTa
                ? p.tamilAbbr
                : p.englishAbbr;
            const retroSuffix = p.retrograde ? (showTa ? "(வ)" : "(R)") : "";
            entries.push({
              label: `${labelBase}${retroSuffix}`,
              deg: showDegrees ? p.degreeLabel : undefined,
              color: p.color,
              isManual: p.source === "MANUAL",
              retro: p.retrograde,
            });
          }

          const count = entries.length;
          const cols = count <= 1 ? 1 : count <= 4 ? 2 : 3;
          const topOffset = showRasiNames ? 22 : 14;
          const availH = cellSize - topOffset - 6;
          const rows = Math.max(1, Math.ceil(count / cols));
          const colW = (cellSize - 10) / cols;
          const rowH = Math.min(28, availH / rows);
          const fontSize = count >= 7 ? 10.5 : count >= 5 ? 11.5 : 13;

          return (
            <g key={cell.rasi.index}>
              <rect
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={isLagna ? "#FBF1E3" : "#FFFDF8"}
                stroke="#B8860B"
                strokeWidth={1.2}
              />

              {/* Traditional diagonal double-lines for Lagna corner */}
              {isLagna && (
                <g stroke="#6B1420" strokeWidth={1.3} opacity={0.85}>
                  <line x1={x} y1={y + 18} x2={x + 18} y2={y} />
                  <line x1={x} y1={y + 24} x2={x + 24} y2={y} />
                </g>
              )}

              {/* Subtle fixed Rasi name label */}
              {showRasiNames && (
                <text
                  x={x + cellSize - 5}
                  y={y + 12}
                  textAnchor="end"
                  fill="#8C6D46"
                  fontSize={8.2}
                  fontFamily="var(--font-noto-tamil), var(--font-inter), sans-serif"
                  fontWeight={500}
                >
                  {showTa ? cell.rasi.ta : cell.rasi.en}
                </text>
              )}

              {/* Planet + Lagna placements */}
              {entries.map((entry, idx) => {
                const col = idx % cols;
                const row = Math.floor(idx / cols);
                const cx = x + 5 + col * colW + colW / 2;
                const cy =
                  y +
                  topOffset +
                  (availH - rows * rowH) / 2 +
                  row * rowH +
                  rowH / 2;

                return (
                  <g key={`${cell.rasi.index}-${idx}`}>
                    {entry.isLagna && (
                      <circle
                        cx={cx}
                        cy={cy - (entry.deg ? 3 : 0)}
                        r={showDegrees && entry.deg ? 11 : 11}
                        fill="#6B1420"
                        opacity={0.11}
                      />
                    )}
                    <text
                      x={cx}
                      y={cy - (entry.deg ? 3 : -4)}
                      textAnchor="middle"
                      fill={entry.color}
                      fontSize={fontSize}
                      fontWeight={entry.isLagna ? 700 : 600}
                      fontFamily="var(--font-noto-tamil), var(--font-inter), sans-serif"
                    >
                      {entry.label}
                      {entry.isManual ? "*" : ""}
                    </text>
                    {entry.deg && (
                      <text
                        x={cx}
                        y={cy + 7.5}
                        textAnchor="middle"
                        fill="#6B5344"
                        fontSize={count >= 6 ? 6.6 : 7.5}
                        fontFamily="var(--font-inter), sans-serif"
                      >
                        {entry.deg}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Central merged 2×2 area */}
        <rect
          x={pad + cellSize}
          y={pad + cellSize}
          width={cellSize * 2}
          height={cellSize * 2}
          fill="url(#centerParchment)"
          stroke="#B8860B"
          strokeWidth={1.6}
        />
        <rect
          x={pad + cellSize + 5}
          y={pad + cellSize + 5}
          width={cellSize * 2 - 10}
          height={cellSize * 2 - 10}
          fill="none"
          stroke="#6B1420"
          strokeOpacity={0.25}
          strokeWidth={1}
        />

        {/* Center title & birth details */}
        <text
          x={size / 2}
          y={pad + cellSize + (centerLines.length > 0 ? 52 : cellSize - 6)}
          textAnchor="middle"
          fill="#6B1420"
          fontSize={showTa ? 18 : 16}
          fontWeight={700}
          fontFamily="var(--font-noto-serif-tamil), var(--font-noto-tamil), Georgia, serif"
        >
          {showTa ? titleTa : titleEn}
        </text>
        {showTa && showEn && (
          <text
            x={size / 2}
            y={pad + cellSize + (centerLines.length > 0 ? 72 : cellSize + 15)}
            textAnchor="middle"
            fill="#966B08"
            fontSize={12}
            fontWeight={600}
            fontFamily="var(--font-cinzel), Georgia, serif"
          >
            {titleEn}
          </text>
        )}

        {/* Decorative divider inside center */}
        <line
          x1={pad + cellSize + 36}
          y1={pad + cellSize + (centerLines.length > 0 ? 84 : cellSize + 26)}
          x2={pad + cellSize * 3 - 36}
          y2={pad + cellSize + (centerLines.length > 0 ? 84 : cellSize + 26)}
          stroke="#D4A843"
          strokeWidth={1.2}
        />

        {subtitle && (
          <text
            x={size / 2}
            y={pad + cellSize + (centerLines.length > 0 ? 102 : cellSize + 44)}
            textAnchor="middle"
            fill="#6B5344"
            fontSize={9.5}
            fontFamily="var(--font-noto-tamil), var(--font-inter), sans-serif"
          >
            {subtitle}
          </text>
        )}

        {centerLines.slice(0, 5).map((line, i) => (
          <text
            key={i}
            x={size / 2}
            y={pad + cellSize + (subtitle ? 120 : 104) + i * 16}
            textAnchor="middle"
            fill="#2B1810"
            fontSize={10}
            fontWeight={i === 0 ? 600 : 400}
            fontFamily="var(--font-noto-tamil), var(--font-inter), sans-serif"
          >
            {line.length > 34 ? `${line.slice(0, 32)}…` : line}
          </text>
        ))}

        {/* Corner lotus/diamond dots */}
        {[
          [pad + cellSize + 10, pad + cellSize + 10],
          [pad + cellSize * 3 - 10, pad + cellSize + 10],
          [pad + cellSize + 10, pad + cellSize * 3 - 10],
          [pad + cellSize * 3 - 10, pad + cellSize * 3 - 10],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={2} fill="#B8860B" opacity={0.7} />
        ))}
      </svg>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-temple-muted">
        <span><strong className="text-maroon-800">{showTa ? "ல" : "Asc"}</strong> = Lagna</span>
        <span><strong className="text-maroon-800">{showTa ? "(வ)" : "(R)"}</strong> = Retrograde</span>
        <span><strong className="text-maroon-800">*</strong> = Manual Entry</span>
      </div>
    </div>
  );
}
