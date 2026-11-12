import React, { useEffect, useRef, useState } from "react";
import { uploadResume } from "../api";

const SAMPLE_RESUME_TEXT = `Abebe Kebede
abebe.kebede@example.com | +251 911 234 567 | github.com/abebek | linkedin.com/in/abebek

Summary
Passionate Software Engineer with 2 years of professional experience building scalable web applications, microservices and RESTful APIs using Python, FastAPI and modern frontend frameworks.

Skills
Programming Languages: Python, JavaScript, TypeScript, C++, C#, SQL
Web & Mobile: React, Node.js, Express, FastAPI, Django, HTML, CSS, Tailwind CSS
Databases: PostgreSQL, MySQL, MongoDB, Redis
Data & AI: Machine Learning, NLP, Pandas, Scikit-Learn
DevOps & Cloud: Docker, Kubernetes, AWS, Git, GitHub, Linux, CI/CD
Engineering Practices: REST API, Microservices, Agile, Scrum, Unit Testing

Experience
Backend Developer | TechNova Solutions
2022 - 2024
- Developed and deployed high-performance REST APIs serving 5000 users and reduced response time by 40%
- Designed relational schemas with PostgreSQL and implemented Redis caching for sub-100ms latency
- Built automated CI/CD deployment pipelines using Docker and GitHub Actions on AWS Linux instances
- Led sprint planning and collaborated in a cross-functional Agile team

Junior Web Developer | PixelCraft
2021 - 2022
- Developed responsive Single Page Applications in React and integrated third-party RESTful APIs
- Improved page load speeds by 25% through asset optimization and code splitting

Education
BSc in Software Engineering | Mekdela Amba University
2018 - 2022

Certifications
AWS Certified Solutions Architect - Associate
`;

export default function UploadResume({ onAnalyzed, authed, onPromptLogin }) {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingFile, setPendingFile] = useState(null);
  const fileInputRef = useRef(null);

  // If user just authenticated and had a pending file selected, upload it immediately
  useEffect(() => {
    if (authed && pendingFile) {
      const fileToProcess = pendingFile;
      setPendingFile(null);
      handleUpload(fileToProcess);
    }
  }, [authed, pendingFile]);

  function handleFileSelect(file) {
    if (!file) return;
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (![".pdf", ".docx", ".txt"].includes(ext)) {
      setError(`Unsupported file format "${ext}". Please upload a PDF, DOCX, or TXT file.`);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(`File exceeds the maximum limit of 5 MB (${(file.size / (1024 * 1024)).toFixed(1)} MB detected).`);
      return;
    }

    setError("");
    setSelectedFile(file);

    // If authenticated, automatically start analyzing
    if (authed) {
      handleUpload(file);
    } else {
      setPendingFile(file);
      onPromptLogin();
    }
  }

  async function handleUpload(fileToUpload = selectedFile) {
    if (!authed) {
      setPendingFile(fileToUpload);
      onPromptLogin();
      return;
    }
    if (!fileToUpload) {
      setError("Please select a resume file to analyze.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const resume = await uploadResume(fileToUpload);
      onAnalyzed(resume);
      setSelectedFile(null);
      setPendingFile(null);
    } catch (err) {
      setError(err.message || "Failed to analyze resume.");
    } finally {
      setLoading(false);
    }
  }

  function handleSampleUpload() {
    const sampleBlob = new Blob([SAMPLE_RESUME_TEXT], { type: "text/plain" });
    const sampleFile = new File([sampleBlob], "Sample_Software_Engineer_Resume.txt", { type: "text/plain" });
    if (!authed) {
      setPendingFile(sampleFile);
      onPromptLogin();
      return;
    }
    handleUpload(sampleFile);
  }

  return (
    <section className="card upload-card">
      {!authed && (
        <div
          style={{
            background: "rgba(99, 102, 241, 0.12)",
            border: "1px solid var(--border-glow)",
            borderRadius: "var(--radius-sm)",
            padding: "0.85rem 1.25rem",
            marginBottom: "1.25rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <strong style={{ color: "var(--primary-light)" }}>Welcome!</strong>{" "}
            <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Please sign in to upload, score, and receive personalized job recommendations.
            </span>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ fontSize: "0.85rem", padding: "0.4rem 0.9rem" }}
            onClick={onPromptLogin}
          >
            Sign In / Register
          </button>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <div>
          <h2>Analyze Your Resume</h2>
          <p>Upload your resume in PDF, DOCX, or TXT format for automated ATS diagnostic scoring and matching.</p>
        </div>
        <button
          type="button"
          className="btn-outline"
          onClick={handleSampleUpload}
          disabled={loading}
          title="Try with built-in software engineer resume"
        >
          Try Sample Resume
        </button>
      </div>

      <div
        className={`dropzone ${dragOver ? "active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
          }
        }}
        onClick={() => {
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
            fileInputRef.current.click();
          }
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="dropzone-file-input"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileSelect(e.target.files[0]);
            }
          }}
        />

        <div className="dropzone-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
        </div>

        <h3 style={{ marginBottom: "0.25rem" }}>
          {loading ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <span className="spinner"></span> Extracting &amp; Analyzing Resume...
            </span>
          ) : (
            <>
              Drag &amp; drop your PDF / DOCX resume here, or <span style={{ color: "var(--primary-light)", textDecoration: "underline" }}>browse files</span>
            </>
          )}
        </h3>
        <p className="file-spec-hint">
          Supports text-based &amp; scanned PDF, DOCX, and TXT documents (Max size: 5 MB)
        </p>
      </div>

      {selectedFile && !loading && (
        <div className="selected-file-preview">
          <div className="file-info">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary-light)" strokeWidth="2">
              <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
              <polyline points="13 2 13 9 20 9"></polyline>
            </svg>
            <div>
              <div style={{ fontWeight: 600, color: "var(--text-bright)" }}>{selectedFile.name}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-subtle)" }}>
                {(selectedFile.size / 1024).toFixed(1)} KB
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => handleUpload()}
              disabled={loading}
            >
              Analyze Resume
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSelectedFile(null);
                setPendingFile(null);
              }}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="form-error" role="alert" style={{ marginTop: "1rem" }}>
          {error}
        </div>
      )}
    </section>
  );
}
