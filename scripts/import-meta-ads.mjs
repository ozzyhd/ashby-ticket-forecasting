import fs from "node:fs";
import path from "node:path";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function cleanCopy(value) {
  return String(value ?? "")
    .replaceAll("—", "-")
    .replaceAll("–", "-");
}

function readMeta(rawDir, name) {
  const file = path.join(rawDir, "meta_ads", name);
  if (!fs.existsSync(file)) {
    throw new Error(`Missing Meta Ads raw file: ${file}`);
  }
  return fs.readFileSync(file, "utf8");
}

function isLeadGen(campaign) {
  const name = campaign.name.toLowerCase();
  return (
    campaign.objective === "OUTCOME_LEADS" ||
    name.includes("lead") ||
    name.includes("sign up") ||
    name.includes("recruit") ||
    name.includes("birthday") ||
    name.includes("booth")
  );
}

function isRecruiting(campaign) {
  return campaign.name.toLowerCase().includes("recruit");
}

function eventGroup(campaign) {
  const name = campaign.name.toLowerCase();
  if (name.includes("recruit") || name.includes("birthday") || name.includes("booth") || name.includes("always-on") || name.includes("launch") || name.includes("casa |") || (name.includes("club casa") && name.includes("on sale"))) {
    return "Club Casa (Brand / Ongoing)";
  }
  if (name.includes("casa261226") || name.includes("26 dec")) return "Club Casa 26 Dec";
  if (name.includes("casa191226") || name.includes("19 dec")) return "Club Casa 19 Dec";
  if (name.includes("casa121226") || name.includes("12 dec")) return "Club Casa 12 Dec";
  if (/(^|[^0-9])5 dec/.test(name) || name.includes("sat 5 dec")) return "Club Casa 5 Dec";
  if (name.includes("yasmin") || name.includes("timber yard") || name.includes("testpress")) {
    return "Yasmin / Testpress 22 Jan";
  }
  if (name.includes("justin jay") || name.includes("jjhowler")) return "Justin Jay 31 Jan";
  if (name.includes("shuffa")) return "SHUFFA 6 Feb";
  if (name.includes("substation")) return "Four To Eight";
  if (name.includes("overtime")) return "OVERTIME";
  if (name.includes("sandbox")) return "Sandbox Afterparty";
  if (name.includes("club casa") || name.includes("casa")) return "Club Casa (Brand / Ongoing)";
  return "Other";
}

function signalFor(campaign, sourceSignal) {
  const leads = num(campaign.leads);
  const spend = num(campaign.spendAud ?? campaign.spend);
  const cpl = leads > 0 ? spend / leads : null;
  if (isRecruiting(campaign)) {
    return {
      signal: "RECRUITING / HOLD",
      note: `Recruiting campaign. Judge on cost per lead, not ticket volume. ${Math.round(leads)} leads at ${cpl ? `$${cpl.toFixed(2)}` : "n/a"} CPL. Hold ticket-spend rules off this campaign.`,
    };
  }
  if (isLeadGen(campaign)) {
    if (cpl !== null && cpl <= 20) {
      return {
        signal: "HOLD",
        note: `Lead campaign. ${Math.round(leads)} leads at $${cpl.toFixed(2)} CPL. Hold and keep judging on CPL, not ticket volume.`,
      };
    }
    if (cpl !== null && cpl > 40) {
      return {
        signal: "PULL BACK",
        note: `Lead campaign CPL is high at $${cpl.toFixed(2)}. Pull back until cost per lead improves.`,
      };
    }
    return {
      signal: "HOLD",
      note: `Lead campaign with ${Math.round(leads)} leads. Judge on CPL, not ticket volume.`,
    };
  }
  if (campaign.name.toLowerCase().includes("yasmin") && campaign.name.toLowerCase().includes("boxing day")) {
    return {
      signal: sourceSignal?.signal === "PUSH" ? "HOLD" : sourceSignal?.signal || "HOLD",
      note: "Paused Yasmin Boxing Day campaign hit 3.27 ROAS and is the best lever if ramping early.",
    };
  }
  const signal = sourceSignal?.signal || "HOLD";
  const safeSignal = signal === "PUSH" && isLeadGen(campaign) ? "HOLD" : signal;
  const reasons = (sourceSignal?.reasons ?? []).map(cleanCopy);
  return {
    signal: safeSignal,
    note: reasons[0] || `${campaign.name} is on ${safeSignal}.`,
  };
}

