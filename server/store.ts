import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AdminStats,
  AnalysisLog,
  CatalogVehicle,
  HistoryEntry,
  PlatformUser,
  SiteSettings,
} from '../src/types/car.ts';

interface DatabaseSchema {
  catalog: CatalogVehicle[];
  history: HistoryEntry[];
  logs: AnalysisLog[];
  users: PlatformUser[];
  settings: SiteSettings;
  adminPasscodeHash: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'car_ai_db.json');

const RUNTIME_SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const SEED_CATALOG: CatalogVehicle[] = [
  {
    id: 'mb-w213',
    brand: 'Mercedes-Benz',
    manufacturer: 'Mercedes-Benz Group AG',
    model: 'E-Class',
    generation: 'W213',
    years: '2016–2023',
    bodyTypes: ['Sedan', 'Estate (S213)', 'Coupe (C238)'],
    engines: ['2.0L Turbo I4 (M274/M264)', '3.0L Inline-6 Turbo (M256)', '4.0L BiTurbo V8 (M177)'],
    transmissions: ['9G-TRONIC 9-Speed Automatic'],
    drivetrains: ['RWD', '4MATIC AWD'],
    fuelTypes: ['Petrol', 'Diesel', 'Mild-Hybrid / PHEV'],
    faceliftNotes: 'Pre-facelift (2016–2019) features dual-eyebrow DRLs and wider upper grille; Facelift (2020–2023) introduces sharper triangular headlights and single-bar Panamericana/trapezoidal grille.',
    visualCues: [
      'Swept-back Multibeam LED headlights with twin or single DRL eyebrows',
      'Smooth shoulder crease flowing cleanly from front fender to taillight',
      'Star-in-grille Avantgarde/AMG Line or upright hood star Exclusive grille',
      'Two-piece horizontal crystal-effect LED taillights on facelift',
    ],
    overview: 'Fifth-generation E-Class built on the modular MRA platform, bridging classic executive sedan proportions with dual-screen Widescreen Cockpit architecture.',
    imageUrl: '/src/assets/images/hero_car_studio_1795805091110.jpg',
    popularityScore: 98,
  },
  {
    id: 'mb-w124',
    brand: 'Mercedes-Benz',
    manufacturer: 'Daimler-Benz AG',
    model: 'E-Class',
    generation: 'W124',
    years: '1984–1997',
    bodyTypes: ['Sedan', 'Estate (S124)', 'Coupe (C124)', 'Cabriolet (A124)'],
    engines: ['2.0L–2.3L I4 (M102)', '2.8L–3.2L I6 (M104)', '5.0L V8 (M119)', '2.0L–3.0L Diesel (OM601/602/603)'],
    transmissions: ['4-Speed / 5-Speed Automatic', '5-Speed Manual'],
    drivetrains: ['RWD', '4MATIC AWD'],
    fuelTypes: ['Petrol', 'Diesel'],
    faceliftNotes: 'Mopf 0 (1984–1989) narrow black side trim; Mopf 1 (1989–1993) Sacco-boards lower cladding; Mopf 2 (1993–1997) integrated body-color grille surround and clear front turn signals.',
    visualCues: [
      'Iconic rectangular fluted glass headlamps with amber or clear corner indicators',
      'Upright vertical chrome slatted radiator grille with standing hood star',
      'Signature Bruno Sacco lower body protective cladding panels',
      'Single-arm panoramic windshield wiper mechanism',
    ],
    overview: 'Engineered as one of the most durable executive platforms in automotive history, featuring multi-link rear suspension and unmistakable rectilinear proportions.',
    imageUrl: '/src/assets/images/sample_mercedes_w124_1795805091321.jpg',
    popularityScore: 95,
  },
  {
    id: 'mb-w210',
    brand: 'Mercedes-Benz',
    manufacturer: 'DaimlerChrysler AG',
    model: 'E-Class',
    generation: 'W210',
    years: '1995–2002',
    bodyTypes: ['Sedan', 'Estate (S210)'],
    engines: ['2.0L–2.3L I4', '2.8L–3.2L V6 (M112)', '4.3L–5.4L V8 (M113)', '2.2L–3.2L CDI Diesel'],
    transmissions: ['5-Speed 5G-TRONIC Automatic', '5-Speed / 6-Speed Manual'],
    drivetrains: ['RWD', '4MATIC AWD'],
    fuelTypes: ['Petrol', 'Diesel'],
    faceliftNotes: '1999 facelift lowered the nose angle, integrated turn signals into side mirrors, and modernized bumper skirts.',
    visualCues: [
      'Signature four-oval "bug-eye" twin round headlamps',
      'Sloped hood leading into a wider trapezoidal chrome grille',
      'Post-1999 models feature integrated side-mirror indicator repeaters',
    ],
    overview: 'Introduced Mercedes-Benz’s iconic quad-oval headlight era, replacing boxy lines with smoother aerodynamic bodywork.',
    popularityScore: 84,
  },
  {
    id: 'mb-w211',
    brand: 'Mercedes-Benz',
    manufacturer: 'Daimler AG',
    model: 'E-Class',
    generation: 'W211',
    years: '2002–2009',
    bodyTypes: ['Sedan', 'Estate (S211)'],
    engines: ['1.8L Kompressor I4', '3.0L–3.5L V6 (M272)', '5.0L–6.2L V8 (M113/M156)', '2.2L–3.0L CDI'],
    transmissions: ['5G-TRONIC', '7G-TRONIC 7-Speed Automatic'],
    drivetrains: ['RWD', '4MATIC AWD'],
    fuelTypes: ['Petrol', 'Diesel'],
    faceliftNotes: '2006 facelift added a sharply V-shaped front grille, louvered headlight tops, and arrow-shaped mirror LEDs.',
    visualCues: [
      'Angled elliptical twin headlamps swept cleanly into the fenders',
      'V-tapered radiator grille on 2006+ facelift models',
      'Clean fastback C-pillar roofline compared to W210',
    ],
    overview: 'Widely praised for balancing timeless sculpted elegance with modern V6/V8 powertrains and Airmatic suspension options.',
    popularityScore: 88,
  },
  {
    id: 'mb-w212',
    brand: 'Mercedes-Benz',
    manufacturer: 'Daimler AG',
    model: 'E-Class',
    generation: 'W212',
    years: '2009–2016',
    bodyTypes: ['Sedan', 'Estate (S212)'],
    engines: ['1.8L–2.0L Turbo I4', '3.0L–3.5L V6', '4.7L–5.5L BiTurbo V8'],
    transmissions: ['7G-TRONIC Plus 7-Speed Automatic'],
    drivetrains: ['RWD', '4MATIC AWD'],
    fuelTypes: ['Petrol', 'Diesel', 'Hybrid'],
    faceliftNotes: 'Pre-facelift (2009–2013) has distinct four angular headlamps and Ponton rear fender flare; Facelift (2013–2016) merges headlights into single sculpted units.',
    visualCues: [
      'Pre-facelift: four crisp geometric rhomboid headlights + hockey-stick bumper DRLs',
      'Pre-facelift: pronounced rear wheel-arch Ponton haunch crease',
      'Facelift: single-piece LED headlights with twin internal DRL loops',
    ],
    overview: 'Fourth-generation E-Class featuring taut angular bodywork and one of the most dramatic mid-cycle facelifts in Mercedes history.',
    popularityScore: 91,
  },
  {
    id: 'mb-w214',
    brand: 'Mercedes-Benz',
    manufacturer: 'Mercedes-Benz Group AG',
    model: 'E-Class',
    generation: 'W214',
    years: '2023–Present',
    bodyTypes: ['Sedan', 'Estate (S214)'],
    engines: ['2.0L Turbo Mild-Hybrid (M254)', '3.0L Inline-6 Mild-Hybrid (M256)', '2.0L PHEV'],
    transmissions: ['9G-TRONIC 9-Speed Automatic'],
    drivetrains: ['RWD', '4MATIC AWD'],
    fuelTypes: ['Mild-Hybrid Petrol', 'Mild-Hybrid Diesel', 'Plug-in Hybrid'],
    faceliftNotes: 'Current generation launch specification.',
    visualCues: [
      'Gloss-black EQ-inspired mask framing the radiator grille',
      'Wavy lower headlight edge recalling W210/W211 twin-lamp heritage',
      'Flush-mounted pop-out door handles',
      'Star-motif internal LED graphics inside the rear taillights',
    ],
    overview: 'Latest sixth-generation E-Class pairing classic three-box rear-drive proportions with illuminated grille framing and star-signature lighting.',
    popularityScore: 92,
  },
  {
    id: 'bmw-g30',
    brand: 'BMW',
    manufacturer: 'BMW AG',
    model: '5 Series',
    generation: 'G30',
    years: '2016–2023',
    bodyTypes: ['Sedan', 'Touring (G31)'],
    engines: ['2.0L Turbo I4 (B48)', '3.0L Turbo I6 (B58)', '4.4L Twin-Turbo V8 (N63/S63)'],
    transmissions: ['8-Speed ZF Steptronic Automatic'],
    drivetrains: ['RWD', 'xDrive AWD'],
    fuelTypes: ['Petrol', 'Diesel', 'Plug-in Hybrid'],
    faceliftNotes: 'Pre-LCI (2017–2020) has hexagonal halo DRLs; LCI Facelift (2020–2023) introduces sharper double L-shaped DRLs and wider joined kidney grille.',
    visualCues: [
      'Double kidney grille seamlessly touching headlight inner edges',
      'Iconic Hofmeister kink at the C-pillar with integrated fender air breather',
      'Pre-LCI hexagonal angel-eye DRLs vs LCI slim double-L LED blades',
      'L-shaped wraparound 3D LED taillights',
    ],
    overview: 'Seventh-generation 5 Series built on the CLAR carbon/aluminum-intensive architecture, revered for crisp steering balance and B58 inline-six refinement.',
    imageUrl: '/src/assets/images/sample_bmw_g30_1795805092035.jpg',
    popularityScore: 96,
  },
  {
    id: 'bmw-e39',
    brand: 'BMW',
    manufacturer: 'BMW AG',
    model: '5 Series',
    generation: 'E39',
    years: '1995–2003',
    bodyTypes: ['Sedan', 'Touring'],
    engines: ['2.0L–3.0L Inline-6 (M52/M54)', '3.5L–4.9L V8 (M62/S62)', '2.5L–3.0L Diesel'],
    transmissions: ['5-Speed / 6-Speed Manual', '5-Speed Steptronic Automatic'],
    drivetrains: ['RWD'],
    fuelTypes: ['Petrol', 'Diesel'],
    faceliftNotes: '2000 LCI introduced the legendary "Angel Eyes" corona-ring headlights, rounded fog lights, and body-color rub strips.',
    visualCues: [
      'Compact upright twin kidney grilles integrated into the hood opening',
      'Glass-covered quad round headlamps (with corona rings on 2001+ LCI)',
      'Clean balanced three-box silhouette with classic Hofmeister kink',
    ],
    overview: 'Benchmark fourth-generation 5 Series widely regarded as one of the finest sports sedans ever engineered.',
    popularityScore: 90,
  },
  {
    id: 'bmw-e60',
    brand: 'BMW',
    manufacturer: 'BMW AG',
    model: '5 Series',
    generation: 'E60',
    years: '2003–2010',
    bodyTypes: ['Sedan', 'Touring (E61)'],
    engines: ['2.0L–3.0L I6 (M54/N52/N54)', '4.0L–4.8L V8 (N62)', '5.0L V10 (S85 M5)'],
    transmissions: ['6-Speed Manual', '6-Speed Automatic', '7-Speed SMG III'],
    drivetrains: ['RWD', 'xDrive AWD'],
    fuelTypes: ['Petrol', 'Diesel'],
    faceliftNotes: '2007 LCI added clear LED light-bar rear lamps, revised lower bumper air dam, and redesigned crystal headlight internals.',
    visualCues: [
      'Chris Bangle flame-surfaced body creases',
      'Swept-back "eagle-eye" headlamps with distinctive amber/LED eyebrow strip',
      'Sharp upswept trunk lid profile',
    ],
    overview: 'Bold fifth-generation 5 Series featuring aluminum front chassis construction and the legendary high-revving S85 V10 M5 variant.',
    popularityScore: 89,
  },
  {
    id: 'bmw-f10',
    brand: 'BMW',
    manufacturer: 'BMW AG',
    model: '5 Series',
    generation: 'F10',
    years: '2010–2017',
    bodyTypes: ['Sedan', 'Touring (F11)'],
    engines: ['2.0L Turbo I4 (N20)', '3.0L I6 (N52/N55)', '4.4L Twin-Turbo V8 (N63/S63)'],
    transmissions: ['8-Speed ZF Automatic', '6-Speed Manual', '7-Speed M-DCT'],
    drivetrains: ['RWD', 'xDrive AWD'],
    fuelTypes: ['Petrol', 'Diesel', 'Hybrid'],
    faceliftNotes: '2013 LCI introduced flatter bottom corona rings, extra lower bumper chrome accents, and standard xenon/adaptive LED optics.',
    visualCues: [
      'Forward-leaning upright kidney grille separated slightly from headlights',
      'Deep sculpted hood lines converging toward the BMW roundel',
      'Strong horizontal shoulder line running directly through the door handles',
    ],
    overview: 'Sixth-generation 5 Series returning to classic, muscular proportions with an executive cabin layout.',
    popularityScore: 91,
  },
  {
    id: 'bmw-g60',
    brand: 'BMW',
    manufacturer: 'BMW AG',
    model: '5 Series',
    generation: 'G60',
    years: '2023–Present',
    bodyTypes: ['Sedan', 'Touring (G61)'],
    engines: ['2.0L Mild-Hybrid I4', '3.0L Mild-Hybrid I6', 'Dual-Motor EV (i5)'],
    transmissions: ['8-Speed Steptronic', 'Single-Speed EV'],
    drivetrains: ['RWD', 'xDrive AWD'],
    fuelTypes: ['Petrol', 'Diesel', 'Plug-in Hybrid', 'Electric'],
    faceliftNotes: 'Current eighth-generation release.',
    visualCues: [
      'Sharply angled vertical twin daytime-running LEDs',
      'Optional Iconic Glow illuminated octagonal kidney grille surround',
      'Flush door handles and embossed "5" numeral on the Hofmeister kink trim',
    ],
    overview: 'Eighth-generation 5 Series offering combustion, plug-in hybrid, and full-electric i5 powertrains on one unified platform.',
    popularityScore: 87,
  },
  {
    id: 'porsche-992',
    brand: 'Porsche',
    manufacturer: 'Dr. Ing. h.c. F. Porsche AG',
    model: '911',
    generation: '992',
    years: '2019–Present',
    bodyTypes: ['Coupe', 'Cabriolet', 'Targa'],
    engines: ['3.0L Twin-Turbo Flat-6', '3.7L/3.8L Twin-Turbo Flat-6 (Turbo)', '4.0L NA Flat-6 (GT3)'],
    transmissions: ['8-Speed PDK', '7-Speed / 6-Speed Manual'],
    drivetrains: ['RWD', 'AWD'],
    fuelTypes: ['Petrol', 'T-Hybrid (992.2 GTS)'],
    faceliftNotes: '992.1 (2019–2024) has bumper-mounted slim DRLs; 992.2 (2024+) integrates all lighting functions inside the main matrix headlamps and adds vertical active cooling slats.',
    visualCues: [
      'Recessed front trunk lid with straight horizontal leading edge (homage to classic G-series)',
      'Full-width continuous rear LED light bar across wide haunches',
      'Flush pop-out electronic door handles',
    ],
    overview: 'Eighth-generation Porsche 911 with universal wide-body fenders across Carrera and Turbo models.',
    imageUrl: '/src/assets/images/sample_porsche_992_1795805091487.jpg',
    popularityScore: 94,
  },
  {
    id: 'toyota-j300',
    brand: 'Toyota',
    manufacturer: 'Toyota Motor Corporation',
    model: 'Land Cruiser',
    generation: 'J300',
    years: '2021–Present',
    bodyTypes: ['5-Door SUV'],
    engines: ['3.5L Twin-Turbo V6 (V35A-FTS)', '3.3L Twin-Turbo V6 Diesel (F33A-FTV)', '4.0L V6'],
    transmissions: ['10-Speed Direct Shift Automatic'],
    drivetrains: ['Full-Time 4WD'],
    fuelTypes: ['Petrol', 'Diesel'],
    faceliftNotes: 'GR Sport trim features blacked-out mesh grille with bold "TOYOTA" lettering instead of chrome slats.',
    visualCues: [
      'Deeply sculpted central hood valley for forward trail visibility',
      'Massive horizontal chrome slatted grille (or TOYOTA wordmark on GR Sport)',
      'Square-edged wheel arches and sleeker L-shaped LED headlights',
    ],
    overview: 'TNGA-F body-on-frame flagship off-roader shedding 200 kg over the J200 while adopting twin-turbo V6 power.',
    imageUrl: '/src/assets/images/sample_toyota_lc300_1795805092147.jpg',
    popularityScore: 93,
  },
  {
    id: 'chevrolet-malibu-xl',
    brand: 'Chevrolet',
    manufacturer: 'General Motors',
    model: 'Malibu',
    generation: '9th Gen (XL)',
    years: '2016–2025',
    bodyTypes: ['Sedan'],
    engines: ['1.5L Turbo I4', '2.0L Turbo I4', '1.3L Turbo (Malibu XL)'],
    transmissions: ['6-Speed Automatic', '9-Speed Automatic', 'CVT'],
    drivetrains: ['FWD'],
    fuelTypes: ['Petrol'],
    faceliftNotes: '2019+ facelift enlarged the lower front grille opening and joined the dual-port grilles with a prominent chrome crossbar.',
    visualCues: [
      'Dual-port Chevrolet bowtie grille with sculpted fastback roofline',
      'Long sweeping body-side character line curving over rear wheel arch',
      'Dual-element LED taillights on Premier / Redline trims',
    ],
    overview: 'One of the most widely recognized midsize executive sedans across Uzbekistan and global markets, prized for spacious cabin proportions and turbocharged efficiency.',
    popularityScore: 90,
  },
];

