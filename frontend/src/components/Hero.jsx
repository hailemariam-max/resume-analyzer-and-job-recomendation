import React from "react";
import { useLanguage } from "../LanguageContext";

export default function Hero({ onStart }) {
  const { t } = useLanguage();
  return (
    <section className="hero-banner">
      <div className="hero-pill">
        <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#10b981" }}></span>
        {t("AI-Powered Resume Parsing & Job Recommender")}
      </div>
      <h1 className="hero-title">
        {t("Elevate Your Career with ")}<span className="hero-highlight">{t("Intelligent ATS Scoring")}</span>
      </h1>
      <p className="hero-subtitle">
        {t("Upload a PDF, DOCX, or plain-text TXT resume. Get a structured profile of your skills, education, and experience,")} {t("resume improvement suggestions, and ranked job matches with explanations of matching and missing skills.")}
      </p>

      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-number">79+</div>
          <div className="stat-label">{t("Canonical Skills (123 Aliases)")}</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">6-Factor</div>
          <div className="stat-label">{t("ATS Scoring Engine")}</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">3-Signal</div>
          <div className="stat-label">{t("Hybrid Recommendation")}</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">&lt; 3s</div>
          <div className="stat-label">{t("Fast Parsing Latency")}</div>
        </div>
      </div>
    </section>
  );
}
