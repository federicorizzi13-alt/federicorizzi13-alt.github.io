import Link from "next/link";
import { CitizenCounter } from "@/components/home/CitizenCounter";
import { Card } from "@/components/ui/Card";

export default function HomePage() {
  return (
    <div className="relative mx-auto max-w-5xl overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-[-10%] h-72 w-72 rounded-full bg-honey/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-20 left-[-10%] h-72 w-72 rounded-full bg-teal/15 blur-3xl"
      />

      <div className="animate-rise relative mb-12 text-center">
        <p className="mb-2 font-display text-sm uppercase tracking-widest text-teal">
          Progetto Alveare — Torino
        </p>
        <h1 className="mx-auto max-w-2xl font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Mappare i bisogni, non le persone.
          <br />
          Coordinare la cura, non il controllo.
        </h1>
      </div>

      <div className="relative mb-10 grid gap-6 sm:grid-cols-2">
        <Link href="/adotta/mappa" className="animate-rise-1 focus-ring group block">
          <Card className="card-hover h-full border-honey/60 bg-gradient-to-br from-honey/15 to-transparent">
            <p className="mb-2 text-3xl transition-transform duration-300 group-hover:scale-110" aria-hidden>
              🤝
            </p>
            <h2 className="mb-2 flex items-center gap-1 font-display text-xl font-bold text-ink">
              Adotta un senza dimora
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </h2>
            <p className="text-sm text-warmgray">
              Conosci una persona in strada e impegnati con un piccolo gesto
              ricorrente. Rendi visibili le sue necessità reali, che chiunque
              verificato può portare di persona.
            </p>
          </Card>
        </Link>

        <Link href="/pasti" className="animate-rise-2 focus-ring group block">
          <Card className="card-hover h-full border-teal/40 bg-gradient-to-br from-teal/10 to-transparent">
            <p className="mb-2 text-3xl transition-transform duration-300 group-hover:scale-110" aria-hidden>
              🍲
            </p>
            <h2 className="mb-2 flex items-center gap-1 font-display text-xl font-bold text-ink">
              Pasti in rete
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </h2>
            <p className="text-sm text-warmgray">
              Per squadre e associazioni che già distribuiscono pasti: vedi in
              tempo reale quanti pasti servono ancora in ogni zona e chi li
              sta portando.
            </p>
          </Card>
        </Link>
      </div>

      <div className="relative flex flex-col items-center gap-3 text-center">
        <CitizenCounter />
        <Link href="/privacy" className="focus-ring text-sm font-medium text-teal underline-offset-2 hover:underline">
          Come proteggiamo le persone →
        </Link>
      </div>

      <div className="relative mx-auto mt-14 max-w-2xl rounded-2xl border border-line bg-card/60 p-4 text-center text-xs text-warmgray">
        Questa è una versione dimostrativa (Fase A dell&apos;MVP) con dati
        interamente inventati. Nessun dato reale di persone senza dimora
        viene mostrato: vedi la pagina Privacy.
      </div>
    </div>
  );
}
