import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import compareJson from "../data/compare.json";
import { CornerFrame } from "../components/CornerFrame";
import { formatAud, formatDateAu, formatInt, formatPct } from "../lib/format";
import type { CompareData, CompareEvent } from "../types";

const compare = compareJson as CompareData;

const FILTERS = [
  { id: "All", label: "All" },
  { id: "Standalone Shows", label: "Standalone" },
  { id: "Nerve Melbourne", label: "Nerve" },
  { id: "Stamina Club", label: "Stamina" },
  { id: "Club Casa", label: "Club Casa" },
] as const;

type CurveMode = "cumulative" | "percent" | "daily";

function eventLabel(event: CompareEvent) {
  const name = event.displayName || event.name;
  return `${formatDateAu(event.eventDate)}  ${name}`;
}

function deltaLabel(a: number, b: number, kind: "count" | "money" | "points" = "count") {
  const diff = a - b;
  const pct = b === 0 ? (a === 0 ? 0 : 100) : (diff / b) * 100;
  const sign = diff > 0 ? "+" : "";
  const value =
    kind === "money"
      ? formatAud(diff, 2)
      : kind === "points"
        ? `${diff.toFixed(1)} pts`
        : formatInt(diff);
  return `${sign}${value}  ${sign}${pct.toFixed(1)}%`;
}

