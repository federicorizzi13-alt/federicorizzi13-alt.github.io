# Alveare — app (Fase A, MVP con dati inventati)

Web app del Progetto Alveare: adozioni di quartiere (Modulo 1) e pasti in
rete tra associazioni (Modulo 2) a Torino. Questa è la **Fase A** della
roadmap (sezione 10 della specifica): un MVP con **dati interamente
inventati**, pensato per validare flussi e permessi prima di qualunque dato
reale (che richiede una DPIA — sezione 7.4).

## Stack e scelte di questa fase

- **Next.js 16 (App Router) + TypeScript + Tailwind CSS v4**, esportato come
  sito statico (`output: "export"`) e pubblicato su GitHub Pages sotto
  `/alveare/` (vedi `next.config.ts`).
- **Nessun backend reale ancora.** Al posto di Supabase (previsto per la
  Fase B, sezione 9) c'è uno **store Zustand** (`src/lib/store.ts`) con
  persistenza in `localStorage`, popolato con i dati di seed della sezione
  11. La logica di dominio (scadenza a 7 giorni dei punti d'incontro,
  calcolo "ancora necessari", badge di costanza, export CSV…) vive in
  funzioni pure testabili (`src/lib/domain.ts`), separate dallo store.
- **Nessun login reale.** Un selettore "Modalità demo" in alto a destra
  permette di cambiare ruolo (visitatore, cittadino, verificato, volontario
  di squadra, coordinatore, admin) per testare i permessi della sezione 7.2.
  I permessi sono applicati solo nel frontend: **prima di dati reali vanno
  riapplicati lato database** (Row Level Security o equivalente), come
  richiesto dalla sezione 7.1.
- **Funzionamento offline “gratuito”**: poiché in questa fase non c'è alcuna
  chiamata di rete per le mutazioni (tutto vive in `localStorage`), l'app
  resta utilizzabile senza connessione. Una coda di sincronizzazione vera
  (sezione 4.4) servirà solo quando ci sarà un backend remoto.

## Comandi

```bash
npm run dev          # sviluppo, http://localhost:3000/alveare/
npm run build         # export statico in out/
npm test              # unit test di dominio/permessi (Vitest)
npm run e2e            # build + le due storie E2E (Playwright)
npm run lint           # ESLint
```

## Pubblicazione su GitHub Pages

Il sito del repository (`federicorizzi13-alt.github.io`) serve i file dalla
radice del branch principale. Per questo l'export statico di questa app
viene copiato in `/alveare/` alla radice del repo (cartella sorella di
`alveare-app/`, che contiene solo il codice sorgente e non viene servita):

```bash
cd alveare-app
npm run build
rm -rf ../alveare
cp -r out ../alveare
```

Il workflow `.github/workflows/alveare-build.yml` rifà questo passaggio in
automatico a ogni push che tocca `alveare-app/`.

## Cosa manca per la Fase B (vedi sezione 10 della specifica)

- Backend reale (Supabase/Postgres + Auth + Realtime + Row Level Security)
  al posto dello store mock, con permessi applicati lato database.
- DPIA, informative, titolarità del trattamento (sezione 7.4) prima di
  qualunque dato reale.
- Accessibilità WCAG AA verificata con test di usabilità reali.
- Notifiche email/Web Push per offerte da confermare e scadenze.
- Coda offline vera per le mutazioni, una volta introdotto un backend remoto.
