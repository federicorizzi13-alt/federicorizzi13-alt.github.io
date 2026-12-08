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
      <TurinBackdrop width={width} height={height} />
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

/**
 * Sfondo in stile "mappa stradale" semplificata (non una mappa geografica
 * precisa): basamento del terreno, reticolo di vie, un paio di viali
 * principali, il parco del Valentino, il Po e la collina torinese. Serve
 * solo a dare contesto visivo alla griglia a esagoni: non implica mai
 * coordinate reali delle persone (sezione 2).
 */
function TurinBackdrop({ width, height }: { width: number; height: number }) {
  const LAND = "#f5edda";
  const ROAD_CASING = "#e3d6ad";
  const ROAD = "#fffdf5";
  const WATER = "#bfe1ea";
  const WATER_LINE = "#8fc3d8";
  const GREEN = "#cfe3bf";

  const river =
    `M ${width * 0.98} ${height * -0.05} ` +
    `Q ${width * 0.8} ${height * 0.18}, ${width * 0.74} ${height * 0.3} ` +
    `T ${width * 0.6} ${height * 0.55} ` +
    `T ${width * 0.66} ${height * 0.82} ` +
    `T ${width * 0.8} ${height * 1.05}`;

  const hill = `M ${width * 1.08} ${height * -0.1}
    C ${width * 0.82} ${height * 0.15}, ${width * 0.8} ${height * 0.45}, ${width * 0.98} ${height * 0.6}
    C ${width * 0.84} ${height * 0.78}, ${width * 0.86} ${height * 0.95}, ${width * 1.08} ${height * 1.1}
    L ${width * 1.2} ${height * 1.1} L ${width * 1.2} ${height * -0.1} Z`;

  const trees = Array.from({ length: 10 }, (_, i) => ({
    x: width * (0.9 + (0.14 * ((i * 37) % 10)) / 10),
    y: height * (0.05 + (0.9 * ((i * 53) % 10)) / 10),
    r: 3 + ((i * 13) % 4),
  }));

  // Reticolo stradale leggermente ruotato, come lo storico impianto
  // ortogonale del centro di Torino: solo decorazione, spaziatura regolare.
  const ANGLE = -9;
  const STEP = Math.max(width, height) / 9;
  const SPAN = Math.max(width, height) * 1.6;
  const minorLines: string[] = [];
  for (let x = -SPAN; x <= SPAN; x += STEP) {
    minorLines.push(`M ${x} ${-SPAN} L ${x} ${SPAN}`);
  }
  for (let y = -SPAN; y <= SPAN; y += STEP) {
    minorLines.push(`M ${-SPAN} ${y} L ${SPAN} ${y}`);
  }

  const park = `M ${width * 0.56} ${height * 0.48}
    C ${width * 0.5} ${height * 0.44}, ${width * 0.46} ${height * 0.5}, ${width * 0.5} ${height * 0.58}
    C ${width * 0.54} ${height * 0.66}, ${width * 0.62} ${height * 0.64}, ${width * 0.6} ${height * 0.54} Z`;

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
    >
      <rect x={0} y={0} width={width} height={height} fill={LAND} />

      <g transform={`rotate(${ANGLE} ${width / 2} ${height / 2})`}>
        {minorLines.map((d, i) => (
          <path key={i} d={d} stroke={ROAD_CASING} strokeWidth={Math.max(width, height) * 0.006} opacity={0.6} />
        ))}
        {minorLines.map((d, i) => (
          <path key={`w${i}`} d={d} stroke={ROAD} strokeWidth={Math.max(width, height) * 0.003} opacity={0.9} />
        ))}
        {/* due viali principali, più marcati */}
        <path d={`M ${-SPAN} ${height * 0.42} L ${SPAN} ${height * 0.42}`} stroke={ROAD_CASING} strokeWidth={Math.max(width, height) * 0.016} />
        <path d={`M ${-SPAN} ${height * 0.42} L ${SPAN} ${height * 0.42}`} stroke={ROAD} strokeWidth={Math.max(width, height) * 0.009} />
        <path d={`M ${width * 0.46} ${-SPAN} L ${width * 0.46} ${SPAN}`} stroke={ROAD_CASING} strokeWidth={Math.max(width, height) * 0.016} />
        <path d={`M ${width * 0.46} ${-SPAN} L ${width * 0.46} ${SPAN}`} stroke={ROAD} strokeWidth={Math.max(width, height) * 0.009} />
      </g>

      <path d={hill} fill={GREEN} opacity={0.9} />
      {trees.map((t, i) => (
        <circle key={i} cx={t.x} cy={t.y} r={t.r} fill="#6f9a56" opacity={0.3} />
      ))}

      <path d={river} fill="none" stroke={WATER} strokeWidth={width * 0.052} strokeLinecap="round" />
      <path d={river} fill="none" stroke={WATER_LINE} strokeWidth={width * 0.016} strokeLinecap="round" opacity={0.6} />

      <path d={park} fill={GREEN} opacity={0.85} />
    </svg>
  );
}

export function HexMapLegend() {
  const items: Array<{ swatch: string; label: string }> = [
    { swatch: "var(--color-honey)", label: "Quartiere selezionato" },
    { swatch: "color-mix(in srgb, var(--color-teal) 16%, var(--color-card))", label: "Qualcuno cerca ancora aiuto" },
    { swatch: "color-mix(in srgb, var(--color-honey) 7%, var(--color-card))", label: "Nessuna necessità aperta" },
  ];
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-warmgray">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="inline-block h-3 w-3 rounded-sm border border-honey-dark/60"
            style={{ background: it.swatch }}
          />
          {it.label}
        </li>
      ))}
    </ul>
  );
}