export function buildMetaAds({ rawDir, parseCsv, baseline, upcoming }) {
  const summary = JSON.parse(readMeta(rawDir, "meta_ads_summary.json"));
  const campaignsFile = JSON.parse(readMeta(rawDir, "meta_campaigns_active.json"));
  const signalsFile = JSON.parse(readMeta(rawDir, "meta_push_signals.json"));
  const dowRows = parseCsv(readMeta(rawDir, "meta_spend_by_dow.csv"));
  const ticketRows = parseCsv(readMeta(rawDir, "meta_vs_tickets_campaigns.csv"));
  const dailyAccount = parseCsv(readMeta(rawDir, "meta_daily_account_spend.csv"));
  const dailyCampaign = parseCsv(readMeta(rawDir, "meta_daily_campaign_spend.csv"));

  const year = summary.account_spend_by_year?.["2026"] ?? {};
  const spend = num(year.spend);
  const purchaseValue = num(year.purchase_value);
  const overview = {
    accountId: summary.account_id,
    accountName: summary.account?.name || "Ashby Projects Ad Account",
    windowLabel: "2 JUL 2026 TO 28 DEC 2026",
    generatedAtMelbourne: summary.generated_at_melbourne,
    spendAud: spend,
    impressions: num(year.impressions),
    clicks: num(year.clicks),
    purchases: num(year.purchases),
    purchaseValueAud: purchaseValue,
    roas: spend ? round2(purchaseValue / spend) : 0,
    campaignCount: ticketRows.length,
    activeCount: campaignsFile.active_campaigns?.length ?? 0,
  };

  const monthlyMap = new Map();
  for (const row of dailyAccount) {
    const month = String(row.date_start || "").slice(0, 7);
    if (!month) continue;
    const current = monthlyMap.get(month) ?? { month, spendAud: 0, purchases: 0, purchaseValueAud: 0 };
    current.spendAud += num(row.spend);
    current.purchases += num(row.purchases);
    current.purchaseValueAud += num(row.purchase_value);
    monthlyMap.set(month, current);
  }
  const monthly = [...monthlyMap.values()]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((row) => ({
      ...row,
      spendAud: round2(row.spendAud),
      purchaseValueAud: round2(row.purchaseValueAud),
      label: row.month,
    }));

  const lastDate = dailyCampaign.reduce(
    (max, row) => (row.date_start > max ? row.date_start : max),
    "",
  );
  const last7Start = (() => {
    const date = new Date(`${lastDate}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - 6);
    return date.toISOString().slice(0, 10);
  })();
  const last7ByCampaign = new Map();
  const dailyByCampaign = {};
  for (const row of dailyCampaign) {
    if (!dailyByCampaign[row.campaign_id]) dailyByCampaign[row.campaign_id] = [];
    dailyByCampaign[row.campaign_id].push({
      date: row.date_start,
      spendAud: num(row.spend),
      impressions: num(row.impressions),
      clicks: num(row.clicks),
      purchases: num(row.purchases),
    });
    if (row.date_start < last7Start) continue;
    last7ByCampaign.set(
      row.campaign_id,
      (last7ByCampaign.get(row.campaign_id) ?? 0) + num(row.spend),
    );
  }
  for (const campaignId of Object.keys(dailyByCampaign)) {
    dailyByCampaign[campaignId].sort((a, b) => a.date.localeCompare(b.date));
  }

  const signalById = new Map((signalsFile.signals ?? []).map((row) => [row.campaign_id, row]));
  const ticketById = new Map(ticketRows.map((row) => [row.campaign_id, row]));
  const campaignSource = [...(campaignsFile.all_campaigns ?? [])];
  const knownIds = new Set(campaignSource.map((campaign) => campaign.id));
  for (const row of ticketRows) {
    if (knownIds.has(row.campaign_id)) continue;
    campaignSource.push({
      id: row.campaign_id,
      name: row.campaign_name,
      status: row.effective_status || "UNKNOWN",
      effective_status: row.effective_status || "UNKNOWN",
      objective: row.objective,
      daily_budget_aud: null,
      lifetime_budget_aud: null,
      window_totals: {
        spend: num(row.spend_aud),
        purchases: num(row.meta_purchases),
        purchase_value: num(row.meta_purchase_value_aud),
        leads: num(row.meta_leads),
      },
    });
  }

  const campaigns = campaignSource.map((campaign) => {
    const ticket = ticketById.get(campaign.id) ?? {};
    const sourceSignal = signalById.get(campaign.id);
    const spendAud = num(campaign.window_totals?.spend ?? ticket.spend_aud);
    const purchases = num(campaign.window_totals?.purchases ?? ticket.meta_purchases);
    const purchaseValueAud = num(campaign.window_totals?.purchase_value ?? ticket.meta_purchase_value_aud);
    const leads = num(campaign.window_totals?.leads ?? ticket.meta_leads);
    const built = {
      id: campaign.id,
      name: cleanCopy(campaign.name),
      status: campaign.effective_status || campaign.status || "UNKNOWN",
      objective: campaign.objective,
      dailyBudgetAud: campaign.daily_budget_aud,
      lifetimeBudgetAud: campaign.lifetime_budget_aud,
      spendAud,
      impressions: num(ticket.impressions ?? campaign.window_totals?.impressions),
      clicks: num(ticket.clicks ?? campaign.window_totals?.clicks),
      spendLast7dAud: round2(last7ByCampaign.get(campaign.id) ?? num(sourceSignal?.spend_last_7d_aud)),
      purchases,
      purchaseValueAud,
      roas: spendAud ? round2(purchaseValueAud / spendAud) : 0,
      leads,
      cplAud: leads ? round2(spendAud / leads) : null,
      daysToEvent: sourceSignal?.days_to_event ?? null,
      eventDate: sourceSignal?.next_event_date ?? ticket.event_dates ?? "",
      group: eventGroup({ name: campaign.name }),
      leadGen: isLeadGen({ name: campaign.name, objective: campaign.objective }),
      recruiting: isRecruiting({ name: campaign.name }),
    };
    const judged = signalFor(built, sourceSignal);
    return { ...built, signal: judged.signal, actionNote: cleanCopy(judged.note) };
  });

  const recommended = baseline.day_of_week.Overall.pre_event_only.days;
  const totalMetaSpend = dowRows.reduce((sum, row) => sum + num(row.meta_spend_aud), 0);
  const weekday = WEEKDAYS.map((day) => {
    const actual = dowRows.find((row) => row.day_of_week === day) ?? {};
    const rec = recommended.find((row) => row.day_of_week === day) ?? {};
    const spendAud = num(actual.meta_spend_aud);
    return {
      day,
      actualSpendAud: spendAud,
      actualSharePct: totalMetaSpend ? round2((spendAud / totalMetaSpend) * 100) : 0,
      recommendedSharePct: num(rec.paid_ticket_share_pct),
      purchases: num(actual.meta_purchases),
      costPerPurchaseAud: num(actual.meta_cost_per_purchase),
    };
  });

  const groups = new Map();
  for (const campaign of campaigns) {
    const current = groups.get(campaign.group) ?? {
      group: campaign.group,
      spendAud: 0,
      purchases: 0,
      purchaseValueAud: 0,
      leads: 0,
      campaigns: 0,
      activeCampaigns: 0,
    };
    current.spendAud += campaign.spendAud;
    current.purchases += campaign.purchases;
    current.purchaseValueAud += campaign.purchaseValueAud;
    current.leads += campaign.leads;
    current.campaigns += 1;
    if (campaign.status === "ACTIVE") current.activeCampaigns += 1;
    groups.set(campaign.group, current);
  }

  const snapshotByGroup = {
    "Yasmin / Testpress 22 Jan": upcoming.find((show) => show.id.includes("yasmin"))?.sold ?? null,
    "Justin Jay 31 Jan": upcoming.find((show) => show.id.includes("justin"))?.sold ?? null,
    "SHUFFA 6 Feb": upcoming.find((show) => show.id.includes("shuffa"))?.sold ?? null,
  };

  const events = [...groups.values()]
    .map((row) => ({
      ...row,
      spendAud: round2(row.spendAud),
      purchaseValueAud: round2(row.purchaseValueAud),
      roas: row.spendAud ? round2(row.purchaseValueAud / row.spendAud) : 0,
      eventfloSnapshotTickets: snapshotByGroup[row.group] ?? null,
      eventflo: Boolean(snapshotByGroup[row.group] !== undefined && snapshotByGroup[row.group] !== null),
    }))
    .sort((a, b) => b.spendAud - a.spendAud);

  const upcomingSignals = {
    "yasmin-timber-yard-2027": events.find((row) => row.group === "Yasmin / Testpress 22 Jan"),
    "justin-jay-howler-2027": events.find((row) => row.group === "Justin Jay 31 Jan"),
    "shuffa-bourke-2027": events.find((row) => row.group === "SHUFFA 6 Feb"),
  };

  const activeSignals = {};
  for (const campaign of campaigns.filter((row) => row.status === "ACTIVE")) {
    if (campaign.group === "Yasmin / Testpress 22 Jan") activeSignals["yasmin-timber-yard-2027"] = campaign;
    if (campaign.group === "Justin Jay 31 Jan") activeSignals["justin-jay-howler-2027"] = campaign;
    if (campaign.group === "SHUFFA 6 Feb") activeSignals["shuffa-bourke-2027"] = campaign;
  }

  return {
    overview,
    monthly,
    campaigns,
    activeCampaigns: campaigns.filter((row) => row.status === "ACTIVE"),
    pausedCampaigns: campaigns.filter((row) => row.status !== "ACTIVE"),
    weekday,
    events,
    upcomingSignals: Object.fromEntries(
      Object.entries(upcomingSignals).map(([id, rollup]) => [
        id,
        {
          spendAud: rollup?.spendAud ?? 0,
          roas: rollup?.roas ?? 0,
          signal: activeSignals[id]?.signal ?? "HOLD",
          purchases: rollup?.purchases ?? 0,
        },
      ]),
    ),
    dailyByCampaign,
    notes: [
      "Eventflo events Yasmin, Justin Jay and SHUFFA use Meta purchases and ROAS plus approximate Eventflo snapshot counts until Eventflo daily exports are added.",
      "Meta pixel purchases are directional. Square door sales are excluded.",
      "act_1281049080328470 does not currently contain Sikoti NYE, Nerve, or Stamina campaigns. Assign those ad accounts to the grokbot system user in Meta Business Settings to include them.",
    ],
  };
}
