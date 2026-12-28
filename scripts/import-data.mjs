import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildMetaAds } from "./import-meta-ads.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rawDir = path.join(root, "data", "raw");
const outDir = path.join(root, "src", "data");

function read(name) {
  const file = path.join(rawDir, name);
  if (!fs.existsSync(file)) {
    throw new Error(`Missing raw file: ${file}`);
  }
  return fs.readFileSync(file, "utf8");
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((value) => value.length > 0)) rows.push(row);
  }
  const [header, ...body] = rows;
  return body.map((values) => {
    const record = {};
    header.forEach((key, index) => {
      record[key] = values[index] ?? "";
    });
    return record;
  });
}

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function cleanCopy(value) {
  return String(value ?? "").replaceAll("—", "-").replaceAll("–", "-");
}

const MAIN_CATEGORIES = new Set([
  "Nerve Melbourne",
  "Stamina Club",
  "Club Casa",
  "Standalone Shows",
]);

const CLUB_CATEGORIES = new Set(["Nerve Melbourne", "Stamina Club", "Club Casa"]);

const STANDALONE_PHASES = [
  { id: "launch", label: "Launch / 60+ Days Out", minDays: 60, maxDays: 999 },
  { id: "d30-59", label: "30-59 Days Out", minDays: 30, maxDays: 59 },
  { id: "d15-29", label: "15-29 Days Out", minDays: 15, maxDays: 29 },
  { id: "d8-14", label: "8-14 Days Out", minDays: 8, maxDays: 14 },
  { id: "final-week", label: "Final Week / 4-7 Days Out", minDays: 4, maxDays: 7 },
  { id: "final-72h", label: "Final 72h / 1-3 Days Out", minDays: 1, maxDays: 3 },
  { id: "event-day", label: "Event Day / 0 Days Out", minDays: 0, maxDays: 0 },
];

const CLUB_PHASES = [
  { id: "d15-plus", label: "15+ Days Out", minDays: 15, maxDays: 999 },
  { id: "d8-14", label: "8-14 Days Out", minDays: 8, maxDays: 14 },
  { id: "d4-7", label: "4-7 Days Out", minDays: 4, maxDays: 7 },
  { id: "d1-3", label: "1-3 Days Out", minDays: 1, maxDays: 3 },
  { id: "event-day", label: "Event Day / 0 Days Out", minDays: 0, maxDays: 0 },
];

const baseline = JSON.parse(read("daily_sales_baseline_summary.json"));
const catalogueRows = parseCsv(read("event_catalogue.csv"));
const salesRows = parseCsv(read("eventbrite_daily_ticket_sales.csv"));

const catalogue = catalogueRows.map((row) => ({
  orgId: row.org_id,
  eventId: row.event_id,
  eventName: cleanCopy(row.event_name),
  category: row.category,
  subtype: row.subtype,
  status: row.status,
  eventDate: row.event_date,
  venue: row.venue,
  paidTickets: num(row.paid_tickets),
  freeTickets: num(row.free_tickets),
}));

const archiveEvents = catalogue
  .filter((event) => MAIN_CATEGORIES.has(event.category) && event.paidTickets > 0)
  .sort((a, b) => b.eventDate.localeCompare(a.eventDate) || a.eventName.localeCompare(b.eventName));

const salesByEvent = {};
for (const row of salesRows) {
  const eventId = row.event_id;
  if (!salesByEvent[eventId]) salesByEvent[eventId] = [];
  salesByEvent[eventId].push({
    saleDate: row.sale_date,
    dayOfWeek: row.day_of_week,
    daysOut: num(row.days_out),
    paidOrders: num(row.paid_orders),
    paidTickets: num(row.paid_tickets),
    freeTickets: num(row.free_tickets),
    faceRevenueAud: num(row.face_revenue_aud),
    grossRevenueAud: num(row.gross_revenue_aud),
  });
}
for (const eventId of Object.keys(salesByEvent)) {
  salesByEvent[eventId].sort((a, b) => a.saleDate.localeCompare(b.saleDate));
}

function daysToEvent(rawDaysOut) {
  const days = num(rawDaysOut);
  return days < 0 ? 0 : days;
}

