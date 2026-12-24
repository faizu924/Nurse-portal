import BedManagementHero from "../components/BedManagementHero";
import { useState } from "react";
import { BedDouble, Bed, SprayCan, CalendarCheck2, UserPlus, ArrowLeftRight, ChevronDown, RotateCcw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useNurse } from "../context/NurseContext";
import Modal from "../components/Modal";
import { BED_UNITS, BED_TYPES, FLOORS, bedTypeOf } from "../data/bedLayout";
import "./PageTable.css";
import "./BedManagement.css";

const STATUSES = ["Available", "Occupied", "Cleaning", "Reserved"];
const BED_STATUS_ICONS = { Available: BedDouble, Occupied: Bed, Cleaning: SprayCan, Reserved: CalendarCheck2 };
const pad = (n) => String(n).padStart(2, "0");
const uhidOf = (p) => `1234-${Number(p.bed) - 100}`;
const unitOfBed = (n) => BED_UNITS.find((u) => n >= u.from && n <= u.to);

function BedIcon({ status }) {
  const Icon = BED_STATUS_ICONS[status] || BedDouble;
  return <Icon size={25} strokeWidth={1.7} aria-hidden="true" />;
}

function FilterSelect({ label, value, onChange, children }) {
  return (
    <label className="pt-select bmx-select">
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>{children}</select>
      <ChevronDown size={14} />
    </label>
  );
}

