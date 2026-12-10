/** Restricts when a product can be ordered, independent of fulfillment slots and stock. */
export type ItemHours = { on: true; dias: number[]; inicio: string; fim: string };

const weekdays: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
const businessClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Bahia", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function normalizeItemHours(raw: unknown): ItemHours | undefined {
  if (!raw || typeof raw !== "object") return;
  const r = raw as Record<string, unknown>;
  if (r.on !== true || !Array.isArray(r.dias) || r.dias.length > 7 ||
      !r.dias.every(d => Number.isInteger(d) && d >= 0 && d <= 6) ||
      typeof r.inicio !== "string" || typeof r.fim !== "string" ||
      !timePattern.test(r.inicio) || !timePattern.test(r.fim) || r.inicio === r.fim) return;
  const dias = [...new Set<number>(r.dias)].sort((a, b) => a - b);
  if (dias.length === 0) return;
  return { on: true, dias, inicio: r.inicio, fim: r.fim };
}

export function itemOrderable(raw: unknown, now = new Date()) {
  if ((raw as Partial<ItemHours> | undefined)?.on !== true) return true;
  const schedule = normalizeItemHours(raw);
  if (!schedule) return false;
  const values = Object.fromEntries(businessClock.formatToParts(now).map(({ type, value }) => [type, value]));
  const day = weekdays[values.weekday], hm = values.hour + ":" + values.minute;
  const { inicio, fim, dias } = schedule;
  if (inicio < fim) return dias.includes(day) && hm >= inicio && hm < fim;
  return (dias.includes(day) && hm >= inicio) || (dias.includes((day + 6) % 7) && hm < fim);
}
