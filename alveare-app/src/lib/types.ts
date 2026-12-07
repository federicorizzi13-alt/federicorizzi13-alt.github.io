/**
 * Modello dati — vedi sezione 6 della specifica.
 * Nomi in inglese nel codice, etichette in italiano nell'interfaccia.
 * Questo è un MVP "Fase A" con dati inventati: lo store mock (src/lib/store.ts)
 * implementa questi stessi tipi così che il passaggio a Supabase (sezione 9)
 * richieda di sostituire solo il livello di accesso ai dati, non i modelli.
 */

export type VerificationStatus = "none" | "pending" | "verified" | "revoked";

/** Ruolo demo per testare i permessi (sezione 2). Non è un vero sistema di auth. */
export type DemoRole =
  | "visitor"
  | "citizen"
  | "citizen_verified"
  | "team_volunteer"
  | "coordinator"
  | "admin";

export interface ZoneDef {
  id: string;
  code: string;
  name: string;
  /** posizione nella griglia esagonale (sezione 8) */
  col: number;
  row: number;
}

export interface Organization {
  id: string;
  name: string;
  zones: string[];
  hours: string;
  contact: string;
}

export interface DemoUser {
  id: string;
  displayName: string;
  verification: VerificationStatus;
  organizationId?: string;
  membershipRole?: "team_volunteer" | "coordinator";
}

export type NeedCategory =
  | "vestiti"
  | "dormire"
  | "igiene"
  | "cibo"
  | "documenti"
  | "altro";

export type NeedStatus = "open" | "offered" | "agreed" | "delivered" | "cancelled";

export interface ConsentRecord {
  canAppear: boolean;
  canShowOnMap: boolean;
  canShowNeeds: boolean;
  canBeFollowedBy: boolean;
  collectedBy: string;
  collectedAt: string;
  revokedAt?: string;
}

export interface Need {
  id: string;
  personId: string;
  label: string;
  category: NeedCategory;
  detail?: string;
  status: NeedStatus;
  createdAt: string;
}

export interface Offer {
  id: string;
  needId: string;
  offererId: string;
  offererName: string;
  status: "pending" | "accepted" | "declined" | "delivered" | "expired";
  acceptedBy?: string;
  acceptedAt?: string;
  /** acceptedAt + 7 giorni, applicata anche lato logica di dominio */
  expiresAt?: string;
  deliveredAt?: string;
}

export interface MeetingPointGrant {
  offerId: string;
  userId: string;
  text: string;
  expiresAt: string;
}

export interface Adoption {
  id: string;
  personId: string;
  userId: string;
  userName: string;
  gesture: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  status: "active" | "paused" | "ended";
  groupId?: string;
}

export interface AdoptionCheckin {
  id: string;
  adoptionId: string;
  date: string;
  note?: string;
}

export interface Person {
  id: string;
  displayName: string;
  isPseudonym: boolean;
  zoneId: string;
  areaHint: string;
  note?: string;
  status: "active" | "withdrawn";
  createdBy: string;
  consent: ConsentRecord;
  meetingPoint: string;
}

export type ShiftStatus = "planned" | "open" | "closed";

export interface Shift {
  id: string;
  organizationId: string;
  date: string;
  timeSlot: string;
  zones: string[];
  mealsAvailable: number;
  status: ShiftStatus;
}

export interface MealRequest {
  id: string;
  shiftId: string;
  zoneId: string;
  quantity: number;
  kind: "effettiva" | "stima";
  reportedBy: string;
  createdAt: string;
}

export interface MealAssignment {
  id: string;
  shiftId: string;
  zoneId: string;
  team: string;
  quantity: number;
  status: "assigned" | "delivered" | "cancelled";
  createdAt: string;
}

export interface MealDelivery {
  id: string;
  shiftId: string;
  zoneId: string;
  quantity: number;
  note?: string;
  createdAt: string;
}

export interface ZoneMealStatus {
  zoneId: string;
  requested: number;
  assigned: number;
  delivered: number;
  stillNeeded: number;
  lastUpdate?: string;
}

export interface Report {
  id: string;
  subject: string;
  reason: string;
  status: "open" | "handled";
  handledBy?: string;
  createdAt: string;
}

export interface VerificationStep {
  id: string;
  userId: string;
  type: "documento" | "colloquio" | "formazione" | "codice_condotta";
  verifiedBy: string;
  date: string;
}