const INITIAL_SETTINGS: SiteSettings = {
  maxUploadMb: 8,
  allowedFormats: ['image/jpeg', 'image/png', 'image/webp'],
  confidenceThreshold: 65,
  maintenanceMode: false,
  defaultLanguage: 'uz',
};

const INITIAL_USERS: PlatformUser[] = [
  {
    id: 'usr-admin-1',
    name: 'Lead Administrator',
    email: 'admin@car-ai.platform',
    role: 'admin',
    status: 'active',
    analysesCount: 42,
    lastActive: new Date().toISOString(),
  },
  {
    id: 'usr-analyst-1',
    name: 'Automotive Vision Specialist',
    email: 'vision@car-ai.platform',
    role: 'analyst',
    status: 'active',
    analysesCount: 19,
    lastActive: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  },
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadDb(): DatabaseSchema {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseSchema = {
      catalog: SEED_CATALOG,
      history: [],
      logs: [],
      users: INITIAL_USERS,
      settings: INITIAL_SETTINGS,
      adminPasscodeHash: null,
    };
    saveDb(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      catalog: Array.isArray(parsed.catalog) && parsed.catalog.length > 0 ? parsed.catalog : SEED_CATALOG,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : INITIAL_USERS,
      settings: { ...INITIAL_SETTINGS, ...(parsed.settings || {}) },
      adminPasscodeHash: typeof parsed.adminPasscodeHash === 'string' ? parsed.adminPasscodeHash : null,
    };
  } catch (err) {
    console.error('Failed to parse DB file, initializing clean store:', err);
    return {
      catalog: SEED_CATALOG,
      history: [],
      logs: [],
      users: INITIAL_USERS,
      settings: INITIAL_SETTINGS,
      adminPasscodeHash: null,
    };
  }
}

