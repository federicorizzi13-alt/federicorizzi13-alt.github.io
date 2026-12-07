"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAlveareStore } from "@/lib/store";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { canAdopt } from "@/lib/permissions";
import { NEED_CATEGORY_LABELS } from "@/lib/selectors";
import { ZONES } from "@/lib/seed";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AdottaTabs } from "@/components/adotta/AdottaTabs";
import type { NeedCategory } from "@/lib/types";

interface NeedRow {
  label: string;
  category: NeedCategory;
}

const CONSENT_ITEMS: Array<{ key: keyof ConsentState; text: string }> = [
  { key: "canAppear", text: "La persona ha detto sì a comparire sulla piattaforma Alveare." },
  {
    key: "canShowOnMap",
    text: "La persona è d'accordo che il suo quartiere compaia sulla mappa (non la posizione esatta).",
  },
  {
    key: "canShowNeeds",
    text: "La persona è d'accordo che le sue necessità siano visibili a chi è verificato.",
  },
  {
    key: "canBeFollowedBy",
    text: "La persona accetta di essere seguita da te con l'impegno descritto qui sotto.",
  },
];

interface ConsentState {
  canAppear: boolean;
  canShowOnMap: boolean;
  canShowNeeds: boolean;
  canBeFollowedBy: boolean;
}

