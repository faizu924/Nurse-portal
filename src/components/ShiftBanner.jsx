import { Bell, CalendarDays, Clock3, DoorOpen } from "lucide-react";
import { NURSE } from "../data/seed";
import { avatarFor } from "../data/avatars";
import "./ShiftBanner.css";

export default function ShiftBanner({ onBell, alertCount }) {
  return (
    <section className="shift-banner" aria-label="Shift overview">
      <div className="sb-item sb-nurse">
        <img src={avatarFor("F", 1)} alt={NURSE.name} />
        <div>
          <small>Welcome</small>
          <strong>{NURSE.name}</strong>
        </div>
      </div>
      <div className="sb-item">
        <DoorOpen size={26} strokeWidth={1.6} />
        <div>
          <small>Ward</small>
          <strong>{NURSE.ward}</strong>
        </div>
      </div>
      <div className="sb-item">
        <Clock3 size={26} strokeWidth={1.6} />
        <div>
          <small>Shift time</small>
          <strong>{NURSE.shift}</strong>
        </div>
      </div>
      <div className="sb-item">
        <CalendarDays size={26} strokeWidth={1.6} />
        <div>
          <small>Today</small>
          <strong>{NURSE.date}</strong>
        </div>
      </div>
      <button type="button" className="sb-bell" onClick={onBell} aria-label={`Open alerts (${alertCount})`}>
        <Bell size={24} strokeWidth={1.6} />
      </button>
    </section>
  );
}
