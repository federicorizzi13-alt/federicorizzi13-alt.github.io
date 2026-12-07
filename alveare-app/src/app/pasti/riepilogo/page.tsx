"use client";

import { useMemo, useState } from "react";
import { useAlveareStore } from "@/lib/store";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { canAccessMealsOperations } from "@/lib/permissions";
import { buildShiftCsv, computeZoneMealStatus } from "@/lib/domain";
import { ZONES } from "@/lib/seed";
import { PastiTabs } from "@/components/pasti/PastiTabs";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function RiepilogoPage() {
  const user = useCurrentUser();
  const shifts = useAlveareStore((s) => s.shifts);
  const mealRequests = useAlveareStore((s) => s.mealRequests);
  const mealAssignments = useAlveareStore((s) => s.mealAssignments);
  const mealDeliveries = useAlveareStore((s) => s.mealDeliveries);

  const [shiftId, setShiftId] = useState(shifts[shifts.length - 1]?.id ?? "");
  const shift = shifts.find((s) => s.id === shiftId) ?? shifts[shifts.length - 1];

  const canOperate = canAccessMealsOperations(
    { id: user.id, displayName: user.name, verification: "verified", organizationId: user.organizationId },
    user.role
  );

  const statuses = useMemo(() => {
    if (!shift) return [];
    const requests = mealRequests.filter((r) => r.shiftId === shift.id);
    const assignments = mealAssignments.filter((a) => a.shiftId === shift.id);
    const deliveries = mealDeliveries.filter((d) => d.shiftId === shift.id);
    return shift.zones.map((zoneId) =>
      computeZoneMealStatus(zoneId, requests, assignments, deliveries)
    );
  }, [shift, mealRequests, mealAssignments, mealDeliveries]);

  if (!canOperate) {
    return (
      <>
        <PastiTabs />
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <Card>
            <h1 className="mb-2 font-display text-xl font-bold text-ink">
              Riepilogo riservato alle associazioni
            </h1>
            <p className="text-sm text-warmgray">
              I dati operativi del turno sono visibili solo ai membri
              dell&apos;associazione per i propri turni (sezione 7.2). Passa a
              &quot;Volontario di squadra&quot; o &quot;Coordinatore&quot; per vederli.
            </p>
          </Card>
        </div>
      </>
    );
  }

  if (!shift) {
    return (
      <>
        <PastiTabs />
        <div className="mx-auto max-w-xl px-4 py-16 text-center text-warmgray">
          Nessun turno disponibile.
        </div>
      </>
    );
  }

  const totals = statuses.reduce(
    (acc, s) => ({
      requested: acc.requested + s.requested,
      assigned: acc.assigned + s.assigned,
      delivered: acc.delivered + s.delivered,
      stillNeeded: acc.stillNeeded + s.stillNeeded,
    }),
    { requested: 0, assigned: 0, delivered: 0, stillNeeded: 0 }
  );

  const zoneNames = Object.fromEntries(ZONES.map((z) => [z.id, z.name]));

  function downloadCsv() {
    if (!shift) return;
    const csv = buildShiftCsv(shift, statuses, zoneNames);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alveare-pasti-${shift.date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PastiTabs />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-ink">
              Riepilogo fine turno
            </h1>
            <p className="text-sm text-warmgray">Zone scoperte, doppioni evitati, avanzi.</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="focus-ring rounded-lg border border-line bg-card px-3 py-2 text-sm"
              value={shift.id}
              onChange={(e) => setShiftId(e.target.value)}
            >
              {shifts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.date} · {s.timeSlot}
                </option>
              ))}
            </select>
            <Button onClick={downloadCsv}>Esporta CSV</Button>
          </div>
        </div>

        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase text-warmgray">
                <th className="py-2">Zona</th>
                <th className="py-2 text-right">Richiesti</th>
                <th className="py-2 text-right">Assegnati</th>
                <th className="py-2 text-right">Consegnati</th>
                <th className="py-2 text-right">Ancora necessari</th>
              </tr>
            </thead>
            <tbody>
              {statuses.map((s) => (
                <tr key={s.zoneId} className="border-b border-line/60">
                  <td className="py-2 font-medium text-ink">{zoneNames[s.zoneId]}</td>
                  <td className="py-2 text-right">{s.requested}</td>
                  <td className="py-2 text-right">{s.assigned}</td>
                  <td className="py-2 text-right">{s.delivered}</td>
                  <td
                    className={`py-2 text-right font-bold ${
                      s.stillNeeded > 0 ? "text-honey-dark" : "text-teal"
                    }`}
                  >
                    {s.stillNeeded}
                  </td>
                </tr>
              ))}
              <tr className="font-display font-bold text-ink">
                <td className="py-2">Totale</td>
                <td className="py-2 text-right">{totals.requested}</td>
                <td className="py-2 text-right">{totals.assigned}</td>
                <td className="py-2 text-right">{totals.delivered}</td>
                <td className="py-2 text-right">{totals.stillNeeded}</td>
              </tr>
            </tbody>
          </table>
        </Card>

        <p className="mt-4 text-xs text-warmgray">
          I numeri sono richieste registrate dalle squadre, non un censimento
          delle persone (sezione 4.3). I dati di dettaglio del turno scadono
          con il turno stesso: restano solo gli aggregati per zona e data.
        </p>
      </div>
    </>
  );
}
