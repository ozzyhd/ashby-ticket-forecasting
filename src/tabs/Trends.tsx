import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Baseline, CategoryKey, DayWindow, Meta } from "../types";
import { CornerFrame } from "../components/CornerFrame";
import { hourShares, milestones, weekdayShares } from "../lib/forecast";
import { formatPct } from "../lib/format";

const FILTERS: Array<{ key: CategoryKey; label: string }> = [
  { key: "Overall", label: "Overall" },
  { key: "Nerve Melbourne", label: "Nerve Melbourne" },
  { key: "Stamina Club", label: "Stamina Club" },
  { key: "Club Casa", label: "Club Casa" },
  { key: "Standalone Shows", label: "Standalone Shows" },
  {
    key: "Standalone Shows excl. Sandbox festival",
    label: "Standalone ex-Sandbox",
  },
];

const COMPARE: Array<{ key: CategoryKey; color: string }> = [
  { key: "Nerve Melbourne", color: "#A0FF00" },
  { key: "Stamina Club", color: "#FFFFFF" },
  { key: "Club Casa", color: "#38BDF8" },
  { key: "Standalone Shows", color: "#F59E0B" },
];

export function Trends({ baseline, meta }: { baseline: Baseline; meta: Meta }) {
  const [category, setCategory] = useState<CategoryKey>("Overall");
  const [window, setWindow] = useState<DayWindow>("pre_event_only");

  const days = useMemo(
    () =>
      weekdayShares(baseline, category, window).map((day) => ({
        day: day.day_of_week.slice(0, 3).toUpperCase(),
        share: day.paid_ticket_share_pct,
        avg: day.avg_paid_tickets_per_active_day,
        peak: day.index_vs_even_share >= 1.2,
      })),
    [baseline, category, window],
  );

  const hours = useMemo(
    () =>
      hourShares(baseline, category, window).map((hour) => ({
        hour: `${String(hour.hour).padStart(2, "0")}:00`,
        share: hour.share_pct,
        peak: hour.hour >= 18 && hour.hour <= 22,
      })),
    [baseline, category, window],
  );

  const pacing = useMemo(() => {
    const rows: Array<Record<string, number | string>> = [];
    const curves = COMPARE.map((item) => ({
      ...item,
      points: milestones(baseline, item.key),
    }));
    const daysOut = [30, 21, 14, 7, 5, 3, 2, 1, 0];
    for (const mark of daysOut) {
      const row: Record<string, number | string> = { mark: `T-${mark}D` };
      for (const curve of curves) {
        const point = curve.points.find((item) => item.days_out === mark);
        row[curve.key] = point?.pooled_cumulative_pct ?? 0;
      }
      rows.push(row);
    }
    return rows;
  }, [baseline]);

  return (
    <div className="show-grid">
      <CornerFrame>
        <h2>Historical Trends Explorer</h2>
        <p className="note">
          {meta.archiveEventCount} events, {meta.paidTickets.toLocaleString("en-AU")} paid
          tickets. Use pre-event buying for ad spend. All days includes the event-day rush.
        </p>
        <div className="toggle">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              className={`tab ${category === item.key ? "active" : ""}`}
              type="button"
              onClick={() => setCategory(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="toggle">
          <button
            className={`tab ${window === "pre_event_only" ? "active" : ""}`}
            type="button"
            onClick={() => setWindow("pre_event_only")}
          >
            Pre-Event Buying Only (Days Out 1+)
          </button>
          <button
            className={`tab ${window === "all_days" ? "active" : ""}`}
            type="button"
            onClick={() => setWindow("all_days")}
          >
            All Days Including Event-Day Rush
          </button>
        </div>
      </CornerFrame>

      <div className="chart-grid">
        <CornerFrame className="panel">
          <h3>Day-of-Week Buying Share</h3>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={days}>
                <CartesianGrid stroke="#242424" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
                />
                <YAxis
                  tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
                />
                <Tooltip
                  formatter={(value) => `${Number(value).toFixed(1)}%`}
                  contentStyle={{
                    background: "#111",
                    border: "1px solid #242424",
                    fontFamily: "IBM Plex Mono",
                  }}
                />
                <Bar dataKey="share" name="Share %">
                  {days.map((day) => (
                    <Cell key={day.day} fill={day.peak ? "#A0FF00" : "#6B7280"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CornerFrame>
        <CornerFrame className="panel">
          <h3>Avg Tickets / Active Day</h3>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={days}>
                <CartesianGrid stroke="#242424" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
                />
                <YAxis
                  tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
                />
                <Tooltip
                  formatter={(value) => Number(value).toFixed(1)}
                  contentStyle={{
                    background: "#111",
                    border: "1px solid #242424",
                    fontFamily: "IBM Plex Mono",
                  }}
                />
                <Bar dataKey="avg" name="Avg tickets" fill="#38BDF8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CornerFrame>
      </div>

      <CornerFrame className="panel">
        <h3>Hour-of-Day Buying Curve (00:00 to 23:00 AEDT)</h3>
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={hours}>
              <CartesianGrid stroke="#242424" />
              <XAxis
                dataKey="hour"
                tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis
                tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              />
              <Tooltip
                formatter={(value) => `${Number(value).toFixed(1)}%`}
                contentStyle={{
                  background: "#111",
                  border: "1px solid #242424",
                  fontFamily: "IBM Plex Mono",
                }}
              />
              <Bar dataKey="share" name="Share %">
                {hours.map((hour) => (
                  <Cell key={hour.hour} fill={hour.peak ? "#A0FF00" : "#6B7280"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CornerFrame>

      <CornerFrame className="panel">
        <h3>Days-Out Cumulative Pacing Curve (T-30d to T-0d)</h3>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <LineChart data={pacing}>
              <CartesianGrid stroke="#242424" />
              <XAxis
                dataKey="mark"
                tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis
                tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              />
              <Tooltip
                formatter={(value) => `${Number(value).toFixed(1)}%`}
                contentStyle={{
                  background: "#111",
                  border: "1px solid #242424",
                  fontFamily: "IBM Plex Mono",
                }}
              />
              <Legend />
              {COMPARE.map((item) => (
                <Line
                  key={item.key}
                  type="monotone"
                  dataKey={item.key}
                  stroke={item.color}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CornerFrame>

      <div className="callout">
        {meta.coverageNote} Peak weekday share on this view:{" "}
        {formatPct(Math.max(...days.map((day) => day.share)))}.
      </div>
    </div>
  );
}
