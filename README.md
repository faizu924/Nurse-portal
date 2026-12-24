# BloomLife Hospital - Nurse Dashboard (React)

A frontend demonstration of the Nurse Dashboard module, styled to match the BloomLife Front Desk module
(top pill navigation, Inter typography, white cards, soft shadows, `#0797c8` accent).

> Demo data only. This app is **not** connected to any real hospital system or medical device.
> All data lives in React state and is saved to `localStorage` (key `bloomlife-nurse-demo-v1`).
> To reset the demo, clear that key in browser dev tools (Application > Local Storage).

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). Production build: `npm run build`.

## Stack

React, JavaScript, HTML5, CSS3, React Router, Lucide React, Recharts (diet donut), Vite.

## Structure

```
src/
  App.jsx, main.jsx
  context/NurseContext.jsx     state, derived counts, localStorage, toasts
  data/                        seed data and avatar resolver
  components/                  Navbar, ShiftBanner, StatCard, WardPatientTable, MedicationTimeline,
                               ShiftNotes, EmergencyAlerts, NurseTaskList, BedSummary, DietDonut,
                               PatientModal, MedicationForm, Modal, Toasts, StatusPill
  pages/                       Dashboard, PendingMedication, IPPatientList, BedManagement,
                               DietDistribution, SignedOut
  styles/global.css            design tokens shared with Front Desk
```

## What comes from the nurse references

Taken directly from the provided screenshot and video:

- Top navigation: Dashboard, IP Patient List, Bed Management, Diet Distribution, plus bell and logout.
- Blue shift banner (Nurse Sarah, ICU-A, Morning Shift 7 Am - 3 Pm, 24 May 2025).
- Three stat cards (Total Patients 24, Pending Medication 24, Emergency Alert 2).
- Clicking **Pending Medication** swaps the lower dashboard for the Pending Medication screen
  (orange highlight on the card); clicking **Total Patients** returns to the overview.
- Pending Medication screen: Add Medication, ... menu, four summary cards
  (24 / 8 / 4 / 36), search, All Status / All Types / All Doctors dropdowns, Filter, and the table with
  checkbox, patient details, bed no., medication, dose, time, status, prescribed by, and the
  mark-given / edit / more actions.
- Dashboard sections: Ward Patient List table, auto-scrolling medication timeline (Given / Pending /
  Upcoming), Shift Notes, Emergency Alerts, Nurse Task List, Bed Management tiles
  (18 / 24 / 04 / 02) and the Diet Distribution donut (12 / 18 / 06 / 04).

## Unresolved details (not visible in the references)

The video only demonstrates the Dashboard and the Pending Medication screen. The following behaviours are
**not shown**, so they are reasonable demo implementations that you should confirm against your design:

- What the eye icon in the Ward Patient List opens (implemented as a patient details dialog).
- What the edit icons on Shift Notes and Emergency Alerts open (implemented as edit dialogs).
- What "View all" / "View All Alerts" open, and what the Emergency Alert card does when clicked.
- The **IP Patient List**, **Bed Management** and **Diet Distribution** pages: no screens were provided.
  They are built only from the data in the matching dashboard widgets (patient table, bed tiles, diet donut).
- Contents of the "..." menus, the Filter button, and pagination on the Pending Medication table
  (8 rows per page is a demo choice; the reference cuts off after five rows).
- Whether the logout button leads to a login screen (a simple signed-out screen is used).
- The 24 patients, 24 medications, 48 beds and most names beyond the first five rows are placeholder data.
  The Diet donut starts at the reference counts (12 / 18 / 06 / 04) and moves one count whenever a patient's
  diet is changed; the Emergency Alert card counts alerts flagged Critical.

## BloomLife visual refinements

The Nurse Dashboard uses white and soft-grey surfaces with coordinated teal, blue, green, amber and muted red accents. Colour is used to distinguish information categories and bed statuses without making every panel the same shade. The application continues to use demonstration data in the browser and is not connected to live hospital systems.


## Final UI refinements

- The main Dashboard now renders each patient's existing ward assignment as a clear, compact label. The IP Patient List / View All page is unchanged.
- Nurse Task List checkboxes use a dedicated fixed-width column; long task text wraps independently and task completion/add/delete behavior is unchanged.
- The Dashboard bed summary stays at its natural compact height instead of stretching to match neighboring widgets.
- Bed Management uses bed icons, stronger bed-number hierarchy, distinct soft status palettes, and keyboard-visible focus styling. The existing bed status dialog and status filters are unchanged.
- Dashboard summary cards use restrained category colours for patient, medication, and emergency information.
