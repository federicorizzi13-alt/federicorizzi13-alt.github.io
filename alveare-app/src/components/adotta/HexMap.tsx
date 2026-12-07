"use client";

import type { ZoneDef } from "@/lib/types";

export interface HexCellData {
  zone: ZoneDef;
  primary: string;
  secondary?: string;
  searching?: boolean;
}

// Geometria esagonale "flat-top" (redblobgames): con width = 2*size e
// height = sqrt(3)*size, il clip-path qui sotto disegna un esagono regolare.
const SIZE = 58;
const HEX_W = SIZE * 2;
const HEX_H = Math.round(SIZE * Math.sqrt(3) * 100) / 100;
const GAP = 6;

/**
 * Mappa a celle esagonali per quartiere (sezione 8, schermata 2). Il
 * pallino nella cella non indica mai la posizione reale di una persona:
 * è solo un conteggio aggregato o un indicatore che qualcuno in quel
 * quartiere cerca ancora un sostenitore.
 */
export function HexMap({
  cells,
  selectedZoneId,
  onSelect,
}: {
  cells: HexCellData[];
  selectedZoneId: string | null;
  onSelect: (zoneId: string) => void;
}) {
  const maxCol = Math.max(...cells.map((c) => c.zone.col));
  const maxRow = Math.max(...cells.map((c) => c.zone.row));
  const width = SIZE * 1.5 * maxCol + HEX_W;
  const height = HEX_H * (maxRow + 2);

  return (
    <div
      className="relative mx-auto"
      style={{ width, height, maxWidth: "100%" }}
      role="group"
      aria-label="Mappa dei quartieri di Torino"
    >
      {cells.map(({ zone, primary, secondary, searching }) => {
        const centerX = SIZE * 1.5 * zone.col + SIZE;
        const centerY = HEX_H * (zone.row + 0.5 * (zone.col % 2)) + HEX_H / 2;
        const selected = selectedZoneId === zone.id;
        return (
          <button
            key={zone.id}
            onClick={() => onSelect(zone.id)}
            aria-pressed={selected}
            className={`focus-ring absolute flex flex-col items-center justify-center text-center shadow-sm transition-transform hover:z-10 hover:scale-105 ${
              selected ? "z-20 scale-105" : ""
            }`}
            style={{
              left: centerX - HEX_W / 2 + GAP / 2,
              top: centerY - HEX_H / 2 + GAP / 2,
              width: HEX_W - GAP,
              height: HEX_H - GAP,
              clipPath:
                "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
              background: selected
                ? "var(--color-honey)"
                : searching
                  ? "color-mix(in srgb, var(--color-teal) 16%, var(--color-card))"
                  : "color-mix(in srgb, var(--color-honey) 7%, var(--color-card))",
              border: `3px solid ${selected ? "var(--color-honey-dark)" : searching ? "var(--color-teal)" : "var(--color-honey-dark)"}`,
            }}
          >
            <span className="font-display text-xs font-bold text-ink">{zone.name}</span>
            <span className="mt-0.5 text-[0.65rem] text-warmgray">{primary}</span>
            {secondary && (
              <span className="text-[0.6rem] font-semibold text-teal">{secondary}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
