import { useState } from "react";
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
import metaAdsJson from "../data/meta-ads.json";
import { CornerFrame } from "../components/CornerFrame";
import { formatAud, formatInt } from "../lib/format";
import type { MetaAdsData, MetaCampaign } from "../types";

const metaAds = metaAdsJson as MetaAdsData;

function signalClass(signal: string) {
  if (signal === "PUSH") return "ahead";
  if (signal === "PULL BACK") return "behind";
  return "track";
}

function CampaignCard({ campaign }: { campaign: MetaCampaign }) {
  return (
    <article className="lifecycle-row">
      <div>
        <div className="meta">
          {campaign.status} · {campaign.group}
        </div>
        <h3>{campaign.name}</h3>
        <p className="note">{campaign.actionNote}</p>
      </div>
      <div className="lifecycle-kpis">
        <div>
          <span className="meta">Daily Budget</span>
          <strong>
            {campaign.dailyBudgetAud != null ? formatAud(campaign.dailyBudgetAud) : "N/A"}
          </strong>
        </div>
        <div>
          <span className="meta">Total Spend</span>
          <strong>{formatAud(campaign.spendAud, 2)}</strong>
        </div>
        <div>
          <span className="meta">Last 7 Day Spend</span>
          <strong>{formatAud(campaign.spendLast7dAud, 2)}</strong>
        </div>
        <div>
          <span className="meta">{campaign.leadGen ? "Leads / CPL" : "Purchases / ROAS"}</span>
          <strong>
            {campaign.leadGen
              ? `${formatInt(campaign.leads)} / ${campaign.cplAud != null ? formatAud(campaign.cplAud, 2) : "N/A"}`
              : `${formatInt(campaign.purchases)} / ${campaign.roas.toFixed(2)}x`}
          </strong>
        </div>
        <div>
          <span className="meta">Days To Event</span>
          <strong>
            {campaign.daysToEvent == null ? "N/A" : formatInt(campaign.daysToEvent)}
          </strong>
        </div>
        <span className={`status ${signalClass(campaign.signal)}`}>{campaign.signal}</span>
      </div>
    </article>
  );
}

