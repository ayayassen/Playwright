export function cmToIn(cm: number): number {
  return Math.round((cm / 2.54) * 100) / 100;
}

export function inToCm(inches: number): number {
  return Math.round((inches * 2.54) * 100) / 100;
}

export function kgToLb(kg: number): number {
  return Math.round((kg * 2.20462) * 100) / 100;
}

export function lbToKg(lb: number): number {
  return Math.round((lb / 2.20462) * 100) / 100;
}

// Returns today's date as YYYY-MM-DD — the format used by the departure date input
export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

// Returns yesterday's date as YYYY-MM-DD
export function yesterdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}
