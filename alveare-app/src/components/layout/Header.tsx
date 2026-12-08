"use client";

import { useEffect, useState } from "react";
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

function NavLinks({ onNavigate, stacked = false }: { onNavigate?: () => void; stacked?: boolean }) {
  const pathname = usePathname();
  const role = useAlveareStore((s) => s.role);

  return (
    <nav
      aria-label="Navigazione principale"
      className={stacked ? "flex flex-col gap-1 text-sm" : "flex flex-wrap items-center gap-1 text-sm"}
    >
      {LINKS.map((link) => {
        const active = pathname === link.href || pathname?.startsWith(link.href + "/");
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`nav-link focus-ring rounded-full px-3 py-1.5 font-medium transition-colors ${
              stacked ? "text-left" : ""
            } ${active ? "bg-honey text-ink" : "text-warmgray hover:text-ink"}`}
          >
            {link.label}
          </Link>
        );
      })}
      {canAccessCoordinatorArea(role) && (
        <Link
          href="/coordinatore"
          onClick={onNavigate}
          className={`nav-link focus-ring rounded-full px-3 py-1.5 font-medium transition-colors ${
            stacked ? "text-left" : ""
          } ${pathname?.startsWith("/coordinatore") ? "bg-honey text-ink" : "text-warmgray hover:text-ink"}`}
        >
          Coordinatore
        </Link>
      )}
    </nav>
  );
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={`header-shadow sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur ${
        scrolled ? "shadow-md" : "shadow-none"
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="focus-ring group flex items-center gap-2 font-display text-lg font-extrabold text-ink"
        >
          <span aria-hidden className="inline-block transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
            🐝
          </span>
          Alveare
        </Link>

        <div className="hidden items-center gap-3 sm:flex">
          <NavLinks />
          <RoleSwitcher />
        </div>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Chiudi il menu" : "Apri il menu"}
          onClick={() => setMenuOpen((v) => !v)}
          className="focus-ring flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-full border border-line bg-card sm:hidden"
        >
          <span
            aria-hidden
            className={`block h-0.5 w-4 bg-ink transition-transform duration-200 ${menuOpen ? "translate-y-2 rotate-45" : ""}`}
          />
          <span
            aria-hidden
            className={`block h-0.5 w-4 bg-ink transition-opacity duration-200 ${menuOpen ? "opacity-0" : ""}`}
          />
          <span
            aria-hidden
            className={`block h-0.5 w-4 bg-ink transition-transform duration-200 ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`}
          />
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`overflow-hidden transition-[max-height,opacity] duration-300 sm:hidden ${
          menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col gap-4 border-t border-line px-4 py-4">
          <NavLinks stacked onNavigate={() => setMenuOpen(false)} />
          <RoleSwitcher />
        </div>
      </div>
    </header>
  );
}
