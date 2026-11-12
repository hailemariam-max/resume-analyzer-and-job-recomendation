import React from "react";
import { deleteResume } from "../api";

export default function ResumeHistory({ resumes, activeResumeId, onSelectResume, onResumeDeleted }) {
  if (!resumes || resumes.length === 0) return null;

  async function handleDelete(e, resumeId, filename) {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${filename}"?`)) return;
    try {
      await deleteResume(resumeId);
      onResumeDeleted(resumeId);
    } catch (err) {
      alert(err.message || "Failed to delete resume.");
    }
  }

  return (
    <div className="card" style={{ marginBottom: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
        <h3>Your Uploaded Resumes ({resumes.length})</h3>
        <span style={{ fontSize: "0.8rem", color: "var(--text-subtle)" }}>Click any resume to view report</span>
      </div>

      <div className="resume-history-list">
        {resumes.map((res) => {
          const isActive = res.id === activeResumeId;
          const scoreClass = res.ats_score >= 75 ? "good" : res.ats_score >= 50 ? "fair" : "poor";

          return (
            <div
              key={res.id}
              className={`resume-history-item ${isActive ? "active" : ""}`}
              onClick={() => onSelectResume(res)}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div
                  className={`score-verdict verdict-${scoreClass}`}
                  style={{ fontSize: "0.85rem", padding: "0.2rem 0.6rem" }}
                >
                  {Math.round(res.ats_score)}/100
                </div>

                <div>
                  <div style={{ fontWeight: 600, color: "var(--text-bright)" }}>
                    {res.filename}
                    {isActive && (
                      <span
                        style={{
                          marginLeft: "0.5rem",
                          fontSize: "0.75rem",
                          color: "var(--primary-light)",
                          background: "rgba(99, 102, 241, 0.15)",
                          padding: "0.15rem 0.45rem",
                          borderRadius: 4,
                        }}
                      >
                        Active
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-subtle)" }}>
                    {res.skills ? `${res.skills.length} skills detected` : ""} •{" "}
                    {res.experience_years ? `${res.experience_years} yrs exp` : "0 yrs exp"} •{" "}
                    {new Date(res.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-danger"
                style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem" }}
                onClick={(e) => handleDelete(e, res.id, res.filename)}
                title="Delete this resume"
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
