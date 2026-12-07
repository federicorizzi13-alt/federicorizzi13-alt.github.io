"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAlveareStore } from "@/lib/store";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { canAdopt, canOfferHelp, canSeeMeetingPoint, isVerified } from "@/lib/permissions";
import {
  NEED_CATEGORY_LABELS,
  NEED_STATUS_LABELS,
  acceptedOfferForNeed,
  activeAdoptionsFor,
  isPersonFollowedBy,
  needsFor,
  pendingOffersForNeed,
} from "@/lib/selectors";
import type { NeedCategory } from "@/lib/types";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AdottaTabs } from "@/components/adotta/AdottaTabs";

function PersonaContent() {
  const searchParams = useSearchParams();
  const personId = searchParams.get("id") ?? "";

  const person = useAlveareStore((s) => s.people.find((p) => p.id === personId));
  const adoptions = useAlveareStore((s) => s.adoptions);
  const needs = useAlveareStore((s) => s.needs);
  const offers = useAlveareStore((s) => s.offers);
  const addAdoption = useAlveareStore((s) => s.addAdoption);
  const addNeed = useAlveareStore((s) => s.addNeed);
  const offerHelp = useAlveareStore((s) => s.offerHelp);
  const respondToOffer = useAlveareStore((s) => s.respondToOffer);
  const confirmDelivery = useAlveareStore((s) => s.confirmDelivery);
  const withdrawConsent = useAlveareStore((s) => s.withdrawConsent);
  const fileReport = useAlveareStore((s) => s.fileReport);
  const user = useCurrentUser();

  const [showAdoptForm, setShowAdoptForm] = useState(false);
  const [gesture, setGesture] = useState("");
  const [frequency, setFrequency] = useState("");
  const [showNeedForm, setShowNeedForm] = useState(false);
  const [needLabel, setNeedLabel] = useState("");
  const [needCategory, setNeedCategory] = useState<NeedCategory>("altro");

  if (!person || person.status === "withdrawn") {
    return (
      <>
        <AdottaTabs />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-warmgray">Scheda non trovata o non più disponibile.</p>
          <Link href="/adotta/mappa" className="focus-ring mt-4 inline-block text-teal underline">
            Torna alla mappa
          </Link>
        </div>
      </>
    );
  }

  const followers = activeAdoptionsFor(adoptions, person.id);
  const isFollower = isPersonFollowedBy(adoptions, person.id, user.id);
  const canManage = isFollower || user.role === "coordinator" || user.role === "admin";
  const personNeeds = needsFor(needs, person.id);

  return (
    <>
      <AdottaTabs />
      <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/adotta/mappa" className="focus-ring mb-4 inline-block text-sm text-warmgray underline">
        ← Torna alla mappa
      </Link>

      <Card className="mb-6">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-extrabold text-ink">{person.displayName}</h1>
          {person.isPseudonym && <Badge tone="neutral">pseudonimo</Badge>}
        </div>
        <p className="mb-1 text-sm text-warmgray">{person.areaHint}</p>
        {person.note && <p className="mb-3 text-sm text-ink">{person.note}</p>}

        <h2 className="mb-1 mt-4 font-display text-sm font-bold text-warmgray">Chi la segue</h2>
        {followers.length === 0 ? (
          <Badge tone="warn">Cerca ancora un sostenitore</Badge>
        ) : (
          <ul className="space-y-1">
            {followers.map((a) => (
              <li key={a.id} className="text-sm text-ink">
                <strong>{a.userName}</strong>
                {a.userId === user.id && <span className="text-teal"> (tu)</span>}: {a.gesture},{" "}
                {a.frequency.toLowerCase()}
              </li>
            ))}
          </ul>
        )}

        {canAdopt(user.role) && (
          <div className="mt-4">
            {!showAdoptForm ? (
              <Button variant="ghost" onClick={() => setShowAdoptForm(true)}>
                Adotta anche tu
              </Button>
            ) : (
              <form
                className="flex flex-col gap-2 rounded-xl border border-line bg-paper p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!gesture.trim() || !frequency.trim()) return;
                  addAdoption({
                    personId: person.id,
                    userId: user.id,
                    userName: user.name,
                    gesture,
                    frequency,
                  });
                  setGesture("");
                  setFrequency("");
                  setShowAdoptForm(false);
                }}
              >
                <input
                  className="focus-ring rounded-lg border border-line px-3 py-2 text-sm"
                  placeholder="Il tuo gesto (es. pasto caldo)"
                  value={gesture}
                  onChange={(e) => setGesture(e.target.value)}
                  required
                />
                <input
                  className="focus-ring rounded-lg border border-line px-3 py-2 text-sm"
                  placeholder="Frequenza (es. ogni martedì sera)"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  required
                />
                <div className="flex gap-2">
                  <Button type="submit">Conferma impegno</Button>
                  <Button type="button" variant="ghost" onClick={() => setShowAdoptForm(false)}>
                    Annulla
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </Card>

      {canManage && (
        <Card className="mb-6 border-teal/40 bg-teal/5">
          <h2 className="mb-1 font-display text-sm font-bold text-teal">
            Punto d&apos;incontro abituale (privato)
          </h2>
          <p className="mb-3 text-sm text-ink">{person.meetingPoint}</p>
          <button
            className="focus-ring text-xs text-red-700 underline"
            onClick={() => {
              if (
                window.confirm(
                  `Confermi che ${person.displayName} ha ritirato il consenso? La scheda sparirà subito da tutte le viste.`
                )
              ) {
                withdrawConsent(person.id);
              }
            }}
          >
            Ha ritirato il consenso
          </button>
        </Card>
      )}

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">Necessità</h2>
          {canManage && (
            <button
              className="focus-ring text-xs text-teal underline"
              onClick={() => setShowNeedForm((v) => !v)}
            >
              + Aggiungi necessità
            </button>
          )}
        </div>

        {showNeedForm && (
          <form
            className="mb-4 flex flex-wrap items-end gap-2 rounded-xl border border-line bg-paper p-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!needLabel.trim()) return;
              addNeed(person.id, { label: needLabel, category: needCategory });
              setNeedLabel("");
              setShowNeedForm(false);
            }}
          >
            <input
              className="focus-ring min-w-[10rem] flex-1 rounded-lg border border-line px-3 py-2 text-sm"
              placeholder="Es. guanti di lana (M)"
              value={needLabel}
              onChange={(e) => setNeedLabel(e.target.value)}
              required
            />
            <select
              className="focus-ring rounded-lg border border-line px-3 py-2 text-sm"
              value={needCategory}
              onChange={(e) => setNeedCategory(e.target.value as NeedCategory)}
            >
              {Object.entries(NEED_CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            <Button type="submit">Aggiungi</Button>
          </form>
        )}

        {personNeeds.length === 0 ? (
          <p className="text-sm text-warmgray">Nessuna necessità segnalata al momento.</p>
        ) : (
          <ul className="space-y-3">
            {personNeeds.map((need) => {
              const myPendingOffer = pendingOffersForNeed(offers, need.id).find(
                (o) => o.offererId === user.id
              );
              const accepted = acceptedOfferForNeed(offers, need.id);
              const pendingForFollower = canManage
                ? pendingOffersForNeed(offers, need.id)
                : [];
              const iCanSeeMeetingPoint = canSeeMeetingPoint({
                role: user.role,
                userId: user.id,
                isFollower,
                acceptedOffer: accepted?.offererId === user.id ? accepted : undefined,
              });

              return (
                <li key={need.id} className="rounded-xl border border-line p-3">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <strong className="text-sm text-ink">{need.label}</strong>
                    <Badge tone="neutral">{NEED_CATEGORY_LABELS[need.category]}</Badge>
                    <Badge tone={need.status === "delivered" ? "teal" : "honey"}>
                      {NEED_STATUS_LABELS[need.status]}
                    </Badge>
                  </div>

                  {canOfferHelp(user.role) && need.status === "open" && !myPendingOffer && (
                    <Button
                      variant="secondary"
                      className="mt-1"
                      onClick={() => offerHelp(need.id, user.id, user.name)}
                    >
                      Ce l&apos;ho io
                    </Button>
                  )}

                  {myPendingOffer && (
                    <p className="mt-1 text-xs text-warmgray">
                      Hai offerto questo oggetto: in attesa di conferma da chi segue la persona.
                    </p>
                  )}

                  {canManage &&
                    pendingForFollower.map((o) => (
                      <div
                        key={o.id}
                        className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-paper p-2"
                      >
                        <span className="text-xs text-ink">
                          <strong>{o.offererName}</strong> si offre di portare questo oggetto.
                        </span>
                        <Button variant="primary" onClick={() => respondToOffer(o.id, true)}>
                          Accetta
                        </Button>
                        <Button variant="ghost" onClick={() => respondToOffer(o.id, false)}>
                          Rifiuta
                        </Button>
                      </div>
                    ))}

                  {accepted?.offererId === user.id && accepted.status === "accepted" && (
                    <div className="mt-2 rounded-lg bg-teal/10 p-2 text-xs text-ink">
                      <p className="mb-1">
                        Offerta accettata. Punto d&apos;incontro valido fino al{" "}
                        {accepted.expiresAt &&
                          new Date(accepted.expiresAt).toLocaleDateString("it-IT")}
                        :
                      </p>
                      {iCanSeeMeetingPoint && (
                        <p className="mb-2 font-semibold">{person.meetingPoint}</p>
                      )}
                      <Button onClick={() => confirmDelivery(accepted.id)}>
                        Conferma consegna
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {isVerified(user.role) && (
        <div className="mt-6 text-center">
          <button
            className="focus-ring text-xs text-warmgray underline"
            onClick={() => {
              const reason = window.prompt(
                "Descrivi brevemente il motivo della segnalazione (es. comportamento di un volontario)."
              );
              if (reason && reason.trim()) {
                fileReport(`Scheda: ${person.displayName}`, reason.trim());
                window.alert("Segnalazione inviata al coordinatore.");
              }
            }}
          >
            Blocca / segnala un comportamento
          </button>
        </div>
      )}
      </div>
    </>
  );
}

export default function PersonaPage() {
  return (
    <Suspense fallback={<div className="px-4 py-16 text-center text-warmgray">Caricamento…</div>}>
      <PersonaContent />
    </Suspense>
  );
}
