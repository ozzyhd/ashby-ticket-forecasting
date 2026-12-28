import { addDays, daysUntil, weekdayName } from "./melbourne";

export type CpaScenario = "conservative" | "base" | "optimistic";

export function scenarioCpa(baseCpa: number, scenario: CpaScenario, customCpa?: number) {
  if (customCpa && customCpa > 0) return customCpa;
  if (scenario === "conservative") return baseCpa * 1.25;
  if (scenario === "optimistic") return baseCpa * 0.8;
  return baseCpa;
}

export function metaTickets(spend: number, cpa: number, baselineSpend: number) {
  if (spend <= 0 || cpa <= 0) return 0;
  const anchor = Math.max(baselineSpend, cpa);
  const ratio = spend / anchor;
  const efficiency = ratio <= 1 ? 1 : 1 / (1 + 0.65 * (ratio - 1));
  return (spend / cpa) * efficiency;
}

export function spendForTickets(tickets: number, cpa: number, baselineSpend: number) {
  if (tickets <= 0) return 0;
  let low = 0;
  let high = Math.max(baselineSpend * 8, tickets * cpa * 6, 100);
  for (let i = 0; i < 28; i += 1) {
    const mid = (low + high) / 2;
    if (metaTickets(mid, cpa, baselineSpend) < tickets) low = mid;
    else high = mid;
  }
  return high;
}

export function remainingDays(eventDate: string, todayIso: string) {
  return Math.max(0, daysUntil(eventDate, todayIso));
}

export function pacingSeries(input: {
  todayIso: string;
  eventDate: string;
  sold: number;
  organicPerDay: number;
  currentDaily: number;
  adjustedDaily: number;
  cpa: number;
  baselineSpend: number;
}) {
  const days = remainingDays(input.eventDate, input.todayIso);
  const rows = [];
  let current = input.sold;
  let adjusted = input.sold;
  for (let offset = 0; offset <= days; offset += 1) {
    const date = addDays(input.todayIso, offset);
    const weekday = weekdayName(date);
    const weight = weekday === "Wednesday" || weekday === "Thursday" || weekday === "Friday" ? 1.25 : 0.85;
    if (offset > 0) {
      const currentSpend = input.currentDaily * weight;
      const adjustedSpend = input.adjustedDaily * weight;
      current += input.organicPerDay + metaTickets(currentSpend, input.cpa, input.baselineSpend / Math.max(days, 1));
      adjusted += input.organicPerDay + metaTickets(adjustedSpend, input.cpa, input.baselineSpend / Math.max(days, 1));
    }
    rows.push({
      date,
      current: Math.round(current),
      adjusted: Math.round(adjusted),
    });
  }
  return rows;
}
