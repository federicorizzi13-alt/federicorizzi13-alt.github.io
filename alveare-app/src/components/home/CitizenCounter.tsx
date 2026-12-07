"use client";

import { useAlveareStore } from "@/lib/store";
import { computeCitizenCounter } from "@/lib/domain";

export function CitizenCounter() {
  const people = useAlveareStore((s) => s.people);
  const adoptions = useAlveareStore((s) => s.adoptions);
  const count = computeCitizenCounter(people, adoptions);

  return (
    <p className="text-sm text-warmgray">
      Quest&apos;inverno{" "}
      <strong className="font-display text-base text-teal">{count}</strong>{" "}
      {count === 1 ? "persona ha" : "persone hanno"} qualcuno che passa ogni
      settimana.
    </p>
  );
}
