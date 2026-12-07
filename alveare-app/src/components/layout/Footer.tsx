import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-card">
      <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-warmgray">
        <p className="mb-3 font-display text-base font-semibold text-ink">
          Contatti utili e numeri di emergenza
        </p>
        <ul className="mb-6 grid gap-1 sm:grid-cols-2">
          <li>Emergenza sanitaria: <strong className="text-ink">112</strong></li>
          <li>Unità di strada Città di Torino: numero verde del servizio</li>
          <li>Caritas Torino: centro d&apos;ascolto</li>
          <li>Segnalazione comportamenti scorretti: scrivi al tuo coordinatore</li>
        </ul>
        <p className="mb-2">
          I volontari non sostituiscono i servizi sociali e sanitari. In caso di
          bisogno urgente di salute o sicurezza, rivolgiti sempre ai servizi
          competenti.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/privacy" className="focus-ring underline">
            Come proteggiamo le persone
          </Link>
          <span>Progetto Alveare — MVP con dati inventati, Torino</span>
        </div>
      </div>
    </footer>
  );
}
