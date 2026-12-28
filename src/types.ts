export type CategoryKey =
  | "Overall"
  | "Nerve Melbourne"
  | "Stamina Club"
  | "Club Casa"
  | "Standalone Shows"
  | "Standalone Shows excl. Sandbox festival";

export type DayWindow = "pre_event_only" | "all_days";

export type PaceStatus = "AHEAD" | "ON TRACK" | "BEHIND PACE";
export type AdAction = "PUSH" | "HOLD" | "PULL BACK";
export type BuyingPower = "PUSH SPEND" | "HOLD" | "PULL BACK";
export type LifecycleAction =
  | "PUSH HARD"
  | "HOLD / RETARGET"
  | "RAMP UP"
  | "MAX PUSH"
  | "FINAL CALL";
export type LifecycleKind = "standalone" | "clubNights";

export interface LifecyclePhase {
  id: string;
  label: string;
  minDays: number;
  maxDays: number | null;
  paidTickets: number;
  ticketSharePct: number;
  budgetSharePct: number;
  action: LifecycleAction;
  tacticalNote: string;
}

export interface LifecycleCurvePoint {
  daysToEvent: number;
  label: string;
  paidTickets: number;
  ticketSharePct: number;
}

export interface LifecycleSeries {
  kind: string;
  events: number;
  paidTickets: number;
  preEventPaidTickets: number;
  phases: LifecyclePhase[];
  curve: LifecycleCurvePoint[];
}

export interface LifecycleData {
  generatedFrom: string;
  note: string;
  standalone: LifecycleSeries;
  clubNights: LifecycleSeries;
}

export interface UpcomingShow {
  id: string;
  name: string;
  venue: string;
  eventDate: string;
  platform: string;
  category: string;
  forecastCategory: CategoryKey;
  sold: number;
  target: number;
  capacity: number;
  breakEven: number;
  avgPrice: number;
  faceRevenue: number;
  revenueTarget: number;
  notes: string;
}

export interface ArchiveEvent {
  orgId: string;
  eventId: string;
  eventName: string;
  category: string;
  subtype: string;
  status: string;
  eventDate: string;
  venue: string;
  paidTickets: number;
  freeTickets: number;
}

export interface DailySale {
  saleDate: string;
  dayOfWeek: string;
  daysOut: number;
  paidOrders: number;
  paidTickets: number;
  freeTickets: number;
  faceRevenueAud: number;
  grossRevenueAud: number;
}

export interface DayShare {
  day_of_week: string;
  paid_tickets: number;
  paid_ticket_share_pct: number;
  index_vs_even_share: number;
  face_revenue_aud: number;
  avg_paid_tickets_per_active_day: number;
}

export interface HourShare {
  hour: number;
  paid_tickets: number;
  share_pct: number;
}

export interface PaceMilestone {
  days_out: number;
  pooled_cumulative_pct: number;
  median_event_cumulative_pct: number;
  p25_event_cumulative_pct: number;
  p75_event_cumulative_pct: number;
}

export interface Baseline {
  generated_at_melbourne: string;
  coverage: Record<
    string,
    {
      events_with_paid_sales: number;
      paid_orders: number;
      paid_tickets: number;
      face_revenue_aud: number;
      event_day_paid_ticket_share_pct: number;
    }
  >;
  day_of_week: Record<
    string,
    {
      all_days: { days: DayShare[] };
      pre_event_only: { days: DayShare[] };
    }
  >;
  hour_of_day: Record<
    string,
    {
      all_days: HourShare[];
      pre_event_only: HourShare[];
    }
  >;
  days_out_pacing: Record<
    string,
    {
      events_included: number;
      milestones: PaceMilestone[];
    }
  >;
}

export interface Meta {
  generatedAtMelbourne: string;
  dataUpdatedLabel: string;
  source: string;
  archiveEventCount: number;
  paidOrders: number;
  paidTickets: number;
  coverageNote: string;
}

export interface ComparePacingPoint {
  daysOut: number;
  dailyTickets: number;
  cumulativeTickets: number;
  cumulativePct: number;
}

export interface CompareWeekday {
  day: string;
  paidTickets: number;
  sharePct: number;
}

export interface CompareEvent {
  id: string;
  name: string;
  displayName?: string;
  upcomingId?: string;
  category: string;
  eventDate: string;
  venue: string;
  status: string;
  source: string;
  hasDailySeries: boolean;
  paidTickets: number;
  faceRevenueAud: number;
  grossRevenueAud: number;
  avgTicketPriceAud: number;
  peakDayTickets: number;
  final7SharePct: number;
  daysOnSale: number;
  firstSaleDate: string;
  lastSaleDate: string;
  maxDaysOut: number;
  pacing: ComparePacingPoint[];
  weekday: CompareWeekday[];
}

export interface CompareData {
  defaultEventA: string;
  defaultEventB: string;
  events: CompareEvent[];
}

export interface MetaCampaign {
  id: string;
  name: string;
  status: string;
  objective: string;
  dailyBudgetAud: number | null;
  lifetimeBudgetAud: number | null;
  spendAud: number;
  impressions: number;
  clicks: number;
  spendLast7dAud: number;
  purchases: number;
  purchaseValueAud: number;
  roas: number;
  leads: number;
  cplAud: number | null;
  daysToEvent: number | null;
  eventDate: string;
  group: string;
  leadGen: boolean;
  recruiting: boolean;
  signal: string;
  actionNote: string;
}

export interface MetaAdsData {
  overview: {
    accountId: string;
    accountName: string;
    windowLabel: string;
    generatedAtMelbourne: string;
    spendAud: number;
    impressions: number;
    clicks: number;
    purchases: number;
    purchaseValueAud: number;
    roas: number;
    campaignCount: number;
    activeCount: number;
  };
  monthly: Array<{
    month: string;
    label: string;
    spendAud: number;
    purchases: number;
    purchaseValueAud: number;
  }>;
  campaigns: MetaCampaign[];
  activeCampaigns: MetaCampaign[];
  pausedCampaigns: MetaCampaign[];
  weekday: Array<{
    day: string;
    actualSpendAud: number;
    actualSharePct: number;
    recommendedSharePct: number;
    purchases: number;
    costPerPurchaseAud: number;
  }>;
  events: Array<{
    group: string;
    spendAud: number;
    purchases: number;
    purchaseValueAud: number;
    leads: number;
    campaigns: number;
    activeCampaigns: number;
    roas: number;
    eventfloSnapshotTickets: number | null;
    eventflo: boolean;
  }>;
  upcomingSignals: Record<
    string,
    { spendAud: number; roas: number; signal: string; purchases: number }
  >;
  dailyByCampaign: Record<
    string,
    Array<{
      date: string;
      spendAud: number;
      impressions: number;
      clicks: number;
      purchases: number;
    }>
  >;
  notes: string[];
}

export interface ForecastResult {
  conservativeTickets: number;
  expectedTickets: number;
  optimisticTickets: number;
  conservativeRevenue: number;
  expectedRevenue: number;
  optimisticRevenue: number;
  gapToBreakEven: number;
  gapToTarget: number;
  expectedPctAtDaysOut: number;
  daily: Array<{
    date: string;
    weekday: string;
    daysOut: number;
    expectedTickets: number;
    cumulative: number;
  }>;
  weekdaySplit: Array<{ day: string; sharePct: number }>;
  pushWindow: string;
}
