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
