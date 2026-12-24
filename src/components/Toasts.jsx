import { CheckCircle2, AlertTriangle } from "lucide-react";
import { useNurse } from "../context/NurseContext";
import "./Toasts.css";

export default function Toasts() {
  const { toasts } = useNurse();
  return (
    <div className="nd-toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`nd-toast ${t.tone}`}>
          {t.tone === "error" ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
