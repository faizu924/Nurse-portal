import logo from "../assets/logo.webp";

export default function SignedOut({ onSignIn }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}>
      <div className="nd-card" style={{ maxWidth: 380, width: "100%", textAlign: "center", padding: 32 }}>
        <img src={logo} alt="BloomLife Hospital" style={{ width: 150, height: 52, objectFit: "contain", margin: "0 auto 14px" }} />
        <h2 style={{ fontSize: 18, color: "#172235" }}>You have been logged out</h2>
        <p style={{ margin: "8px 0 20px", fontSize: 13, color: "#6b7a8e" }}>Your demo data is saved in this browser.</p>
        <button type="button" className="nd-btn primary" onClick={onSignIn}>Sign in again</button>
      </div>
    </div>
  );
}
