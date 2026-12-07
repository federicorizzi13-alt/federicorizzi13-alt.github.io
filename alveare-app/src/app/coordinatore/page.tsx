"use client";

import Link from "next/link";
import { useAlveareStore } from "@/lib/store";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { canAccessCoordinatorArea } from "@/lib/permissions";
import { DEMO_ORGANIZATIONS } from "@/lib/store";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function CoordinatorePage() {
  const user = useCurrentUser();
  const users = useAlveareStore((s) => s.users);
  const reports = useAlveareStore((s) => s.reports);
  const verifications = useAlveareStore((s) => s.verifications);
  const addVerificationStep = useAlveareStore((s) => s.addVerificationStep);
  const setUserVerification = useAlveareStore((s) => s.setUserVerification);
  const handleReport = useAlveareStore((s) => s.handleReport);

  if (!canAccessCoordinatorArea(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card>
          <h1 className="mb-2 font-display text-xl font-bold text-ink">
            Area riservata ai coordinatori
          </h1>
          <p className="text-sm text-warmgray">
            Passa a &quot;Coordinatore / referente&quot; o &quot;Amministratore&quot; dal
            selettore di ruolo demo per accedere.
          </p>
        </Card>
      </div>
    );
  }

  const verificationSteps: Array<{
    type: "documento" | "colloquio" | "formazione" | "codice_condotta";
    label: string;
  }> = [
    { type: "documento", label: "Documento d'identità controllato" },
    { type: "colloquio", label: "Colloquio con associazione partner" },
    { type: "formazione", label: "Breve formazione" },
    { type: "codice_condotta", label: "Firma codice di condotta" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 font-display text-2xl font-extrabold text-ink">Area coordinatore</h1>

      <Card className="mb-8 border-teal/40 bg-teal/5">
        <h2 className="mb-2 font-display text-base font-bold text-ink">
          Schede per chi non usa internet
        </h2>
        <p className="mb-3 text-sm text-warmgray">
          Puoi registrare tu una scheda per conto di un volontario che non ha
          accesso a internet, seguendo lo stesso consenso punto per punto.
        </p>
        <Link href="/adotta/nuova">
          <Button variant="secondary">Registra una nuova scheda</Button>
        </Link>
      </Card>

      <Card className="mb-8">
        <h2 className="mb-3 font-display text-base font-bold text-ink">Verifica dei volontari</h2>
        <ul className="space-y-3">
          {users
            .filter((u) => u.id !== "user-visitatore")
            .map((u) => {
              const steps = verifications.filter((v) => v.userId === u.id);
              return (
                <li
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{u.displayName}</p>
                    <p className="text-xs text-warmgray">{steps.length}/4 passaggi registrati</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        u.verification === "verified"
                          ? "teal"
                          : u.verification === "revoked"
                            ? "warn"
                            : "neutral"
                      }
                    >
                      {u.verification === "verified"
                        ? "Verificato"
                        : u.verification === "revoked"
                          ? "Revocato"
                          : u.verification === "pending"
                            ? "In corso"
                            : "Non verificato"}
                    </Badge>
                    {u.verification !== "verified" && (
                      <Button
                        onClick={() => {
                          for (const step of verificationSteps) {
                            addVerificationStep(u.id, step.type, user.name);
                          }
                          setUserVerification(u.id, "verified");
                        }}
                      >
                        Completa verifica (4 passaggi)
                      </Button>
                    )}
                    {u.verification === "verified" && (
                      <Button
                        variant="danger"
                        onClick={() => {
                          if (window.confirm(`Revocare l'accesso di ${u.displayName}?`)) {
                            setUserVerification(u.id, "revoked");
                          }
                        }}
                      >
                        Revoca
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
        </ul>
        <p className="mt-3 text-xs text-warmgray">
          I quattro passaggi (documento, colloquio, formazione, codice di
          condotta) sono registrati senza conservare la copia del documento
          (sezione 2).
        </p>
      </Card>

      <Card className="mb-8">
        <h2 className="mb-3 font-display text-base font-bold text-ink">Segnalazioni</h2>
        {reports.length === 0 ? (
          <p className="text-sm text-warmgray">Nessuna segnalazione al momento.</p>
        ) : (
          <ul className="space-y-2">
            {reports.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{r.subject}</p>
                  <p className="text-xs text-warmgray">{r.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={r.status === "open" ? "warn" : "teal"}>
                    {r.status === "open" ? "Aperta" : "Gestita"}
                  </Badge>
                  {r.status === "open" && (
                    <Button variant="ghost" onClick={() => handleReport(r.id)}>
                      Segna come gestita
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {user.role === "admin" && (
        <Card className="border-honey/50 bg-honey/5">
          <h2 className="mb-3 font-display text-base font-bold text-ink">
            Amministrazione piattaforma
          </h2>
          <h3 className="mb-1 text-sm font-semibold text-warmgray">Associazioni partner</h3>
          <ul className="mb-4 space-y-1 text-sm">
            {DEMO_ORGANIZATIONS.map((o) => (
              <li key={o.id}>
                <strong>{o.name}</strong> — {o.zones.length} zone, {o.hours}
              </li>
            ))}
          </ul>
          <p className="text-xs text-warmgray">
            Registro accessi completo e gestione ruoli multi-associazione
            richiedono il backend reale (Supabase/RLS, sezione 9) e sono
            previsti nella Fase B, dopo la DPIA.
          </p>
        </Card>
      )}
    </div>
  );
}
