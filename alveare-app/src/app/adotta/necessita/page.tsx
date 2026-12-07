"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAlveareStore } from "@/lib/store";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { canOfferHelp, canSeePersonDetails } from "@/lib/permissions";
import {
  NEED_CATEGORY_LABELS,
  pendingOffersForNeed,
  visiblePeople,
} from "@/lib/selectors";
import { ZONES } from "@/lib/seed";
import { formatPublicCount } from "@/lib/domain";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AdottaTabs } from "@/components/adotta/AdottaTabs";
import type { NeedCategory } from "@/lib/types";

export default function NecessitaPage() {
  const role = useAlveareStore((s) => s.role);
  const people = useAlveareStore((s) => s.people);
  const needs = useAlveareStore((s) => s.needs);
  const offers = useAlveareStore((s) => s.offers);
  const offerHelp = useAlveareStore((s) => s.offerHelp);
  const user = useCurrentUser();
  const verified = canSeePersonDetails(role);

  const [category, setCategory] = useState<NeedCategory | "all">("all");
  const [zoneId, setZoneId] = useState<string>("all");

  const peopleById = useMemo(() => {
    const map = new Map(visiblePeople(people).map((p) => [p.id, p]));
    return map;
  }, [people]);

  const openNeeds = useMemo(
    () => needs.filter((n) => n.status === "open" && peopleById.has(n.personId)),
    [needs, peopleById]
  );

  const filtered = useMemo(
    () =>
      openNeeds.filter((n) => {
        const person = peopleById.get(n.personId)!;
        if (category !== "all" && n.category !== category) return false;
        if (zoneId !== "all" && person.zoneId !== zoneId) return false;
        return true;
      }),
    [openNeeds, peopleById, category, zoneId]
  );

  // Vista visitatore: solo conteggi per categoria × quartiere.
  const aggregated = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of openNeeds) {
      const person = peopleById.get(n.personId);
      if (!person) continue;
      if (category !== "all" && n.category !== category) continue;
      if (zoneId !== "all" && person.zoneId !== zoneId) continue;
      const key = `${n.category}__${person.zoneId}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([key, count]) => {
      const [cat, zone] = key.split("__");
      return { category: cat as NeedCategory, zoneId: zone, count };
    });
  }, [openNeeds, peopleById, category, zoneId]);

  return (
    <>
      <AdottaTabs />
      <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-2 font-display text-2xl font-extrabold text-ink">Necessità aperte</h1>
      <p className="mb-6 text-sm text-warmgray">
        {verified
          ? "Puoi offrire un oggetto o un aiuto con \"Ce l'ho io\": lo porterai di persona dopo la conferma di chi segue la persona."
          : "Vista aggregata per categoria e quartiere. Diventa verificato per vedere le schede e offrire aiuto."}
      </p>

      <div className="mb-6 flex flex-wrap gap-3">
        <select
          className="focus-ring rounded-lg border border-line bg-card px-3 py-2 text-sm"
          value={category}
          onChange={(e) => setCategory(e.target.value as NeedCategory | "all")}
        >
          <option value="all">Tutte le categorie</option>
          {Object.entries(NEED_CATEGORY_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <select
          className="focus-ring rounded-lg border border-line bg-card px-3 py-2 text-sm"
          value={zoneId}
          onChange={(e) => setZoneId(e.target.value)}
        >
          <option value="all">Tutti i quartieri</option>
          {ZONES.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name}
            </option>
          ))}
        </select>
      </div>

      {!verified && (
        <div className="grid gap-3 sm:grid-cols-2">
          {aggregated.length === 0 && (
            <p className="text-sm text-warmgray">Nessuna necessità aperta con questi filtri.</p>
          )}
          {aggregated.map((a) => (
            <Card key={`${a.category}-${a.zoneId}`}>
              <p className="font-display text-sm font-bold text-ink">
                {NEED_CATEGORY_LABELS[a.category]}
              </p>
              <p className="text-xs text-warmgray">
                {ZONES.find((z) => z.id === a.zoneId)?.name}
              </p>
              <p className="mt-1 text-sm text-teal">{formatPublicCount(a.count)} necessità</p>
            </Card>
          ))}
        </div>
      )}

      {verified && (
        <ul className="space-y-3">
          {filtered.length === 0 && (
            <p className="text-sm text-warmgray">Nessuna necessità aperta con questi filtri.</p>
          )}
          {filtered.map((n) => {
            const person = peopleById.get(n.personId)!;
            const alreadyOffered = pendingOffersForNeed(offers, n.id).some(
              (o) => o.offererId === user.id
            );
            return (
              <li key={n.id}>
                <Card className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <strong className="text-sm text-ink">{n.label}</strong>
                      <Badge tone="neutral">{NEED_CATEGORY_LABELS[n.category]}</Badge>
                    </div>
                    <Link
                      href={`/adotta/persona?id=${person.id}`}
                      className="focus-ring text-xs text-warmgray underline"
                    >
                      {person.displayName} · {ZONES.find((z) => z.id === person.zoneId)?.name}
                    </Link>
                  </div>
                  {canOfferHelp(role) && !alreadyOffered && (
                    <Button variant="secondary" onClick={() => offerHelp(n.id, user.id, user.name)}>
                      Ce l&apos;ho io
                    </Button>
                  )}
                  {alreadyOffered && (
                    <span className="text-xs text-warmgray">Offerta in attesa</span>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      </div>
    </>
  );
}