function phaseFor(days, phases) {
  return phases.find((phase) => days >= phase.minDays && days <= phase.maxDays) ?? phases[0];
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function normalisePct(values) {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total <= 0) return values.map(() => 0);
  const raw = values.map((value) => (value / total) * 100);
  const rounded = raw.map((value) => round1(value));
  const drift = round1(100 - rounded.reduce((sum, value) => sum + value, 0));
  if (rounded.length > 0) {
    const maxIndex = rounded.indexOf(Math.max(...rounded));
    rounded[maxIndex] = round1(rounded[maxIndex] + drift);
  }
  return rounded;
}

function actionFor(kind, phase, ticketSharePct) {
  if (phase.id === "event-day") return "FINAL CALL";
  if (phase.id === "final-72h" || phase.id === "d1-3") return "MAX PUSH";
  if (phase.id === "final-week" || phase.id === "d4-7") {
    return ticketSharePct >= 12 ? "MAX PUSH" : "RAMP UP";
  }
  if (phase.id === "launch") return ticketSharePct >= 10 ? "PUSH HARD" : "RAMP UP";
  if (phase.id === "d8-14") return ticketSharePct >= 12 ? "RAMP UP" : "HOLD / RETARGET";
  if (phase.id === "d15-plus" || phase.id === "d15-29" || phase.id === "d30-59") {
    return ticketSharePct >= 16 ? "RAMP UP" : "HOLD / RETARGET";
  }
  return kind === "standalone" ? "HOLD / RETARGET" : "HOLD / RETARGET";
}

function tacticalNote(kind, phase, ticketSharePct, budgetSharePct, action) {
  const share = `${ticketSharePct.toFixed(1)}%`;
  const budget = `${budgetSharePct.toFixed(1)}%`;
  const windows =
    kind === "standalone"
      ? "Wednesday to Friday, plus 12:00 and 18:00 to 23:00 AEDT"
      : "Wednesday to Friday, 18:00 to 23:00 AEDT";
  if (action === "FINAL CALL") {
    return `Event day holds ${share} of tickets. Keep ${budget} of budget for a final call on ${windows}, because same-night buying is hard for ads to catch.`;
  }
  if (action === "PUSH HARD") {
    return `${phase.label} holds ${share} of tickets. Push hard with ${budget} of campaign budget, stacked on ${windows}.`;
  }
  if (action === "MAX PUSH") {
    return `${phase.label} takes ${share} of tickets. Max push ${budget} of budget into ${windows}.`;
  }
  if (action === "RAMP UP") {
    return `${phase.label} is lifting at ${share} of tickets. Ramp to ${budget} of budget on ${windows}.`;
  }
  return `${phase.label} is a quieter window at ${share} of tickets. Hold ${budget} of budget, retarget warm audiences, and keep ${windows} covered.`;
}

