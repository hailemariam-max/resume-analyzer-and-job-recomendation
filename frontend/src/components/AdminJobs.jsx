import React, { useEffect, useState } from "react";
import { createJob, deleteJob, listJobs } from "../api";

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "Remote",
    job_type: "Full-time",
    min_experience: 1,
    description: "",
    required_skills: "",
  });

  useEffect(() => {
    loadJobs();
  }, []);

  async function loadJobs() {
    setLoading(true);
    try {
      const data = await listJobs();
      setJobs(data);
    } catch (err) {
      setError(err.message || "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.company.trim() || !form.description.trim()) {
      return setError("Title, Company, and Description are required fields.");
    }

    const skillsArray = form.required_skills
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    setSubmitting(true);
    try {
      await createJob({
        title: form.title.trim(),
        company: form.company.trim(),
        location: form.location.trim() || "Remote",
        job_type: form.job_type,
        min_experience: Number(form.min_experience) || 0,
        description: form.description.trim(),
        required_skills: skillsArray,
      });

      setSuccess("Job successfully posted and indexed for recommendation!");
      setShowCreateModal(false);
      setForm({
        title: "",
        company: "",
        location: "Remote",
        job_type: "Full-time",
        min_experience: 1,
        description: "",
        required_skills: "",
      });
      loadJobs();
    } catch (err) {
      setError(err.message || "Failed to create job.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(jobId, jobTitle) {
    if (!window.confirm(`Are you sure you want to delete "${jobTitle}"?`)) return;
    try {
      await deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setSuccess(`Job "${jobTitle}" was deleted.`);
    } catch (err) {
      setError(err.message || "Failed to delete job.");
    }
  }

  return (
    <section>
      <div className="card" style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2>Administrator Job Management Portal</h2>
          <p>Create, inspect, and manage corporate vacancies across the recommendation corpus.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
          + Post New Job
        </button>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      {success && (
        <div className="form-error" style={{ background: "var(--score-good-bg)", borderColor: "var(--score-good-border)", color: "var(--score-good)" }}>
          {success}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
          <span className="spinner" style={{ width: 32, height: 32, marginBottom: "1rem" }}></span>
          <p>Loading catalog...</p>
        </div>
      ) : (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
            <h3>Active Listings ({jobs.length})</h3>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", textAlign: "left", color: "var(--text-subtle)" }}>
                  <th style={{ padding: "0.75rem" }}>Title</th>
                  <th style={{ padding: "0.75rem" }}>Company</th>
                  <th style={{ padding: "0.75rem" }}>Location</th>
                  <th style={{ padding: "0.75rem" }}>Min Exp</th>
                  <th style={{ padding: "0.75rem" }}>Required Skills</th>
                  <th style={{ padding: "0.75rem", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.04)" }}>
                    <td style={{ padding: "0.75rem", fontWeight: 600, color: "var(--text-bright)" }}>
                      {job.title}
                    </td>
                    <td style={{ padding: "0.75rem" }}>{job.company}</td>
                    <td style={{ padding: "0.75rem" }}>{job.location}</td>
                    <td style={{ padding: "0.75rem" }}>{job.min_experience} yr(s)</td>
                    <td style={{ padding: "0.75rem" }}>
                      <div className="chip-container" style={{ gap: "0.25rem" }}>
                        {job.required_skills && job.required_skills.slice(0, 4).map((s) => (
                          <span key={s} className="chip" style={{ fontSize: "0.75rem", padding: "0.15rem 0.45rem" }}>
                            {s}
                          </span>
                        ))}
                        {job.required_skills && job.required_skills.length > 4 && (
                          <span style={{ fontSize: "0.75rem", color: "var(--text-subtle)", alignSelf: "center" }}>
                            +{job.required_skills.length - 4} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: "0.75rem", textAlign: "right" }}>
                      <button
                        className="btn-danger"
                        style={{ fontSize: "0.8rem", padding: "0.3rem 0.6rem" }}
                        onClick={() => handleDelete(job.id, job.title)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Post a New Job Opportunity</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>&times;</button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Senior Backend Engineer"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Acme Tech"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Addis Ababa or Remote"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="form-group">
                  <label className="form-label">Job Type</label>
                  <select
                    className="form-select"
                    value={form.job_type}
                    onChange={(e) => setForm({ ...form, job_type: e.target.value })}
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Min Experience (Years)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    className="form-input"
                    value={form.min_experience}
                    onChange={(e) => setForm({ ...form, min_experience: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  placeholder="Detail the key responsibilities, qualifications, and project domain..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Required Skills (Comma separated)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. python, fastapi, docker, postgresql, git"
                  value={form.required_skills}
                  onChange={(e) => setForm({ ...form, required_skills: e.target.value })}
                />
                <span style={{ fontSize: "0.75rem", color: "var(--text-subtle)", marginTop: "0.25rem", display: "block" }}>
                  Skills are automatically normalized against our 79 canonical skills taxonomy.
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem" }}>
                <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? <span className="spinner"></span> : "Save Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
