// Generated from stories.json and chart declarations
/** One civil calendar day. Use daily increments, including verified zeroes. */
export interface BookingPaceDay {
  readonly date: string;
  readonly count: number;
}
export interface BookingPaceReading extends BookingPaceDay {
  readonly unit: string;
  /** Sum up to and including the selected date. */
  readonly through: number;
  readonly later: number;
  readonly total: number;
}
export interface BookingPaceOptions {
  unit: string;
  /** Consecutive YYYY-MM-DD dates, oldest first. */
  data: readonly BookingPaceDay[];
  cutoff?: string;
  /** Shared vertical ceiling. Must cover the full total. */
  max?: number;
  onChange?: (reading: BookingPaceReading) => void;
}
export interface BookingPaceHandle {
  read(): BookingPaceReading;
  update(options: BookingPaceOptions): void;
  setCutoff(date: string): void;
  dateAt(clientX: number): string;
  destroy(): void;
}
export function readBookingPace(options: BookingPaceOptions): BookingPaceReading;
export function mountBookingPace(host: HTMLElement, options: BookingPaceOptions): BookingPaceHandle;

export type RankedComparisonView = 'volume' | 'growth' | 'rank';
export interface RankedComparisonDatum {
  /** Stable unique identifier across filters and periods. */
  readonly id: string;
  readonly label: string;
  /** Nonnegative integer count. Use null for missing observations. */
  readonly prior: number | null;
  readonly current: number | null;
}
export interface RankedComparisonRow extends RankedComparisonDatum {
  readonly delta: number | null;
  /** Percentage change, e.g. 50 for 50%. Undefined growth is represented by null. */
  readonly growth: number | null;
  /** Equal counts share a rank. A tie for first leaves the next row in third. */
  readonly priorRank: number | null;
  readonly currentRank: number | null;
  /** Prior rank minus current rank. Positive values indicate a climb. */
  readonly move: number | null;
}
export interface RankedComparisonReading {
  readonly unit: string;
  readonly priorLabel: string;
  readonly currentLabel: string;
  readonly view: RankedComparisonView;
  readonly max: number;
  readonly selected: string;
  /** Descending by current count, or by relative change in growth view. */
  readonly rows: readonly RankedComparisonRow[];
}
export interface RankedComparisonOptions {
  unit: string;
  priorLabel: string;
  currentLabel: string;
  data: readonly RankedComparisonDatum[];
  view?: RankedComparisonView;
  selected?: string;
  /** Fixed count ceiling covering both periods. Defaults to the largest count or 1. */
  max?: number;
  onChange?: (row: RankedComparisonRow) => void;
}
export interface RankedComparisonHandle {
  read(): RankedComparisonReading;
  select(id: string): void;
  update(options: RankedComparisonOptions): void;
  destroy(): void;
}
export function readRankedComparison(options: RankedComparisonOptions): RankedComparisonReading;
export function mountRankedComparison(host: HTMLElement, options: RankedComparisonOptions): RankedComparisonHandle;

export type StoryId = "terrain" | "venue" | "turbine" | "swell" | "storage" | "moon" | "sun" | "chat" | "arch" | "curtain" | "party" | "distribution" | "flow" | "theatre" | "globe" | "ridge" | "calendar" | "warning" | "wind" | "target" | "route";
export interface Inputs {
  "turbine": { "rpm": number };
  "swell": { "seconds": number };
  "storage": { "used": number };
  "moon": { "fraction": number };
  "sun": { "time": string; "location": string };
  "chat": { "referred": number; "total": number };
  "arch": { "earlier": number; "count": number; "total": number };
  "curtain": { "before": number; "total": number };
  "party": { "size": number; "orders": number; "total": number };
  "theatre": { "scanned": number };
  "target": { "value": number; "goal": number };
}
export type Sample = 0 | 1 | 2;
export type Options<K extends StoryId> = {sample?: Sample; data?: never} | (K extends keyof Inputs ? {data: Inputs[K]; sample?: never} : never);
export interface Reading {title: string; value: string; detail: string}
export interface Story {
  id: StoryId; group: string; title: string; form: string; question: string;
  meaning: string; needs: string; limit: string; start: Sample; dark: boolean;
  style: '3D'|'Flat'; story: 'Counts'|'Places'|'Scenes'|'Paths'; cadence: 'Loop'|'Once'|'On change'|'Still';
  action: string; source: string; binding: 'data'|'study';
  samples: ReadonlyArray<{label: string; value: string; detail: string; data?: Inputs[keyof Inputs]}>;
}
export type IconName = "launch" | "copy" | "bookmark" | "check" | "back" | "next" | "resize" | "download" | "close" | "sort" | "calendar" | "clock" | "down" | "ascending" | "descending" | "overview" | "table" | "audience" | "shows" | "bookings" | "sunrise" | "target";
export function icon(name: IconName, size?: 16|18|20): string;
export function enhancePicker(select: HTMLSelectElement): () => void;
export function trackSelection(group: HTMLElement): () => void;
export const stories: readonly Story[];
export function readStory<K extends keyof Inputs>(id: K, data: Inputs[K]): Reading;
export function mountStory<K extends StoryId>(host: HTMLElement, id: K, options?: Options<K>): {
  update(options: Options<K>): void; destroy(): void;
};
