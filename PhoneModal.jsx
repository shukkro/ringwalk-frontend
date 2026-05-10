import { useState } from "react";

export default function PhoneModal({ onSave, onClose }) {
  const [val, setVal] = useState("+44");
  const [error, setError] = useState("");

  const validate = () => {
    const clean = val.replace(/\s/g, "");
    if (!/^\+\d{10,15}$/.test(clean)) {
      setError("Enter a valid number e.g. +447911123456");
      return;
    }
    onSave(clean);
  };

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">📞 Your Number</div>
        <div className="modal-sub">
          We'll call you — like a real alarm — before each fight you set.<br />
          Include country code. UK: +44 7xxx xxxxxx
        </div>
        <input
          className="modal-input"
          value={val}
          onChange={e => { setVal(e.target.value); setError(""); }}
          placeholder="+447911123456"
          type="tel"
          autoFocus
        />
        {error && <div style={{ color: "#D4231E", fontSize: 12, marginTop: 8 }}>{error}</div>}
        <div className="modal-btns">
          <button className="modal-cancel" onClick={onClose}>Cancel</button>
          <button className="modal-save" onClick={validate}>Save & Enable Calls</button>
        </div>
      </div>
    </div>
  );
}
