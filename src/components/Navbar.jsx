import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Hospital, BedDouble, ClipboardList, Bell, LogOut, Menu, X, AlertTriangle } from "lucide-react";

import logo from "../assets/logo.webp";
import { useNurse } from "../context/NurseContext";
import { ConfirmDialog } from "./Modal";
import useScrollDirection from "../hooks/useScrollDirection";
import "./Navbar.css";

const navItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "IP Patient List", path: "/ip-patient-list", icon: Hospital },
  { name: "Bed Management", path: "/bed-management", icon: BedDouble },
  { name: "Diet Distribution", path: "/diet-distribution", icon: ClipboardList },
];

export default function Navbar({ onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const bellRef = useRef(null);
  const navigate = useNavigate();
  const { alerts, openAlerts, resolveAlert } = useNurse();
  const { pathname } = useLocation();
  const scrolledDown = useScrollDirection(pathname);
  // Keep the header on screen while one of its menus or dialogs is open.
  const showFooter = scrolledDown && !menuOpen && !bellOpen && !confirmLogout;

  useEffect(() => {
    const close = (e) => bellRef.current && !bellRef.current.contains(e.target) && setBellOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const open = alerts.filter((a) => !a.resolved);

  return (
    <>
    <header className={`bl-header ${showFooter ? "bl-header-hidden" : ""}`}>
      <div className="bl-brand">
        <img src={logo} alt="BloomLife Hospital" className="bl-logo" />
        <span className="bl-subtitle">Nurse Dashboard</span>
      </div>

      <nav className="bl-desktop-nav" aria-label="Primary">
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink key={path} to={path} className={({ isActive }) => `bl-nav-link ${isActive ? "active" : ""}`}>
            <Icon size={15} strokeWidth={1.8} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="bl-actions">
        <div className="bl-bell-wrap" ref={bellRef}>
          <button
            className="bl-icon-button bl-notification"
            type="button"
            aria-label="Notifications"
            onClick={() => setBellOpen((v) => !v)}
          >
            <Bell size={18} />
            {openAlerts > 0 && <span className="bl-notification-dot" />}
          </button>

          {bellOpen && (
            <div className="bl-bell-panel">
              <div className="bl-bell-head">
                <strong>Notifications</strong>
                <span>{open.length} active</span>
              </div>
              {open.length === 0 && <p className="bl-bell-empty">No active alerts.</p>}
              <ul>
                {open.map((a) => (
                  <li key={a.id}>
                    <AlertTriangle size={14} />
                    <span>{a.text}</span>
                    <button type="button" onClick={() => resolveAlert(a.id)}>Resolve</button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="bl-bell-foot"
                onClick={() => {
                  setBellOpen(false);
                  navigate("/dashboard");
                }}
              >
                Go to dashboard
              </button>
            </div>
          )}
        </div>

        <button className="bl-icon-button" type="button" aria-label="Logout" onClick={() => setConfirmLogout(true)}>
          <LogOut size={18} />
        </button>
      </div>

      <button
        className="bl-menu-toggle"
        type="button"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

      <div className={`bl-mobile-menu ${menuOpen ? "show" : ""}`}>
        <div className="bl-mobile-menu-heading">
          <span>Hospital Navigation</span>
          <small>Nurse Dashboard</small>
        </div>
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `bl-mobile-link ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <Icon size={18} />
            <span>{name}</span>
          </NavLink>
        ))}
        <div className="bl-mobile-divider" />
        <button
          className="bl-mobile-link"
          type="button"
          onClick={() => {
            setMenuOpen(false);
            setBellOpen(true);
          }}
        >
          <Bell size={18} />
          <span>Notifications ({openAlerts})</span>
        </button>
        <button
          className="bl-mobile-link logout"
          type="button"
          onClick={() => {
            setMenuOpen(false);
            setConfirmLogout(true);
          }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>

      {menuOpen && <div className="bl-menu-overlay" onClick={() => setMenuOpen(false)} />}

      {confirmLogout && (
        <ConfirmDialog
          title="Log out?"
          message="You will be signed out of the Nurse Dashboard. Your demo data stays saved in this browser."
          confirmLabel="Log out"
          onConfirm={onLogout}
          onClose={() => setConfirmLogout(false)}
        />
      )}
    </header>

    <footer className={`bl-footer ${showFooter ? "show" : ""}`}>
      <nav className="bl-footer-nav" aria-label="Footer">
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink key={path} to={path} className={({ isActive }) => `bl-footer-link ${isActive ? "active" : ""}`}>
            <Icon size={15} strokeWidth={1.8} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>
    </footer>
    </>
  );
}
