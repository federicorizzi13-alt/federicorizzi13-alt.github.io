"use client";

import { useState } from "react";
import Link from "next/link";
import { useAlveareStore } from "@/lib/store";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { isVerified } from "@/lib/permissions";
import { computeStreakWeeks } from "@/lib/domain";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AdottaTabs } from "@/components/adotta/AdottaTabs";

export default function MieAdozioniPage() {
  const user = useCurrentUser();
  const people = useAlveareStore((s) => s.people);
  const adoptions = useAlveareStore((s) => s.adoptions);
  const checkins = useAlveareStore((s) => s.checkins);
  const needs = useAlveareStore((s) => s.needs);
  const offers = useAlveareStore((s) => s.offers);
  const weeklyCheckin = useAlveareStore((s) => s.weeklyCheckin);
  const pauseAdoption = useAlveareStore((s) => s.pauseAdoption);
  const resumeAdoption = useAlveareStore((s) => s.resumeAdoption);
  const endAdoption = useAlveareStore((s) => s.endAdoption);
  const respondToOffer = useAlveareStore((s) => s.respondToOffer);
  const confirmDelivery = useAlveareStore((s) => s.confirmDelivery);

  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});

  if (!isVerified(user.role)) {
    return (
      <>
        <AdottaTabs />
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <Card>
            <h1 className="mb-2 font-display text-xl font-bold text-ink">
              Accesso riservato agli utenti verificati
            </h1>
            <p className="text-sm text-warmgray">
              Passa a &quot;Cittadino verificato&quot; dal selettore di ruolo demo per
              vedere le tue adozioni.
            </p>
          </Card>
        </div>
      </>
    );
  }

  const myAdoptions = adoptions.filter((a) => a.userId === user.id && a.status !== "ended");
  const myPersonIds = new Set(myAdoptions.map((a) => a.personId));

  const offersToConfirm = offers.filter((o) => {
    if (o.status !== "pending") return false;
    const need = needs.find((n) => n.id === o.needId);
    return need ? myPersonIds.has(need.personId) : false;
  });

  const thingsImBringing = offers.filter(
    (o) => o.offererId === user.id && (o.status === "pending" || o.status === "accepted")
  );

  return (
    <>
      <AdottaTabs />
      <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 font-display text-2xl font-extrabold text-ink">Le mie adozioni</h1>

      {offersToConfirm.length > 0 && (
        <Card className="mb-6 border-honey/60 bg-honey/10">
          <h2 className="mb-3 font-display text-base font-bold text-ink">
            Offerte da confermare
          </h2>
          <ul className="space-y-2">
            {offersToConfirm.map((o) => {
              const need = needs.find((n) => n.id === o.needId)!;
              const person = people.find((p) => p.id === need.personId)!;
              return (
                <li
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card p-2"
                >
                  <span className="text-sm">
                    <strong>{o.offererName}</strong> si offre di portare &quot;{need.label}&quot;
                    per <strong>{person.displayName}</strong>.
                  </span>
                  <div className="flex gap-2">
                    <Button onClick={() => respondToOffer(o.id, true)}>Accetta</Button>
                    <Button variant="ghost" onClick={() => respondToOffer(o.id, false)}>
                      Rifiuta
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <h2 className="mb-3 font-display text-lg font-bold text-ink">Persone che segui</h2>
      {myAdoptions.length === 0 ? (
        <p className="mb-8 text-sm text-warmgray">
          Non segui ancora nessuno. Vai alla{" "}
          <Link href="/adotta/mappa" className="text-teal underline">
            mappa
          </Link>{" "}
          per iniziare una nuova adozione.
        </p>
      ) : (
        <ul className="mb-8 grid gap-4 sm:grid-cols-2">
          {myAdoptions.map((a) => {
            const person = people.find((p) => p.id === a.personId);
            const myCheckins = checkins.filter((c) => c.adoptionId === a.id);
            const streak = computeStreakWeeks(myCheckins);
            return (
              <li key={a.id}>
                <Card className="h-full">
                  <div className="mb-1 flex items-center justify-between">
                    <Link
                      href={`/adotta/persona?id=${a.personId}`}
                      className="focus-ring font-display text-base font-bold text-ink underline"
                    >
                      {person?.displayName ?? "Persona"}
                    </Link>
                    {a.status === "paused" && <Badge tone="warn">In pausa</Badge>}
                  </div>
                  <p className="mb-2 text-sm text-warmgray">
                    {a.gesture} · {a.frequency}
                  </p>
                  {streak > 0 && (
                    <Badge tone="honey">
                      🔥 {streak} settiman{streak === 1 ? "a" : "e"} di fila
                    </Badge>
                  )}
                  <p className="mt-2 text-xs text-warmgray">
                    {myCheckins.length} gest{myCheckins.length === 1 ? "o" : "i"} registrat
                    {myCheckins.length === 1 ? "o" : "i"} nel diario.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {a.status === "active" && (
                      <Button
                        onClick={() => {
                          weeklyCheckin(a.id, noteDraft[a.id]);
                          setNoteDraft((d) => ({ ...d, [a.id]: "" }));
                        }}
                      >
                        Fatto questa settimana
                      </Button>
                    )}
                    {a.status === "active" ? (
                      <Button variant="ghost" onClick={() => pauseAdoption(a.id)}>
                        Metti in pausa
                      </Button>
                    ) : (
                      <Button variant="ghost" onClick={() => resumeAdoption(a.id)}>
                        Riprendi
                      </Button>
                    )}
                    <Button
                      variant="danger"
                      onClick={() => {
                        if (window.confirm("Concludere questo impegno?")) endAdoption(a.id);
                      }}
                    >
                      Concludi
                    </Button>
                  </div>

                  <input
                    className="focus-ring mt-2 w-full rounded-lg border border-line px-2 py-1 text-xs"
                    placeholder="Nota privata per il diario (facoltativa)"
                    value={noteDraft[a.id] ?? ""}
                    onChange={(e) => setNoteDraft((d) => ({ ...d, [a.id]: e.target.value }))}
                  />
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <h2 className="mb-3 font-display text-lg font-bold text-ink">Cose che sto portando</h2>
      {thingsImBringing.length === 0 ? (
        <p className="text-sm text-warmgray">Non hai offerte in corso.</p>
      ) : (
        <ul className="space-y-2">
          {thingsImBringing.map((o) => {
            const need = needs.find((n) => n.id === o.needId);
            const person = need ? people.find((p) => p.id === need.personId) : undefined;
            return (
              <li key={o.id}>
                <Card className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm">
                      <strong>{need?.label}</strong> per {person?.displayName}
                    </p>
                    {o.status === "pending" && (
                      <p className="text-xs text-warmgray">In attesa di conferma</p>
                    )}
                    {o.status === "accepted" && person && (
                      <p className="text-xs text-teal">
                        Punto d&apos;incontro: {person.meetingPoint} (valido fino al{" "}
                        {o.expiresAt && new Date(o.expiresAt).toLocaleDateString("it-IT")})
                      </p>
                    )}
                  </div>
                  {o.status === "accepted" && (
                    <Button onClick={() => confirmDelivery(o.id)}>Conferma consegna</Button>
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
