import { ArrowUpRight } from "lucide-react";
import "./StatCard.css";

export default function StatCard({ Icon, label, value, sub, tone, active, onClick, big }) {
  // No onClick handler => purely informational card (not a button, no hover/pointer styling).
  const interactive = typeof onClick === "function";
  const Tag = interactive ? "button" : "div";
  const tagProps = interactive ? { type: "button", onClick, "aria-pressed": active } : {};
  return (
    <Tag
      className={`stat-card tone-${tone} ${active ? "active" : ""} ${big ? "big" : ""} ${interactive ? "" : "static"}`}
      {...tagProps}
    >
      <span className="stat-icon">
        <Icon size={big ? 30 : 28} strokeWidth={1.7} />
      </span>
      <span className="stat-text">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
        <span className="stat-sub">{sub}</span>
      </span>
      {interactive && <ArrowUpRight className="stat-go" size={15} strokeWidth={2} aria-hidden="true" />}
    </Tag>
  );
}
