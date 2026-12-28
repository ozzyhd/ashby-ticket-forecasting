import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  Legend,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailySale, MetaCampaign } from "../types";
import { CornerFrame } from "./CornerFrame";
import { BudgetSimulator } from "./BudgetSimulator";
import { formatAud, formatInt } from "../lib/format";
import {
  brandCampaignsForClubCasa,
  campaignsForEvent,
  dailySpendForCampaigns,
  eventPhase,
  eventSignal,
  summariseCampaigns,
  type EventMetaTarget,
} from "../lib/eventMeta";

function signalClass(signal: string) {
  if (signal === "PUSH") return "ahead";
  if (signal === "PULL BACK") return "behind";
  return "track";
}

function CampaignList({ campaigns }: { campaigns: MetaCampaign[] }) {
  const active = campaigns.filter((campaign) => campaign.status === "ACTIVE");
  const paused = campaigns.filter((campaign) => campaign.status !== "ACTIVE");
  return (
    <div className="lifecycle-list">
      <div className="meta">Active Campaigns</div>
      {active.length === 0 && <p className="note">No active campaigns for this event.</p>}
      {active.map((campaign) => (
        <article key={campaign.id} className="lifecycle-row">
          <div>
            <div className="meta">{campaign.status}</div>
            <strong>{campaign.name}</strong>
            <p className="note">{campaign.actionNote}</p>
          </div>
          <div className="lifecycle-kpis">
            <div>
              <span className="meta">Spend</span>
              <strong>{formatAud(campaign.spendAud, 2)}</strong>
            </div>
            <div>
              <span className="meta">{campaign.leadGen ? "CPL" : "ROAS"}</span>
              <strong>
                {campaign.leadGen
                  ? campaign.cplAud != null
                    ? formatAud(campaign.cplAud, 2)
                    : "N/A"
                  : `${campaign.roas.toFixed(2)}x`}
              </strong>
            </div>
            <span className={`status ${signalClass(campaign.signal)}`}>{campaign.signal}</span>
          </div>
        </article>
      ))}
      <div className="meta">Paused Campaigns</div>
      {paused.length === 0 && <p className="note">No paused campaigns for this event.</p>}
      {paused.map((campaign) => (
        <article key={campaign.id} className="lifecycle-row">
          <div>
            <div className="meta">{campaign.status}</div>
            <strong>{campaign.name}</strong>
            <p className="note">{campaign.actionNote}</p>
          </div>
          <div className="lifecycle-kpis">
            <div>
              <span className="meta">Spend</span>
              <strong>{formatAud(campaign.spendAud, 2)}</strong>
            </div>
            <div>
              <span className="meta">{campaign.leadGen ? "CPL" : "ROAS"}</span>
              <strong>
                {campaign.leadGen
                  ? campaign.cplAud != null
                    ? formatAud(campaign.cplAud, 2)
                    : "N/A"
                  : `${campaign.roas.toFixed(2)}x`}
              </strong>
            </div>
            <span className={`status ${signalClass(campaign.signal)}`}>{campaign.signal}</span>
          </div>
        </article>
      ))}
    </div>
  );
}

