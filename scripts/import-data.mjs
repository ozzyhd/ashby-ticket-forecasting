import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

console.log(
  `Imported ${archiveEvents.length} archive events, ${salesRows.length} daily sales rows, ${upcoming.length} upcoming shows.`,
);
