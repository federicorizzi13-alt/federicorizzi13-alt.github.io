import type {
  Adoption,
  DemoUser,
  MealRequest,
  MealAssignment,
  Need,
  Organization,
  Person,
  Shift,
  ZoneDef,
} from "./types";

/**
 * Dati interamente inventati per l'MVP (sezione 11 della specifica).
 * Non usare mai nomi di persone reali. Nessun dato reale finché non è
 * fatta la DPIA (sezione 7.4).
 */

// Disposizione approssimativa a griglia esagonale, pensata solo per il
// layout (sezione 8): non rappresenta coordinate geografiche reali.
export const ZONES: ZoneDef[] = [
  { id: "borgo-vittoria", code: "BV", name: "Borgo Vittoria", col: 1, row: 0 },
  { id: "barriera-milano", code: "BM", name: "Barriera di Milano", col: 3, row: 0 },
  { id: "regio-parco", code: "RP", name: "Regio Parco", col: 5, row: 0 },
  { id: "parella", code: "PA", name: "Parella", col: 0, row: 1 },
  { id: "aurora", code: "AU", name: "Aurora", col: 2, row: 1 },
  { id: "vanchiglia", code: "VA", name: "Vanchiglia", col: 4, row: 1 },
  { id: "pozzo-strada", code: "PS", name: "Pozzo Strada", col: 0, row: 2 },
  { id: "cit-turin", code: "CT", name: "Cit Turin", col: 1, row: 2 },
  { id: "centro", code: "CE", name: "Centro", col: 2, row: 2 },
  { id: "san-donato", code: "SD", name: "San Donato", col: 1, row: 3 },
  { id: "santa-rita", code: "SR", name: "Santa Rita", col: 0, row: 4 },
  { id: "crocetta", code: "CR", name: "Crocetta", col: 2, row: 3 },
  { id: "san-salvario", code: "SS", name: "San Salvario", col: 3, row: 2 },
  { id: "nizza-millefonti", code: "NM", name: "Nizza Millefonti", col: 3, row: 3 },
  { id: "lingotto", code: "LI", name: "Lingotto", col: 4, row: 4 },
];

export const ORGANIZATIONS: Organization[] = [
  {
    id: "org-leonardo",
    name: "Leonardo",
    zones: ["vanchiglia", "san-salvario", "aurora", "centro"],
    hours: "19:00–21:30, tutte le sere",
    contact: "leonardo@esempio.it",
  },
];

export const DEMO_USERS: DemoUser[] = [
  { id: "user-sara", displayName: "Sara", verification: "verified" },
  { id: "user-giovanni", displayName: "Giovanni", verification: "verified" },
  { id: "user-visitatore", displayName: "Visitatore", verification: "none" },
  { id: "user-cittadino", displayName: "Marco (non verificato)", verification: "none" },
  { id: "user-admin", displayName: "Amministratrice piattaforma", verification: "verified" },
  {
    id: "user-coord-leonardo",
    displayName: "Coordinatore Leonardo",
    verification: "verified",
    organizationId: "org-leonardo",
    membershipRole: "coordinator",
  },
  {
    id: "user-squadra-1",
    displayName: "Squadra Pasti 1",
    verification: "verified",
    organizationId: "org-leonardo",
    membershipRole: "team_volunteer",
  },
];

const nowIso = () => new Date().toISOString();
const daysAgoIso = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
};

interface SeedPersonInput {
  id: string;
  displayName: string;
  isPseudonym?: boolean;
  zoneId: string;
  areaHint: string;
  meetingPoint: string;
  adoptions: Array<{
    id: string;
    userId: string;
    userName: string;
    gesture: string;
    frequency: string;
    startDate: string;
  }>;
  needs: Array<{
    id: string;
    label: string;
    category: Need["category"];
    detail?: string;
    status?: Need["status"];
  }>;
}

