import { useState, useEffect } from "react";

export default function AlarmOverlay({ fight, onDismiss }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setTick(t => t + 1), 650);
    const t = setTimeout(onDismiss, 15000);
    return () => { clearInterval(iv); clearTimeout(t); };
  }, []);

  return (
    <div className="overlay">
      <div
        className="overlay-bell"
        style={{ transform: tick % 2 === 0 ? "rotate(-18deg)" : "rotate(18deg)", transition: "transform 0.15s" }}
      >🔔</div>
      <div className="overlay-label">FIGHT STARTING SOON</div>
      <div className="overlay-fighters">
        {fight.fighter1}<br />
        <span className="overlay-vs">VS</span><br />
        {fight.fighter2}
      </div>
      {fight.weight_class && <div className="overlay-weight">{fight.weight_class}</div>}
      <button className="overlay-dismiss" onClick={onDismiss}>DISMISS</button>
    </div>
  );
}
