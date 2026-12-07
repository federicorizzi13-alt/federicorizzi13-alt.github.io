"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/adotta/mappa", label: "Mappa" },
  { href: "/adotta/necessita", label: "Necessità" },
  { href: "/adotta/mie-adozioni", label: "Le mie adozioni" },
  { href: "/adotta/nuova", label: "+ Nuova adozione" },
];

export function AdottaTabs() {
  const pathname = usePathname();
  return (
    <div className="mx-auto max-w-5xl px-4 pt-6">
      <nav aria-label="Sezioni del modulo Adotta" className="flex gap-1 overflow-x-auto pb-2 text-sm">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`focus-ring whitespace-nowrap rounded-full px-3 py-1.5 font-medium ${
                active ? "bg-ink text-paper" : "bg-card text-warmgray hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