function saveDb(db: DatabaseSchema) {
  ensureDataDir();
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

let dbCache: DatabaseSchema = loadDb();

export function getSettings(): SiteSettings {
  return dbCache.settings;
}

export function updateSettings(next: Partial<SiteSettings>): SiteSettings {
  dbCache.settings = {
    ...dbCache.settings,
    ...next,
    maxUploadMb: Math.min(20, Math.max(1, Number(next.maxUploadMb ?? dbCache.settings.maxUploadMb))),
    confidenceThreshold: Math.min(95, Math.max(20, Number(next.confidenceThreshold ?? dbCache.settings.confidenceThreshold))),
  };
  saveDb(dbCache);
  return dbCache.settings;
}

export function getCatalog(query?: string, brand?: string): CatalogVehicle[] {
  let list = [...dbCache.catalog];
  if (brand && brand !== 'ALL') {
    list = list.filter((c) => c.brand.toLowerCase() === brand.toLowerCase());
  }
  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    list = list.filter(
      (c) =>
        c.brand.toLowerCase().includes(q) ||
        c.model.toLowerCase().includes(q) ||
        c.generation.toLowerCase().includes(q) ||
        c.years.toLowerCase().includes(q) ||
        c.visualCues.some((v) => v.toLowerCase().includes(q))
    );
  }
  return list.sort((a, b) => b.popularityScore - a.popularityScore);
}

