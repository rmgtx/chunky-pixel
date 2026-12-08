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
