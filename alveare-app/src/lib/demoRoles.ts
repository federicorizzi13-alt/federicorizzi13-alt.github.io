import type { DemoRole } from "./types";

/**
 * Collega ogni ruolo demo (sezione 2) a uno degli utenti inventati del seed
 * (sezione 11), per poter testare rapidamente i permessi dal selettore di
 * ruolo. Non è un sistema di autenticazione reale.
 */
export const ROLE_DEMO_USER: Record<DemoRole, string> = {
  visitor: "user-visitatore",
  citizen: "user-cittadino",
  citizen_verified: "user-sara",
  team_volunteer: "user-squadra-1",
  coordinator: "user-coord-leonardo",
  admin: "user-admin",
};

export const ROLE_ORDER: DemoRole[] = [
  "visitor",
  "citizen",
  "citizen_verified",
  "team_volunteer",
  "coordinator",
  "admin",
];
