"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAlveareStore } from "@/lib/store";
import { ZONES } from "@/lib/seed";
import { HexMap, HexMapLegend, type HexCellData } from "@/components/adotta/HexMap";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AdottaTabs } from "@/components/adotta/AdottaTabs";
import { canSeePersonDetails } from "@/lib/permissions";
import { formatPublicCount } from "@/lib/domain";
import {
  activeAdoptionsFor,
  openNeedsFor,
  peopleInZone,
} from "@/lib/selectors";

export default function MappaAdozioniPage() {
  const role = useAlveareStore((s) => s.role);
  const people = useAlveareStore((s) => s.people);
  const adoptions = useAlveareStore((s) => s.adoptions);
  const needs = useAlveareStore((s) => s.needs);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const verified = canSeePersonDetails(role);

  const cells: HexCellData[] = useMemo(() => {
    return ZONES.map((zone) => {
      const zonePeople = peopleInZone(people, zone.id);
      const followedCount = zonePeople.filter(
        (p) => activeAdoptionsFor(adoptions, p.id).length > 0
      ).length;
      const searchingCount = zonePeople.length - followedCount;
      const openNeeds = zonePeople.reduce(
        (sum, p) => sum + openNeedsFor(needs, p.id).length,
        0
      );

      if (verified) {
        return {
          zone,
          primary:
            zonePeople.length === 0
              ? "—"
              : `${followedCount} adottat${followedCount === 1 ? "a" : "e"}`,
          secondary: searchingCount > 0 ? `${searchingCount} cerca aiuto` : undefined,
          searching: searchingCount > 0,
        };
      }
      return {
        zone,
        primary: `${formatPublicCount(zonePeople.length)} persone seguite`,
        secondary: openNeeds > 0 ? `${formatPublicCount(openNeeds)} necessità` : undefined,
        searching: openNeeds > 0,
      };
    });
  }, [people, adoptions, needs, verified]);

  const selectedZone = ZONES.find((z) => z.id === selectedZoneId) ?? null;
  const selectedZonePeople = selectedZone ? peopleInZone(people, selectedZone.id) : [];

  return (
    <>
      <AdottaTabs />
      <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            Mappa per quartiere
          </h1>
          <p className="text-sm text-warmgray">
            {verified
              ? "Pallini pieni = persona adottata. Pallini vuoti = cerca ancora qualcuno. Il quartiere non indica la posizione esatta."
              : "Numeri aggregati per quartiere. Accedi come utente verificato per vedere le schede."}
          </p>
        </div>
        <Link href="/adotta/nuova">
          <Button variant="primary">+ Nuova adozione</Button>
        </Link>
      </div>

      <Card className="mb-8 overflow-x-auto py-8">
        <HexMap cells={cells} selectedZoneId={selectedZoneId} onSelect={setSelectedZoneId} />
        <div className="mt-6 border-t border-line pt-4">
          <HexMapLegend />
        </div>
      </Card>

      {selectedZone && (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">{selectedZone.name}</h2>
            <button
              className="focus-ring text-sm text-warmgray underline"
              onClick={() => setSelectedZoneId(null)}
            >
              Chiudi
            </button>
          </div>

          {!verified && (
            <p className="text-sm text-warmgray">
              In questo quartiere ci sono {formatPublicCount(selectedZonePeople.length)} persone
              seguite. I dettagli delle schede sono visibili solo agli utenti verificati.
            </p>
          )}

          {verified && selectedZonePeople.length === 0 && (
            <p className="text-sm text-warmgray">Nessuna scheda in questo quartiere.</p>
          )}

          {verified && selectedZonePeople.length > 0 && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {selectedZonePeople.map((p) => {
                const followers = activeAdoptionsFor(adoptions, p.id);
                const openNeeds = openNeedsFor(needs, p.id);
                return (
                  <li key={p.id}>
                    <Link href={`/adotta/persona?id=${p.id}`} className="focus-ring block">
                      <Card className="h-full transition-shadow hover:shadow-md">
                        <div className="mb-1 flex items-center gap-2">
                          <p className="font-display text-base font-bold text-ink">
                            {p.displayName}
                          </p>
                          {p.isPseudonym && <Badge tone="neutral">pseudonimo</Badge>}
                        </div>
                        <p className="mb-2 text-xs text-warmgray">{p.areaHint}</p>
                        {followers.length > 0 ? (
                          <p className="text-xs text-teal">
                            Seguita da {followers.map((f) => f.userName).join(", ")}
                          </p>
                        ) : (
                          <Badge tone="warn">Cerca qualcuno</Badge>
                        )}
                        {openNeeds.length > 0 && (
                          <p className="mt-2 text-xs text-honey-dark">
                            {openNeeds.length} necessità apert{openNeeds.length === 1 ? "a" : "e"}
                          </p>
                        )}
                      </Card>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}
      </div>
    </>
  );
}
