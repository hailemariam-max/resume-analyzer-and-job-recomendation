import React from "react";

export default function Hero({ onStart }) {
  return (
    <section className="hero-banner">
      <div className="hero-pill">
        <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#10b981" }}></span>
        AI-Powered Resume Parsing &amp; Job Recommender
      </div>
      <h1 className="hero-title">
        Elevate Your Career with <span className="hero-highlight">Intelligent ATS Scoring</span>
      </h1>
      <p className="hero-subtitle">
        Upload your resume in PDF, DOCX, or TXT format. Get real-time ATS readiness scoring,
        deep skill taxonomy extraction, and explainable job recommendations based on your experience and skill fit.
      </p>

      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-number">79+</div>
          <div className="stat-label">Canonical Skills (123 Aliases)</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">6-Factor</div>
          <div className="stat-label">ATS Scoring Engine</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">3-Signal</div>
          <div className="stat-label">Hybrid Recommendation</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">&lt; 3s</div>
          <div className="stat-label">Fast Parsing Latency</div>
        </div>
      </div>
    </section>
  );
}