export function findCatalogMatch(brand: string, model: string, generation: string): CatalogVehicle | null {
  if (!brand || brand === 'Unknown') return null;
  const b = brand.toLowerCase().trim();
  const m = model.toLowerCase().trim();
  const g = generation.toLowerCase().trim();

  // Exact generation + brand match first
  const exact = dbCache.catalog.find(
    (v) =>
      v.brand.toLowerCase().includes(b) &&
      (v.generation.toLowerCase() === g || g.includes(v.generation.toLowerCase())) &&
      (m === 'unknown' || v.model.toLowerCase().includes(m) || m.includes(v.model.toLowerCase()))
  );
  if (exact) return exact;

  // Brand + model fallback if generation didn't match directly
  const modelMatch = dbCache.catalog.find(
    (v) =>
      v.brand.toLowerCase().includes(b) &&
      m !== 'unknown' &&
      (v.model.toLowerCase().includes(m) || m.includes(v.model.toLowerCase()))
  );
  return modelMatch || null;
}

export function upsertCatalogVehicle(vehicle: Omit<CatalogVehicle, 'id'> & { id?: string }): CatalogVehicle {
  const id = vehicle.id && vehicle.id.trim() ? vehicle.id.trim() : `veh-${crypto.randomUUID().slice(0, 8)}`;
  const entry: CatalogVehicle = { ...vehicle, id };
  const idx = dbCache.catalog.findIndex((c) => c.id === id);
  if (idx >= 0) {
    dbCache.catalog[idx] = entry;
  } else {
    dbCache.catalog.unshift(entry);
  }
  saveDb(dbCache);
  return entry;
}

