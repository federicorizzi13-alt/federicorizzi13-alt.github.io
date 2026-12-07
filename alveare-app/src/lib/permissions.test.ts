import { describe, expect, it } from "vitest";
import {
  canAccessCoordinatorArea,
  canAccessMealsOperations,
  canAdopt,
  canSeeMeetingPoint,
  canSeePersonDetails,
  isVerified,
} from "./permissions";
import type { DemoUser, Offer } from "./types";

describe("isVerified / canSeePersonDetails / canAdopt (sezione 2)", () => {
  it("il visitatore non è verificato e non può adottare né vedere schede", () => {
    expect(isVerified("visitor")).toBe(false);
    expect(canSeePersonDetails("visitor")).toBe(false);
    expect(canAdopt("visitor")).toBe(false);
  });

  it("il cittadino non verificato resta senza permessi operativi", () => {
    expect(isVerified("citizen")).toBe(false);
    expect(canAdopt("citizen")).toBe(false);
  });

  it("il cittadino verificato può adottare e vedere le schede", () => {
    expect(isVerified("citizen_verified")).toBe(true);
    expect(canSeePersonDetails("citizen_verified")).toBe(true);
    expect(canAdopt("citizen_verified")).toBe(true);
  });
});

describe("canSeeMeetingPoint [NON NEGOZIABILE sezione 3.3]", () => {
  const baseOffer: Offer = {
    id: "o1",
    needId: "n1",
    offererId: "user-sara",
    offererName: "Sara",
    status: "accepted",
  };

  it("chi segue la persona vede sempre il punto d'incontro", () => {
    expect(
      canSeeMeetingPoint({ role: "citizen_verified", userId: "user-giovanni", isFollower: true })
    ).toBe(true);
  });

  it("un donatore senza offerta accettata non vede il punto d'incontro", () => {
    expect(
      canSeeMeetingPoint({ role: "citizen_verified", userId: "user-sara", isFollower: false })
    ).toBe(false);
  });

  it("un donatore con offerta accettata e non scaduta vede il punto d'incontro", () => {
    const now = new Date("2026-01-03T00:00:00.000Z");
    const offer: Offer = {
      ...baseOffer,
      acceptedAt: "2026-01-01T00:00:00.000Z",
      expiresAt: "2026-01-08T00:00:00.000Z",
    };
    expect(
      canSeeMeetingPoint({
        role: "citizen_verified",
        userId: "user-sara",
        isFollower: false,
        acceptedOffer: offer,
        now,
      })
    ).toBe(true);
  });

  it("dopo la scadenza dei 7 giorni il donatore perde l'accesso", () => {
    const now = new Date("2026-01-10T00:00:00.000Z");
    const offer: Offer = {
      ...baseOffer,
      acceptedAt: "2026-01-01T00:00:00.000Z",
      expiresAt: "2026-01-08T00:00:00.000Z",
    };
    expect(
      canSeeMeetingPoint({
        role: "citizen_verified",
        userId: "user-sara",
        isFollower: false,
        acceptedOffer: offer,
        now,
      })
    ).toBe(false);
  });

  it("un utente non verificato non vede mai il punto d'incontro, anche se segue la persona", () => {
    expect(canSeeMeetingPoint({ role: "visitor", userId: "x", isFollower: true })).toBe(false);
  });
});

describe("canAccessMealsOperations / canAccessCoordinatorArea (sezione 7.2)", () => {
  const teamUser: DemoUser = {
    id: "u1",
    displayName: "Squadra",
    verification: "verified",
    organizationId: "org-leonardo",
    membershipRole: "team_volunteer",
  };

  it("un volontario di squadra senza associazione non accede ai dati operativi", () => {
    const noOrgUser: DemoUser = { ...teamUser, organizationId: undefined };
    expect(canAccessMealsOperations(noOrgUser, "team_volunteer")).toBe(false);
  });

  it("un volontario di squadra con associazione accede ai dati operativi", () => {
    expect(canAccessMealsOperations(teamUser, "team_volunteer")).toBe(true);
  });

  it("un cittadino verificato qualsiasi non accede ai dati operativi del Modulo 2", () => {
    expect(canAccessMealsOperations(teamUser, "citizen_verified")).toBe(false);
  });

  it("solo coordinatore e admin accedono all'area coordinatore", () => {
    expect(canAccessCoordinatorArea("coordinator")).toBe(true);
    expect(canAccessCoordinatorArea("admin")).toBe(true);
    expect(canAccessCoordinatorArea("team_volunteer")).toBe(false);
  });
});
