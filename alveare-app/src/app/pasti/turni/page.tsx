"use client";

import { useState } from "react";
import { useAlveareStore } from "@/lib/store";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { canManageShifts } from "@/lib/permissions";
import { ZONES, ORGANIZATIONS } from "@/lib/seed";
import { PastiTabs } from "@/components/pasti/PastiTabs";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function GestioneTurniPage() {
  const user = useCurrentUser();
  const shifts = useAlveareStore((s) => s.shifts);
  const createShift = useAlveareStore((s) => s.createShift);
  const closeShift = useAlveareStore((s) => s.closeShift);

  const [organizationId, setOrganizationId] = useState(ORGANIZATIONS[0]?.id ?? "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState("19:30–21:00");
  const [mealsAvailable, setMealsAvailable] = useState(20);
  const [zones, setZones] = useState<string[]>([]);

  if (!canManageShifts(user.role)) {
    return (
      <>
        <PastiTabs />
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <Card>
            <h1 className="mb-2 font-display text-xl font-bold text-ink">
              Area riservata ai coordinatori
            </h1>
            <p className="text-sm text-warmgray">
              Passa a &quot;Coordinatore / referente&quot; dal selettore di ruolo demo
              per creare e gestire i turni.
            </p>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <PastiTabs />
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-6 font-display text-2xl font-extrabold text-ink">Gestione turni</h1>

        <Card className="mb-8">
          <h2 className="mb-3 font-display text-base font-bold text-ink">Nuovo turno</h2>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (zones.length === 0) return;
              createShift({
                organizationId,
                date,
                timeSlot,
                zones,
                mealsAvailable,
              });
              setZones([]);
            }}
          >
            <label className="flex flex-col gap-1 text-sm">
              Associazione
              <select
                className="focus-ring rounded-lg border border-line px-3 py-2"
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
              >
                {ORGANIZATIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Data
              <input
                type="date"
                className="focus-ring rounded-lg border border-line px-3 py-2"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Fascia oraria
              <input
                className="focus-ring rounded-lg border border-line px-3 py-2"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Pasti disponibili
              <input
                type="number"
                min={0}
                className="focus-ring rounded-lg border border-line px-3 py-2"
                value={mealsAvailable}
                onChange={(e) => setMealsAvailable(Number(e.target.value))}
              />
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="mb-1 text-sm font-medium text-ink">Zone coperte</legend>
              <div className="flex flex-wrap gap-2">
                {ZONES.map((z) => (
                  <label
                    key={z.id}
                    className="flex items-center gap-1 rounded-full border border-line px-2 py-1 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={zones.includes(z.id)}
                      onChange={(e) =>
                        setZones((zs) =>
                          e.target.checked ? [...zs, z.id] : zs.filter((id) => id !== z.id)
                        )
                      }
                    />
                    {z.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <Button type="submit" className="sm:col-span-2" disabled={zones.length === 0}>
              Crea turno
            </Button>
          </form>
        </Card>

        <h2 className="mb-3 font-display text-base font-bold text-ink">Turni</h2>
        <ul className="space-y-2">
          {shifts.map((s) => (
            <li key={s.id}>
              <Card className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {s.date} · {s.timeSlot}
                  </p>
                  <p className="text-xs text-warmgray">
                    {s.zones.length} zone · {s.mealsAvailable} pasti disponibili
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={s.status === "open" ? "teal" : "neutral"}>
                    {s.status === "open" ? "Aperto" : s.status === "closed" ? "Chiuso" : "Pianificato"}
                  </Badge>
                  {s.status === "open" && (
                    <Button variant="ghost" onClick={() => closeShift(s.id)}>
                      Chiudi turno
                    </Button>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
