import { useEffect, useMemo, useState } from "react";
import catalogueJson from "../data/catalogue.json";
import salesJson from "../data/daily-sales.json";
import type { ArchiveEvent, DailySale } from "../types";
import { CornerFrame } from "../components/CornerFrame";
import { EventMetaPanel } from "../components/EventMetaPanel";
import { cleanCopy, formatAud, formatDateAu, formatInt } from "../lib/format";
import { listPill } from "../lib/eventMeta";

const catalogue = catalogueJson as ArchiveEvent[];
const salesByEvent = salesJson as Record<string, DailySale[]>;

export function Archive({ todayIso }: { todayIso: string }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [year, setYear] = useState("All");
  const [minTickets, setMinTickets] = useState(0);
  const [selected, setSelected] = useState<ArchiveEvent | null>(null);

  const years = useMemo(
    () => ["All", ...Array.from(new Set(catalogue.map((event) => event.eventDate.slice(0, 4))))],
    [],
  );

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return catalogue.filter((event) => {
      if (category !== "All" && event.category !== category) return false;
      if (year !== "All" && !event.eventDate.startsWith(year)) return false;
      if (event.paidTickets < minTickets) return false;
      if (!needle) return true;
      return (
        event.eventName.toLowerCase().includes(needle) ||
        event.venue.toLowerCase().includes(needle)
      );
    });
  }, [query, category, year, minTickets]);

  const series = selected ? salesByEvent[selected.eventId] ?? [] : [];
  const face = series.reduce((sum, row) => sum + row.faceRevenueAud, 0);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <div className="show-grid">
      <CornerFrame>
        <h2>Event Archive</h2>
        <p className="note">
          Search {catalogue.length} historical Eventbrite events with paid sales. Click a
          row to open the event page with Meta spend and ad recommendations.
        </p>
        <div className="search" style={{ marginTop: 14 }}>
          <input
            placeholder="SEARCH NAME OR VENUE"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>All</option>
            <option>Nerve Melbourne</option>
            <option>Stamina Club</option>
            <option>Club Casa</option>
            <option>Standalone Shows</option>
          </select>
          <select value={year} onChange={(event) => setYear(event.target.value)}>
            {years.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            value={minTickets}
            onChange={(event) => setMinTickets(Number(event.target.value) || 0)}
            placeholder="MIN PAID TICKETS"
          />
        </div>
        <p className="meta">{rows.length} events shown</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Event</th>
                <th>Category</th>
                <th>Venue</th>
                <th>Paid</th>
                <th>Meta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((event) => {
                const pill = listPill(
                  {
                    id: event.eventId,
                    name: event.eventName,
                    category: event.category,
                    eventDate: event.eventDate,
                    paidTickets: event.paidTickets,
                  },
                  todayIso,
                );
                return (
                  <tr key={event.eventId} onClick={() => setSelected(event)}>
                    <td>{formatDateAu(event.eventDate)}</td>
                    <td>{cleanCopy(event.eventName)}</td>
                    <td>{event.category}</td>
                    <td>{event.venue}</td>
                    <td>{formatInt(event.paidTickets)}</td>
                    <td>
                      {pill.summary.hasCampaigns
                        ? `${formatAud(pill.summary.spendAud, 0)} · ${pill.signal.signal}`
                        : "No Meta"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CornerFrame>

      {selected && (
        <div className="drawer" onClick={() => setSelected(null)}>
          <aside className="drawer-panel" onClick={(event) => event.stopPropagation()}>
            <button className="btn ghost" type="button" onClick={() => setSelected(null)}>
              Close
            </button>
            <h2 style={{ marginTop: 16 }}>{cleanCopy(selected.eventName)}</h2>
            <p className="meta">
              {formatDateAu(selected.eventDate)} · {selected.venue} · {selected.category}
            </p>
            <div className="metrics" style={{ margin: "16px 0" }}>
              <div className="metric">
                <span className="label">Paid Tickets</span>
                <strong>{formatInt(selected.paidTickets)}</strong>
              </div>
              <div className="metric">
                <span className="label">Free Tickets</span>
                <strong>{formatInt(selected.freeTickets)}</strong>
              </div>
              <div className="metric">
                <span className="label">Face Revenue</span>
                <strong>{formatAud(face)}</strong>
              </div>
              <div className="metric">
                <span className="label">Sale Days</span>
                <strong>{formatInt(series.length)}</strong>
              </div>
            </div>
            <EventMetaPanel
              todayIso={todayIso}
              ticketSeries={series}
              event={{
                id: selected.eventId,
                name: selected.eventName,
                category: selected.category,
                eventDate: selected.eventDate,
                paidTickets: selected.paidTickets,
                targetTickets: selected.paidTickets,
                capacity: selected.paidTickets,
                avgPrice: selected.paidTickets ? face / selected.paidTickets : 45,
              }}
            />
          </aside>
        </div>
      )}
    </div>
  );
}