const seedPeopleInput: SeedPersonInput[] = [
  {
    id: "person-ludovico",
    displayName: "Ludovico",
    zoneId: "aurora",
    areaHint: "Zona Porta Palazzo, lato mercato",
    meetingPoint: "Portici di corso Regina, dopo le 18",
    adoptions: [
      {
        id: "adopt-ludovico-giovanni",
        userId: "user-giovanni",
        userName: "Giovanni",
        gesture: "Termos di tè caldo",
        frequency: "Ogni giovedì sera",
        startDate: daysAgoIso(56),
      },
    ],
    needs: [
      { id: "need-ludovico-guanti", label: "Guanti di lana (L)", category: "vestiti" },
      { id: "need-ludovico-calzini", label: "Calzini pesanti (43)", category: "vestiti" },
    ],
  },
  {
    id: "person-teresa",
    displayName: "Teresa",
    zoneId: "centro",
    areaHint: "Zona via Po, sotto i portici",
    meetingPoint: "Sotto i portici di via Po, davanti alla libreria",
    adoptions: [
      {
        id: "adopt-teresa-sara",
        userId: "user-sara",
        userName: "Sara",
        gesture: "Colazione e due chiacchiere",
        frequency: "Ogni sabato",
        startDate: daysAgoIso(70),
      },
      {
        id: "adopt-teresa-marco",
        userId: "user-marco",
        userName: "Marco",
        gesture: "Ricarica telefono e appuntamenti",
        frequency: "Ogni due settimane",
        startDate: daysAgoIso(40),
      },
    ],
    needs: [
      {
        id: "need-teresa-sacco",
        label: "Sacco a pelo invernale",
        category: "dormire",
        status: "agreed",
      },
      { id: "need-teresa-assorbenti", label: "Assorbenti", category: "igiene" },
    ],
  },
  {
    id: "person-maestro",
    displayName: "Il Maestro",
    isPseudonym: true,
    zoneId: "san-salvario",
    areaHint: "Zona stazione Porta Nuova",
    meetingPoint: "Panchina davanti all'ingresso laterale della stazione",
    adoptions: [
      {
        id: "adopt-maestro-chiara",
        userId: "user-chiara",
        userName: "Chiara",
        gesture: "Libri e giornale",
        frequency: "Ogni lunedì",
        startDate: daysAgoIso(30),
      },
    ],
    needs: [
      { id: "need-maestro-occhiali", label: "Occhiali da lettura +2,0", category: "altro" },
      { id: "need-maestro-scarpe", label: "Scarpe invernali (43)", category: "vestiti" },
    ],
  },
  {
    id: "person-samir",
    displayName: "Samir",
    zoneId: "barriera-milano",
    areaHint: "Zona piazza Foroni",
    meetingPoint: "Angolo piazza Foroni, lato farmacia",
    adoptions: [
      {
        id: "adopt-samir-luca",
        userId: "user-luca",
        userName: "Luca",
        gesture: "Pasto caldo",
        frequency: "Ogni martedì sera",
        startDate: daysAgoIso(21),
      },
    ],
    needs: [
      {
        id: "need-samir-giacca",
        label: "Giacca impermeabile",
        category: "vestiti",
        status: "delivered",
      },
      {
        id: "need-samir-anagrafe",
        label: "Accompagnamento all'anagrafe",
        category: "documenti",
      },
    ],
  },
  {
    id: "person-nadia",
    displayName: "Nadia",
    zoneId: "san-donato",
    areaHint: "Zona piazza Statuto",
    meetingPoint: "Piazza Statuto, lato monumento",
    adoptions: [],
    needs: [
      { id: "need-nadia-coperta", label: "Coperta pesante", category: "dormire" },
      {
        id: "need-nadia-igiene",
        label: "Spazzolino e dentifricio",
        category: "igiene",
      },
    ],
  },
  {
    id: "person-aldo",
    displayName: "Aldo",
    zoneId: "vanchiglia",
    areaHint: "Zona lungo Po, verso i Murazzi",
    meetingPoint: "Lungo Po Antonelli, altezza ponte Regina Margherita",
    adoptions: [
      {
        id: "adopt-aldo-elena",
        userId: "user-elena",
        userName: "Elena",
        gesture: "Calze e biancheria",
        frequency: "Ogni 10 giorni",
        startDate: daysAgoIso(50),
      },
      {
        id: "adopt-aldo-ahmed",
        userId: "user-ahmed",
        userName: "Ahmed",
        gesture: "Termos di caffè",
        frequency: "Ogni domenica",
        startDate: daysAgoIso(14),
      },
    ],
    needs: [
      {
        id: "need-aldo-materassino",
        label: "Materassino isolante",
        category: "dormire",
      },
      {
        id: "need-aldo-powerbank",
        label: "Power bank",
        category: "altro",
        status: "agreed",
      },
    ],
  },
  {
    id: "person-pina",
    displayName: "Pina",
    isPseudonym: true,
    zoneId: "crocetta",
    areaHint: "Zona corso Vittorio",
    meetingPoint: "Corso Vittorio Emanuele II, davanti ai giardini",
    adoptions: [
      {
        id: "adopt-pina-marta",
        userId: "user-marta",
        userName: "Marta",
        gesture: "Spesa per il cane",
        frequency: "Ogni venerdì",
        startDate: daysAgoIso(63),
      },
    ],
    needs: [
      {
        id: "need-pina-crocchette",
        label: "Crocchette per cane piccolo",
        category: "altro",
      },
      { id: "need-pina-guanti", label: "Guanti di lana (S)", category: "vestiti" },
    ],
  },
  {
    id: "person-ugo",
    displayName: "Ugo",
    zoneId: "lingotto",
    areaHint: "Zona Lingotto, portici di via Nizza",
    meetingPoint: "Portici di via Nizza, altezza ex Lingotto",
    adoptions: [],
    needs: [
      { id: "need-ugo-cappello", label: "Cappello di lana", category: "vestiti" },
      { id: "need-ugo-pasto", label: "Un pasto caldo serale", category: "cibo" },
    ],
  },
];

