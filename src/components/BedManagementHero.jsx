import React from "react";
import "./BedManagementHero.css";

export default function BedManagementHero({
  wardName = "ICU-A",
  bedCount = 48,
}) {
  return (
    <section className="bm-page">
      {/* Ward overview card */}
      <div className="bm-overview-card">
        <div className="bm-overview-content">
          <div className="bm-eyebrow">
            <span className="bm-sparkle">✧</span>
            WARD CAPACITY OVERVIEW
          </div>

          <h2>Every bed, clearly accounted for.</h2>

          <p className="bm-description">
            Track occupancy, cleaning and upcoming admissions from one
            organised view.
          </p>

          <div className="bm-total">
            <strong>{bedCount}</strong>
            <span>Total beds in {wardName}</span>
          </div>
        </div>

        {/* Decorative illustration */}
        <div className="bm-illustration">
          <div className="bm-orbit bm-orbit-one" />
          <div className="bm-orbit bm-orbit-two" />

          <div className="bm-bed-tile">
            <svg
              viewBox="0 0 100 100"
              className="bm-bed-icon"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 73V36a8 8 0 0 1 8-8h50a8 8 0 0 1 8 8v37" />
              <path d="M17 53h66" />
              <path d="M17 73h66" />
              <path d="M23 73v10M77 73v10" />
              <path d="M27 28v-9a7 7 0 0 1 7-7h32a7 7 0 0 1 7 7v9" />
              <path d="M50 12v16" />
            </svg>
          </div>

          <div className="bm-ward-label">
            <strong>{wardName}</strong>
            <span>WARD</span>
          </div>
        </div>
      </div>
    </section>
  );
}