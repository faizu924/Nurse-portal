import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useNavigate } from "react-router-dom";
import { useNurse } from "../context/NurseContext";
import { DIET_COLORS } from "../data/seed";
import "./DietDonut.css";

export default function DietDonut({ withHeader = true }) {
  const { dietCounts } = useNurse();
  const navigate = useNavigate();
  const total = dietCounts.reduce((sum, d) => sum + d.value, 0);
  return (
    <section className="nd-card dd">
      {withHeader && (
        <header className="card-head">
          <h3>Diet Distribution</h3>
          <button type="button" className="nd-btn outline small" onClick={() => navigate("/diet-distribution")}>View all</button>
        </header>
      )}
      <div className="dd-body">
        <div className="dd-chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              {/* soft track behind the segments */}
              <Pie data={[{ value: 1 }]} dataKey="value" innerRadius="68%" outerRadius="100%" stroke="none" fill="#eef2f7" isAnimationActive={false} />
              <Pie data={dietCounts} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="100%" paddingAngle={4} cornerRadius={7} stroke="none" isAnimationActive>
                {dietCounts.map((d) => (
                  <Cell key={d.name} fill={DIET_COLORS[d.name]} />
                ))}
              </Pie>
              <Tooltip formatter={(v, n) => [`${v} patients`, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="dd-center">
            <strong>{total}</strong>
            <span>Total</span>
          </div>
        </div>
        <ul className="dd-legend">
          {dietCounts.map((d) => {
            const color = DIET_COLORS[d.name];
            const pct = total ? Math.round((d.value / total) * 100) : 0;
            return (
              <li key={d.name} style={{ background: `${color}1f`, borderColor: `${color}40` }}>
                <i style={{ background: color }} />
                <span className="dd-name"><b>{String(d.value).padStart(2, "0")}</b> {d.name}</span>
                <em>{pct}%</em>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
