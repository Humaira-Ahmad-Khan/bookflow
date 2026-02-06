export function isoNow(): string {
  return new Date().toISOString();
}

export function dateKeyFromIso(iso: string): string {
  return iso.slice(0, 10);
}

export function dayOfWeekFromDateKey(dateKey: string): number {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  return date.getUTCDay();
}

export function isoFromDateKeyAndTime(dateKey: string, time: string): string {
  return new Date(`${dateKey}T${time}:00.000Z`).toISOString();
}

export function dateKeyOffsetFromNow(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