export function deleteCatalogVehicle(id: string): boolean {
  const before = dbCache.catalog.length;
  dbCache.catalog = dbCache.catalog.filter((c) => c.id !== id);
  if (dbCache.catalog.length !== before) {
    saveDb(dbCache);
    return true;
  }
  return false;
}

export function getHistory(): HistoryEntry[] {
  return dbCache.history;
}

export function addHistoryEntry(entry: HistoryEntry): void {
  dbCache.history.unshift(entry);
  if (dbCache.history.length > 100) {
    dbCache.history = dbCache.history.slice(0, 100);
  }
  saveDb(dbCache);
}

export function deleteHistoryEntry(id: string): boolean {
  const before = dbCache.history.length;
  dbCache.history = dbCache.history.filter((h) => h.id !== id);
  if (dbCache.history.length !== before) {
    saveDb(dbCache);
    return true;
  }
  return false;
}

export function clearHistory(): void {
  dbCache.history = [];
  saveDb(dbCache);
}

export function getLogs(): AnalysisLog[] {
  return dbCache.logs;
}

export function addLog(log: AnalysisLog): void {
  dbCache.logs.unshift(log);
  if (dbCache.logs.length > 250) {
    dbCache.logs = dbCache.logs.slice(0, 250);
  }
  saveDb(dbCache);
}

