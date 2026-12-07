/**
 * Chi vede cosa (sezione 7.2). In Fase A questi controlli vivono solo nel
 * frontend perché non c'è ancora un database reale: prima di usare dati
 * veri vanno riapplicati lato server (Row Level Security o equivalente),
 * come richiesto dalla sezione 7.1 — "Permessi applicati lato database,
 * mai solo nel frontend".
 */
import type { DemoRole, DemoUser, Offer } from "./types";

export function isVerified(role: DemoRole): boolean {
  return role === "citizen_verified" || role === "team_volunteer" || role === "coordinator" || role === "admin";
}

export function canSeePersonDetails(role: DemoRole): boolean {
  return isVerified(role);
}

export function canAdopt(role: DemoRole): boolean {
  return isVerified(role);
}

export function canOfferHelp(role: DemoRole): boolean {
  return isVerified(role);
}

/**
 * Il punto d'incontro è visibile solo a chi segue la persona, oppure a chi
 * ha un'offerta accettata e non scaduta per quella persona (sezione 3.3, 7.2).
 */
export function canSeeMeetingPoint(params: {
  role: DemoRole;
  userId: string;
  isFollower: boolean;
  acceptedOffer?: Offer;
  now?: Date;
}): boolean {
  const { role, isFollower, acceptedOffer, now = new Date() } = params;
  if (!isVerified(role)) return false;
  if (isFollower) return true;
  if (!acceptedOffer || acceptedOffer.status !== "accepted" || !acceptedOffer.expiresAt) {
    return false;
  }
  return new Date(acceptedOffer.expiresAt).getTime() > now.getTime();
}

export function canAccessCoordinatorArea(role: DemoRole): boolean {
  return role === "coordinator" || role === "admin";
}

export function canAccessMealsOperations(user: DemoUser | undefined, role: DemoRole): boolean {
  if (role === "admin") return true;
  if (role !== "team_volunteer" && role !== "coordinator") return false;
  return Boolean(user?.organizationId);
}

export function canManageShifts(role: DemoRole): boolean {
  return role === "coordinator" || role === "admin";
}

export const ROLE_LABELS: Record<DemoRole, string> = {
  visitor: "Visitatore",
  citizen: "Cittadino registrato (non verificato)",
  citizen_verified: "Cittadino verificato",
  team_volunteer: "Volontario di squadra",
  coordinator: "Coordinatore / referente",
  admin: "Amministratore",
};
