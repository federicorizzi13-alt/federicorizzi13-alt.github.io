"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Adoption,
  AdoptionCheckin,
  DemoRole,
  DemoUser,
  MealAssignment,
  MealDelivery,
  MealRequest,
  Need,
  NeedCategory,
  Offer,
  Person,
  Report,
  Shift,
  VerificationStep,
} from "./types";
import {
  DEMO_USERS,
  ORGANIZATIONS,
  SEED_SHIFT_ID,
  buildSeedAdoptions,
  buildSeedMealAssignments,
  buildSeedMealRequests,
  buildSeedNeeds,
  buildSeedPeople,
  buildSeedShifts,
} from "./seed";
import { addDays, applyOfferExpirations, MEETING_POINT_VALIDITY_DAYS } from "./domain";

const nowIso = () => new Date().toISOString();
const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

interface AlveareState {
  hasHydrated: boolean;
  role: DemoRole;
  currentUserId: string;

  users: DemoUser[];
  people: Person[];
  adoptions: Adoption[];
  checkins: AdoptionCheckin[];
  needs: Need[];
  offers: Offer[];
  reports: Report[];
  verifications: VerificationStep[];

  shifts: Shift[];
  mealRequests: MealRequest[];
  mealAssignments: MealAssignment[];
  mealDeliveries: MealDelivery[];

  setHasHydrated: (v: boolean) => void;
  setRole: (role: DemoRole, userId?: string) => void;
  resetDemoData: () => void;
  tickExpirations: () => void;

  createPerson: (input: {
    displayName: string;
    isPseudonym: boolean;
    zoneId: string;
    areaHint: string;
    meetingPoint: string;
    note?: string;
    createdByUserId: string;
    createdByName: string;
    gesture: string;
    frequency: string;
    needs: Array<{ label: string; category: NeedCategory; detail?: string }>;
    consent: {
      canAppear: boolean;
      canShowOnMap: boolean;
      canShowNeeds: boolean;
      canBeFollowedBy: boolean;
    };
  }) => string;

  addAdoption: (input: {
    personId: string;
    userId: string;
    userName: string;
    gesture: string;
    frequency: string;
  }) => void;
  pauseAdoption: (adoptionId: string) => void;
  resumeAdoption: (adoptionId: string) => void;
  endAdoption: (adoptionId: string) => void;
  weeklyCheckin: (adoptionId: string, note?: string) => void;
  withdrawConsent: (personId: string) => void;

  addNeed: (personId: string, input: { label: string; category: NeedCategory; detail?: string }) => void;
  offerHelp: (needId: string, offererId: string, offererName: string) => void;
  respondToOffer: (offerId: string, accept: boolean) => void;
  confirmDelivery: (offerId: string) => void;

  fileReport: (subject: string, reason: string) => void;
  handleReport: (reportId: string) => void;

  addVerificationStep: (
    userId: string,
    type: VerificationStep["type"],
    verifiedBy: string
  ) => void;
  setUserVerification: (userId: string, status: DemoUser["verification"]) => void;

  createShift: (input: Omit<Shift, "id" | "status">) => string;
  closeShift: (shiftId: string) => void;
  addMealRequest: (shiftId: string, zoneId: string, quantity: number, kind: MealRequest["kind"]) => void;
  assignMeals: (shiftId: string, zoneId: string, quantity: number, team: string) => void;
  cancelAssignment: (assignmentId: string) => void;
  deliverAssignment: (assignmentId: string, quantity?: number) => void;
  recordExtraDelivery: (shiftId: string, zoneId: string, quantity: number, note?: string) => void;
}

const initialPeople = buildSeedPeople();
const initialAdoptions = buildSeedAdoptions();
const initialNeeds = buildSeedNeeds();
const initialShifts = buildSeedShifts();
const initialMealRequests = buildSeedMealRequests();
const initialMealAssignments = buildSeedMealAssignments();

