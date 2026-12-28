import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CornerFrame } from "./CornerFrame";
import { formatAud, formatInt, formatPct } from "../lib/format";
import { addDays } from "../lib/melbourne";
import {
  metaTickets,
  pacingSeries,
  remainingDays,
  scenarioCpa,
  spendForTickets,
  type CpaScenario,
} from "../lib/budgetSim";

export function BudgetSimulator({
  eventDate,
  todayIso,
  sold,
  target,
  capacity,
  avgPrice,
  blendedCpa,
  currentDailyBudget,
  pastEvent,
}: {
  eventDate: string;
  todayIso: string;
  sold: number;
  target: number;
  capacity: number;
  avgPrice: number;
  blendedCpa: number;
  currentDailyBudget: number;
  pastEvent: boolean;
}) {
  const days = pastEvent ? 14 : Math.max(remainingDays(eventDate, todayIso), 1);
  const baselineDaily = Math.max(currentDailyBudget, 20);
  const maxDaily = baselineDaily * 4;
  const [dailyBudget, setDailyBudget] = useState(baselineDaily);
  const [scenario, setScenario] = useState<CpaScenario>("base");
  const [customCpa, setCustomCpa] = useState(blendedCpa);
  const [targetTickets, setTargetTickets] = useState(target || capacity || sold);
  const cpa = scenarioCpa(blendedCpa, scenario, customCpa);
  const baselineSpend = baselineDaily * days;
  const organicPerDay = Math.max(1, (target - sold) / Math.max(days, 1) * 0.25);

  const forward = useMemo(() => {
    const currentRemainingSpend = baselineDaily * days;
    const adjustedRemainingSpend = dailyBudget * days;
    const organic = organicPerDay * days;
    const baselineTickets =
      sold + organic + metaTickets(currentRemainingSpend, cpa, baselineSpend);
    const projectedTickets =
      sold + organic + metaTickets(adjustedRemainingSpend, cpa, baselineSpend);
    const gross = projectedTickets * avgPrice;
    const totalSpend = adjustedRemainingSpend;
    const metaIncremental = metaTickets(adjustedRemainingSpend, cpa, baselineSpend);
    return {
      projectedTickets,
      baselineTickets,
      gross,
      net: gross - totalSpend,
      sellThrough: (capacity || target) > 0 ? (projectedTickets / (capacity || target)) * 100 : 0,
      blendedCpa: metaIncremental > 0 ? totalSpend / metaIncremental : cpa,
      roas: totalSpend > 0 ? (metaIncremental * avgPrice) / totalSpend : 0,
      curve: pacingSeries({
        todayIso: pastEvent ? addDays(eventDate, -days) : todayIso,
        eventDate,
        sold,
        organicPerDay,
        currentDaily: baselineDaily,
        adjustedDaily: dailyBudget,
        cpa,
        baselineSpend,
      }),
    };
  }, [
    avgPrice,
    baselineDaily,
    baselineSpend,
    capacity,
    cpa,
    dailyBudget,
    days,
    eventDate,
    organicPerDay,
    pastEvent,
    sold,
    target,
    todayIso,
  ]);

  const reverse = useMemo(() => {
    const gap = Math.max(0, targetTickets - forward.baselineTickets);
    const solved = spendForTickets(gap, cpa, baselineSpend);
    const additionalSpend = solved.spend;
    const daily = additionalSpend / days;
    const effectiveCpa = gap > 0 ? additionalSpend / Math.max(gap, 1) : 0;
    const saturated = !solved.reachable || effectiveCpa > cpa * 1.8 || daily > maxDaily;
    return { gap, additionalSpend, daily, effectiveCpa, saturated };
  }, [baselineSpend, cpa, days, forward.baselineTickets, maxDaily, targetTickets]);

  return (
    <CornerFrame>
      <h3>Adjustable Budget and Ticket Sales Predictor</h3>
      <p className="note">
        {pastEvent
          ? "What-if replay for this past event, using its blended CPA and a 14 day flight."
          : "Forward mode projects tickets from today through event day. Reverse mode estimates the spend needed to hit target."}
      </p>

      <div className="toggle">
        {(["conservative", "base", "optimistic"] as CpaScenario[]).map((item) => (
          <button
            key={item}
            className={`tab ${scenario === item ? "active" : ""}`}
            type="button"
            onClick={() => {
              setScenario(item);
              setCustomCpa(scenarioCpa(blendedCpa, item));
            }}
          >
            {item} CPA
          </button>
        ))}
      </div>

      <div className="fields">
        <label className="field">
          <span>Adjusted Daily Meta Budget AUD</span>
          <input
            type="number"
            min={0}
            max={maxDaily}
            value={Math.round(dailyBudget)}
            onChange={(event) =>
              setDailyBudget(Math.min(maxDaily, Math.max(0, Number(event.target.value) || 0)))
            }
          />
        </label>
        <label className="field">
          <span>Expected CPA AUD</span>
          <input
            type="number"
            min={1}
            step="0.01"
            value={Number(customCpa.toFixed(2))}
            onChange={(event) => setCustomCpa(Number(event.target.value) || blendedCpa)}
          />
        </label>
        <label className="field">
          <span>Target Tickets</span>
          <input
            type="number"
            min={0}
            value={targetTickets}
            onChange={(event) => setTargetTickets(Number(event.target.value) || 0)}
          />
        </label>
      </div>
      <label className="field" style={{ marginTop: 10 }}>
        <span>
          Daily Budget Slider {formatAud(dailyBudget, 0)} / max {formatAud(maxDaily, 0)}
        </span>
        <input
          type="range"
          min={0}
          max={maxDaily}
          value={dailyBudget}
          onChange={(event) => setDailyBudget(Number(event.target.value))}
        />
      </label>

      <div className="metrics" style={{ marginTop: 14 }}>
        <div className="metric">
          <span className="label">Projected Total Tickets</span>
          <strong>{formatInt(forward.projectedTickets)}</strong>
        </div>
        <div className="metric">
          <span className="label">Projected Gross Revenue</span>
          <strong>{formatAud(forward.gross)}</strong>
        </div>
        <div className="metric">
          <span className="label">Net Revenue After Ad Spend</span>
          <strong>{formatAud(forward.net)}</strong>
        </div>
        <div className="metric">
          <span className="label">Sell-Through</span>
          <strong>{formatPct(forward.sellThrough)}</strong>
        </div>
        <div className="metric">
          <span className="label">Projected Blended CPA</span>
          <strong>{formatAud(forward.blendedCpa, 2)}</strong>
        </div>
        <div className="metric">
          <span className="label">Projected ROAS</span>
          <strong>{forward.roas.toFixed(2)}x</strong>
        </div>
      </div>

      <div style={{ width: "100%", height: 240, marginTop: 12 }}>
        <ResponsiveContainer>
          <LineChart data={forward.curve}>
            <CartesianGrid stroke="#242424" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }}
            />
            <YAxis tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }} />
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
              dataKey="current"
              name="Current spend trajectory"
              stroke="#FFFFFF"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="adjusted"
              name="Adjusted budget trajectory"
              stroke="#A0FF00"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="metrics" style={{ marginTop: 14 }}>
        <div className="metric">
          <span className="label">Baseline Forecast Without Extra Push</span>
          <strong>{formatInt(forward.baselineTickets)}</strong>
        </div>
        <div className="metric">
          <span className="label">Tickets Remaining to Target</span>
          <strong>{formatInt(reverse.gap)}</strong>
        </div>
        <div className="metric">
          <span className="label">Additional Ad Spend Needed</span>
          <strong>{formatAud(reverse.additionalSpend)}</strong>
        </div>
        <div className="metric">
          <span className="label">Recommended Daily Spend</span>
          <strong>{formatAud(reverse.daily, 2)}</strong>
        </div>
      </div>
      <p className="note" style={{ marginTop: 10 }}>
        Weight the recommended daily spend toward Wednesday to Friday, with a final-week surge.
        Monday remains the most expensive Meta purchase day.
      </p>
      {reverse.saturated ? (
        <p className="note">
          Reaching {formatInt(targetTickets)} on Meta alone pushes CPA above{" "}
          {formatAud(Math.max(reverse.effectiveCpa, cpa * 1.8), 2)}. Pair extra ad spend with an
          EDM blast, ticket release urgency, or promoter push.
        </p>
      ) : (
        <p className="note">
          Target looks reachable inside the current CPA band if spend is weighted to Wednesday to
          Friday and the final week.
        </p>
      )}
    </CornerFrame>
  );
}
