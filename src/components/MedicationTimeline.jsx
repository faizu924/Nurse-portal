import { useState } from "react";
import { useNurse } from "../context/NurseContext";
import StatusPill from "./StatusPill";
import { ConfirmDialog } from "./Modal";
import "./MedicationTimeline.css";

const NEXT = { Upcoming: "Pending", Pending: "Given" };

export default function MedicationTimeline() {
  const { timeline, setTimelineStatus, toast } = useNurse();
  const [confirm, setConfirm] = useState(null);

  const advance = (item) => {
    const next = NEXT[item.status];
    if (!next) return;
    if (next === "Given") {
      setConfirm(item);
      return;
    }
    setTimelineStatus(item.id, next);
    toast(`${item.name}: marked ${next}`);
  };

  const rows = [...timeline, ...timeline]; // duplicated for the seamless auto-scroll loop

  return (
    <section className="nd-card mt-card">
      <header className="card-head">
        <h3>Ward Patient List</h3>
      </header>

      <div className="mt-window">
        <div className="mt-track" style={{ animationDuration: `${Math.max(timeline.length * 3, 8)}s` }}>
          {rows.map((t, i) => (
            <div className="mt-row" key={`${t.id}-${i}`}>
              <span className="mt-dot" />
              <span className="mt-time">{t.time}</span>
              <span className="mt-name">{t.name}</span>
              <span className="mt-bed">( Bed {t.bed} )</span>
              <span className="mt-drug">{t.drug}</span>
              <span className="mt-status">
                <StatusPill
                  status={t.status}
                  onClick={NEXT[t.status] ? () => advance(t) : undefined}
                  title={NEXT[t.status] ? `Mark as ${NEXT[t.status]}` : undefined}
                />
              </span>
            </div>
          ))}
        </div>
      </div>

      {confirm && (
        <ConfirmDialog
          title="Mark medication as given?"
          message={`Confirm that ${confirm.drug} was given to ${confirm.name} (Bed ${confirm.bed}).`}
          confirmLabel="Mark as given"
          onConfirm={() => {
            setTimelineStatus(confirm.id, "Given");
            toast(`${confirm.name}: medication given`);
          }}
          onClose={() => setConfirm(null)}
        />
      )}
    </section>
  );
}
