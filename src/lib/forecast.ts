import type {
  AdAction,
  Baseline,
  BuyingPower,
  CategoryKey,
  DayShare,
  ForecastResult,
  HourShare,
  PaceMilestone,
  PaceStatus,
} from "../types";
import { addDays, weekdayName } from "./melbourne";
import { clamp } from "./format";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function weekdayShares(
  baseline: Baseline,
  category: CategoryKey,
  window: "pre_event_only" | "all_days" = "pre_event_only",
): DayShare[] {
  return baseline.day_of_week[category][window].days;
}

export function hourShares(
  baseline: Baseline,
  category: CategoryKey,
  window: "pre_event_only" | "all_days" = "pre_event_only",
): HourShare[] {
  return baseline.hour_of_day[category][window];
}

export function milestones(baseline: Baseline, category: CategoryKey): PaceMilestone[] {
  return baseline.days_out_pacing[category].milestones;
}

export function interpolateCumulative(
  curve: PaceMilestone[],
  daysOut: number,
  field: keyof Pick<
    PaceMilestone,
    | "pooled_cumulative_pct"
    | "median_event_cumulative_pct"
    | "p25_event_cumulative_pct"
    | "p75_event_cumulative_pct"
  > = "pooled_cumulative_pct",
): number {
  const points = [...curve].sort((a, b) => b.days_out - a.days_out);
  if (daysOut >= points[0].days_out) {
    const far = points[0][field];
    if (daysOut <= 90) {
      const extra = (daysOut - points[0].days_out) / 30;
      return clamp(far * Math.max(0, 1 - extra * 0.35), 0, 100);
    }
    return 0;
  }
  if (daysOut <= 0) return 100;
  for (let i = 0; i < points.length - 1; i += 1) {
    const hi = points[i];
    const lo = points[i + 1];
    if (daysOut <= hi.days_out && daysOut >= lo.days_out) {
      const span = hi.days_out - lo.days_out || 1;
      const t = (hi.days_out - daysOut) / span;
      return hi[field] + (lo[field] - hi[field]) * t;
    }
  }
  return points[points.length - 1][field];
}

export function paceStatus(sold: number, expectedSold: number): PaceStatus {
  if (expectedSold <= 0) return sold > 0 ? "AHEAD" : "ON TRACK";
  const ratio = sold / expectedSold;
  if (ratio >= 1.08) return "AHEAD";
  if (ratio <= 0.92) return "BEHIND PACE";
  return "ON TRACK";
}

export function adAction(status: PaceStatus, buying: BuyingPower): AdAction {
  if (status === "BEHIND PACE") return "PUSH";
  if (status === "AHEAD" && buying !== "PUSH SPEND") return "PULL BACK";
  if (buying === "PULL BACK") return "PULL BACK";
  if (buying === "PUSH SPEND" && status !== "AHEAD") return "PUSH";
  return "HOLD";
}

export function buyingPower(
  baseline: Baseline,
  weekday: string,
  hour: number,
  category: CategoryKey = "Overall",
): { label: BuyingPower; weekdayShare: number; hourShare: number; reason: string } {
  const days = weekdayShares(baseline, category, "pre_event_only");
  const hours = hourShares(baseline, category, "pre_event_only");
  const day = days.find((item) => item.day_of_week === weekday);
  const hourRow = hours.find((item) => item.hour === hour);
  const weekdayShare = day?.paid_ticket_share_pct ?? 0;
  const hourShare = hourRow?.share_pct ?? 0;
  const index = day?.index_vs_even_share ?? 1;
  const peakHour = hour >= 18 && hour <= 22;
  const deadHour = hour < 8;
  const weekend = weekday === "Saturday" || weekday === "Sunday";

  if ((index >= 1.2 && peakHour) || (index >= 1.45 && hour >= 16)) {
    return {
      label: "PUSH SPEND",
      weekdayShare,
      hourShare,
      reason: `${weekday} over-indexes for pre-event buying and the current hour sits near the evening peak.`,
    };
  }
  if (weekend || deadHour || index < 0.5) {
    return {
      label: "PULL BACK",
      weekdayShare,
      hourShare,
      reason: `${weekday} and ${String(hour).padStart(2, "0")}:00 AEDT are historically quiet for pre-event ticket buying.`,
    };
  }
  return {
    label: "HOLD",
    weekdayShare,
    hourShare,
    reason: `${weekday} is a working sales day. Hold spend unless a show is behind pace.`,
  };
}

export function pushWindow(category: CategoryKey): string {
  if (
    category === "Standalone Shows" ||
    category === "Standalone Shows excl. Sandbox festival"
  ) {
    return "12:00 midday and 18:00 to 23:00 AEDT";
  }
  return "18:00 to 23:00 AEDT";
}

