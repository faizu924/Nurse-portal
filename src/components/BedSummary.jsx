import { BedDouble, Bed, SprayCan, CalendarCheck2, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNurse } from "../context/NurseContext";
import "./BedSummary.css";

const TILES = [
  { key: "Available", Icon: BedDouble },
  { key: "Occupied", Icon: Bed },
  { key: "Cleaning", Icon: SprayCan },
  { key: "Reserved", Icon: CalendarCheck2 },
];

export default function BedSummary() {
  const { bedCounts } = useNurse();
  const navigate = useNavigate();
  return (
    <section className="nd-card bs">
      <header className="card-head">
        <h3>Bed Management</h3>
        <button type="button" className="nd-btn outline small" onClick={() => navigate("/bed-management")}>View all</button>
      </header>
      <div className="bs-grid">
        {TILES.map(({ key, Icon }) => (
          <button
            type="button"
            key={key}
            className={`bs-tile ${key.toLowerCase()}`}
            onClick={() => navigate(`/bed-management?status=${key}`)}
            aria-label={`${bedCounts[key]} ${key} beds`}
          >
            <ArrowUpRight size={11} className="bs-arrow" />
            <strong>{String(bedCounts[key]).padStart(2, "0")}</strong>
            <Icon size={26} strokeWidth={1.6} />
            <span>{key}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
