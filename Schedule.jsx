import { useState } from "react";

const ORG_COLORS = { UFC: "#D4231E", Boxing: "#C8860A", MMA: "#2563EB", PFL: "#059669", "ONE FC": "#7C3AED" };
const ORGS = ["ALL", "UFC", "Boxing", "MMA", "PFL", "ONE FC"];

export function getOrg(name = "") {
  if (name.toLowerCase().includes("ufc")) return "UFC";
  if (["boxing","wardley","dubois","canelo","zuffa"].some(k => name.toLowerCase().includes(k))) return "Boxing";
  if (name.toLowerCase().includes("pfl")) return "PFL";
  if (name.toLowerCase().includes("one")) return "ONE FC";
  return "MMA";
}

export function formatCountdown(iso) {
  if (!iso) return "";
  const diff = new Date(iso) - new Date();
  if (diff <= 0) return "🔴 LIVE";
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function BellIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17"
      fill={on ? "currentColor" : "none"} stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export default function Schedule({ events, loading, alarms, toggleAlarm, setRinging }) {
  const [filter, setFilter] = useState("ALL");
  const [expanded, setExpanded] = useState(null);

  const filtered = filter === "ALL" ? events : events.filter(e => getOrg(e.name) === filter);

  return (
    <div className="content">
      {/* Filter pills */}
      <div className="filters">
        {ORGS.map(org => {
          const on = filter === org;
          const col = ORG_COLORS[org];
          return (
            <button
              key={org}
              className={`pill ${on ? "on" : ""} ${on && org === "ALL" ? "all" : ""}`}
              style={on && org !== "ALL" ? { background: col, borderColor: col } : {}}
              onClick={() => setFilter(org)}
            >{org}</button>
          );
        })}
      </div>

      {loading && (
        <div className="loading">
          <div className="loading-icon">🥊</div>
          <div className="loading-text">LOADING CARDS...</div>
        </div>
      )}

      <div className="event-list">
        {filtered.map(event => {
          const org = getOrg(event.name);
          const col = ORG_COLORS[org] || "#888";
          const isOpen = expanded === event.name;
          const cardAlarms = (event.fights || []).filter(f => alarms[f.id]).length;
          const startDate = event.card_start_utc ? new Date(event.card_start_utc) : null;

          return (
            <div key={event.name} className="event-card">
              <div className="event-header" onClick={() => setExpanded(isOpen ? null : event.name)}>
                <div className="event-top">
                  <div className="event-meta">
                    <div className="event-tags">
                      <span className="org-tag" style={{ background: col }}>{org}</span>
                      {cardAlarms > 0 && (
                        <span className="alarm-count">🔔 {cardAlarms}</span>
                      )}
                    </div>
                    <div className="event-name">{event.name}</div>
                    {startDate && (
                      <div className="event-time">
                        📅 {startDate.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
                        {" · "}⏰ {startDate.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} UK
                      </div>
                    )}
                    {event.location && <div className="event-loc">📍 {event.location}</div>}
                  </div>
                  <div className="event-right">
                    {event.card_start_utc && (
                      <div className="countdown" style={{ color: col }}>{formatCountdown(event.card_start_utc)}</div>
                    )}
                    <span className="chevron">{isOpen ? "▲" : "▼"}</span>
                  </div>
                </div>
              </div>

              {isOpen && (
                <div className="fights">
                  {!(event.fights || []).length && (
                    <div style={{ padding: "18px 16px", color: "#444", fontSize: 13, textAlign: "center" }}>
                      Card not yet announced
                    </div>
                  )}
                  {(event.fights || []).map(fight => {
                    const on = !!alarms[fight.id];
                    return (
                      <div key={fight.id} className={`fight-row ${on ? "on" : ""}`}>
                        <div className="fight-info">
                          {fight.is_main_event && <span className="main-event-tag">🏆 MAIN EVENT</span>}
                          <div className="fighters">
                            {fight.fighter1}<span className="vs">vs</span>{fight.fighter2}
                          </div>
                          {fight.weight_class && <div className="weight">{fight.weight_class}</div>}
                          {fight.estimated_start && (
                            <div className="est-time">
                              Est. {new Date(fight.estimated_start).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} UK
                              {" · alarm "}
                              {formatCountdown(fight.alarm_time)} away
                            </div>
                          )}
                        </div>
                        <div className="fight-actions">
                          {on && (
                            <button className="test-btn" onClick={() => setRinging(fight)}>TEST</button>
                          )}
                          <button className={`bell-btn ${on ? "on" : "off"}`} onClick={() => toggleAlarm(fight)}>
                            <BellIcon on={on} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