export function EventMetaPanel({
  event,
  todayIso,
  ticketSeries = [],
}: {
  event: EventMetaTarget;
  todayIso: string;
  ticketSeries?: DailySale[];
}) {
  const [showBrand, setShowBrand] = useState(false);
  const campaigns = campaignsForEvent(event);
  const brand = brandCampaignsForClubCasa(event);
  const summary = summariseCampaigns(campaigns, event.paidTickets);
  const benchmarkCpa =
    summary.blendedCpa && summary.blendedCpa > 0
      ? summary.blendedCpa
      : event.category === "Club Casa"
        ? 45
        : 55;
  const signal = eventSignal(event, todayIso);
  const phase = eventPhase(event, todayIso);
  const spendSeries = dailySpendForCampaigns(campaigns);
  const chart = useMemo(() => {
    const dates = new Set([
      ...ticketSeries.map((row) => row.saleDate),
      ...spendSeries.map((row) => row.date),
    ]);
    const tickets = new Map(ticketSeries.map((row) => [row.saleDate, row.paidTickets]));
    const spend = new Map(spendSeries.map((row) => [row.date, row.spendAud]));
    return [...dates].sort().map((date) => ({
      date,
      paidTickets: tickets.get(date) ?? 0,
      spendAud: spend.get(date) ?? 0,
    }));
  }, [ticketSeries, spendSeries]);

  const callout =
    event.name.toLowerCase().includes("yasmin") || event.id.includes("yasmin")
      ? "Paused Yasmin Boxing Day campaign hit 3.27 ROAS and is the clearest lever if ramping early."
      : event.category === "Club Casa"
        ? "Club Casa nights have high early-week CPA. Shift ticket spend into Wednesday to Friday."
        : signal.reason;

  return (
    <div className="show-grid" style={{ marginTop: 16 }}>
      <CornerFrame>
        <div className="show-head">
          <h3>Meta Spend and Performance</h3>
          <span className={`status ${signalClass(signal.signal)}`}>{signal.signal}</span>
        </div>
        {!summary.hasCampaigns ? (
          <p className="note">
            No Meta campaigns were found in act_1281049080328470 for this event yet.
          </p>
        ) : (
          <>
            <div className="metrics" style={{ marginTop: 12 }}>
              <div className="metric">
                <span className="label">Total Meta Spend</span>
                <strong>{formatAud(summary.spendAud, 2)}</strong>
              </div>
              <div className="metric">
                <span className="label">Active Daily Budget</span>
                <strong>{summary.activeBudget ? formatAud(summary.activeBudget, 2) : "N/A"}</strong>
              </div>
              <div className="metric">
                <span className="label">Last 7 Day Spend</span>
                <strong>{formatAud(summary.last7, 2)}</strong>
              </div>
              <div className="metric">
                <span className="label">Impressions</span>
                <strong>{formatInt(summary.impressions)}</strong>
              </div>
              <div className="metric">
                <span className="label">Clicks</span>
                <strong>{formatInt(summary.clicks)}</strong>
              </div>
              <div className="metric">
                <span className="label">Meta Purchases</span>
                <strong>{formatInt(summary.purchases)}</strong>
              </div>
              <div className="metric">
                <span className="label">Meta ROAS</span>
                <strong>{summary.roas.toFixed(2)}x</strong>
              </div>
              <div className="metric">
                <span className="label">Blended CPA</span>
                <strong>
                  {summary.blendedCpa != null ? formatAud(summary.blendedCpa, 2) : "N/A"}
                </strong>
              </div>
            </div>
            <CampaignList campaigns={campaigns} />
          </>
        )}
        {brand.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <button className="btn ghost" type="button" onClick={() => setShowBrand((value) => !value)}>
              {showBrand ? "Hide Club Casa Brand Campaigns" : "Show Club Casa Brand / Ongoing Campaigns"}
            </button>
            {showBrand && (
              <div style={{ marginTop: 12 }}>
                <p className="note">
                  Brand campaigns stay separate from night-specific ticket CPA. Recruiting stays
                  RECRUITING / HOLD and lead campaigns are judged on CPL.
                </p>
                <CampaignList campaigns={brand} />
              </div>
            )}
          </div>
        )}
      </CornerFrame>

      {chart.length > 0 && (
        <CornerFrame className="panel">
          <h3>Daily Ticket Sales and Meta Spend</h3>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={chart}>
                <CartesianGrid stroke="#242424" />
                <XAxis
                  dataKey="date"
                  minTickGap={28}
                  tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }}
                />
                <YAxis tick={{ fill: "#A0A0A0", fontSize: 10, fontFamily: "IBM Plex Mono" }} />
                <Tooltip
                  contentStyle={{
                    background: "#111",
                    border: "1px solid #242424",
                    fontFamily: "IBM Plex Mono",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="paidTickets"
                  name="Paid tickets"
                  stroke="#A0FF00"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="spendAud"
                  name="Meta spend AUD"
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CornerFrame>
      )}

      <CornerFrame>
        <div className="show-head">
          <h3>Ad Spend Recommendations</h3>
          <span className={`status ${signalClass(signal.signal)}`}>{signal.signal}</span>
        </div>
        <div className="metrics" style={{ marginTop: 12 }}>
          <div className="metric">
            <span className="label">Lifecycle Phase</span>
            <strong>{phase.label}</strong>
          </div>
          <div className="metric">
            <span className="label">Days Out</span>
            <strong>{formatInt(phase.daysOut)}</strong>
          </div>
          <div className="metric">
            <span className="label">Phase Budget Share</span>
            <strong>{phase.budgetSharePct.toFixed(1)}%</strong>
          </div>
          <div className="metric">
            <span className="label">Phase Action</span>
            <strong>{phase.action}</strong>
          </div>
        </div>
        <p className="note" style={{ marginTop: 12 }}>
          {phase.note}
        </p>
        <p className="note">
          Best push days are Wednesday to Friday. Thursday is the cheapest Meta cost per purchase
          at $30.15, while Monday is worst at $135.25. Best push windows are 12:00 midday and 18:00
          to 23:00 AEDT.
        </p>
        <p className="note">{callout}</p>
      </CornerFrame>

      <BudgetSimulator
        eventDate={event.eventDate}
        todayIso={todayIso}
        sold={event.paidTickets}
        target={event.targetTickets || event.capacity || event.paidTickets}
        capacity={event.capacity || event.targetTickets || event.paidTickets}
        avgPrice={event.avgPrice || 45}
        blendedCpa={benchmarkCpa}
        currentDailyBudget={summary.activeBudget || summary.last7 / 7 || 20}
        pastEvent={signal.daysOut < 0}
      />
    </div>
  );
}
