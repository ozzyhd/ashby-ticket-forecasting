import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Baseline, CategoryKey, UpcomingShow } from "../types";
import { CornerFrame } from "../components/CornerFrame";
import { LifecycleGuide } from "../components/LifecycleGuide";
import { forecastShow } from "../lib/forecast";
import { formatAud, formatInt, formatPct } from "../lib/format";
import { kindFromForecastCategory, phaseForDays } from "../lib/lifecycle";
import { daysUntil, type MelbourneClock } from "../lib/melbourne";

const CATEGORIES: Array<{ key: CategoryKey; label: string }> = [
  { key: "Nerve Melbourne", label: "Nerve Melbourne" },
  { key: "Stamina Club", label: "Stamina Club" },
  { key: "Club Casa", label: "Club Casa" },
  { key: "Standalone Shows", label: "Standalone Shows" },
  {
    key: "Standalone Shows excl. Sandbox festival",
    label: "Standalone ex-Sandbox",
  },
];

export function Forecaster({
  baseline,
  clock,
  seed,
  defaultCategory,
}: {
  baseline: Baseline;
  clock: MelbourneClock;
  seed: UpcomingShow | null;
  defaultCategory: CategoryKey;
}) {
  const [category, setCategory] = useState<CategoryKey>(defaultCategory);
  const [sold, setSold] = useState(seed?.sold ?? 200);
  const [daysOut, setDaysOut] = useState(
    seed ? Math.max(1, daysUntil(seed.eventDate, clock.isoDate)) : 14,
  );
  const [target, setTarget] = useState(seed?.target ?? 800);
  const [breakEven, setBreakEven] = useState(seed?.breakEven ?? 400);
  const [avgPrice, setAvgPrice] = useState(seed?.avgPrice ?? 45);
  const [boost, setBoost] = useState(0);

  useEffect(() => {
    if (!seed) return;
    setCategory(seed.forecastCategory);
    setSold(seed.sold);
    setDaysOut(Math.min(90, Math.max(1, daysUntil(seed.eventDate, clock.isoDate))));
    setTarget(seed.target);
    setBreakEven(seed.breakEven);
    setAvgPrice(seed.avgPrice);
  }, [seed, clock.isoDate]);

  const result = useMemo(
    () =>
      forecastShow({
        baseline,
        category,
        sold,
        daysOut,
        target,
        breakEven,
        avgPrice,
        boost: boost / 100,
        todayIso: clock.isoDate,
      }),
    [baseline, category, sold, daysOut, target, breakEven, avgPrice, boost, clock.isoDate],
  );
  const lifecycleKind = kindFromForecastCategory(category);
  const currentPhase = phaseForDays(lifecycleKind, daysOut);

  return (
    <div className="show-grid">
      <CornerFrame>
        <h2>Interactive Ticket Sales Forecaster</h2>
        <p className="note">
          Uses empirical days-out pacing and Monday to Sunday pre-event weights from the
          Eventbrite baseline. Melbourne dates, AUD.
        </p>
        <div className="fields" style={{ marginTop: 14 }}>
          <label className="field">
            <span>Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as CategoryKey)}
            >
              {CATEGORIES.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Current Tickets Sold</span>
            <input
              type="number"
              min={0}
              value={sold}
              onChange={(event) => setSold(Number(event.target.value) || 0)}
            />
          </label>
          <label className="field">
            <span>Days Until Event</span>
            <input
              type="number"
              min={1}
              max={90}
              value={daysOut}
              onChange={(event) =>
                setDaysOut(Math.min(90, Math.max(1, Number(event.target.value) || 1)))
              }
            />
          </label>
          <label className="field">
            <span>Target Capacity</span>
            <input
              type="number"
              min={0}
              value={target}
              onChange={(event) => setTarget(Number(event.target.value) || 0)}
            />
          </label>
          <label className="field">
            <span>Break-Even Tickets</span>
            <input
              type="number"
              min={0}
              value={breakEven}
              onChange={(event) => setBreakEven(Number(event.target.value) || 0)}
            />
          </label>
          <label className="field">
            <span>Avg Ticket Price AUD</span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={avgPrice}
              onChange={(event) => setAvgPrice(Number(event.target.value) || 0)}
            />
          </label>
        </div>
        <div className="slider-row" style={{ marginTop: 14 }}>
          <label className="field">
            <span>Marketing / Promo Boost {boost > 0 ? "+" : ""}{boost}%</span>
            <input
              type="range"
              min={-30}
              max={50}
              value={boost}
              onChange={(event) => setBoost(Number(event.target.value))}
            />
          </label>
        </div>
      </CornerFrame>

      <div className="kpi-grid">
        <CornerFrame className="kpi">
          <div className="label">Conservative</div>
          <div className="value">{formatInt(result.conservativeTickets)}</div>
          <div className="meta">{formatAud(result.conservativeRevenue)}</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Expected</div>
          <div className="value">{formatInt(result.expectedTickets)}</div>
          <div className="meta">{formatAud(result.expectedRevenue)}</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Optimistic</div>
          <div className="value">{formatInt(result.optimisticTickets)}</div>
          <div className="meta">{formatAud(result.optimisticRevenue)}</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Expected % At This Days Out</div>
          <div className="value">{formatPct(result.expectedPctAtDaysOut)}</div>
        </CornerFrame>
      </div>

      <div className="metrics">
        <CornerFrame>
          <div className="label">Gap To Break-Even</div>
          <strong className="mono">
            {result.gapToBreakEven > 0
              ? `${formatInt(result.gapToBreakEven)} tickets short`
              : `${formatInt(Math.abs(result.gapToBreakEven))} tickets clear`}
          </strong>
        </CornerFrame>
        <CornerFrame>
          <div className="label">Gap To Target</div>
          <strong className="mono">
            {result.gapToTarget > 0
              ? `${formatInt(result.gapToTarget)} tickets short`
              : `${formatInt(Math.abs(result.gapToTarget))} tickets clear`}
          </strong>
        </CornerFrame>
      </div>

      <CornerFrame className="panel">
        <h3>Calendar Day-by-Day Forecast</h3>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <LineChart data={result.daily}>
              <CartesianGrid stroke="#242424" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis
                tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }}
              />
              <Tooltip
                formatter={(value) => formatInt(Number(value))}
                contentStyle={{
                  background: "#111",
                  border: "1px solid #242424",
                  fontFamily: "IBM Plex Mono",
                }}
              />
              <Line
                type="monotone"
                dataKey="expectedTickets"
                name="Tickets That Day"
                stroke="#A0FF00"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="cumulative"
                name="Cumulative"
                stroke="#38BDF8"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CornerFrame>

      <CornerFrame>
        <h3>Recommended Weekly Meta Ad-Spend Split</h3>
        <p className="note">Best daily push window: {result.pushWindow}.</p>
        <p className="meta" style={{ marginTop: 8 }}>
          Current lifecycle phase: {currentPhase.label} · {currentPhase.action}
        </p>
        <div className="split" style={{ marginTop: 12 }}>
          {result.weekdaySplit.map((item) => (
            <div key={item.day}>
              <span className="meta">{item.day.slice(0, 3)}</span>
              <strong>{formatPct(item.sharePct)}</strong>
            </div>
          ))}
        </div>
      </CornerFrame>

      <LifecycleGuide
        daysOut={daysOut}
        defaultKind={lifecycleKind}
        weekdaySplit={result.weekdaySplit}
      />
    </div>
  );
}
