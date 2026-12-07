import { describe, expect, it } from "vitest";
import {
  addDays,
  applyOfferExpirations,
  buildShiftCsv,
  computeCitizenCounter,
  computeStreakWeeks,
  computeZoneMealStatus,
  formatPublicCount,
  getActiveShift,
  MEETING_POINT_VALIDITY_DAYS,
} from "./domain";
import type { Adoption, Need, Offer, Person, Shift } from "./types";

describe("applyOfferExpirations [NON NEGOZIABILE sezione 3.2]", () => {
  const need: Need = {
    id: "need-1",
    personId: "person-1",
    label: "Guanti",
    category: "vestiti",
    status: "agreed",
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  it("lascia intatta un'offerta accettata entro i 7 giorni", () => {
    const acceptedAt = "2026-01-01T00:00:00.000Z";
    const offer: Offer = {
      id: "offer-1",
      needId: need.id,
      offererId: "user-1",
      offererName: "Sara",
      status: "accepted",
      acceptedAt,
      expiresAt: addDays(acceptedAt, MEETING_POINT_VALIDITY_DAYS),
    };
    const now = new Date("2026-01-05T00:00:00.000Z");
    const result = applyOfferExpirations([offer], [need], now);
    expect(result.changed).toBe(false);
    expect(result.offers[0].status).toBe("accepted");
  });

  it("fa scadere l'offerta dopo 7 giorni e riapre la necessità", () => {
    const acceptedAt = "2026-01-01T00:00:00.000Z";
    const offer: Offer = {
      id: "offer-1",
      needId: need.id,
      offererId: "user-1",
      offererName: "Sara",
      status: "accepted",
      acceptedAt,
      expiresAt: addDays(acceptedAt, MEETING_POINT_VALIDITY_DAYS),
    };
    const now = new Date("2026-01-09T00:00:00.000Z"); // 8 giorni dopo
    const result = applyOfferExpirations([offer], [need], now);
    expect(result.changed).toBe(true);
    expect(result.offers[0].status).toBe("expired");
    expect(result.needs[0].status).toBe("open");
  });

  it("non tocca le offerte ancora in attesa (pending)", () => {
    const offer: Offer = {
      id: "offer-1",
      needId: need.id,
      offererId: "user-1",
      offererName: "Sara",
      status: "pending",
    };
    const result = applyOfferExpirations([offer], [need], new Date("2026-02-01"));
    expect(result.changed).toBe(false);
  });
});

describe("computeZoneMealStatus (sezione 4.2/4.3)", () => {
  it("replica i numeri d'esempio della tabella 4.2 per San Salvario", () => {
    const status = computeZoneMealStatus(
      "san-salvario",
      [{ id: "r1", shiftId: "s1", zoneId: "san-salvario", quantity: 9, kind: "effettiva", reportedBy: "u", createdAt: "" }],
      [
        {
          id: "a1",
          shiftId: "s1",
          zoneId: "san-salvario",
          team: "Squadra 1",
          quantity: 5,
          status: "assigned",
          createdAt: "2026-01-01T19:00:00.000Z",
        },
        {
          id: "a2",
          shiftId: "s1",
          zoneId: "san-salvario",
          team: "Squadra 2",
          quantity: 4,
          status: "delivered",
          createdAt: "2026-01-01T19:30:00.000Z",
        },
      ],
      []
    );
    expect(status.requested).toBe(9);
    expect(status.assigned).toBe(5);
    expect(status.delivered).toBe(4);
    expect(status.stillNeeded).toBe(5);
  });

  it("non lascia mai ancora-necessari negativo quando si consegna più del richiesto", () => {
    const status = computeZoneMealStatus(
      "centro",
      [{ id: "r1", shiftId: "s1", zoneId: "centro", quantity: 2, kind: "stima", reportedBy: "u", createdAt: "" }],
      [],
      [{ id: "d1", shiftId: "s1", zoneId: "centro", quantity: 5, createdAt: "2026-01-01" }]
    );
    expect(status.stillNeeded).toBe(0);
  });
});

describe("formatPublicCount (sezione 2 — mai esporre 1 o 2 in chiaro)", () => {
  it.each([
    [0, "0"],
    [1, "1–2"],
    [2, "1–2"],
    [3, "3"],
    [10, "10"],
  ])("formatta %i come %s", (n, expected) => {
    expect(formatPublicCount(n)).toBe(expected);
  });
});

describe("computeCitizenCounter", () => {
  it("conta solo le persone attive con almeno un'adozione attiva", () => {
    const people: Person[] = [
      {
        id: "p1",
        displayName: "A",
        isPseudonym: false,
        zoneId: "centro",
        areaHint: "",
        status: "active",
        createdBy: "u",
        meetingPoint: "",
        consent: { canAppear: true, canShowOnMap: true, canShowNeeds: true, canBeFollowedBy: true, collectedBy: "u", collectedAt: "" },
      },
      {
        id: "p2",
        displayName: "B",
        isPseudonym: false,
        zoneId: "centro",
        areaHint: "",
        status: "withdrawn",
        createdBy: "u",
        meetingPoint: "",
        consent: { canAppear: true, canShowOnMap: true, canShowNeeds: true, canBeFollowedBy: true, collectedBy: "u", collectedAt: "" },
      },
    ];
    const adoptions: Adoption[] = [
      { id: "a1", personId: "p1", userId: "u1", userName: "U1", gesture: "g", frequency: "f", startDate: "", status: "active" },
      { id: "a2", personId: "p2", userId: "u2", userName: "U2", gesture: "g", frequency: "f", startDate: "", status: "active" },
    ];
    expect(computeCitizenCounter(people, adoptions)).toBe(1);
  });
});

describe("computeStreakWeeks", () => {
  it("conta 0 senza check-in", () => {
    expect(computeStreakWeeks([])).toBe(0);
  });

  it("conta le settimane consecutive più recenti", () => {
    const now = new Date("2026-03-15T12:00:00.000Z"); // mercoledì
    const checkins = [
      { id: "c1", adoptionId: "a1", date: "2026-03-14T00:00:00.000Z" }, // questa settimana
      { id: "c2", adoptionId: "a1", date: "2026-03-07T00:00:00.000Z" }, // settimana scorsa
      { id: "c3", adoptionId: "a1", date: "2026-02-01T00:00:00.000Z" }, // non consecutiva
    ];
    expect(computeStreakWeeks(checkins, now)).toBe(2);
  });
});

describe("getActiveShift", () => {
  it("preferisce l'ultimo turno aperto", () => {
    const shifts: Shift[] = [
      { id: "s1", organizationId: "o", date: "", timeSlot: "", zones: [], mealsAvailable: 0, status: "closed" },
      { id: "s2", organizationId: "o", date: "", timeSlot: "", zones: [], mealsAvailable: 0, status: "open" },
      { id: "s3", organizationId: "o", date: "", timeSlot: "", zones: [], mealsAvailable: 0, status: "open" },
    ];
    expect(getActiveShift(shifts)?.id).toBe("s3");
  });
});

describe("buildShiftCsv", () => {
  it("include intestazione e totali", () => {
    const shift: Shift = {
      id: "s1",
      organizationId: "o",
      date: "2026-01-01",
      timeSlot: "19:30",
      zones: ["centro"],
      mealsAvailable: 10,
      status: "open",
    };
    const csv = buildShiftCsv(
      shift,
      [{ zoneId: "centro", requested: 6, assigned: 0, delivered: 6, stillNeeded: 0 }],
      { centro: "Centro" }
    );
    expect(csv).toContain("quartiere,richiesti,assegnati,consegnati,ancora_necessari");
    expect(csv).toContain("Centro,6,0,6,0");
    expect(csv).toContain("Totale,6,0,6,0");
  });
});