export function forecastShow(input: {
  baseline: Baseline;
  category: CategoryKey;
  sold: number;
  daysOut: number;
  target: number;
  breakEven: number;
  avgPrice: number;
  boost: number;
  todayIso: string;
}): ForecastResult {
  const curve = milestones(input.baseline, input.category);
  const days = weekdayShares(input.baseline, input.category, "pre_event_only");
  const shareByDay = Object.fromEntries(
    days.map((day) => [day.day_of_week, day.paid_ticket_share_pct]),
  );
  const daysOut = Math.max(0, input.daysOut);
  const expectedPct = interpolateCumulative(curve, daysOut, "pooled_cumulative_pct");
  const p25 = interpolateCumulative(curve, daysOut, "p25_event_cumulative_pct");
  const p75 = interpolateCumulative(curve, daysOut, "p75_event_cumulative_pct");
  const expectedShare = Math.max(expectedPct / 100, 0.015);
  const slowShare = Math.max(p25 / 100, expectedShare * 0.72, 0.01);
  const fastShare = Math.max(p75 / 100, expectedShare, 0.02);

  const impliedExpected = input.sold / expectedShare;
  const impliedOptimistic = input.sold / slowShare;
  const impliedConservative = input.sold / fastShare;

  const remainingToTarget = Math.max(0, input.target - input.sold);
  const remainShare = Math.max(0.02, 1 - expectedShare);
  const targetPath = input.sold + remainingToTarget * Math.min(1.15, remainShare / Math.max(remainShare, 0.02));

  const blend = (implied: number, weight: number) =>
    implied * weight + targetPath * (1 - weight);

  let expectedTickets = blend(impliedExpected, daysOut <= 2 ? 0.7 : 0.55);
  let conservativeTickets = blend(impliedConservative, 0.5);
  let optimisticTickets = blend(impliedOptimistic, 0.5);

  const boostFactor = 1 + input.boost;
  const applyBoost = (finalTickets: number) => {
    const remaining = Math.max(0, finalTickets - input.sold);
    return input.sold + remaining * boostFactor;
  };

  expectedTickets = applyBoost(expectedTickets);
  conservativeTickets = applyBoost(conservativeTickets);
  optimisticTickets = applyBoost(optimisticTickets);

  const cap = Math.max(input.target, input.sold);
  expectedTickets = clamp(expectedTickets, input.sold, cap);
  conservativeTickets = clamp(Math.min(conservativeTickets, expectedTickets), input.sold, cap);
  optimisticTickets = clamp(Math.max(optimisticTickets, expectedTickets), input.sold, cap);

  const remainingExpected = Math.max(0, expectedTickets - input.sold);
  const daily: ForecastResult["daily"] = [];
  const horizon = Math.max(daysOut, 0);
  const weights: number[] = [];
  for (let offset = 0; offset <= horizon; offset += 1) {
    const date = addDays(input.todayIso, offset);
    const weekday = weekdayName(date);
    const thisOut = daysOut - offset;
    const nextOut = thisOut - 1;
    const cumNow = interpolateCumulative(curve, Math.max(thisOut, 0));
    const cumNext =
      thisOut <= 0 ? 100 : interpolateCumulative(curve, Math.max(nextOut, 0));
    const curveInc = Math.max(0.15, cumNext - (thisOut === daysOut ? expectedPct : cumNow));
    const dow = shareByDay[weekday] ?? 14.29;
    weights.push(curveInc * (0.55 + dow / 30));
  }
  const weightSum = weights.reduce((sum, value) => sum + value, 0) || 1;
  let cumulative = input.sold;
  for (let offset = 0; offset <= horizon; offset += 1) {
    const date = addDays(input.todayIso, offset);
    const tickets = remainingExpected * (weights[offset] / weightSum);
    cumulative += tickets;
    daily.push({
      date,
      weekday: weekdayName(date),
      daysOut: daysOut - offset,
      expectedTickets: tickets,
      cumulative,
    });
  }

  const weekdaySplit = WEEKDAYS.map((day) => ({
    day,
    sharePct: shareByDay[day] ?? 0,
  }));

  return {
    conservativeTickets,
    expectedTickets,
    optimisticTickets,
    conservativeRevenue: conservativeTickets * input.avgPrice,
    expectedRevenue: expectedTickets * input.avgPrice,
    optimisticRevenue: optimisticTickets * input.avgPrice,
    gapToBreakEven: input.breakEven - expectedTickets,
    gapToTarget: input.target - expectedTickets,
    expectedPctAtDaysOut: expectedPct,
    daily,
    weekdaySplit,
    pushWindow: pushWindow(input.category),
  };
}