function EventPicker({
  label,
  value,
  filter,
  query,
  onQuery,
  onChange,
}: {
  label: string;
  value: string;
  filter: string;
  query: string;
  onQuery: (value: string) => void;
  onChange: (value: string) => void;
}) {
  const options = compare.events.filter((event) => {
    if (filter !== "All" && event.category !== filter) return false;
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return (
      event.name.toLowerCase().includes(needle) ||
      (event.displayName ?? "").toLowerCase().includes(needle) ||
      event.venue.toLowerCase().includes(needle)
    );
  });
  const selectedVisible = options.some((event) => event.id === value);

  return (
    <div className="compare-picker">
      <label className="field">
        <span>{label} Search</span>
        <input
          value={query}
          placeholder="SEARCH NAME OR VENUE"
          onChange={(event) => onQuery(event.target.value)}
        />
      </label>
      <label className="field">
        <span>{label}</span>
        <select value={selectedVisible ? value : options[0]?.id ?? ""} onChange={(event) => onChange(event.target.value)}>
          {options.map((event) => (
            <option key={event.id} value={event.id}>
              {eventLabel(event)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function Compare() {
  const [filter, setFilter] = useState("All");
  const [queryA, setQueryA] = useState("");
  const [queryB, setQueryB] = useState("");
  const [eventAId, setEventAId] = useState(compare.defaultEventA);
  const [eventBId, setEventBId] = useState(compare.defaultEventB);
  const [mode, setMode] = useState<CurveMode>("cumulative");

  const visible = compare.events.filter(
    (event) => filter === "All" || event.category === filter,
  );
  const eventA =
    visible.find((event) => event.id === eventAId) ??
    compare.events.find((event) => event.id === eventAId) ??
    visible[0] ??
    compare.events[0];
  const eventB =
    visible.find((event) => event.id === eventBId) ??
    compare.events.find((event) => event.id === eventBId) ??
    visible[1] ??
    compare.events[1];

  const curve = useMemo(() => {
    const maxDays = Math.min(90, Math.max(eventA.maxDaysOut, eventB.maxDaysOut, 14));
    const mapA = new Map(eventA.pacing.map((point) => [point.daysOut, point]));
    const mapB = new Map(eventB.pacing.map((point) => [point.daysOut, point]));
    const rows = [];
    for (let days = maxDays; days >= 0; days -= 1) {
      const pointA = mapA.get(days);
      const pointB = mapB.get(days);
      const priorA = eventA.pacing.find((point) => point.daysOut > days);
      const priorB = eventB.pacing.find((point) => point.daysOut > days);
      rows.push({
        daysOut: days,
        label: String(days),
        a:
          mode === "daily"
            ? (pointA?.dailyTickets ?? 0)
            : mode === "percent"
              ? (pointA?.cumulativePct ?? priorA?.cumulativePct ?? 0)
              : (pointA?.cumulativeTickets ?? priorA?.cumulativeTickets ?? 0),
        b:
          mode === "daily"
            ? (pointB?.dailyTickets ?? 0)
            : mode === "percent"
              ? (pointB?.cumulativePct ?? priorB?.cumulativePct ?? 0)
              : (pointB?.cumulativeTickets ?? priorB?.cumulativeTickets ?? 0),
      });
    }
    return rows;
  }, [eventA, eventB, mode]);

  const weekday = eventA.weekday.map((day, index) => ({
    day: day.day.slice(0, 3).toUpperCase(),
    a: day.sharePct,
    b: eventB.weekday[index]?.sharePct ?? 0,
  }));

  const kpis = [
    {
      label: "Total Tickets Sold",
      a: formatInt(eventA.paidTickets),
      b: formatInt(eventB.paidTickets),
      delta: deltaLabel(eventA.paidTickets, eventB.paidTickets),
    },
    {
      label: "Gross Revenue AUD",
      a: formatAud(eventA.grossRevenueAud),
      b: formatAud(eventB.grossRevenueAud),
      delta: deltaLabel(eventA.grossRevenueAud, eventB.grossRevenueAud, "money"),
    },
    {
      label: "Average Ticket Price",
      a: formatAud(eventA.avgTicketPriceAud, 2),
      b: formatAud(eventB.avgTicketPriceAud, 2),
      delta: deltaLabel(eventA.avgTicketPriceAud, eventB.avgTicketPriceAud, "money"),
    },
    {
      label: "Peak Single-Day Sales",
      a: eventA.hasDailySeries ? formatInt(eventA.peakDayTickets) : "N/A",
      b: eventB.hasDailySeries ? formatInt(eventB.peakDayTickets) : "N/A",
      delta:
        eventA.hasDailySeries && eventB.hasDailySeries
          ? deltaLabel(eventA.peakDayTickets, eventB.peakDayTickets)
          : "Daily series unavailable",
    },
    {
      label: "Final 7 Day Share",
      a: eventA.hasDailySeries ? formatPct(eventA.final7SharePct) : "N/A",
      b: eventB.hasDailySeries ? formatPct(eventB.final7SharePct) : "N/A",
      delta:
        eventA.hasDailySeries && eventB.hasDailySeries
          ? deltaLabel(eventA.final7SharePct, eventB.final7SharePct, "points")
          : "Daily series unavailable",
    },
    {
      label: "Days On Sale",
      a: eventA.hasDailySeries ? formatInt(eventA.daysOnSale) : "N/A",
      b: eventB.hasDailySeries ? formatInt(eventB.daysOnSale) : "N/A",
      delta:
        eventA.hasDailySeries && eventB.hasDailySeries
          ? deltaLabel(eventA.daysOnSale, eventB.daysOnSale)
          : "Daily series unavailable",
    },
  ];

  return (
    <div className="show-grid">
      <CornerFrame>
        <h2>Head-to-Head Event Comparison</h2>
        <p className="note">
          Compare any historical or upcoming event in the weekly dataset. Defaults open on Sikoti
          NYE against a past standalone show. Eventflo upcoming shows appear with snapshot totals
          until a daily sales export is imported.
        </p>
        <div className="toggle">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              className={`tab ${filter === item.id ? "active" : ""}`}
              type="button"
              onClick={() => {
                setFilter(item.id);
                const next = compare.events.filter(
                  (event) => item.id === "All" || event.category === item.id,
                );
                const nextA = next.some((event) => event.id === eventAId)
                  ? eventAId
                  : next[0]?.id;
                const nextB = next.some((event) => event.id === eventBId)
                  ? eventBId
                  : next.find((event) => event.id !== nextA)?.id ?? next[0]?.id;
                if (nextA) setEventAId(nextA);
                if (nextB) setEventBId(nextB);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="compare-pickers">
          <EventPicker
            label="Event A"
            value={eventA.id}
            filter={filter}
            query={queryA}
            onQuery={setQueryA}
            onChange={setEventAId}
          />
          <EventPicker
            label="Event B"
            value={eventB.id}
            filter={filter}
            query={queryB}
            onQuery={setQueryB}
            onChange={setEventBId}
          />
        </div>
        <div className="compare-heads">
          <div>
            <div className="meta">Event A · Lime</div>
            <h3>{eventA.displayName || eventA.name}</h3>
            <p className="meta">
              {formatDateAu(eventA.eventDate)} · {eventA.venue} · {eventA.category} · {eventA.source}
            </p>
          </div>
          <div>
            <div className="meta">Event B · White</div>
            <h3>{eventB.displayName || eventB.name}</h3>
            <p className="meta">
              {formatDateAu(eventB.eventDate)} · {eventB.venue} · {eventB.category} · {eventB.source}
            </p>
          </div>
        </div>
      </CornerFrame>

      <div className="compare-kpis">
        {kpis.map((kpi) => (
          <CornerFrame key={kpi.label} className="kpi">
            <div className="label">{kpi.label}</div>
            <div className="compare-kpi-values">
              <strong>{kpi.a}</strong>
              <strong className="white">{kpi.b}</strong>
            </div>
            <div className="meta">{kpi.delta} vs Event B</div>
          </CornerFrame>
        ))}
      </div>

      <CornerFrame className="panel">
        <h3>Aligned Pacing Curve, Days Before Event</h3>
        <div className="toggle">
          <button
            className={`tab ${mode === "cumulative" ? "active" : ""}`}
            type="button"
            onClick={() => setMode("cumulative")}
          >
            Cumulative Tickets
          </button>
          <button
            className={`tab ${mode === "percent" ? "active" : ""}`}
            type="button"
            onClick={() => setMode("percent")}
          >
            Cumulative % Of Final Sales
          </button>
          <button
            className={`tab ${mode === "daily" ? "active" : ""}`}
            type="button"
            onClick={() => setMode("daily")}
          >
            Daily Tickets Sold
          </button>
        </div>
        <p className="note">
          Live events use sales to date for the cumulative percent view. Completed events use
          final paid sales.
        </p>
        {(!eventA.hasDailySeries || !eventB.hasDailySeries) && (
          <p className="note">
            One selected event has no daily Eventbrite series yet, so its pacing line stays flat
            until a daily export is imported.
          </p>
        )}
        <div style={{ width: "100%", height: 340 }}>
          <ResponsiveContainer>
            <LineChart data={curve}>
              <CartesianGrid stroke="#242424" />
              <XAxis
                dataKey="label"
                tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }} />
              <Tooltip
                formatter={(value) =>
                  mode === "percent" ? `${Number(value).toFixed(1)}%` : formatInt(Number(value))
                }
                labelFormatter={(label) => `${label} days before event`}
                contentStyle={{
                  background: "#111",
                  border: "1px solid #242424",
                  fontFamily: "IBM Plex Mono",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="a"
                name={eventA.displayName || eventA.name}
                stroke="#A0FF00"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="b"
                name={eventB.displayName || eventB.name}
                stroke="#FFFFFF"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CornerFrame>

      <CornerFrame className="panel">
        <h3>Day-of-Week Sales Split Comparison</h3>
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={weekday}>
              <CartesianGrid stroke="#242424" />
              <XAxis
                dataKey="day"
                tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }} />
              <Tooltip
                formatter={(value) => `${Number(value).toFixed(1)}%`}
                contentStyle={{
                  background: "#111",
                  border: "1px solid #242424",
                  fontFamily: "IBM Plex Mono",
                }}
              />
              <Legend />
              <Bar dataKey="a" name={eventA.displayName || eventA.name} fill="#A0FF00" />
              <Bar dataKey="b" name={eventB.displayName || eventB.name} fill="#FFFFFF" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CornerFrame>
    </div>
  );
}
