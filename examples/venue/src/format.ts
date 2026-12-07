const zone = 'America/Chicago';
const integer = new Intl.NumberFormat('en-US');
const compactFormat = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const signedFormat = new Intl.NumberFormat('en-US', { signDisplay: 'exceptZero' });
const stampFormat = new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const timeFormat = new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', month: 'short', day: 'numeric' });
const longDayFormat = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'long', month: 'long', day: 'numeric' });
const shortDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });

export const num = (n: number) => integer.format(n);
export const compact = (n: number) => n < 10000 ? integer.format(n) : compactFormat.format(n);
export const signed = (n: number) => signedFormat.format(n);
export const pct = (part: number, whole: number, digits = 0) =>
  whole > 0 ? (100 * part / whole).toFixed(digits) + '%' : '—';
export const pctValue = (value: number | null, digits = 0) => value === null ? '—' : value.toFixed(digits) + '%';
export const stamp = (iso?: string | number) => iso === undefined || iso === '' ? 'Unknown' : stampFormat.format(new Date(iso)) + ' CT';
export const clock = (ms: number) => timeFormat.format(ms);
/** A show date, which is a calendar date and never shifted by time zone. */
export const showDay = (date: string) => dayFormat.format(new Date(date + 'T12:00:00Z'));
export const showDayLong = (date: string) => longDayFormat.format(new Date(date + 'T12:00:00Z'));
export const calendarDay = (date: string) => shortDate.format(new Date(date + 'T12:00:00Z'));
export const plural = (n: number, one: string, many = one + 's') => num(n) + ' ' + (n === 1 ? one : many);
