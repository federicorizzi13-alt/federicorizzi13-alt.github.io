"use client";

import { useAlveareStore } from "./store";

export function useCurrentUser() {
  const currentUserId = useAlveareStore((s) => s.currentUserId);
  const users = useAlveareStore((s) => s.users);
  const role = useAlveareStore((s) => s.role);
  const user = users.find((u) => u.id === currentUserId);
  return {
    id: currentUserId,
    name: user?.displayName ?? "Utente",
    role,
    organizationId: user?.organizationId,
  };
}
