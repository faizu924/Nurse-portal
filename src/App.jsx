import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Toasts from "./components/Toasts";
import Dashboard from "./pages/Dashboard";
import IPPatientList from "./pages/IPPatientList";
import BedManagement from "./pages/BedManagement";
import DietDistribution from "./pages/DietDistribution";
import EmergencyAlertsPage from "./pages/EmergencyAlertsPage";
import SignedOut from "./pages/SignedOut";
import PatientAssessment from "./pages/PatientAssessment";
import PatientMedicationDetail from "./pages/PatientMedicationDetail";

export default function App() {
  const [signedOut, setSignedOut] = useState(false);

  if (signedOut) return <SignedOut onSignIn={() => setSignedOut(false)} />;

  return (
    <div className="app">
      <Navbar onLogout={() => setSignedOut(true)} />
      <main className="dashboard-content">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/ip-patient-list" element={<IPPatientList />} />
          <Route path="/ip-patient-list/:patientId/assessment" element={<PatientAssessment />} />
          <Route path="/bed-management" element={<BedManagement />} />
          <Route path="/diet-distribution" element={<DietDistribution />} />
          <Route path="/emergency-alerts" element={<EmergencyAlertsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
          <Route
  path="/patient/:patientId"
  element={<PatientMedicationDetail />}
/>
        </Routes>
      </main>
      <Toasts />
    </div>
  );
}