export default function BedManagement() {
  const { beds, bedCounts, patients, setBedStatus, toast } = useNurse();
  const [params, setParams] = useSearchParams();
  const filter = STATUSES.includes(params.get("status")) ? params.get("status") : "All";
  const [active, setActive] = useState(null);
  const [floor, setFloor] = useState("All Floors");
  const [unit, setUnit] = useState("All Ward / Unit");
  const [type, setType] = useState("All bed types");
  const [dialog, setDialog] = useState(null); // "assign" | "transfer" | null

  const bed = beds.find((b) => b.id === active);
  const patientOf = (b) => patients.find((p) => p.id === b.patientId);
  const setFilter = (s) => setParams(s === "All" || s === filter ? {} : { status: s });

  const unitsForFloor = BED_UNITS.filter((u) => floor === "All Floors" || u.floor === floor);
  const list = beds.filter(
    (b) =>
      (filter === "All" || b.status === filter) &&
      (floor === "All Floors" || unitOfBed(b.number)?.floor === floor) &&
      (unit === "All Ward / Unit" || unitOfBed(b.number)?.unit === unit) &&
      (type === "All bed types" || bedTypeOf(b.number) === type)
  );
  const groups = BED_UNITS.map((u) => ({ ...u, beds: list.filter((b) => b.number >= u.from && b.number <= u.to) })).filter((g) => g.beds.length > 0);
  const filtersOn = filter !== "All" || floor !== "All Floors" || unit !== "All Ward / Unit" || type !== "All bed types";
  const reset = () => { setParams({}); setFloor("All Floors"); setUnit("All Ward / Unit"); setType("All bed types"); };

  return (
    <div className="pt-page">

      <div className="nd-page-head">
        <div>
          <h1>Bed Management</h1>
          <p>Select a bed to update its status.</p>
        </div>
        <div className="bmx-head-actions">
          <button type="button" className="nd-btn primary" onClick={() => setDialog("assign")}><UserPlus size={15} /> Assign Bed</button>
          <button type="button" className="nd-btn outline" onClick={() => setDialog("transfer")}><ArrowLeftRight size={15} /> Transfer Patient</button>
        </div>
      </div>

      {/* NEW BED MANAGEMENT DESIGN */}
      <BedManagementHero
        wardName="ICU-A"
        bedCount={48}
      />

      <div className="bm-tiles">
        {STATUSES.map((s) => {
          const Icon = BED_STATUS_ICONS[s] || BedDouble;
          const iconColors = {
            Available: "#3f9b70",
            Occupied: "#d47777",
            Cleaning: "#d99542",
            Reserved: "#907bc1",
          };

          return (
            <button
              type="button"
              key={s}
              className={`bm-tile ${filter === s ? "on" : ""}`}
              onClick={() => setFilter(s)}
              aria-pressed={filter === s}
              style={{ position: "relative", paddingRight: 76 }}
            >
              <small>{s}</small>
              <strong>{String(bedCounts[s]).padStart(2, "0")}</strong>
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  right: 18,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  display: "grid",
                  placeItems: "center",
                  color: iconColors[s],
                  background: "rgba(255, 255, 255, 0.68)",
                }}
              >
                <Icon size={27} strokeWidth={1.8} />
              </span>
            </button>
          );
        })}
      </div>

      <section className="nd-card">
        <div className="bmx-filters">
          <div className="bmx-selects">
            <FilterSelect label="Filter by floor" value={floor} onChange={(v) => { setFloor(v); setUnit("All Ward / Unit"); }}>
              <option>All Floors</option>
              {FLOORS.map((f) => <option key={f}>{f}</option>)}
            </FilterSelect>
            <FilterSelect label="Filter by ward or unit" value={unit} onChange={setUnit}>
              <option>All Ward / Unit</option>
              {unitsForFloor.map((u) => <option key={u.key}>{u.unit}</option>)}
            </FilterSelect>
            <FilterSelect label="Filter by bed type" value={type} onChange={setType}>
              <option>All bed types</option>
              {BED_TYPES.map((t) => <option key={t}>{t}</option>)}
            </FilterSelect>
            <button type="button" className="nd-btn ghost bmx-reset" onClick={reset} disabled={!filtersOn}><RotateCcw size={14} /> Reset</button>
          </div>
          <ul className="bmx-legend" aria-label="Bed status legend">
            {STATUSES.map((s) => <li key={s}><i className={`bmx-dot ${s.toLowerCase()}`} />{s}</li>)}
          </ul>
        </div>

        {groups.map((g) => (
          <div className="bmx-group" key={g.key}>
            <header className="bmx-group-head">
              <h3><BedDouble size={17} strokeWidth={1.8} /> {g.floor} <span className="bmx-unit"><i className="bmx-sep" /> {g.unit}</span></h3>
              <span className="bmx-count">{g.beds.length} {g.beds.length === 1 ? "Bed" : "Beds"}</span>
            </header>
            <div className="bm-grid">
              {g.beds.map((b) => {
                const pt = patientOf(b);
                return (
                  <button type="button" key={b.id} className={`bm-bed ${b.status.toLowerCase()}`} onClick={() => setActive(b.id)} aria-label={`Bed ${pad(b.number)}, ${b.status}${pt ? `, ${pt.name}` : ""}. Open bed details`} title={bedTypeOf(b.number)}>
                    <span className="bm-bed-icon"><BedIcon status={b.status} /></span>
                    <span className="bm-bed-info">
                      <b>Bed {pad(b.number)}</b>
                      <span className="bm-bed-status">{b.status}</span>
                      <small>{pt?.name ?? "Available for assignment"}</small>
                      {pt && <small className="bmx-uhid">{uhidOf(pt)}</small>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="nd-empty">No beds match the selected filters.</p>}
      </section>

      {bed && (
        <Modal
          title={`Bed ${pad(bed.number)}`}
          subtitle={`Current status: ${bed.status}${patientOf(bed) ? ` · ${patientOf(bed).name}` : ""}`}
          width={440}
          onClose={() => setActive(null)}
        >
          <div className="bm-status-options">
            {STATUSES.map((s) => (
              <button
                type="button"
                key={s}
                className={bed.status === s ? "cur" : ""}
                onClick={() => {
                  if (s !== bed.status) {
                    setBedStatus(bed.id, s);
                    toast(`Bed ${pad(bed.number)} set to ${s}`);
                  }
                  setActive(null);
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </Modal>
      )}

      {dialog === "assign" && (
        <AssignDialog
          beds={beds}
          patients={patients}
          onClose={() => setDialog(null)}
          onConfirm={(b, p) => {
            setBedStatus(b.id, "Occupied", p.id);
            toast(`${p.name} assigned to Bed ${pad(b.number)}`);
            setDialog(null);
          }}
        />
      )}

      {dialog === "transfer" && (
        <TransferDialog
          beds={beds}
          patients={patients}
          onClose={() => setDialog(null)}
          onConfirm={(from, to, p) => {
            setBedStatus(to.id, "Occupied", p.id);
            setBedStatus(from.id, "Cleaning");
            toast(`${p.name} moved from Bed ${pad(from.number)} to Bed ${pad(to.number)}`);
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}

const bedLabel = (b) => `Bed ${pad(b.number)} · ${unitOfBed(b.number)?.unit} · ${bedTypeOf(b.number)}`;

function AssignDialog({ beds, patients, onClose, onConfirm }) {
  const freeBeds = beds.filter((b) => b.status === "Available" || b.status === "Reserved");
  const unassigned = patients.filter((p) => !beds.some((b) => b.status === "Occupied" && b.patientId === p.id));
  const [bedId, setBedId] = useState(freeBeds[0]?.id ?? "");
  const [patientId, setPatientId] = useState(unassigned[0]?.id ?? "");
  const b = beds.find((x) => x.id === bedId);
  const p = patients.find((x) => x.id === patientId);

  return (
    <Modal
      title="Assign Bed"
      subtitle="Place a patient in an available or reserved bed"
      onClose={onClose}
      width={480}
      footer={(
        <>
          <button type="button" className="nd-btn ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="nd-btn primary" disabled={!b || !p} onClick={() => onConfirm(b, p)}>Assign</button>
        </>
      )}
    >
      {unassigned.length === 0 ? (
        <p className="nd-empty">Every patient already has a bed. Free a bed or use Transfer Patient to move someone.</p>
      ) : freeBeds.length === 0 ? (
        <p className="nd-empty">No available or reserved beds right now.</p>
      ) : (
        <>
          <div className="nd-field">
            <label htmlFor="as-patient">Patient (without a bed)</label>
            <select id="as-patient" className="nd-select" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              {unassigned.map((x) => <option key={x.id} value={x.id}>{x.name} · {uhidOf(x)}</option>)}
            </select>
          </div>
          <div className="nd-field">
            <label htmlFor="as-bed">Bed</label>
            <select id="as-bed" className="nd-select" value={bedId} onChange={(e) => setBedId(e.target.value)}>
              {freeBeds.map((x) => <option key={x.id} value={x.id}>{bedLabel(x)} ({x.status})</option>)}
            </select>
          </div>
        </>
      )}
    </Modal>
  );
}

function TransferDialog({ beds, patients, onClose, onConfirm }) {
  const occupied = beds.filter((b) => b.status === "Occupied" && b.patientId);
  const targets = beds.filter((b) => b.status === "Available");
  const [fromId, setFromId] = useState(occupied[0]?.id ?? "");
  const [toId, setToId] = useState(targets[0]?.id ?? "");
  const from = beds.find((x) => x.id === fromId);
  const to = beds.find((x) => x.id === toId);
  const p = patients.find((x) => x.id === from?.patientId);

  return (
    <Modal
      title="Transfer Patient"
      subtitle="Move a patient to an available bed. The old bed is set to Cleaning."
      onClose={onClose}
      width={500}
      footer={(
        <>
          <button type="button" className="nd-btn ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="nd-btn primary" disabled={!from || !to || !p} onClick={() => onConfirm(from, to, p)}>Transfer</button>
        </>
      )}
    >
      {occupied.length === 0 ? (
        <p className="nd-empty">No occupied beds to transfer from.</p>
      ) : targets.length === 0 ? (
        <p className="nd-empty">No available beds to transfer to.</p>
      ) : (
        <>
          <div className="nd-field">
            <label htmlFor="tr-from">Transfer from (occupied bed)</label>
            <select id="tr-from" className="nd-select" value={fromId} onChange={(e) => setFromId(e.target.value)}>
              {occupied.map((x) => <option key={x.id} value={x.id}>Bed {pad(x.number)} · {patients.find((q) => q.id === x.patientId)?.name}</option>)}
            </select>
          </div>
          <div className="nd-field">
            <label htmlFor="tr-to">Transfer to (available bed)</label>
            <select id="tr-to" className="nd-select" value={toId} onChange={(e) => setToId(e.target.value)}>
              {targets.map((x) => <option key={x.id} value={x.id}>{bedLabel(x)}</option>)}
            </select>
          </div>
        </>
      )}
    </Modal>
  );
}