export default function NuovaAdozionePage() {
  const user = useCurrentUser();
  const createPerson = useAlveareStore((s) => s.createPerson);
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [isPseudonym, setIsPseudonym] = useState(false);
  const [zoneId, setZoneId] = useState(ZONES[0].id);
  const [areaHint, setAreaHint] = useState("");
  const [meetingPoint, setMeetingPoint] = useState("");
  const [gesture, setGesture] = useState("");
  const [frequency, setFrequency] = useState("");
  const [note, setNote] = useState("");
  const [needs, setNeeds] = useState<NeedRow[]>([{ label: "", category: "altro" }]);
  const [consent, setConsent] = useState<ConsentState>({
    canAppear: false,
    canShowOnMap: false,
    canShowNeeds: false,
    canBeFollowedBy: false,
  });
  const [submitted, setSubmitted] = useState<string | null>(null);

  if (!canAdopt(user.role)) {
    return (
      <>
        <AdottaTabs />
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <Card>
            <h1 className="mb-2 font-display text-xl font-bold text-ink">
              Serve un account verificato
            </h1>
            <p className="text-sm text-warmgray">
              Per registrare una nuova adozione devi completare il percorso di
              verifica (documento, colloquio, formazione, codice di condotta —
              sezione 2). Passa a &quot;Cittadino verificato&quot; dal selettore di
              ruolo demo per provare il flusso.
            </p>
          </Card>
        </div>
      </>
    );
  }

  const allConsentGiven = Object.values(consent).every(Boolean);

  function updateNeed(i: number, patch: Partial<NeedRow>) {
    setNeeds((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }

  return (
    <>
      <AdottaTabs />
      <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-1 font-display text-2xl font-extrabold text-ink">Nuova adozione</h1>
      <p className="mb-6 text-sm text-warmgray">
        Chiedi sempre a voce, punto per punto, prima di registrare qualcosa.
        Senza un sì esplicito non registrare nulla (sezione 3.1).
      </p>

      {submitted ? (
        <Card className="border-teal/40 bg-teal/5 text-center">
          <p className="mb-3 font-display text-lg font-bold text-ink">Adozione registrata ✅</p>
          <p className="mb-4 text-sm text-warmgray">
            {displayName} comparirà ora nella mappa del quartiere selezionato.
          </p>
          <Button onClick={() => router.push(`/adotta/persona?id=${submitted}`)}>
            Vai alla scheda
          </Button>
        </Card>
      ) : (
        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (!allConsentGiven) return;
            const id = createPerson({
              displayName,
              isPseudonym,
              zoneId,
              areaHint,
              meetingPoint,
              note: note || undefined,
              createdByUserId: user.id,
              createdByName: user.name,
              gesture,
              frequency,
              needs: needs.filter((n) => n.label.trim().length > 0),
              consent,
            });
            setSubmitted(id);
          }}
        >
          <Card>
            <h2 className="mb-3 font-display text-sm font-bold text-warmgray">
              Chi stai adottando
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                Nome o soprannome
                <input
                  className="focus-ring rounded-lg border border-line px-3 py-2"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </label>
              <label className="mt-6 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isPseudonym}
                  onChange={(e) => setIsPseudonym(e.target.checked)}
                />
                È uno pseudonimo, non il vero nome
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Quartiere
                <select
                  className="focus-ring rounded-lg border border-line px-3 py-2"
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                >
                  {ZONES.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Riferimento generico (pubblico ai verificati)
                <input
                  className="focus-ring rounded-lg border border-line px-3 py-2"
                  placeholder="Es. zona Porta Palazzo, lato mercato"
                  value={areaHint}
                  onChange={(e) => setAreaHint(e.target.value)}
                  required
                />
              </label>
              <label className="flex flex-col gap-1 text-sm sm:col-span-2">
                Punto d&apos;incontro abituale (privato — visibile solo a chi porta un aiuto accettato)
                <input
                  className="focus-ring rounded-lg border border-line px-3 py-2"
                  placeholder="Es. portici di corso Regina, dopo le 18"
                  value={meetingPoint}
                  onChange={(e) => setMeetingPoint(e.target.value)}
                  required
                />
              </label>
              <label className="flex flex-col gap-1 text-sm sm:col-span-2">
                Nota breve (facoltativa — niente dati sanitari o sensibili)
                <textarea
                  className="focus-ring rounded-lg border border-line px-3 py-2"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 font-display text-sm font-bold text-warmgray">Il tuo impegno</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                Gesto
                <input
                  className="focus-ring rounded-lg border border-line px-3 py-2"
                  placeholder="Es. termos di tè caldo"
                  value={gesture}
                  onChange={(e) => setGesture(e.target.value)}
                  required
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Frequenza
                <input
                  className="focus-ring rounded-lg border border-line px-3 py-2"
                  placeholder="Es. ogni giovedì sera"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  required
                />
              </label>
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 font-display text-sm font-bold text-warmgray">
              Necessità (una per riga)
            </h2>
            <div className="space-y-2">
              {needs.map((n, i) => (
                <div key={i} className="flex flex-wrap gap-2">
                  <input
                    className="focus-ring min-w-[10rem] flex-1 rounded-lg border border-line px-3 py-2 text-sm"
                    placeholder="Es. guanti di lana (L)"
                    value={n.label}
                    onChange={(e) => updateNeed(i, { label: e.target.value })}
                  />
                  <select
                    className="focus-ring rounded-lg border border-line px-3 py-2 text-sm"
                    value={n.category}
                    onChange={(e) => updateNeed(i, { category: e.target.value as NeedCategory })}
                  >
                    {Object.entries(NEED_CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="focus-ring mt-3 text-xs text-teal underline"
              onClick={() => setNeeds((rows) => [...rows, { label: "", category: "altro" }])}
            >
              + Aggiungi un&apos;altra necessità
            </button>
          </Card>

          <Card className="border-honey/50 bg-honey/5">
            <h2 className="mb-3 font-display text-sm font-bold text-ink">
              Consenso della persona [NON NEGOZIABILE]
            </h2>
            <div className="space-y-2">
              {CONSENT_ITEMS.map((item) => (
                <label key={item.key} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={consent[item.key]}
                    onChange={(e) =>
                      setConsent((c) => ({ ...c, [item.key]: e.target.checked }))
                    }
                    required
                  />
                  <span>{item.text}</span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs text-warmgray">
              La persona può ritirare il consenso in qualsiasi momento: la
              scheda sparirà subito da tutte le viste.
            </p>
          </Card>

          <Button type="submit" disabled={!allConsentGiven} className="w-full justify-center">
            Registra l&apos;adozione
          </Button>
        </form>
      )}
      </div>
    </>
  );
}
