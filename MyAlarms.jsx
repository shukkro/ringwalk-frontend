import { getOrg, formatCountdown } from "./Schedule";

const ORG_COLORS = { UFC: "#D4231E", Boxing: "#C8860A", MMA: "#2563EB", PFL: "#059669", "ONE FC": "#7C3AED" };

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16"
      fill="currentColor" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export default function MyAlarms({ myAlarms, phone, toggleAlarm, setRinging }) {
  if (!myAlarms.length) {
    return (
      <div className="content">
        <div className="empty">
          <div className="empty-icon">🔕</div>
          <div className="empty-title">No Alarms Set</div>
          <div className="empty-sub">
            Go to Schedule and tap 🔔<br />on any fight to get a call
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="content">
      <div className="alarms-wrap">
        <div className="alarms-header">
          {myAlarms.length} ALARM{myAlarms.length > 1 ? "S" : ""} SET
          {phone ? ` · CALLING ${phone.slice(0, 3)}···${phone.slice(-4)}` : " · NO NUMBER ADDED"}
        </div>
        <div className="alarm-list">
          {myAlarms.map(fight => {
            const org = getOrg(fight.eventName);
            const col = ORG_COLORS[org] || "#888";
            return (
              <div key={fight.id} className="alarm-card" style={{ borderLeft: `3px solid ${col}` }}>
                <div style={{ flex: 1 }}>
                  <div className="alarm-org-row">
                    <span className="alarm-org-tag" style={{ background: col }}>{org}</span>
                    {fight.eventName}
                  </div>
                  <div className="alarm-fighters">
                    {fight.fighter1} <span className="vs">vs</span> {fight.fighter2}
                  </div>
                  {fight.alarm_time && (
                    <div className="alarm-time-row">
                      📞 Call at {new Date(fight.alarm_time).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} UK
                      {" · "}
                      <span className="alarm-countdown" style={{ color: col }}>
                        {formatCountdown(fight.alarm_time)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="alarm-actions">
                  <button className="test-btn" onClick={() => setRinging(fight)}>TEST</button>
                  <button className="alarm-bell" onClick={() => toggleAlarm(fight)}>
                    <BellIcon />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
