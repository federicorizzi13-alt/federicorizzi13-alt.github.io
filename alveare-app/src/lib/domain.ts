/**
 * Logica di dominio pura (nessun accesso a localStorage/DOM), così da poterla
 * testare con Vitest indipendentemente dallo store. Vedi sezioni 3, 4 e 7.
 */
import type {
  Adoption,
  AdoptionCheckin,
  MealAssignment,
  MealDelivery,
  MealRequest,
  Need,
  Offer,
  Person,
  Shift,
  ZoneMealStatus,
} from "./types";

export const MEETING_POINT_VALIDITY_DAYS = 7;

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function isExpired(expiresAt: string | undefined, now: Date = new Date()): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() <= now.getTime();
}

/**
 * Applica la regola [NON NEGOZIABILE] della sezione 3.2: se l'incontro non
 * avviene entro 7 giorni dall'accettazione, l'offerta scade e la necessità
 * torna "aperta". Ritorna nuovi array (immutabile) solo se c'è stato un cambiamento.
 */
export function applyOfferExpirations(
  offers: Offer[],
  needs: Need[],
  now: Date = new Date()
): { offers: Offer[]; needs: Need[]; changed: boolean } {
  let changed = false;
  const expiredNeedIds = new Set<string>();

  const nextOffers = offers.map((o) => {
    if (o.status === "accepted" && isExpired(o.expiresAt, now)) {
      changed = true;
      expiredNeedIds.add(o.needId);
      return { ...o, status: "expired" as const };
    }
    return o;
  });

  if (!changed) return { offers, needs, changed: false };

  const nextNeeds = needs.map((n) =>
    expiredNeedIds.has(n.id) && n.status === "agreed" ? { ...n, status: "open" as const } : n
  );

  return { offers: nextOffers, needs: nextNeeds, changed: true };
}

export function computeZoneMealStatus(
  zoneId: string,
  requests: MealRequest[],
  assignments: MealAssignment[],
  deliveries: MealDelivery[]
): ZoneMealStatus {
  const requested = requests
    .filter((r) => r.zoneId === zoneId)
    .reduce((sum, r) => sum + r.quantity, 0);

  const assigned = assignments
    .filter((a) => a.zoneId === zoneId && a.status === "assigned")
    .reduce((sum, a) => sum + a.quantity, 0);

  const deliveredFromAssignments = assignments
    .filter((a) => a.zoneId === zoneId && a.status === "delivered")
    .reduce((sum, a) => sum + a.quantity, 0);

  const deliveredFromLog = deliveries
    .filter((d) => d.zoneId === zoneId)
    .reduce((sum, d) => sum + d.quantity, 0);

  const delivered = deliveredFromAssignments + deliveredFromLog;

  const timestamps = [
    ...assignments.filter((a) => a.zoneId === zoneId).map((a) => a.createdAt),
    ...deliveries.filter((d) => d.zoneId === zoneId).map((d) => d.createdAt),
  ].sort();

  return {
    zoneId,
    requested,
    assigned,
    delivered,
    stillNeeded: Math.max(0, requested - delivered),
    lastUpdate: timestamps.length > 0 ? timestamps[timestamps.length - 1] : undefined,
  };
}

/** Contatore cittadino aggregato (sezione 3.5): quante persone hanno almeno un'adozione attiva. */
export function computeCitizenCounter(people: Person[], adoptions: Adoption[]): number {
  const activePersonIds = new Set(
    adoptions.filter((a) => a.status === "active").map((a) => a.personId)
  );
  return people.filter((p) => p.status === "active" && activePersonIds.has(p.id)).length;
}

/**
 * Mostra 1 e 2 come "1–2" (sezione 2, vista visitatore) per non rendere
 * riconoscibile una situazione molto piccola.
 */
export function formatPublicCount(n: number): string {
  if (n <= 0) return "0";
  if (n <= 2) return "1–2";
  return String(n);
}

/** Turno attivo: il primo aperto, altrimenti il più recente in elenco (sezione 4.1). */
export function getActiveShift(shifts: Shift[]): Shift | undefined {
  const openShifts = shifts.filter((s) => s.status === "open");
  if (openShifts.length > 0) return openShifts[openShifts.length - 1];
  return shifts[shifts.length - 1];
}

/** Esporta il riepilogo di un turno in CSV (sezione 4.4). */
export function buildShiftCsv(
  shift: Shift,
  statuses: ZoneMealStatus[],
  zoneNames: Record<string, string>
): string {
  const header = "quartiere,richiesti,assegnati,consegnati,ancora_necessari,ultimo_aggiornamento";
  const rows = statuses.map((s) =>
    [
      zoneNames[s.zoneId] ?? s.zoneId,
      s.requested,
      s.assigned,
      s.delivered,
      s.stillNeeded,
      s.lastUpdate ?? "",
    ].join(",")
  );
  const totals = statuses.reduce(
    (acc, s) => ({
      requested: acc.requested + s.requested,
      assigned: acc.assigned + s.assigned,
      delivered: acc.delivered + s.delivered,
      stillNeeded: acc.stillNeeded + s.stillNeeded,
    }),
    { requested: 0, assigned: 0, delivered: 0, stillNeeded: 0 }
  );
  const totalRow = `Totale,${totals.requested},${totals.assigned},${totals.delivered},${totals.stillNeeded},`;
  return [
    `Turno,${shift.date} ${shift.timeSlot}`,
    header,
    ...rows,
    totalRow,
  ].join("\n");
}

/** Badge di costanza: settimane consecutive con almeno un check-in (sezione 3.5). */
export function computeStreakWeeks(checkins: AdoptionCheckin[], now: Date = new Date()): number {
  if (checkins.length === 0) return 0;
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const weeksWithCheckin = new Set(
    checkins.map((c) => Math.floor(new Date(c.date).getTime() / weekMs))
  );
  const currentWeek = Math.floor(now.getTime() / weekMs);
  let streak = 0;
  let week = currentWeek;
  // La settimana corrente può non avere ancora un check-in: si parte da quella
  // più recente con almeno un gesto registrato.
  if (!weeksWithCheckin.has(week)) week -= 1;
  while (weeksWithCheckin.has(week)) {
    streak += 1;
    week -= 1;
  }
  return streak;
}
