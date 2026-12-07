import { Card } from "@/components/ui/Card";

const RULES = [
  {
    title: "Quartiere, non posizione",
    text: "Sulla mappa vedi solo il quartiere, mai coordinate GPS o il luogo esatto dove una persona si trova o dorme.",
  },
  {
    title: "Il punto d'incontro si sblocca",
    text: "Chi offre un aiuto non vede subito dove trovare la persona: lo riceve solo dopo la conferma di chi la segue, ed è valido 7 giorni.",
  },
  {
    title: "Nome o soprannome, a scelta della persona",
    text: "La persona decide se comparire, con quale nome o soprannome, e può ritirare il consenso quando vuole.",
  },
  {
    title: "Nessuna foto",
    text: "Nelle schede non ci sono immagini, descrizioni fisiche né luoghi di pernottamento.",
  },
  {
    title: "Due livelli di accesso",
    text: "Chi visita il sito senza account vede solo numeri aggregati per quartiere. Solo chi è verificato vede nomi, necessità e può adottare.",
  },
  {
    title: "Verifica dei volontari",
    text: "Per diventare verificato un volontario passa documento d'identità, colloquio, formazione e codice di condotta, registrati da un coordinatore.",
  },
  {
    title: "Consenso sempre revocabile",
    text: "La persona (tramite chi la segue o un referente) può ritirare il consenso in ogni momento: la scheda sparisce subito da tutte le viste.",
  },
  {
    title: "Niente dati sensibili",
    text: "Non raccogliamo dati sanitari, legali o religiosi. I campi di testo libero ricordano di non scrivere dettagli personali o sanitari.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-2 font-display text-3xl font-extrabold text-ink">
        Come proteggiamo le persone
      </h1>
      <p className="mb-8 text-sm text-warmgray">
        Anche un soprannome, se legato a un luogo preciso, può rendere
        riconoscibile una persona. Per questo Alveare non unisce mai il nome
        alla posizione esatta. La pseudonimizzazione non equivale ad
        anonimizzazione: il GDPR si applica sempre.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {RULES.map((rule, i) => (
          <Card key={rule.title}>
            <p className="mb-1 text-xs font-semibold text-honey-dark">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h2 className="mb-1 font-display text-base font-bold text-ink">
              {rule.title}
            </h2>
            <p className="text-sm text-warmgray">{rule.text}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-8 border-teal/40 bg-teal/5">
        <h2 className="mb-2 font-display text-base font-bold text-ink">
          Fase attuale: solo dati inventati
        </h2>
        <p className="text-sm text-warmgray">
          Questa è la Fase A del progetto: un MVP con dati interamente
          inventati, costruito per testare flussi e permessi. Prima di
          usare dati reali di persone senza dimora, il progetto completerà
          una valutazione d&apos;impatto sulla protezione dei dati (DPIA, art. 35
          GDPR) con un responsabile della protezione dei dati e un esperto di
          privacy, oltre a definire titolarità del trattamento, basi
          giuridiche e informative.
        </p>
      </Card>
    </div>
  );
}
