import Link from "next/link";
import { CitizenCounter } from "@/components/home/CitizenCounter";
import { Card } from "@/components/ui/Card";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-12 text-center">
        <p className="mb-2 font-display text-sm uppercase tracking-widest text-teal">
          Progetto Alveare — Torino
        </p>
        <h1 className="mx-auto max-w-2xl font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Mappare i bisogni, non le persone.
          <br />
          Coordinare la cura, non il controllo.
        </h1>
      </div>

      <div className="mb-10 grid gap-6 sm:grid-cols-2">
        <Link href="/adotta/mappa" className="focus-ring group block">
          <Card className="h-full border-honey/60 bg-gradient-to-br from-honey/15 to-transparent transition-transform group-hover:-translate-y-1">
            <p className="mb-2 text-3xl" aria-hidden>
              🤝
            </p>
            <h2 className="mb-2 font-display text-xl font-bold text-ink">
              Adotta un senza dimora
            </h2>
            <p className="text-sm text-warmgray">
              Conosci una persona in strada e impegnati con un piccolo gesto
              ricorrente. Rendi visibili le sue necessità reali, che chiunque
              verificato può portare di persona.
            </p>
          </Card>
        </Link>

        <Link href="/pasti" className="focus-ring group block">
          <Card className="h-full border-teal/40 bg-gradient-to-br from-teal/10 to-transparent transition-transform group-hover:-translate-y-1">
            <p className="mb-2 text-3xl" aria-hidden>
              🍲
            </p>
            <h2 className="mb-2 font-display text-xl font-bold text-ink">
              Pasti in rete
            </h2>
            <p className="text-sm text-warmgray">
              Per squadre e associazioni che già distribuiscono pasti: vedi in
              tempo reale quanti pasti servono ancora in ogni zona e chi li
              sta portando.
            </p>
          </Card>
        </Link>
      </div>

      <div className="flex flex-col items-center gap-3 text-center">
        <CitizenCounter />
        <Link href="/privacy" className="focus-ring text-sm font-medium text-teal underline">
          Come proteggiamo le persone →
        </Link>
      </div>

      <div className="mx-auto mt-14 max-w-2xl rounded-2xl border border-line bg-card/60 p-4 text-center text-xs text-warmgray">
        Questa è una versione dimostrativa (Fase A dell&apos;MVP) con dati
        interamente inventati. Nessun dato reale di persone senza dimora
        viene mostrato: vedi la pagina Privacy.
      </div>
    </div>
  );
}
