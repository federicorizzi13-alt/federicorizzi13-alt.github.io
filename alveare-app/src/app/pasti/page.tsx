"use client";

import { useMemo, useState } from "react";
import { useAlveareStore } from "@/lib/store";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { canAccessMealsOperations } from "@/lib/permissions";
import { getActiveShift, computeZoneMealStatus } from "@/lib/domain";
import { ZONES } from "@/lib/seed";
import { PastiTabs } from "@/components/pasti/PastiTabs";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function timeAgo(iso?: string) {
  if (!iso) return "—";
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return "proprio ora";
  if (minutes < 60) return `${minutes} min fa`;
  const hours = Math.round(minutes / 60);
  return `${hours} h fa`;
}

export default function PastiDashboardPage() {
  const user = useCurrentUser();
  const shifts = useAlveareStore((s) => s.shifts);
  const mealRequests = useAlveareStore((s) => s.mealRequests);
  const mealAssignments = useAlveareStore((s) => s.mealAssignments);
  const mealDeliveries = useAlveareStore((s) => s.mealDeliveries);
  const addMealRequest = useAlveareStore((s) => s.addMealRequest);
  const assignMeals = useAlveareStore((s) => s.assignMeals);
  const cancelAssignment = useAlveareStore((s) => s.cancelAssignment);
  const deliverAssignment = useAlveareStore((s) => s.deliverAssignment);

  const [teamDraft, setTeamDraft] = useState<Record<string, string>>({});
  const [qtyDraft, setQtyDraft] = useState<Record<string, number>>({});

  const shift = getActiveShift(shifts);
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

  if (!shift) {
    return (
      <>
        <PastiTabs />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-warmgray">
          Nessun turno attivo al momento. Un coordinatore può crearne uno in
          &quot;Gestione turni&quot;.
        </div>
      </>
    );
  }

  return (
    <>
      <PastiTabs />
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-ink">
              Turno di oggi — {shift.timeSlot}
            </h1>
            <p className="text-sm text-warmgray">
              {shift.date} · {shift.mealsAvailable} pasti disponibili per la serata
            </p>
          </div>
          {!canOperate && (
            <Badge tone="neutral">Vista pubblica — solo &quot;ancora necessari&quot;</Badge>
          )}
        </div>

        <div className="grid gap-4">
          {statuses.map((status) => {
            const zone = ZONES.find((z) => z.id === status.zoneId)!;
            const openAssignments = mealAssignments.filter(
              (a) => a.shiftId === shift.id && a.zoneId === status.zoneId && a.status === "assigned"
            );
            return (
              <Card key={status.zoneId}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">{zone.name}</h2>
                    <p className="text-xs text-warmgray">
                      Ultimo aggiornamento: {timeAgo(status.lastUpdate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-display text-3xl font-extrabold ${
                        status.stillNeeded > 0 ? "text-honey-dark" : "text-teal"
                      }`}
                    >
                      {status.stillNeeded}
                    </p>
                    <p className="text-xs text-warmgray">ancora necessari</p>
                  </div>
                </div>

                {canOperate && (
                  <>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-warmgray">
                      <div>
                        <p className="text-base font-bold text-ink">{status.requested}</p>
                        richiesti
                      </div>
                      <div>
                        <p className="text-base font-bold text-ink">{status.assigned}</p>
                        in arrivo
                      </div>
                      <div>
                        <p className="text-base font-bold text-ink">{status.delivered}</p>
                        consegnati
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Button
                        variant="ghost"
                        onClick={() => addMealRequest(shift.id, status.zoneId, 1, "effettiva")}
                      >
                        +1 richiesta
                      </Button>
                      <input
                        className="focus-ring w-16 rounded-lg border border-line px-2 py-2 text-sm"
                        type="number"
                        min={1}
                        placeholder="N."
                        value={qtyDraft[status.zoneId] ?? ""}
                        onChange={(e) =>
                          setQtyDraft((d) => ({ ...d, [status.zoneId]: Number(e.target.value) }))
                        }
                      />
                      <input
                        className="focus-ring min-w-[8rem] flex-1 rounded-lg border border-line px-2 py-2 text-sm"
                        placeholder="Nome squadra"
                        value={teamDraft[status.zoneId] ?? user.name}
                        onChange={(e) =>
                          setTeamDraft((d) => ({ ...d, [status.zoneId]: e.target.value }))
                        }
                      />
                      <Button
                        variant="secondary"
                        onClick={() => {
                          const qty = qtyDraft[status.zoneId] || 1;
                          const team = teamDraft[status.zoneId] || user.name;
                          assignMeals(shift.id, status.zoneId, qty, team);
                          setQtyDraft((d) => ({ ...d, [status.zoneId]: 0 }));
                        }}
                      >
                        Li porto io
                      </Button>
                    </div>

                    {openAssignments.length > 0 && (
                      <ul className="mt-3 space-y-1">
                        {openAssignments.map((a) => (
                          <li
                            key={a.id}
                            className="flex items-center justify-between rounded-lg bg-paper px-3 py-2 text-sm"
                          >
                            <span>
                              <strong>{a.team}</strong> porta {a.quantity} past
                              {a.quantity === 1 ? "o" : "i"} — in arrivo
                            </span>
                            <span className="flex gap-2">
                              <Button onClick={() => deliverAssignment(a.id)}>
                                Consegnati {a.quantity}
                              </Button>
                              <Button variant="ghost" onClick={() => cancelAssignment(a.id)}>
                                Annulla
                              </Button>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