export const useAlveareStore = create<AlveareState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      role: "visitor",
      currentUserId: "user-visitatore",

      users: DEMO_USERS,
      people: initialPeople,
      adoptions: initialAdoptions,
      checkins: [],
      needs: initialNeeds,
      offers: [],
      reports: [],
      verifications: [],

      shifts: initialShifts,
      mealRequests: initialMealRequests,
      mealAssignments: initialMealAssignments,
      mealDeliveries: [],

      setHasHydrated: (v) => set({ hasHydrated: v }),

      setRole: (role, userId) =>
        set({
          role,
          currentUserId: userId ?? get().currentUserId,
        }),

      resetDemoData: () =>
        set({
          people: buildSeedPeople(),
          adoptions: buildSeedAdoptions(),
          checkins: [],
          needs: buildSeedNeeds(),
          offers: [],
          reports: [],
          verifications: [],
          shifts: buildSeedShifts(),
          mealRequests: buildSeedMealRequests(),
          mealAssignments: buildSeedMealAssignments(),
          mealDeliveries: [],
          users: DEMO_USERS,
          role: "visitor",
          currentUserId: "user-visitatore",
        }),

      tickExpirations: () => {
        const { offers, needs } = get();
        const result = applyOfferExpirations(offers, needs, new Date());
        if (result.changed) {
          set({ offers: result.offers, needs: result.needs });
        }
      },

      createPerson: (input) => {
        const personId = makeId("person");
        const person: Person = {
          id: personId,
          displayName: input.displayName,
          isPseudonym: input.isPseudonym,
          zoneId: input.zoneId,
          areaHint: input.areaHint,
          note: input.note,
          status: "active",
          createdBy: input.createdByUserId,
          meetingPoint: input.meetingPoint,
          consent: {
            canAppear: input.consent.canAppear,
            canShowOnMap: input.consent.canShowOnMap,
            canShowNeeds: input.consent.canShowNeeds,
            canBeFollowedBy: input.consent.canBeFollowedBy,
            collectedBy: input.createdByName,
            collectedAt: nowIso(),
          },
        };
        const adoption: Adoption = {
          id: makeId("adopt"),
          personId,
          userId: input.createdByUserId,
          userName: input.createdByName,
          gesture: input.gesture,
          frequency: input.frequency,
          startDate: nowIso(),
          status: "active",
        };
        const needs: Need[] = input.needs
          .filter((n) => n.label.trim().length > 0)
          .map((n) => ({
            id: makeId("need"),
            personId,
            label: n.label,
            category: n.category,
            detail: n.detail,
            status: "open",
            createdAt: nowIso(),
          }));

        set((s) => ({
          people: [...s.people, person],
          adoptions: [...s.adoptions, adoption],
          needs: [...s.needs, ...needs],
        }));
        return personId;
      },

      addAdoption: (input) =>
        set((s) => ({
          adoptions: [
            ...s.adoptions,
            {
              id: makeId("adopt"),
              personId: input.personId,
              userId: input.userId,
              userName: input.userName,
              gesture: input.gesture,
              frequency: input.frequency,
              startDate: nowIso(),
              status: "active",
            },
          ],
        })),

      pauseAdoption: (adoptionId) =>
        set((s) => ({
          adoptions: s.adoptions.map((a) =>
            a.id === adoptionId ? { ...a, status: "paused" } : a
          ),
        })),

      resumeAdoption: (adoptionId) =>
        set((s) => ({
          adoptions: s.adoptions.map((a) =>
            a.id === adoptionId ? { ...a, status: "active" } : a
          ),
        })),

      endAdoption: (adoptionId) =>
        set((s) => ({
          adoptions: s.adoptions.map((a) =>
            a.id === adoptionId ? { ...a, status: "ended", endDate: nowIso() } : a
          ),
        })),

      weeklyCheckin: (adoptionId, note) =>
        set((s) => ({
          checkins: [
            ...s.checkins,
            { id: makeId("checkin"), adoptionId, date: nowIso(), note },
          ],
        })),

      withdrawConsent: (personId) =>
        set((s) => ({
          people: s.people.map((p) =>
            p.id === personId
              ? {
                  ...p,
                  status: "withdrawn",
                  consent: { ...p.consent, revokedAt: nowIso() },
                }
              : p
          ),
        })),

      addNeed: (personId, input) =>
        set((s) => ({
          needs: [
            ...s.needs,
            {
              id: makeId("need"),
              personId,
              label: input.label,
              category: input.category,
              detail: input.detail,
              status: "open",
              createdAt: nowIso(),
            },
          ],
        })),

      offerHelp: (needId, offererId, offererName) =>
        set((s) => ({
          offers: [
            ...s.offers,
            {
              id: makeId("offer"),
              needId,
              offererId,
              offererName,
              status: "pending",
            },
          ],
          needs: s.needs.map((n) => (n.id === needId ? { ...n, status: "offered" } : n)),
        })),

      respondToOffer: (offerId, accept) =>
        set((s) => {
          const offer = s.offers.find((o) => o.id === offerId);
          if (!offer) return {};
          const acceptedAt = nowIso();
          const expiresAt = accept ? addDays(acceptedAt, MEETING_POINT_VALIDITY_DAYS) : undefined;
          return {
            offers: s.offers.map((o) =>
              o.id === offerId
                ? {
                    ...o,
                    status: accept ? "accepted" : "declined",
                    acceptedAt: accept ? acceptedAt : undefined,
                    expiresAt,
                  }
                : o
            ),
            needs: s.needs.map((n) =>
              n.id === offer.needId
                ? { ...n, status: accept ? "agreed" : "open" }
                : n
            ),
          };
        }),

      confirmDelivery: (offerId) =>
        set((s) => {
          const offer = s.offers.find((o) => o.id === offerId);
          if (!offer) return {};
          return {
            offers: s.offers.map((o) =>
              o.id === offerId ? { ...o, status: "delivered", deliveredAt: nowIso() } : o
            ),
            needs: s.needs.map((n) =>
              n.id === offer.needId ? { ...n, status: "delivered" } : n
            ),
          };
        }),

      fileReport: (subject, reason) =>
        set((s) => ({
          reports: [
            ...s.reports,
            { id: makeId("report"), subject, reason, status: "open", createdAt: nowIso() },
          ],
        })),

      handleReport: (reportId) =>
        set((s) => ({
          reports: s.reports.map((r) =>
            r.id === reportId ? { ...r, status: "handled" } : r
          ),
        })),

      addVerificationStep: (userId, type, verifiedBy) =>
        set((s) => ({
          verifications: [
            ...s.verifications,
            { id: makeId("verif"), userId, type, verifiedBy, date: nowIso() },
          ],
        })),

      setUserVerification: (userId, status) =>
        set((s) => ({
          users: s.users.map((u) => (u.id === userId ? { ...u, verification: status } : u)),
        })),

      createShift: (input) => {
        const id = makeId("shift");
        set((s) => ({
          shifts: [...s.shifts, { ...input, id, status: "open" }],
        }));
        return id;
      },

      closeShift: (shiftId) =>
        set((s) => ({
          shifts: s.shifts.map((sh) => (sh.id === shiftId ? { ...sh, status: "closed" } : sh)),
        })),

      addMealRequest: (shiftId, zoneId, quantity, kind) =>
        set((s) => ({
          mealRequests: [
            ...s.mealRequests,
            {
              id: makeId("mreq"),
              shiftId,
              zoneId,
              quantity,
              kind,
              reportedBy: get().currentUserId,
              createdAt: nowIso(),
            },
          ],
        })),

      assignMeals: (shiftId, zoneId, quantity, team) =>
        set((s) => ({
          mealAssignments: [
            ...s.mealAssignments,
            {
              id: makeId("masg"),
              shiftId,
              zoneId,
              team,
              quantity,
              status: "assigned",
              createdAt: nowIso(),
            },
          ],
        })),

      cancelAssignment: (assignmentId) =>
        set((s) => ({
          mealAssignments: s.mealAssignments.map((a) =>
            a.id === assignmentId ? { ...a, status: "cancelled" } : a
          ),
        })),

      deliverAssignment: (assignmentId, quantity) =>
        set((s) => ({
          mealAssignments: s.mealAssignments.map((a) =>
            a.id === assignmentId
              ? { ...a, status: "delivered", quantity: quantity ?? a.quantity }
              : a
          ),
        })),

      recordExtraDelivery: (shiftId, zoneId, quantity, note) =>
        set((s) => ({
          mealDeliveries: [
            ...s.mealDeliveries,
            { id: makeId("mdel"), shiftId, zoneId, quantity, note, createdAt: nowIso() },
          ],
        })),
    }),
    {
      name: "alveare-mvp-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => {
        const { hasHydrated, ...rest } = s;
        void hasHydrated;
        return rest;
      },
    }
  )
);

export const DEMO_ORGANIZATIONS = ORGANIZATIONS;
export const DEFAULT_SHIFT_ID = SEED_SHIFT_ID;
