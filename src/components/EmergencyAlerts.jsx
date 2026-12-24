import { useState } from "react";
import { SquarePen, Plus, Trash2, Check, RotateCcw } from "lucide-react";
import Modal from "./Modal";
import { useNurse } from "../context/NurseContext";
import "./ListCards.css";

export function AlertsModal({ onClose, manage }) {
  const { alerts, resolveAlert, deleteAlert, addAlert, toast } = useNurse();
  const [text, setText] = useState("");
  const [critical, setCritical] = useState(false);

  const add = () => {
    if (!text.trim()) return;
    addAlert({ text: text.trim(), critical });
    setText("");
    setCritical(false);
    toast("Alert added");
  };

  return (
    <Modal
      title={manage ? "Manage Emergency Alerts" : "All Emergency Alerts"}
      subtitle={`${alerts.filter((a) => !a.resolved).length} active · ${alerts.filter((a) => a.resolved).length} resolved`}
      onClose={onClose}
      width={560}
      footer={<button type="button" className="nd-btn ghost" onClick={onClose}>Close</button>}
    >
      {manage && (
        <div className="add-row stack">
          <input
            className="nd-input"
            placeholder="e.g. Bed 09 : Low Oxygen Level ."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <label className="chk-inline">
            <input type="checkbox" checked={critical} onChange={(e) => setCritical(e.target.checked)} /> Critical
          </label>
          <button type="button" className="nd-btn primary" onClick={add}><Plus size={14} /> Add</button>
        </div>
      )}
      <ul className="alert-rows">
        {alerts.map((a) => (
          <li key={a.id} className={a.resolved ? "resolved" : ""}>
            <span className="dot" />
            <span className="txt">{a.text}</span>
            {a.critical && <span className="crit">Critical</span>}
            <button
              type="button"
              className="mini"
              onClick={() => {
                resolveAlert(a.id, !a.resolved);
                toast(a.resolved ? "Alert reopened" : "Alert resolved");
              }}
            >
              {a.resolved ? <><RotateCcw size={12} /> Reopen</> : <><Check size={12} /> Resolve</>}
            </button>
            {manage && (
              <button type="button" className="row-del" aria-label="Delete alert" onClick={() => deleteAlert(a.id)}>
                <Trash2 size={15} />
              </button>
            )}
          </li>
        ))}
        {alerts.length === 0 && <li className="nd-empty">No alerts.</li>}
      </ul>
    </Modal>
  );
}

export default function EmergencyAlerts({ showAll, setShowAll }) {
  const { alerts } = useNurse();
  const [manage, setManage] = useState(false);
  const active = alerts.filter((a) => !a.resolved);

  return (
    <section className="nd-card list-card" id="emergency-alerts">
      <header className="card-head">
        <h3 className="lg red">Emergency Alerts</h3>
        <button type="button" className="icon-edit" aria-label="Manage emergency alerts" onClick={() => setManage(true)}>
          <SquarePen size={16} />
        </button>
      </header>

      {active.length === 0 ? (
        <p className="nd-empty">No active alerts.</p>
      ) : (
        <ul className="bullet-list red">
          {active.slice(0, 6).map((a) => (
            <li key={a.id}>{a.text}</li>
          ))}
        </ul>
      )}

      <div className="center-row">
        <button type="button" className="view-alerts" onClick={() => setShowAll(true)}>View All Alerts</button>
      </div>

      {showAll && <AlertsModal onClose={() => setShowAll(false)} />}
      {manage && <AlertsModal manage onClose={() => setManage(false)} />}
    </section>
  );
}