function buildLifecycle(kind, phases, filterFn) {
  const ticketsByPhase = Object.fromEntries(phases.map((phase) => [phase.id, 0]));
  const curveMap = new Map();
  let totalTickets = 0;
  let preEventTickets = 0;
  const events = new Set();

  for (const row of salesRows) {
    if (!filterFn(row)) continue;
    const paid = num(row.paid_tickets);
    if (paid <= 0) continue;
    const days = daysToEvent(row.days_out);
    const phase = phaseFor(days, phases);
    ticketsByPhase[phase.id] += paid;
    totalTickets += paid;
    if (days >= 1) preEventTickets += paid;
    events.add(row.event_id);
    const curveCap = kind === "standalone" ? 60 : 30;
    const curveKey = days >= curveCap ? curveCap : days;
    curveMap.set(curveKey, (curveMap.get(curveKey) ?? 0) + paid);
  }

  const ticketShares = phases.map((phase) =>
    totalTickets ? round1((ticketsByPhase[phase.id] / totalTickets) * 100) : 0,
  );
  const eventDayIndex = phases.findIndex((phase) => phase.id === "event-day");
  const eventDayTicketShare = ticketShares[eventDayIndex] ?? 0;
  const eventDayBudgetShare = round1(
    Math.min(18, eventDayTicketShare * (kind === "standalone" ? 0.75 : 0.2)),
  );
  const preEventPool = Math.max(0, 100 - eventDayBudgetShare);
  const preEventWeights = phases.map((phase, index) =>
    phase.id === "event-day" ? 0 : ticketsByPhase[phase.id],
  );
  const preEventShares = normalisePct(preEventWeights);
  const budgetShares = phases.map((phase, index) => {
    if (phase.id === "event-day") return eventDayBudgetShare;
    return round1((preEventShares[index] / 100) * preEventPool);
  });
  const budgetDrift = round1(100 - budgetShares.reduce((sum, value) => sum + value, 0));
  const maxBudgetIndex = budgetShares.indexOf(Math.max(...budgetShares));
  budgetShares[maxBudgetIndex] = round1(budgetShares[maxBudgetIndex] + budgetDrift);

  const builtPhases = phases.map((phase, index) => {
    const ticketSharePct = ticketShares[index];
    const budgetSharePct = budgetShares[index];
    const action = actionFor(kind, phase, ticketSharePct);
    return {
      id: phase.id,
      label: phase.label,
      minDays: phase.minDays,
      maxDays: phase.maxDays === 999 ? null : phase.maxDays,
      paidTickets: ticketsByPhase[phase.id],
      ticketSharePct,
      budgetSharePct,
      action,
      tacticalNote: tacticalNote(kind, phase, ticketSharePct, budgetSharePct, action),
    };
  });

  const maxCurveDay = kind === "standalone" ? 60 : 30;
  const curve = [];
  for (let days = maxCurveDay; days >= 0; days -= 1) {
    const paidTickets = curveMap.get(days) ?? 0;
    curve.push({
      daysToEvent: days,
      label: days === maxCurveDay ? `${maxCurveDay}+` : String(days),
      paidTickets,
      ticketSharePct: totalTickets ? round1((paidTickets / totalTickets) * 100) : 0,
    });
  }

  return {
    kind,
    events: events.size,
    paidTickets: totalTickets,
    preEventPaidTickets: preEventTickets,
    phases: builtPhases,
    curve,
  };
}

const lifecycle = {
  generatedFrom: "eventbrite_daily_ticket_sales.csv",
  note: "Lifecycle shares use paid Eventbrite tickets. After-midnight event-night sales (raw days_out -1) count as event day. Recommended Meta budget follows pre-event demand, with a capped event-day final-call slice because same-night club buying is hard for ads to influence.",
  standalone: buildLifecycle(
    "standalone",
    STANDALONE_PHASES,
    (row) => row.category === "Standalone Shows",
  ),
  clubNights: buildLifecycle(
    "club",
    CLUB_PHASES,
    (row) => CLUB_CATEGORIES.has(row.category),
  ),
};

