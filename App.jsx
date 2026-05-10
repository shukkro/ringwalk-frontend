import { useState, useEffect } from "react";
import Schedule from "./components/Schedule";
import MyAlarms from "./components/MyAlarms";
import PhoneModal from "./components/PhoneModal";
import AlarmOverlay from "./components/AlarmOverlay";
import "./index.css";

export const API_BASE = import.meta.env.VITE_API_URL || "https://your-app.railway.app";

export default function App() {
  const [tab, setTab] = useState("schedule");
  const [alarms, setAlarms] = useState(() => JSON.parse(localStorage.getItem("fa_alarms") || "{}"));
  const [phone, setPhone] = useState(() => localStorage.getItem("fa_phone") || "");
  const [showPhone, setShowPhone] = useState(false);
  const [ringing, setRinging] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/events`)
      .then(r => r.json())
      .then(d => { setEvents(d); setLoading(false); })
      .catch(() => { setEvents(DEMO_EVENTS); setLoading(false); });
  }, []);

  const savePhone = async (num) => {
    setPhone(num);
    localStorage.setItem("fa_phone", num);
    setShowPhone(false);
    await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: num }),
    }).catch(() => {});
  };

  const toggleAlarm = async (fight) => {
    if (!phone) { setShowPhone(true); return; }
    const next = { ...alarms, [fight.id]: !alarms[fight.id] };
    setAlarms(next);
    localStorage.setItem("fa_alarms", JSON.stringify(next));
    await fetch(`${API_BASE}/alarm`, {
      method: next[fight.id] ? "POST" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, fight_id: fight.id }),
    }).catch(() => {});
  };

  const myAlarms = events.flatMap(ev =>
    (ev.fights || []).filter(f => alarms[f.id]).map(f => ({ ...f, eventName: ev.name }))
  );

  return (
    <div className="app">
      <Header tab={tab} setTab={setTab} phone={phone} setShowPhone={setShowPhone} myCount={myAlarms.length} />
      {tab === "schedule"
        ? <Schedule events={events} loading={loading} alarms={alarms} toggleAlarm={toggleAlarm} setRinging={setRinging} />
        : <MyAlarms myAlarms={myAlarms} phone={phone} toggleAlarm={toggleAlarm} setRinging={setRinging} />
      }
      <BottomNav tab={tab} setTab={setTab} myCount={myAlarms.length} />
      {ringing && <AlarmOverlay fight={ringing} onDismiss={() => setRinging(null)} />}
      {showPhone && <PhoneModal onSave={savePhone} onClose={() => setShowPhone(false)} />}
    </div>
  );
}

function Header({ tab, setTab, phone, setShowPhone, myCount }) {
  return (
    <div className="header">
      <div className="header-top">
        <div>
          <div className="logo">🔔 FIGHT<span className="red">ALARM</span></div>
          <div className="subtitle">COMBAT SPORTS ALARM</div>
        </div>
        <button className={`num-btn ${!phone ? "active" : ""}`} onClick={() => setShowPhone(true)}>
          {phone ? `📱 ···${phone.slice(-4)}` : "+ ADD NUMBER"}
        </button>
      </div>
      <div className="tabs">
        {[["schedule","📅 Schedule"],["alarms","🔔 My Alarms"]].map(([id,label]) => (
          <button key={id} className={`tab ${tab===id?"on":""}`} onClick={() => setTab(id)}>
            {label}{id==="alarms"&&myCount>0&&<span className="badge">{myCount}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

function BottomNav({ tab, setTab, myCount }) {
  return (
    <div className="bottom-nav">
      {[["schedule","📅","Schedule"],["alarms","🔔","My Alarms"]].map(([id,icon,label]) => (
        <button key={id} className={`nav-btn ${tab===id?"on":""}`} onClick={() => setTab(id)}>
          <span className="nav-icon">{icon}</span>
          <span className="nav-label">{label}</span>
          {id==="alarms"&&myCount>0&&<span className="nav-badge">{myCount}</span>}
        </button>
      ))}
    </div>
  );
}

const DEMO_EVENTS = [
  {
    name: "UFC 314", org: "UFC",
    card_start_utc: new Date(Date.now() + 3 * 24 * 3600000).toISOString(),
    location: "Miami, USA",
    fights: [
      { id: "u1", fighter1: "Islam Makhachev", fighter2: "Charles Oliveira", weight_class: "Lightweight Championship", is_main_event: true, estimated_start: new Date(Date.now() + 3*24*3600000 + 4*3600000).toISOString(), alarm_time: new Date(Date.now() + 3*24*3600000 + 4*3600000 - 600000).toISOString() },
      { id: "u2", fighter1: "Alexander Volkanovski", fighter2: "Diego Lopes", weight_class: "Featherweight", is_main_event: false, estimated_start: new Date(Date.now() + 3*24*3600000 + 3*3600000).toISOString(), alarm_time: new Date(Date.now() + 3*24*3600000 + 3*3600000 - 600000).toISOString() },
      { id: "u3", fighter1: "Michael Chandler", fighter2: "Paddy Pimblett", weight_class: "Lightweight", is_main_event: false, estimated_start: new Date(Date.now() + 3*24*3600000 + 2*3600000).toISOString(), alarm_time: new Date(Date.now() + 3*24*3600000 + 2*3600000 - 600000).toISOString() },
      { id: "u4", fighter1: "Caio Borralho", fighter2: "Reinier de Ridder", weight_class: "Middleweight", is_main_event: false, estimated_start: new Date(Date.now() + 3*24*3600000 + 1*3600000).toISOString(), alarm_time: new Date(Date.now() + 3*24*3600000 + 1*3600000 - 600000).toISOString() },
    ],
  },
  {
    name: "Wardley vs Dubois — Zuffa Boxing", org: "Boxing",
    card_start_utc: new Date(Date.now() + 13 * 24 * 3600000).toISOString(),
    location: "London, UK",
    fights: [
      { id: "b1", fighter1: "Daniel Dubois", fighter2: "Fabio Wardley", weight_class: "Heavyweight Championship", is_main_event: true, estimated_start: new Date(Date.now() + 13*24*3600000 + 4.5*3600000).toISOString(), alarm_time: new Date(Date.now() + 13*24*3600000 + 4.5*3600000 - 600000).toISOString() },
      { id: "b2", fighter1: "Rafferty", fighter2: "Essuman", weight_class: "Welterweight", is_main_event: false, estimated_start: new Date(Date.now() + 13*24*3600000 + 3*3600000).toISOString(), alarm_time: new Date(Date.now() + 13*24*3600000 + 3*3600000 - 600000).toISOString() },
      { id: "b3", fighter1: "Cameron", fighter2: "Rea", weight_class: "Lightweight", is_main_event: false, estimated_start: new Date(Date.now() + 13*24*3600000 + 2*3600000).toISOString(), alarm_time: new Date(Date.now() + 13*24*3600000 + 2*3600000 - 600000).toISOString() },
      { id: "b4", fighter1: "Morrell", fighter2: "Chelli", weight_class: "Super Middleweight", is_main_event: false, estimated_start: new Date(Date.now() + 13*24*3600000 + 1*3600000).toISOString(), alarm_time: new Date(Date.now() + 13*24*3600000 + 1*3600000 - 600000).toISOString() },
    ],
  },
  {
    name: "UFC Fight Night: London", org: "UFC",
    card_start_utc: new Date(Date.now() + 27 * 24 * 3600000).toISOString(),
    location: "London, UK",
    fights: [
      { id: "fl1", fighter1: "Tom Aspinall", fighter2: "Ciryl Gane", weight_class: "Heavyweight Championship", is_main_event: true, estimated_start: new Date(Date.now() + 27*24*3600000 + 3*3600000).toISOString(), alarm_time: new Date(Date.now() + 27*24*3600000 + 3*3600000 - 600000).toISOString() },
      { id: "fl2", fighter1: "Arnold Allen", fighter2: "Lerone Murphy", weight_class: "Featherweight", is_main_event: false, estimated_start: new Date(Date.now() + 27*24*3600000 + 2*3600000).toISOString(), alarm_time: new Date(Date.now() + 27*24*3600000 + 2*3600000 - 600000).toISOString() },
    ],
  },
];
