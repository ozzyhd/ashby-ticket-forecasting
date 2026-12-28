import { useMemo, useState } from "react";
import type { Baseline, BuyingPower, MetaAdsData, UpcomingShow } from "../types";
import metaAdsJson from "../data/meta-ads.json";
import { CornerFrame } from "../components/CornerFrame";
import { EventMetaPanel } from "../components/EventMetaPanel";
import {
  adAction,
  interpolateCumulative,
  milestones,
  paceStatus,
} from "../lib/forecast";
import { formatAud, formatInt, formatPct } from "../lib/format";
import { lifecycleKindForCategory, phaseForDays } from "../lib/lifecycle";
import { daysUntil, formatDateSafe } from "./helpers";
import type { MelbourneClock } from "../lib/melbourne";

const metaAds = metaAdsJson as MetaAdsData;

export function LivePacing({
  baseline,
  clock,
  shows,
  buying,
  onChange,
  onReset,
  onForecast,
}: {
  baseline: Baseline;
  clock: MelbourneClock;
  shows: UpcomingShow[];
  buying: BuyingPower;
  onChange: (shows: UpcomingShow[]) => void;
  onReset: () => void;
  onForecast: (show: UpcomingShow) => void;
}) {
  const [openShowId, setOpenShowId] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    name: "",
    venue: "",
    eventDate: "",
    sold: 0,
    target: 500,
    breakEven: 250,
    avgPrice: 45,
  });

  const totals = useMemo(() => {
    const sold = shows.reduce((sum, show) => sum + show.sold, 0);
    const target = shows.reduce((sum, show) => sum + show.target, 0);
    return { sold, target };
  }, [shows]);

  function update(id: string, patch: Partial<UpcomingShow>) {
    onChange(shows.map((show) => (show.id === id ? { ...show, ...patch } : show)));
  }

  function addShow() {
    if (!draft.name || !draft.eventDate) return;
    const next: UpcomingShow = {
      id: `custom-${Date.now()}`,
      name: draft.name,
      venue: draft.venue || "Melbourne",
      eventDate: draft.eventDate,
      platform: "Manual",
      category: "Standalone Shows",
      forecastCategory: "Standalone Shows excl. Sandbox festival",
      sold: Number(draft.sold) || 0,
      target: Number(draft.target) || 0,
      capacity: Number(draft.target) || 0,
      breakEven: Number(draft.breakEven) || 0,
      avgPrice: Number(draft.avgPrice) || 0,
      faceRevenue: (Number(draft.sold) || 0) * (Number(draft.avgPrice) || 0),
      revenueTarget: (Number(draft.target) || 0) * (Number(draft.avgPrice) || 0),
      notes: "Added in this browser.",
    };
    onChange([...shows, next]);
    setDraft({
      name: "",
      venue: "",
      eventDate: "",
      sold: 0,
      target: 500,
      breakEven: 250,
      avgPrice: 45,
    });
  }

  return (
    <div className="show-grid">
      <div className="kpi-grid">
        <CornerFrame className="kpi">
          <div className="label">Upcoming Shows</div>
          <div className="value">{formatInt(shows.length)}</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Tickets Sold</div>
          <div className="value">{formatInt(totals.sold)}</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Combined Target</div>
          <div className="value">{formatInt(totals.target)}</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Melbourne Today</div>
          <div className="value">{clock.weekdayShort}</div>
        </CornerFrame>
      </div>

      <div className="actions">
        <button className="btn ghost" type="button" onClick={onReset}>
          Reset To Latest Weekly Sync
        </button>
      </div>

      {shows.map((show) => {
        const daysOut = daysUntil(show.eventDate, clock.isoDate);
        const expectedPct = interpolateCumulative(
          milestones(baseline, show.forecastCategory),
          Math.max(daysOut, 0),
        );
        const expectedSold = show.target * (expectedPct / 100);
        const status = paceStatus(show.sold, expectedSold);
        const action = adAction(status, buying);
        const pctTarget = show.target ? (show.sold / show.target) * 100 : 0;
        const pctBreakEven = show.breakEven ? (show.sold / show.breakEven) * 100 : 0;
        const remaining = Math.max(0, show.target - show.sold);
        const dailyPace = remaining / Math.max(daysOut, 1);
        const phase = phaseForDays(
          lifecycleKindForCategory(show.forecastCategory || show.category),
          daysOut,
        );

        return (
          <CornerFrame key={show.id} className="show-card">
            <div className="show-head">
              <div>
                <h2>{show.name}</h2>
                <p className="meta">
                  {formatDateSafe(show.eventDate)} · {show.venue} · {show.platform} ·{" "}
                  {Math.max(daysOut, 0)} Days Out
                </p>
              </div>
              <div className="actions">
                <span
                  className={`status ${
                    status === "AHEAD" ? "ahead" : status === "BEHIND PACE" ? "behind" : "track"
                  }`}
                >
                  {status}
                </span>
                <span
                  className={`status ${
                    action === "PUSH" ? "ahead" : action === "PULL BACK" ? "behind" : "track"
                  }`}
                >
                  Meta {action}
                </span>
                {metaAds.upcomingSignals[show.id] && (
                  <>
                    <span className="status track">
                      Meta {formatAud(metaAds.upcomingSignals[show.id].spendAud, 0)} ·{" "}
                      {metaAds.upcomingSignals[show.id].roas.toFixed(2)}x
                    </span>
                    <span
                      className={`status ${
                        metaAds.upcomingSignals[show.id].signal === "PUSH"
                          ? "ahead"
                          : metaAds.upcomingSignals[show.id].signal === "PULL BACK"
                            ? "behind"
                            : "track"
                      }`}
                    >
                      {metaAds.upcomingSignals[show.id].signal}
                    </span>
                  </>
                )}
                {!metaAds.upcomingSignals[show.id] && show.id.includes("sikoti") && (
                  <span className="status behind">No Meta campaign in this ad account</span>
                )}
                <span className="status track">{phase.label}</span>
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
            </div>

            <div className="metrics">
              <div className="metric">
                <span className="label">% Of Target</span>
                <strong>{formatPct(pctTarget)}</strong>
              </div>
              <div className="metric">
                <span className="label">% Of Break-Even</span>
                <strong>{formatPct(pctBreakEven)}</strong>
              </div>
              <div className="metric">
                <span className="label">Required Daily Pace</span>
                <strong>{formatInt(dailyPace)} Tix</strong>
              </div>
              <div className="metric">
                <span className="label">Historical Expected %</span>
                <strong>{formatPct(expectedPct)}</strong>
              </div>
            </div>

            <div className="fields">
              <label className="field">
                <span>Sold Today</span>
                <input
                  type="number"
                  min={0}
                  value={show.sold}
                  onChange={(event) =>
                    update(show.id, { sold: Number(event.target.value) || 0 })
                  }
                />
              </label>
              <label className="field">
                <span>Target Tickets</span>
                <input
                  type="number"
                  min={0}
                  value={show.target}
                  onChange={(event) =>
                    update(show.id, { target: Number(event.target.value) || 0 })
                  }
                />
              </label>
              <label className="field">
                <span>Break-Even</span>
                <input
                  type="number"
                  min={0}
                  value={show.breakEven}
                  onChange={(event) =>
                    update(show.id, { breakEven: Number(event.target.value) || 0 })
                  }
                />
              </label>
              <label className="field">
                <span>Avg Price AUD</span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={show.avgPrice}
                  onChange={(event) =>
                    update(show.id, { avgPrice: Number(event.target.value) || 0 })
                  }
                />
              </label>
            </div>

            <p className="note">
              Face revenue at sync {formatAud(show.faceRevenue)}. Capacity{" "}
              {formatInt(show.capacity)}. {show.notes}
            </p>
            <div className="actions">
              <button className="btn fill" type="button" onClick={() => onForecast(show)}>
                Forecast This Show
              </button>
              <button className="btn" type="button" onClick={() => setOpenShowId(show.id)}>
                Open Event Page
              </button>
            </div>
          </CornerFrame>
        );
      })}

      {openShowId && (() => {
        const show = shows.find((item) => item.id === openShowId);
        if (!show) return null;
        return (
          <div className="drawer" onClick={() => setOpenShowId(null)}>
            <aside className="drawer-panel" onClick={(event) => event.stopPropagation()}>
              <button className="btn ghost" type="button" onClick={() => setOpenShowId(null)}>
                Close
              </button>
              <h2 style={{ marginTop: 16 }}>{show.name}</h2>
              <p className="meta">
                {formatDateSafe(show.eventDate)} · {show.venue} · {show.platform}
              </p>
              <EventMetaPanel
                todayIso={clock.isoDate}
                event={{
                  id: show.id,
                  name: show.name,
                  category: show.category,
                  eventDate: show.eventDate,
                  paidTickets: show.sold,
                  platform: show.platform,
                  targetTickets: show.capacity || show.target,
                  capacity: show.capacity || show.target,
                  avgPrice: show.avgPrice,
                }}
              />
            </aside>
          </div>
        );
      })()}

      <CornerFrame>
        <h2>Add Upcoming Show</h2>
        <div className="fields" style={{ marginTop: 12 }}>
          <label className="field">
            <span>Show Name</span>
            <input
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />
          </label>
          <label className="field">
            <span>Venue</span>
            <input
              value={draft.venue}
              onChange={(event) => setDraft({ ...draft, venue: event.target.value })}
            />
          </label>
          <label className="field">
            <span>Event Date</span>
            <input
              type="date"
              value={draft.eventDate}
              onChange={(event) => setDraft({ ...draft, eventDate: event.target.value })}
            />
          </label>
          <label className="field">
            <span>Sold</span>
            <input
              type="number"
              value={draft.sold}
              onChange={(event) => setDraft({ ...draft, sold: Number(event.target.value) })}
            />
          </label>
          <label className="field">
            <span>Target</span>
            <input
              type="number"
              value={draft.target}
              onChange={(event) => setDraft({ ...draft, target: Number(event.target.value) })}
            />
          </label>
          <label className="field">
            <span>Break-Even</span>
            <input
              type="number"
              value={draft.breakEven}
              onChange={(event) =>
                setDraft({ ...draft, breakEven: Number(event.target.value) })
              }
            />
          </label>
          <label className="field">
            <span>Avg Price AUD</span>
            <input
              type="number"
              value={draft.avgPrice}
              onChange={(event) =>
                setDraft({ ...draft, avgPrice: Number(event.target.value) })
              }
            />
          </label>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn" type="button" onClick={addShow}>
            Save Show To This Browser
          </button>
        </div>
      </CornerFrame>
    </div>
  );
}
