import { useEffect, useMemo, useState } from "react";
import baselineJson from "./data/baseline.json";
import metaJson from "./data/meta.json";
import type { Baseline, CategoryKey, Meta, UpcomingShow } from "./types";
import { buyingPower } from "./lib/forecast";
import { melbourneNow } from "./lib/melbourne";
import { loadShows, resetShows, saveShows } from "./lib/storage";
import { LivePacing } from "./tabs/LivePacing";
import { Forecaster } from "./tabs/Forecaster";
import { Trends } from "./tabs/Trends";
import { Archive } from "./tabs/Archive";
import { Compare } from "./tabs/Compare";
import { MetaAds } from "./tabs/MetaAds";

const baseline = baselineJson as Baseline;
const meta = metaJson as Meta;

const TABS = [
  { id: "live", label: "Live Upcoming Shows" },
  { id: "forecast", label: "Ticket Sales Forecaster" },
  { id: "trends", label: "Historical Trends" },
  { id: "compare", label: "Compare Events" },
  { id: "meta", label: "Meta Ads" },
  { id: "archive", label: "Event Archive" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function App() {
  const [tab, setTab] = useState<TabId>("live");
  const [clock, setClock] = useState(() => melbourneNow());
  const [shows, setShows] = useState<UpcomingShow[]>(() => loadShows());
  const [forecastSeed, setForecastSeed] = useState<UpcomingShow | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(melbourneNow()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    saveShows(shows);
  }, [shows]);

  const power = useMemo(
    () => buyingPower(baseline, clock.weekday, clock.hour, "Overall"),
    [clock.weekday, clock.hour],
  );

  return (
    <div className="app">
      <div className="shell">
        <header className="header">
          <div className="header-top">
            <div className="brand">
              <img src="/ashby-logo.svg" alt="Ashby Projects" />
              <div>
                <h1>Ticket Forecasting & Ad Pacing</h1>
                <p>Nerve Melbourne · Stamina Club · Club Casa · Standalone Shows</p>
              </div>
            </div>
            <div className="header-meta">
              <span className="pill">{clock.label}</span>
              <span
                className={`pill ${
                  power.label === "PUSH SPEND"
                    ? "lime"
                    : power.label === "PULL BACK"
                      ? "amber"
                      : "hold"
                }`}
              >
                Today&apos;s Buying Power: {power.label}
              </span>
              <span className="badge lime">Data Updated: {meta.dataUpdatedLabel}</span>
            </div>
          </div>
          <p className="note">{power.reason}</p>
        </header>

        <nav className="tabs">
          {TABS.map((item) => (
            <button
              key={item.id}
              className={`tab ${tab === item.id ? "active" : ""}`}
              onClick={() => setTab(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {tab === "live" && (
          <LivePacing
            baseline={baseline}
            clock={clock}
            shows={shows}
            buying={power.label}
            onChange={setShows}
            onReset={() => setShows(resetShows())}
            onForecast={(show) => {
              setForecastSeed(show);
              setTab("forecast");
            }}
          />
        )}
        {tab === "forecast" && (
          <Forecaster
            baseline={baseline}
            clock={clock}
            seed={forecastSeed}
            defaultCategory={
              (forecastSeed?.forecastCategory ??
                "Standalone Shows excl. Sandbox festival") as CategoryKey
            }
          />
        )}
        {tab === "trends" && <Trends baseline={baseline} meta={meta} />}
        {tab === "compare" && <Compare />}
        {tab === "meta" && <MetaAds />}
        {tab === "archive" && <Archive />}
      </div>
    </div>
  );
}
