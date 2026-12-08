import type { Block, Guide, Inline } from './content';

/** Budget for two travellers, in Japanese yen. */
export interface BudgetBreakdown {
  transport: number;
  food: number;
  tickets: number;
  total: number;
}

/** An amount as authored: yen text plus its converted TWD text. */
export interface MoneyText {
  yen: string;
  twd: string;
}

export type AgendaKind = 'prep' | 'move' | 'visit' | 'meal' | 'pause';
export type TransitMode = 'metro' | 'private' | 'jr';

export interface TransitLeg {
  mode: TransitMode;
  label: string;
  stations: Inline[];
  note: string;
}

export interface AgendaMeal {
  type: string;
  price: string;
  priceTwd: string;
  note: Inline[];
  extra: Block[];
}

/** One block of the day's timeline. Times are local (Japan) `HH:mm` strings. */
export interface AgendaItem {
  kind: AgendaKind;
  start: string;
  end: string;
  icon: string;
  kindLabel: string;
  duration: string;
  title: string;
  /** Set on non-meal steps that still draw from the day's food budget. */
  food?: boolean;
  transit?: TransitLeg[];
  notes: { summary: string; content: Inline[]; math: string };
  meal?: AgendaMeal;
  extra?: Block[];
}

export interface TripDay {
  day: number;
  date: string;
  color: string;
  tag: string;
  title: string;
  summary: string;
  headerMeta: string[];
  checkpoint: { label: string; text: string; badge: string };
  foodSummary: MoneyText & { label: string; note: string };
  budget: BudgetBreakdown;
  agenda: AgendaItem[];
  afterAgenda: Block[];
  hours: { label: string; title: string; content: Inline[] };
  places: {
    label: string;
    title: string;
    items: { name: string; url: string }[];
    routes: { label: string; url: string }[];
  };
  money: { label: string; title: string; notes: Inline[][] };
  details: { title: string; blocks: Block[] };
  guides: Guide[];
}

export type TripTab = 'itinerary' | 'map' | 'budget' | 'prepare';

interface PageHeading {
  kicker: string;
  title: string;
  lead: string;
}

/** Trip-level copy and totals. Day-by-day content lives in `TripDay`. */
export interface Trip {
  schema: 1;
  id: string;
  title: string;
  subtitle: string;
  /** Planning rate used for every TWD figure: 1 JPY = `exchangeRate` TWD. */
  exchangeRate: number;
  totals: BudgetBreakdown;
  footer: string[];
  overview: {
    eyebrow: string;
    title: string[];
    lead: string[];
    chips: Inline[][];
    actions: { target: TripTab; kicker: string; title: string; hint: string }[];
    flights: { label: string; route: string; airports: string; note: string }[];
    daysTitle: string;
    guides: Guide[];
  };
  itinerary: PageHeading & { transitGuide: string };
  budget: PageHeading & {
    overviewTitle: string;
    overviewNote: string;
    kpis: (MoneyText & { label: string; sub: string })[];
    tableHead: string[];
    fxNote: Inline[];
    guides: Guide[];
  };
  prepare: PageHeading & { caption: string; guides: Guide[] };
}

export interface MapPoint {
  name: string;
  lat: number;
  lng: number;
  url: string;
  /** Fallback stops are shown as markers but left out of the route line. */
  optional?: boolean;
}

export interface MapDay {
  day: number;
  color: string;
  date: string;
  title: string;
  routeUrl: string;
  routeLabel: string | null;
  cardTitle: string;
  cardRoute: string;
  cardLinkLabel: string;
  cardLinkUrl: string;
  points: MapPoint[];
}

export interface TripMapData {
  title: string;
  lead: string;
  eyebrow: string;
  heading: string;
  dates: string;
  orderNote: string;
  accuracyNote: Inline[];
  summaryTitle: string;
  /** `[lng, lat]`, matching GeoJSON and MapLibre ordering. */
  center: [number, number];
  zoom: number;
  days: MapDay[];
}

export interface ChecklistGroup {
  id: string;
  name: string;
  shortName: string;
}

export interface ChecklistTask {
  id: string;
  group: string;
  title: string;
  note: string;
  due: string;
  done: boolean;
}

/** The editable fields whose defaults are tracked across content revisions. */
export type TaskDefaults = Pick<ChecklistTask, 'title' | 'note' | 'due' | 'group'>;

export interface ChecklistSeed {
  schema: 1;
  revision: string;
  groups: ChecklistGroup[];
  tasks: ChecklistTask[];
  /** Defaults shipped by the previous revision, used to migrate saved lists. */
  previousDefaults?: Record<string, Partial<TaskDefaults>>;
}

/** Everything the app needs to render one trip. */
export interface TripBundle {
  trip: Trip;
  days: TripDay[];
  map: TripMapData;
  checklist: ChecklistSeed;
  /** Card shown on the trip list. */
  card: { period: string; description: string; tags: string[] };
}
