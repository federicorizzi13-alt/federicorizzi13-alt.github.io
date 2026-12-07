"use client";

import { useAlveareStore } from "@/lib/store";
import { ROLE_LABELS } from "@/lib/permissions";
import { ROLE_DEMO_USER, ROLE_ORDER } from "@/lib/demoRoles";
import type { DemoRole } from "@/lib/types";

/**
 * Selettore di ruolo per testare i permessi (sezione 7.2) senza un vero
 * sistema di login. Visibile in ogni pagina: è deliberatamente etichettato
 * come "modalità demo" per non lasciare dubbi che sia autenticazione reale.
 */
export function RoleSwitcher() {
  const role = useAlveareStore((s) => s.role);
  const setRole = useAlveareStore((s) => s.setRole);

  return (
    <label className="flex items-center gap-2 text-xs text-warmgray">
      <span className="hidden sm:inline">Modalità demo:</span>
      <select
        aria-label="Modalità demo:"
        className="focus-ring cursor-pointer rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-honey-dark"
        value={role}
        onChange={(e) => {
          const next = e.target.value as DemoRole;
          setRole(next, ROLE_DEMO_USER[next]);
        }}
      >
        {ROLE_ORDER.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABELS[r]}
          </option>
        ))}
      </select>
    </label>
  );
}