export function getUsers(): PlatformUser[] {
  return dbCache.users;
}

export function addUser(user: Omit<PlatformUser, 'id' | 'analysesCount' | 'lastActive'>): PlatformUser {
  const created: PlatformUser = {
    ...user,
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    analysesCount: 0,
    lastActive: new Date().toISOString(),
  };
  dbCache.users.unshift(created);
  saveDb(dbCache);
  return created;
}

export function updateUserStatus(id: string, status: 'active' | 'suspended'): PlatformUser | null {
  const user = dbCache.users.find((u) => u.id === id);
  if (!user) return null;
  user.status = status;
  saveDb(dbCache);
  return user;
}

export function getAdminStats(): AdminStats {
  const totalAnalyses = dbCache.logs.length;
  const successLogs = dbCache.logs.filter((l) => l.status !== 'error');
  const errorCount = dbCache.logs.filter((l) => l.status === 'error').length;
  const successRate = totalAnalyses > 0 ? Math.round((successLogs.length / totalAnalyses) * 100) : 100;
  const avgConfidence =
    successLogs.length > 0
      ? Math.round(successLogs.reduce((acc, cur) => acc + cur.confidence, 0) / successLogs.length)
      : 0;
  const avgLatencyMs =
    totalAnalyses > 0
      ? Math.round(dbCache.logs.reduce((acc, cur) => acc + cur.latencyMs, 0) / totalAnalyses)
      : 0;

  const brandMap = new Map<string, number>();
  const genMap = new Map<string, number>();
  for (const h of dbCache.history) {
    if (h.brand && h.brand !== 'Unknown') {
      brandMap.set(h.brand, (brandMap.get(h.brand) || 0) + 1);
    }
    if (h.brand && h.model && h.brand !== 'Unknown') {
      const genLabel = `${h.brand} ${h.model}${h.generation && h.generation !== 'Unknown' ? ` (${h.generation})` : ''}`;
      genMap.set(genLabel, (genMap.get(genLabel) || 0) + 1);
    }
  }

  const topBrands = Array.from(brandMap.entries())
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topGenerations = Array.from(genMap.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalAnalyses,
    totalUsers: dbCache.users.length,
    activeUsers: dbCache.users.filter((u) => u.status === 'active').length,
    catalogCount: dbCache.catalog.length,
    successRate,
    avgConfidence,
    avgLatencyMs,
    errorCount,
    topBrands,
    topGenerations,
  };
}

// --- Admin Authentication & Scrypt + HMAC Session Tokens ---

function hashPassword(password: string, saltHex?: string): string {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function isEnvPasscodeConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

export function requiresAdminBootstrap(): boolean {
  return !isEnvPasscodeConfigured() && !dbCache.adminPasscodeHash;
}

export function bootstrapAdminPasscode(passcode: string): boolean {
  if (!requiresAdminBootstrap()) return false;
  dbCache.adminPasscodeHash = hashPassword(passcode);
  saveDb(dbCache);
  return true;
}

export function verifyAdminPasscode(passcode: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass && envPass.length > 0) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  if (dbCache.adminPasscodeHash) {
    return verifyPasswordHash(passcode, dbCache.adminPasscodeHash);
  }
  return false;
}

export function issueAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12h
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  if (!token || !token.includes('.')) return false;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}