const upcoming = [
  {
    id: "sikoti-nye-2026",
    name: "Sikoti NYE",
    venue: "Melbourne Pavilion",
    eventDate: "2026-12-31",
    platform: "Eventbrite",
    category: "Standalone Shows",
    forecastCategory: "Standalone Shows excl. Sandbox festival",
    sold: 634,
    target: 1695,
    capacity: 2500,
    breakEven: 1200,
    avgPrice: 68.5,
    faceRevenue: 110000,
    revenueTarget: 110000,
    notes: "Standalone show. Avg ticket about $65 to $72. Revenue target $110,000.",
  },
  {
    id: "yasmin-timber-yard-2027",
    name: "Yasmin Gardezi, T E S T P R E S S & BURNR",
    venue: "The Timber Yard",
    eventDate: "2027-01-22",
    platform: "Eventflo",
    category: "Standalone Shows",
    forecastCategory: "Standalone Shows excl. Sandbox festival",
    sold: 812,
    target: 2500,
    capacity: 2500,
    breakEven: 1402,
    avgPrice: 79.26,
    faceRevenue: 64357,
    revenueTarget: 198150,
    notes: "Eventflo show. Face revenue $64,357 at last weekly sync.",
  },
  {
    id: "justin-jay-howler-2027",
    name: "JUSTIN JAY",
    venue: "Howler Brunswick",
    eventDate: "2027-01-31",
    platform: "Eventflo",
    category: "Standalone Shows",
    forecastCategory: "Standalone Shows excl. Sandbox festival",
    sold: 95,
    target: 600,
    capacity: 600,
    breakEven: 310,
    avgPrice: 29.29,
    faceRevenue: 2783,
    revenueTarget: 17574,
    notes: "Eventflo show. Face revenue $2,783 at last weekly sync.",
  },
  {
    id: "shuffa-bourke-2027",
    name: "SHUFFA [UK] + Sophia Violet [UK]",
    venue: "Bourke St Courtyard",
    eventDate: "2027-02-06",
    platform: "Eventflo",
    category: "Standalone Shows",
    forecastCategory: "Standalone Shows excl. Sandbox festival",
    sold: 51,
    target: 1200,
    capacity: 1200,
    breakEven: 520,
    avgPrice: 28.47,
    faceRevenue: 1452,
    revenueTarget: 34164,
    notes: "Eventflo show. Face revenue $1,452 at last weekly sync.",
  },
];

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function daysBetween(startIso, endIso) {
  const start = Date.parse(`${startIso}T00:00:00Z`);
  const end = Date.parse(`${endIso}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

function buildCompareEvent(event, sales) {
  const rows = [...sales].sort((a, b) => a.saleDate.localeCompare(b.saleDate));
  const paidTickets = rows.reduce((sum, row) => sum + row.paidTickets, 0) || event.paidTickets;
  const faceRevenue = rows.reduce((sum, row) => sum + row.faceRevenueAud, 0);
  const grossRevenue = rows.reduce((sum, row) => sum + row.grossRevenueAud, 0);
  const peakDayTickets = rows.reduce((max, row) => Math.max(max, row.paidTickets), 0);
  const final7Tickets = rows.reduce((sum, row) => {
    const days = row.daysOut < 0 ? 0 : row.daysOut;
    return days <= 7 ? sum + row.paidTickets : sum;
  }, 0);
  const firstSaleDate = rows[0]?.saleDate ?? event.eventDate;
  const lastSaleDate = rows[rows.length - 1]?.saleDate ?? event.eventDate;
  const daysOnSale = Math.max(1, daysBetween(firstSaleDate, lastSaleDate) + 1);
  const byDays = new Map();
  const weekdayTickets = Object.fromEntries(WEEKDAYS.map((day) => [day, 0]));
  for (const row of rows) {
    const days = row.daysOut < 0 ? 0 : row.daysOut;
    byDays.set(days, (byDays.get(days) ?? 0) + row.paidTickets);
    if (weekdayTickets[row.dayOfWeek] !== undefined) {
      weekdayTickets[row.dayOfWeek] += row.paidTickets;
    }
  }
  const maxDays = Math.max(0, ...byDays.keys(), 0);
  const pacing = [];
  let cumulative = 0;
  for (let days = maxDays; days >= 0; days -= 1) {
    const daily = byDays.get(days) ?? 0;
    cumulative += daily;
    pacing.push({
      daysOut: days,
      dailyTickets: daily,
      cumulativeTickets: cumulative,
      cumulativePct: paidTickets ? Math.round((cumulative / paidTickets) * 1000) / 10 : 0,
    });
  }
  return {
    id: event.eventId,
    name: event.eventName,
    category: event.category,
    eventDate: event.eventDate,
    venue: event.venue,
    status: event.status,
    source: "Eventbrite",
    hasDailySeries: rows.length > 0,
    paidTickets,
    faceRevenueAud: Math.round(faceRevenue * 100) / 100,
    grossRevenueAud: Math.round(grossRevenue * 100) / 100,
    avgTicketPriceAud: paidTickets ? Math.round((faceRevenue / paidTickets) * 100) / 100 : 0,
    peakDayTickets,
    final7SharePct: paidTickets ? Math.round((final7Tickets / paidTickets) * 1000) / 10 : 0,
    daysOnSale,
    firstSaleDate,
    lastSaleDate,
    maxDaysOut: maxDays,
    pacing,
    weekday: WEEKDAYS.map((day) => ({
      day,
      paidTickets: weekdayTickets[day],
      sharePct: paidTickets ? Math.round((weekdayTickets[day] / paidTickets) * 1000) / 10 : 0,
    })),
  };
}

const compareEvents = catalogue
  .filter((event) => MAIN_CATEGORIES.has(event.category) && event.paidTickets > 0)
  .map((event) => buildCompareEvent(event, salesByEvent[event.eventId] ?? []))
  .sort((a, b) => b.eventDate.localeCompare(a.eventDate) || a.name.localeCompare(b.name));

const eventbriteIds = new Set(compareEvents.map((event) => event.id));
for (const show of upcoming) {
  const showKey = show.name.toLowerCase();
  const matched = compareEvents.find((event) => {
    if (event.eventDate !== show.eventDate) return false;
    const eventName = event.name.toLowerCase();
    if (showKey.includes("sikoti") && eventName.includes("sikoti")) return true;
    return eventName.includes(showKey.split(" ")[0]);
  });
  if (matched) {
    matched.upcomingId = show.id;
    matched.displayName = show.name;
    continue;
  }
  if (eventbriteIds.has(show.id)) continue;
  compareEvents.unshift({
    id: show.id,
    name: show.name,
    displayName: show.name,
    category: show.category,
    eventDate: show.eventDate,
    venue: show.venue,
    status: "live",
    source: show.platform,
    hasDailySeries: false,
    paidTickets: show.sold,
    faceRevenueAud: show.faceRevenue,
    grossRevenueAud: show.faceRevenue,
    avgTicketPriceAud: show.avgPrice,
    peakDayTickets: 0,
    final7SharePct: 0,
    daysOnSale: 0,
    firstSaleDate: "",
    lastSaleDate: "",
    maxDaysOut: 0,
    pacing: [],
    weekday: WEEKDAYS.map((day) => ({ day, paidTickets: 0, sharePct: 0 })),
  });
}

const sikoti = compareEvents.find((event) => event.name.toLowerCase().includes("sikoti"));
const comparable =
  compareEvents.find((event) => event.name.includes("Four To Eight")) ??
  compareEvents.find((event) => event.category === "Standalone Shows" && event.status === "completed");

const compare = {
  defaultEventA: sikoti?.id ?? compareEvents[0]?.id ?? "",
  defaultEventB: comparable?.id ?? compareEvents[1]?.id ?? "",
  events: compareEvents,
};

const meta = {
  generatedAtMelbourne: baseline.generated_at_melbourne,
  dataUpdatedLabel: "28 DEC 2026 (WEEKLY AUTO-SYNC)",
  source: baseline.source,
  archiveEventCount: archiveEvents.length,
  paidOrders: baseline.coverage.Overall.paid_orders,
  paidTickets: baseline.coverage.Overall.paid_tickets,
  coverageNote:
    "Eventbrite coverage is 205 events. Eventflo, Oztix and Square door sales are tracked separately and are not in this historical baseline.",
};

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "baseline.json"), JSON.stringify(baseline));
fs.writeFileSync(path.join(outDir, "catalogue.json"), JSON.stringify(archiveEvents));
fs.writeFileSync(path.join(outDir, "daily-sales.json"), JSON.stringify(salesByEvent));
fs.writeFileSync(path.join(outDir, "upcoming.json"), JSON.stringify(upcoming, null, 2));
fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(meta, null, 2));
fs.writeFileSync(path.join(outDir, "lifecycle.json"), JSON.stringify(lifecycle, null, 2));
fs.writeFileSync(path.join(outDir, "compare.json"), JSON.stringify(compare));
const metaAds = buildMetaAds({ rawDir, parseCsv, baseline, upcoming });
fs.writeFileSync(path.join(outDir, "meta-ads.json"), JSON.stringify(metaAds));

console.log(
  `Imported ${archiveEvents.length} archive events, ${salesRows.length} daily sales rows, ${upcoming.length} upcoming shows.`,
);
console.log(
  `Lifecycle standalone ${lifecycle.standalone.paidTickets} tickets, club nights ${lifecycle.clubNights.paidTickets} tickets.`,
);
console.log(`Compare catalogue ${compare.events.length} events.`);
console.log(
  `Meta Ads ${metaAds.overview.campaignCount} campaigns, ${metaAds.overview.activeCount} active, spend ${metaAds.overview.spendAud}.`,
);
