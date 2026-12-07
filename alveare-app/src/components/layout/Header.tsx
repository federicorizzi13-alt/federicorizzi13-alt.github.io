"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAlveareStore } from "@/lib/store";
import { canAccessCoordinatorArea } from "@/lib/permissions";
import { RoleSwitcher } from "./RoleSwitcher";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/adotta/mappa", label: "Adotta" },
  { href: "/pasti", label: "Pasti in rete" },
  { href: "/privacy", label: "Privacy" },
];

export function Header() {
  const pathname = usePathname();
  const role = useAlveareStore((s) => s.role);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="focus-ring flex items-center gap-2 font-display text-lg font-extrabold text-ink">
          <span aria-hidden>🐝</span> Alveare
        </Link>

        <nav aria-label="Navigazione principale" className="flex flex-wrap items-center gap-1 text-sm">
          {LINKS.map((link) => {
            const active = pathname === link.href || pathname?.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`focus-ring rounded-full px-3 py-1.5 font-medium transition-colors ${
                  active ? "bg-honey text-ink" : "text-warmgray hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {canAccessCoordinatorArea(role) && (
            <Link
              href="/coordinatore"
              className={`focus-ring rounded-full px-3 py-1.5 font-medium transition-colors ${
                pathname?.startsWith("/coordinatore")
                  ? "bg-honey text-ink"
                  : "text-warmgray hover:text-ink"
              }`}
            >
              Coordinatore
            </Link>
          )}
        </nav>

        <RoleSwitcher />
      </div>
    </header>
  );
}
