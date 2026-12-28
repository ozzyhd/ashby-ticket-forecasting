import metaAdsJson from "../data/meta-ads.json";
import type { MetaAdsData, MetaCampaign } from "../types";
import { daysUntil } from "./melbourne";
import { lifecycleKindForCategory, phaseForDays } from "./lifecycle";

export const metaAds = metaAdsJson as MetaAdsData;

export interface EventMetaTarget {
  id: string;
  name: string;
  category: string;
  eventDate: string;
  paidTickets: number;
  platform?: string;
  targetTickets?: number;
  capacity?: number;
  avgPrice?: number;
}

function groupForEvent(event: EventMetaTarget): string | null {
  const name = event.name.toLowerCase();
  if (event.id.includes("yasmin") || name.includes("yasmin") || name.includes("timber")) {
    return "Yasmin / Testpress 22 Jan";
  }
  if (event.id.includes("justin") || name.includes("justin jay")) return "Justin Jay 31 Jan";
  if (event.id.includes("shuffa") || name.includes("shuffa")) return "SHUFFA 6 Feb";
  if (name.includes("four to eight") || name.includes("substation")) return "Four To Eight";
  if (name.includes("overtime")) return "OVERTIME";
  if (name.includes("sandbox official after")) return "Sandbox Afterparty";
  if (event.category === "Club Casa" || name.includes("club casa")) {
    if (event.eventDate === "2026-12-05") return "Club Casa 5 Dec";
    if (event.eventDate === "2026-12-12") return "Club Casa 12 Dec";
    if (event.eventDate === "2026-12-19") return "Club Casa 19 Dec";
    if (event.eventDate === "2026-12-26") return "Club Casa 26 Dec";
    return null;
  }
  return null;
}

export function campaignsForEvent(event: EventMetaTarget): MetaCampaign[] {
  const group = groupForEvent(event);
  if (!group) return [];
  return metaAds.campaigns.filter((campaign) => campaign.group === group);
}

export function brandCampaignsForClubCasa(event: EventMetaTarget): MetaCampaign[] {
  if (event.category !== "Club Casa" && !event.name.toLowerCase().includes("club casa")) {
    return [];
  }
  return metaAds.campaigns.filter((campaign) => campaign.group === "Club Casa (Brand / Ongoing)");
}

export function summariseCampaigns(campaigns: MetaCampaign[], paidTickets: number) {
  const spendAud = campaigns.reduce((sum, campaign) => sum + campaign.spendAud, 0);
  const impressions = campaigns.reduce((sum, campaign) => sum + (campaign.impressions || 0), 0);
  const clicks = campaigns.reduce((sum, campaign) => sum + (campaign.clicks || 0), 0);
  const purchases = campaigns.reduce((sum, campaign) => sum + campaign.purchases, 0);
  const purchaseValueAud = campaigns.reduce((sum, campaign) => sum + campaign.purchaseValueAud, 0);
  const last7 = campaigns.reduce((sum, campaign) => sum + campaign.spendLast7dAud, 0);
  const activeBudget = campaigns
    .filter((campaign) => campaign.status === "ACTIVE")
    .reduce((sum, campaign) => sum + (campaign.dailyBudgetAud ?? 0), 0);
  return {
    spendAud,
    impressions,
    clicks,
    purchases,
    purchaseValueAud,
    last7,
    activeBudget,
    roas: spendAud ? purchaseValueAud / spendAud : 0,
    blendedCpa: paidTickets > 0 ? spendAud / paidTickets : null,
    hasCampaigns: campaigns.length > 0,
  };
}

export function dailySpendForCampaigns(campaigns: MetaCampaign[]) {
  const byDate = new Map<string, number>();
  for (const campaign of campaigns) {
    for (const row of metaAds.dailyByCampaign[campaign.id] ?? []) {
      byDate.set(row.date, (byDate.get(row.date) ?? 0) + row.spendAud);
    }
  }
  return [...byDate.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, spendAud]) => ({ date, spendAud }));
}

export function eventSignal(event: EventMetaTarget, todayIso: string) {
  const daysOut = daysUntil(event.eventDate, todayIso);
  const campaigns = campaignsForEvent(event);
  const salesCampaigns = campaigns.filter((campaign) => !campaign.leadGen && !campaign.recruiting);
  if (daysOut < 0) {
    return { signal: "PULL BACK", daysOut, reason: "This event has passed. Pull back remaining spend." };
  }
  if (salesCampaigns.length === 0) {
    return {
      signal: daysOut <= 7 ? "PUSH" : "HOLD",
      daysOut,
      reason:
        "No Meta campaigns were found in act_1281049080328470 for this event yet. Use the lifecycle recommendation below.",
    };
  }
  const active = salesCampaigns.find((campaign) => campaign.status === "ACTIVE");
  const bestPaused = [...salesCampaigns]
    .filter((campaign) => campaign.status !== "ACTIVE")
    .sort((a, b) => b.roas - a.roas)[0];
  if (active) {
    return { signal: active.signal, daysOut, reason: active.actionNote };
  }
  if (bestPaused && bestPaused.roas >= 2 && daysOut <= 30) {
    return {
      signal: "PUSH",
      daysOut,
      reason: bestPaused.actionNote,
    };
  }
  return {
    signal: salesCampaigns[0]?.signal ?? "HOLD",
    daysOut,
    reason: salesCampaigns[0]?.actionNote ?? "Hold current spend.",
  };
}

export function eventPhase(event: EventMetaTarget, todayIso: string) {
  const daysOut = daysUntil(event.eventDate, todayIso);
  const kind = lifecycleKindForCategory(event.category);
  if (daysOut < 0) {
    return {
      daysOut,
      label: "Post-event",
      budgetSharePct: 0,
      action: "PULL BACK",
      note: "Post-event summary. Night-specific ticket campaigns should stay paused.",
    };
  }
  const phase = phaseForDays(kind, daysOut);
  return {
    daysOut,
    label: phase.label,
    budgetSharePct: phase.budgetSharePct,
    action: phase.action,
    note: phase.tacticalNote,
  };
}

export function listPill(event: EventMetaTarget, todayIso: string) {
  const summary = summariseCampaigns(campaignsForEvent(event), event.paidTickets);
  const signal = eventSignal(event, todayIso);
  return { summary, signal };
}