export function buildSeedPeople(): Person[] {
  return seedPeopleInput.map((p) => ({
    id: p.id,
    displayName: p.displayName,
    isPseudonym: p.isPseudonym ?? false,
    zoneId: p.zoneId,
    areaHint: p.areaHint,
    status: "active",
    createdBy: p.adoptions[0]?.userId ?? "user-coord-leonardo",
    meetingPoint: p.meetingPoint,
    consent: {
      canAppear: true,
      canShowOnMap: true,
      canShowNeeds: true,
      canBeFollowedBy: true,
      collectedBy: p.adoptions[0]?.userName ?? "Coordinatore",
      collectedAt: daysAgoIso(80),
    },
  }));
}

export function buildSeedAdoptions(): Adoption[] {
  const list: Adoption[] = [];
  for (const p of seedPeopleInput) {
    for (const a of p.adoptions) {
      list.push({
        id: a.id,
        personId: p.id,
        userId: a.userId,
        userName: a.userName,
        gesture: a.gesture,
        frequency: a.frequency,
        startDate: a.startDate,
        status: "active",
      });
    }
  }
  return list;
}

export function buildSeedNeeds(): Need[] {
  const list: Need[] = [];
  for (const p of seedPeopleInput) {
    for (const n of p.needs) {
      list.push({
        id: n.id,
        personId: p.id,
        label: n.label,
        category: n.category,
        detail: n.detail,
        status: n.status ?? "open",
        createdAt: daysAgoIso(10),
      });
    }
  }
  return list;
}

export const SEED_SHIFT_ID = "shift-demo-oggi";

export function buildSeedShifts(): Shift[] {
  return [
    {
      id: SEED_SHIFT_ID,
      organizationId: "org-leonardo",
      date: new Date().toISOString().slice(0, 10),
      timeSlot: "19:30–21:00",
      zones: ["vanchiglia", "san-salvario", "aurora", "centro"],
      mealsAvailable: 30,
      status: "open",
    },
  ];
}

// Numeri d'esempio della tabella 4.2 della specifica.
const demoBoard: Record<string, { requested: number; assigned: number; delivered: number }> = {
  vanchiglia: { requested: 12, assigned: 0, delivered: 4 },
  "san-salvario": { requested: 9, assigned: 5, delivered: 4 },
  aurora: { requested: 10, assigned: 0, delivered: 7 },
  centro: { requested: 6, assigned: 0, delivered: 6 },
};

export function buildSeedMealRequests(): MealRequest[] {
  return Object.entries(demoBoard).map(([zoneId, v]) => ({
    id: `mreq-${zoneId}`,
    shiftId: SEED_SHIFT_ID,
    zoneId,
    quantity: v.requested,
    kind: "effettiva",
    reportedBy: "user-coord-leonardo",
    createdAt: daysAgoIso(0),
  }));
}

export function buildSeedMealAssignments(): MealAssignment[] {
  const list: MealAssignment[] = [];
  for (const [zoneId, v] of Object.entries(demoBoard)) {
    if (v.assigned > 0) {
      list.push({
        id: `masg-${zoneId}`,
        shiftId: SEED_SHIFT_ID,
        zoneId,
        team: "Squadra Pasti 1",
        quantity: v.assigned,
        status: "assigned",
        createdAt: nowIso(),
      });
    }
    if (v.delivered > 0) {
      list.push({
        id: `masg-delivered-${zoneId}`,
        shiftId: SEED_SHIFT_ID,
        zoneId,
        team: "Squadra Pasti 1",
        quantity: v.delivered,
        status: "delivered",
        createdAt: daysAgoIso(0),
      });
    }
  }
  return list;
}
