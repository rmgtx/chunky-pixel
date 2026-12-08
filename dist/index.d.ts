// Generated from stories.json and src/pace-types.d.ts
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
