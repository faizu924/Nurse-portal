import { useMemo, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { CloudCheck, CalendarClock, TriangleAlert, CircleCheck } from "lucide-react";
import { useNurse } from "../context/NurseContext";
import MedicationReportModal from "./MedicationReportModal";
import "./MedicationSummary.css";

/* Same ring + tinted legend-box design as the Diet Distribution card */
const TONES = {
  "Due Soon": { color: "#e8b45d", cls: "amber" },
  Overdue: { color: "#e5646f", cls: "rose" },
  Pending: { color: "#3a86c8", cls: "blue" },
};

export default function MedicationSummary() {
  const { pendingCount, dueSoon, overdue, completedToday } = useNurse();
  const [report, setReport] = useState(false);

  const pendingOnly = Math.max(0, pendingCount - dueSoon - overdue);
  const data = useMemo(
    () => [
      { name: "Due Soon", value: dueSoon },
      { name: "Overdue", value: overdue },
      { name: "Pending", value: pendingOnly },
    ],
    [dueSoon, overdue, pendingOnly]
  );
  const total = data.reduce((n, d) => n + d.value, 0);
  const pct = (v) => (total ? Math.round((v / total) * 100) : 0);

  const rows = [
    { label: "Total Pending", value: pendingCount, Icon: CloudCheck, tone: "blue" },
    { label: "Due Soon", sub: "( Within 30 Minutes )", value: dueSoon, Icon: CalendarClock, tone: "amber" },
    { label: "Overdue", value: overdue, Icon: TriangleAlert, tone: "red" },
    { label: "Given Today", value: completedToday, Icon: CircleCheck, tone: "green" },
  ];

  return (
    <section className="mds">
      <h3>Medication Summary</h3>

      <div className="mds-body">
        <ul className="mds-list">
          {rows.map(({ label, sub, value, Icon, tone }) => (
            <li key={label}>
              <span className={`mds-icon ${tone}`}><Icon size={20} strokeWidth={1.7} /></span>
              <span className="mds-label">{label}{sub && <small>{sub}</small>}</span>
              <strong>{value}</strong>
            </li>
          ))}
        </ul>

        <div className="mds-chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={total ? data : [{ name: "None", value: 1 }]}
                dataKey="value"
                nameKey="name"
                innerRadius="64%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                paddingAngle={total ? 4 : 0}
                cornerRadius={total ? 7 : 0}
                stroke="none"
                isAnimationActive
              >
                {(total ? data : [{ name: "None" }]).map((d) => (
                  <Cell key={d.name} fill={TONES[d.name]?.color || "#e3e8ee"} />
                ))}
              </Pie>
              <Tooltip formatter={(v, n) => [`${v} medications`, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mds-center"><strong>{pendingCount}</strong><span>Pending</span></div>
        </div>

        <ul className="mds-legend">
          {data.map((d) => (
            <li key={d.name} className={TONES[d.name].cls}>
              <i />
              <b>{String(d.value).padStart(2, "0")}</b>
              <span>{d.name}</span>
              <em>{pct(d.value)}%</em>
            </li>
          ))}
        </ul>
      </div>

      <button type="button" className="mds-link" onClick={() => setReport(true)}>View Full Report</button>

      {report && <MedicationReportModal onClose={() => setReport(false)} />}
    </section>
  );
}