export function MetaAds() {
  const [showPaused, setShowPaused] = useState(false);
  const overview = metaAds.overview;
  const cheapest = [...metaAds.weekday].sort(
    (a, b) => a.costPerPurchaseAud - b.costPerPurchaseAud,
  )[0];
  const dearest = [...metaAds.weekday].sort(
    (a, b) => b.costPerPurchaseAud - a.costPerPurchaseAud,
  )[0];
  const spendPeaks = [...metaAds.weekday].sort((a, b) => b.actualSpendAud - a.actualSpendAud);

  return (
    <div className="show-grid">
      <CornerFrame>
        <h2>Meta Ads</h2>
        <p className="note">
          {overview.accountName} · {overview.accountId} · {overview.windowLabel}. Figures in AUD,
          Melbourne time.
        </p>
      </CornerFrame>

      <div className="kpi-grid">
        <CornerFrame className="kpi">
          <div className="label">Total Spend</div>
          <div className="value">{formatAud(overview.spendAud, 2)}</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Impressions</div>
          <div className="value">{(overview.impressions / 1_000_000).toFixed(2)}M</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Clicks</div>
          <div className="value">{formatInt(overview.clicks)}</div>
        </CornerFrame>
        <CornerFrame className="kpi">
          <div className="label">Meta ROAS</div>
          <div className="value">{overview.roas.toFixed(2)}x</div>
        </CornerFrame>
      </div>

      <div className="metrics">
        <CornerFrame>
          <div className="label">Meta Purchases</div>
          <strong className="mono">{formatInt(overview.purchases)}</strong>
        </CornerFrame>
        <CornerFrame>
          <div className="label">Meta Purchase Value</div>
          <strong className="mono">{formatAud(overview.purchaseValueAud, 2)}</strong>
        </CornerFrame>
        <CornerFrame>
          <div className="label">Campaigns</div>
          <strong className="mono">
            {overview.campaignCount} total · {overview.activeCount} active
          </strong>
        </CornerFrame>
        <CornerFrame>
          <div className="label">Window</div>
          <strong className="mono">{overview.windowLabel}</strong>
        </CornerFrame>
      </div>

      <CornerFrame className="panel">
        <h3>Monthly Spend, Jul to Dec 2026</h3>
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={metaAds.monthly}>
              <CartesianGrid stroke="#242424" />
              <XAxis
                dataKey="label"
                tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }} />
              <Tooltip
                formatter={(value) => formatAud(Number(value), 2)}
                contentStyle={{
                  background: "#111",
                  border: "1px solid #242424",
                  fontFamily: "IBM Plex Mono",
                }}
              />
              <Bar dataKey="spendAud" name="Spend AUD" fill="#A0FF00" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CornerFrame>

      <CornerFrame>
        <h3>Active Campaigns</h3>
        <p className="note">
          Active campaigns sit above paused history. Recruiting and lead campaigns are judged on
          cost per lead, never on ticket volume.
        </p>
        <div className="lifecycle-list" style={{ marginTop: 12 }}>
          {metaAds.activeCampaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      </CornerFrame>

      <CornerFrame>
        <div className="show-head">
          <h3>Paused And Historical Campaigns</h3>
          <button className="btn ghost" type="button" onClick={() => setShowPaused((value) => !value)}>
            {showPaused ? "Hide Paused Campaigns" : "Show Paused Campaigns"}
          </button>
        </div>
        {showPaused && (
          <div className="lifecycle-list" style={{ marginTop: 12 }}>
            {metaAds.pausedCampaigns.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
      </CornerFrame>

      <CornerFrame className="panel">
        <h3>Actual Meta Spend vs Recommended Spend by Day of Week</h3>
        <p className="note">
          {cheapest.day} is cheapest at {formatAud(cheapest.costPerPurchaseAud, 2)} per purchase.{" "}
          {dearest.day} is worst at {formatAud(dearest.costPerPurchaseAud, 2)} per purchase. Actual
          spend currently peaks on {spendPeaks[0].day} at {formatAud(spendPeaks[0].actualSpendAud, 0)}{" "}
          and {spendPeaks[1].day} at {formatAud(spendPeaks[1].actualSpendAud, 0)}.
        </p>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <BarChart data={metaAds.weekday}>
              <CartesianGrid stroke="#242424" />
              <XAxis
                dataKey="day"
                tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis tick={{ fill: "#A0A0A0", fontSize: 11, fontFamily: "IBM Plex Mono" }} />
              <Tooltip
                contentStyle={{
                  background: "#111",
                  border: "1px solid #242424",
                  fontFamily: "IBM Plex Mono",
                }}
              />
              <Legend />
              <Bar dataKey="actualSharePct" name="Actual spend %" fill="#A0FF00" />
              <Bar dataKey="recommendedSharePct" name="Recommended spend %" fill="#FFFFFF" />
              <Bar dataKey="costPerPurchaseAud" name="Cost per purchase AUD" fill="#38BDF8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CornerFrame>

      <CornerFrame>
        <h3>Spend by Event</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Spend</th>
                <th>Purchases</th>
                <th>ROAS</th>
                <th>Leads</th>
                <th>Campaigns</th>
                <th>Eventflo Snapshot</th>
              </tr>
            </thead>
            <tbody>
              {metaAds.events.map((event) => (
                <tr key={event.group}>
                  <td>{event.group}</td>
                  <td>{formatAud(event.spendAud, 2)}</td>
                  <td>{formatInt(event.purchases)}</td>
                  <td>{event.roas.toFixed(2)}x</td>
                  <td>{formatInt(event.leads)}</td>
                  <td>
                    {event.campaigns} · {event.activeCampaigns} active
                  </td>
                  <td>
                    {event.eventfloSnapshotTickets != null
                      ? formatInt(event.eventfloSnapshotTickets)
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="callout" style={{ marginTop: 12 }}>
          {metaAds.notes.join(" ")}
        </div>
      </CornerFrame>
    </div>
  );
}
