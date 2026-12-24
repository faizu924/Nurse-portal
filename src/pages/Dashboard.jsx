import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Users, Pill, BellRing } from "lucide-react";

import { useNurse } from "../context/NurseContext";
import ShiftBanner from "../components/ShiftBanner";
import StatCard from "../components/StatCard";
import WardPatientTable from "../components/WardPatientTable";
import MedicationTimeline from "../components/MedicationTimeline";
import ShiftNotes from "../components/ShiftNotes";
import EmergencyAlerts from "../components/EmergencyAlerts";
import NurseTaskList from "../components/NurseTaskList";
import BedSummary from "../components/BedSummary";
import DietDonut from "../components/DietDonut";
import PendingMedication from "./PendingMedication";
import { AlertsModal } from "../components/EmergencyAlerts";
import "./Dashboard.css";

export default function Dashboard() {
  const { patients, pendingCount, criticalAlerts, openAlerts } = useNurse();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [showAlerts, setShowAlerts] = useState(false);
  const view = params.get("view") === "medication" ? "medication" : "overview";

  const go = (v) => setParams(v === "medication" ? { view: "medication" } : {}, { replace: false });

  return (
    <div className="dash">
      <ShiftBanner alertCount={openAlerts} onBell={() => setShowAlerts(true)} />

      <div className="dash-stats">
        <StatCard
          Icon={Users}
          tone="blue"
          label="Total Patients"
          value={patients.length}
          sub="Patients Assigned"
          active={view === "overview"}
          onClick={() => go("overview")}
        />
        <StatCard
          Icon={Pill}
          tone="orange"
          label="Pending Medication"
          value={pendingCount}
          sub="Medicines to Administer"
          active={view === "medication"}
          onClick={() => go("medication")}
        />
        <StatCard
          Icon={BellRing}
          tone="red"
          label="Emergency Alert"
          value={criticalAlerts}
          sub="Critical Notification"
          onClick={() => navigate("/emergency-alerts")}
        />
      </div>

      {view === "medication" ? (
        <PendingMedication />
      ) : (
        <>
          <div className="dash-main">
            <div className="dash-left">
              <WardPatientTable />
              <MedicationTimeline />
            </div>
            <div className="dash-right">
              <ShiftNotes />
              <EmergencyAlerts showAll={showAlerts} setShowAll={setShowAlerts} />
            </div>
          </div>

          <div className="dash-bottom">
            <NurseTaskList />
            <BedSummary />
            <DietDonut />
          </div>
        </>
      )}

      {view === "medication" && showAlerts && <AlertsModal onClose={() => setShowAlerts(false)} />}
    </div>
  );
}
