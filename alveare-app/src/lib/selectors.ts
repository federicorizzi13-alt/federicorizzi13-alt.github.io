import type { Adoption, Need, Offer, Person } from "./types";

/** Solo le persone con consenso attivo e non ritirato (sezione 7.3). */
export function visiblePeople(people: Person[]): Person[] {
  return people.filter((p) => p.status === "active" && p.consent.canAppear);
}

export function peopleInZone(people: Person[], zoneId: string): Person[] {
  return visiblePeople(people).filter((p) => p.zoneId === zoneId);
}

export function activeAdoptionsFor(adoptions: Adoption[], personId: string): Adoption[] {
  return adoptions.filter((a) => a.personId === personId && a.status === "active");
}

export function needsFor(needs: Need[], personId: string): Need[] {
  return needs.filter((n) => n.personId === personId);
}

export function openNeedsFor(needs: Need[], personId: string): Need[] {
  return needsFor(needs, personId).filter((n) => n.status === "open");
}

export function offersForNeed(offers: Offer[], needId: string): Offer[] {
  return offers.filter((o) => o.needId === needId);
}

export function pendingOffersForNeed(offers: Offer[], needId: string): Offer[] {
  return offersForNeed(offers, needId).filter((o) => o.status === "pending");
}

export function acceptedOfferForNeed(offers: Offer[], needId: string): Offer | undefined {
  return offersForNeed(offers, needId).find((o) => o.status === "accepted");
}

export function isPersonFollowedBy(adoptions: Adoption[], personId: string, userId: string): boolean {
  return adoptions.some(
    (a) => a.personId === personId && a.userId === userId && a.status !== "ended"
  );
}

export const NEED_CATEGORY_LABELS: Record<Need["category"], string> = {
  vestiti: "Vestiti",
  dormire: "Per dormire",
  igiene: "Igiene",
  cibo: "Cibo",
  documenti: "Documenti",
  altro: "Altro",
};

export const NEED_STATUS_LABELS: Record<Need["status"], string> = {
  open: "Aperta",
  offered: "Offerta in attesa",
  agreed: "In arrivo",
  delivered: "Consegnata",
  cancelled: "Annullata",
};
