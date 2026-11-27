import React from "react";

export default function AnalysisReport({ resume, onGoToRecommendations }) {
  if (!resume) return null;

  const { ats_score, experience_years, skills, education, analysis, filename } = resume;
  const level = ats_score >= 75 ? "good" : ats_score >= 50 ? "fair" : "poor";
  const verdictText =
    ats_score >= 75
      ? "ATS Optimized (Strong Match)"
      : ats_score >= 50
      ? "Moderate Compatibility"
      : "Low ATS Pass Rate (Revisions Needed)";

  // SVG Radial Gauge Calculation (radius 70, circumference ~ 440)
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (ats_score / 100) * circumference;
  const strokeColor = ats_score >= 75 ? "#10b981" : ats_score >= 50 ? "#f59e0b" : "#ef4444";

  const contact = analysis?.contact || {};
  const sections = analysis?.sections || {};
  const skillsByCategory = analysis?.skills_by_category || {};
  const suggestions = analysis?.suggestions || [];
  const wordCount = analysis?.word_count || 0;

  // Breakdown Calculations
  const contactScore =
    (contact.email ? 6 : 0) + (contact.phone ? 5 : 0) + (contact.links && contact.links.length > 0 ? 4 : 0);
  const sectionWeights = { summary: 3, experience: 6, education: 5, skills: 5, projects: 4, certifications: 2 };
  const sectionsScore = Object.entries(sectionWeights).reduce(
    (acc, [sec, pts]) => acc + (sections[sec] ? pts : 0),
    0
  );
  const skillScore = Math.min(skills.length, 15) / 15 * 25;
  let lengthScore = 0;
  if (wordCount >= 300 && wordCount <= 900) lengthScore = 10;
  else if ((wordCount >= 150 && wordCount < 300) || (wordCount > 900 && wordCount <= 1300)) lengthScore = 5;

  return (
    <section className="card" style={{ marginBottom: "2.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <h2>Resume Diagnostic Report</h2>
          <p style={{ margin: 0 }}>
            Analysis for <strong style={{ color: "var(--text-bright)" }}>{filename}</strong>
          </p>
        </div>
        {onGoToRecommendations && (
          <button className="btn-primary" onClick={onGoToRecommendations}>
            Next: Job Recommendations &rarr;
          </button>
        )}
      </div>

      <div className="analysis-container">
        {/* Left Column: Radial ATS Score */}
        <div className="card score-overview-card">
          <h3 style={{ fontSize: "1rem", color: "var(--text-subtle)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            ATS Readiness Score
          </h3>

          <div className="radial-score-box">
            <svg className="score-circle-svg">
              <circle
                className="score-circle-bg"
                cx="85"
                cy="85"
                r={radius}
              />
              <circle
                className="score-circle-progress"
                cx="85"
                cy="85"
                r={radius}
                stroke={strokeColor}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="score-value-text">
              <span className="score-number" style={{ color: strokeColor }}>
                {Math.round(ats_score)}
              </span>
              <span className="score-total">out of 100</span>
            </div>
          </div>

          <div className={`score-verdict verdict-${level}`}>{verdictText}</div>

          <div style={{ marginTop: "1.5rem", width: "100%", textAlign: "left" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
              <span>Experience Level:</span>
              <strong style={{ color: "var(--text-bright)" }}>{experience_years} years</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
              <span>Total Words:</span>
              <strong style={{ color: "var(--text-bright)" }}>{wordCount} words</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span>Skills Detected:</span>
              <strong style={{ color: "var(--text-bright)" }}>{skills.length} skills</strong>
            </div>
          </div>
        </div>

        {/* Right Column: 6-Factor Breakdown & Highlights */}
        <div>
          <h3>6-Factor ATS Breakdown</h3>
          <div className="score-breakdown-grid">
            <div className="breakdown-card">
              <div className="breakdown-header">
                <span>Contact Info</span>
                <strong>{contactScore} / 15</strong>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${(contactScore / 15) * 100}%` }}></div>
              </div>
            </div>

            <div className="breakdown-card">
              <div className="breakdown-header">
                <span>Standard Sections</span>
                <strong>{sectionsScore} / 25</strong>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${(sectionsScore / 25) * 100}%` }}></div>
              </div>
            </div>

            <div className="breakdown-card">
              <div className="breakdown-header">
                <span>Skill Richness</span>
                <strong>{Math.round(skillScore)} / 25</strong>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${(skillScore / 25) * 100}%` }}></div>
              </div>
            </div>

            <div className="breakdown-card">
              <div className="breakdown-header">
                <span>Resume Length</span>
                <strong>{lengthScore} / 10</strong>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${(lengthScore / 10) * 100}%` }}></div>
              </div>
            </div>
          </div>

          {/* Contact Verification */}
          <div style={{ marginTop: "1.5rem" }}>
            <h4 style={{ fontSize: "0.95rem", color: "var(--text-subtle)", marginBottom: "0.5rem" }}>
              Contact Information Detected
            </h4>
            <div className="meta-pills-bar">
              <span className="meta-pill">
                <span>Email:</span>
                <strong style={{ color: contact.email ? "var(--text-bright)" : "var(--score-poor)" }}>
                  {contact.email || "Missing"}
                </strong>
              </span>
              <span className="meta-pill">
                <span>Phone:</span>
                <strong style={{ color: contact.phone ? "var(--text-bright)" : "var(--score-poor)" }}>
                  {contact.phone || "Missing"}
                </strong>
              </span>
              {contact.links && contact.links.length > 0 ? (
                contact.links.map((link) => (
                  <span className="meta-pill" key={link}>
                    <span>Link:</span>
                    <a href={`https://${link}`} target="_blank" rel="noreferrer">
                      {link}
                    </a>
                  </span>
                ))
              ) : (
                <span className="meta-pill" style={{ color: "var(--score-fair)" }}>
                  No GitHub or LinkedIn links
                </span>
              )}
            </div>
          </div>

          {/* Standard Sections Checklist */}
          <div>
            <h4 style={{ fontSize: "0.95rem", color: "var(--text-subtle)", marginBottom: "0.5rem" }}>
              Standard Resume Sections
            </h4>
            <div className="sections-checklist">
              {["summary", "experience", "education", "skills", "projects", "certifications"].map((sec) => (
                <div key={sec} className={`section-tag ${sections[sec] ? "detected" : "missing"}`}>
                  <span>{sections[sec] ? "✓" : "✗"}</span>
                  <span style={{ textTransform: "capitalize" }}>{sec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Categorized Skills Taxonomy Display */}
      <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "1.5rem", marginBottom: "1.5rem" }}>
        <h3>Extracted Skills Taxonomy ({skills.length})</h3>
        <p style={{ fontSize: "0.85rem", marginBottom: "1rem" }}>
          Canonical skills identified using exact boundary matching across 7 core software engineering disciplines:
        </p>

        {Object.entries(skillsByCategory).map(([cat, catSkills]) => (
          <div key={cat} className="skill-category-group">
            <div className="skill-category-title">{cat}</div>
            <div className="chip-container">
              {catSkills.map((s) => (
                <span className="chip" key={s}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}

        {education && education.length > 0 && (
          <div style={{ marginTop: "1rem" }}>
            <div className="skill-category-title">Education Credentials</div>
            <div className="chip-container">
              {education.map((deg, i) => (
                <span key={i} className="chip" style={{ background: "rgba(6, 182, 212, 0.12)", borderColor: "rgba(6, 182, 212, 0.3)", color: "#38bdf8" }}>
                  {deg}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actionable Suggestions */}
      {suggestions.length > 0 && (
        <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "1.5rem" }}>
          <h3>Targeted ATS Optimization Suggestions</h3>
          <ul className="tips-list">
            {suggestions.map((tip, idx) => (
              <li key={idx} className="tip-item">
                <span style={{ color: "var(--score-fair)", fontWeight: 700 }}>!</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
