import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CornerFrame } from "./CornerFrame";
import { formatAud, formatPct } from "../lib/format";
import {
  lifecycle,
  phaseForDays,
  remainingPhases,
  seriesFor,
} from "../lib/lifecycle";
import type { LifecycleKind } from "../types";

export function LifecycleGuide({
  daysOut,
  defaultKind = "standalone",
  weekdaySplit,
}: {
  daysOut?: number;
  defaultKind?: LifecycleKind;
  weekdaySplit: Array<{ day: string; sharePct: number }>;
}) {
  const [kind, setKind] = useState<LifecycleKind>(defaultKind);

  useEffect(() => {
    setKind(defaultKind);
  }, [defaultKind]);
  const [budget, setBudget] = useState(5000);
  const series = seriesFor(kind);
  const currentPhase =
    typeof daysOut === "number" ? phaseForDays(kind, daysOut) : null;
  const remaining = typeof daysOut === "number" ? remainingPhases(kind, daysOut) : series.phases;
  const remainingBudgetTotal = remaining.reduce((sum, phase) => sum + phase.budgetSharePct, 0) || 1;

  const chartData = useMemo(
    () =>
      series.phases.map((phase) => ({
        phase: phase.label.replace(" Days Out", "").replace(" / ", " "),
        tickets: phase.ticketSharePct,
        budget: phase.budgetSharePct,
      })),
    [series],
  );

  return (
    <div className="show-grid">
      <CornerFrame>
        <h3>Full Event-Lifecycle Meta Ad-Spend Push Guide</h3>
        <p className="note">
          Historical ticket share and recommended campaign budget are rebuilt from the weekly
          Eventbrite import. {lifecycle.note}
        </p>
        <div className="toggle">
          <button
            className={`tab ${kind === "standalone" ? "active" : ""}`}
            type="button"
            onClick={() => setKind("standalone")}
          >
            Standalone Events
          </button>
          <button
            className={`tab ${kind === "clubNights" ? "active" : ""}`}
            type="button"
            onClick={() => setKind("clubNights")}
          >
            Club Nights
          </button>
        </div>
        {currentPhase && (
          <p className="meta">
            Current phase at {Math.max(daysOut ?? 0, 0)} days out: {currentPhase.label} ·{" "}
            {currentPhase.action}
          </p>
        )}
        <div className="lifecycle-list">
          {series.phases.map((phase) => {
            const active = currentPhase?.id === phase.id;
            return (
              <article
                key={phase.id}
                className={`lifecycle-row ${active ? "active" : ""}`}
              >
                <div>
                  <div className="meta">{phase.label}</div>
                  <p className="note">{phase.tacticalNote}</p>
                </div>
                <div className="lifecycle-kpis">
                  <div>
                    <span className="meta">Tickets</span>
                    <strong>{formatPct(phase.ticketSharePct)}</strong>
                  </div>
                  <div>
                    <span className="meta">Budget</span>
                    <strong>{formatPct(phase.budgetSharePct)}</strong>
                  </div>
                  <span
                    className={`status ${
                      phase.action === "HOLD / RETARGET"
                        ? "track"
                        : phase.action === "FINAL CALL"
                          ? "behind"
                          : "ahead"
                    }`}
                  >
                    {phase.action}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </CornerFrame>

      <CornerFrame className="panel">
        <h3>Lifecycle Demand And Budget Curve</h3>
        <p className="note">
          Lime bars are historical ticket share. Cyan bars are recommended Meta budget. Hold
          the mid-campaign trough and push launch, the final fortnight, and the final 72 hours.
        </p>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid stroke="#242424" />
              <XAxis
                dataKey="phase"
                tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }}
                interval={0}
                angle={-18}
                textAnchor="end"
                height={70}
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
              <Bar dataKey="tickets" name="Ticket share %" fill="#A0FF00" />
              <Bar dataKey="budget" name="Meta budget %" fill="#38BDF8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CornerFrame>

      <CornerFrame>
        <h3>Campaign Budget Breakdown</h3>
        <label className="field" style={{ maxWidth: 280, marginTop: 12 }}>
          <span>Total Ad Budget AUD</span>
          <input
            type="number"
            min={0}
            value={budget}
            onChange={(event) => setBudget(Number(event.target.value) || 0)}
          />
        </label>
        <p className="note" style={{ marginTop: 10 }}>
          Full campaign split by lifecycle phase, then the historical Monday to Sunday mix.
          {currentPhase
            ? ` Remaining phases from ${currentPhase.label} are also shown for this days-out.`
            : ""}
        </p>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>Phase</th>
                <th>Campaign %</th>
                <th>Campaign AUD</th>
                <th>Remaining AUD</th>
              </tr>
            </thead>
            <tbody>
              {series.phases.map((phase) => {
                const stillOpen = remaining.some((item) => item.id === phase.id);
                const remainingAud = stillOpen
                  ? budget * (phase.budgetSharePct / remainingBudgetTotal)
                  : 0;
                return (
                  <tr key={phase.id}>
                    <td>{phase.label}</td>
                    <td>{formatPct(phase.budgetSharePct)}</td>
                    <td>{formatAud(budget * (phase.budgetSharePct / 100))}</td>
                    <td>{stillOpen ? formatAud(remainingAud) : "CLOSED"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="split" style={{ marginTop: 14 }}>
          {weekdaySplit.map((item, index) => {
            const raw = weekdaySplit.map((day) => Math.round(budget * (day.sharePct / 100)));
            const drift = budget - raw.reduce((sum, value) => sum + value, 0);
            const amounts = [...raw];
            amounts[amounts.length - 1] += drift;
            return (
              <div key={item.day}>
                <span className="meta">{item.day.slice(0, 3)}</span>
                <strong>{formatAud(amounts[index])}</strong>
                <span className="meta">{formatPct(item.sharePct)}</span>
              </div>
            );
          })}
        </div>
      </CornerFrame>
    </div>
  );
}
