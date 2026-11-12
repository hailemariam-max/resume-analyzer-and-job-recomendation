import React, { useState } from "react";
import { login, register, getMe } from "../api";

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (mode === "register" && fullName.trim().length < 2) {
      return setError("Full name must be at least 2 characters.");
    }
    if (!email.includes("@")) {
      return setError("Please provide a valid email address.");
    }
    if (password.length < 8) {
      return setError("Password must be at least 8 characters long.");
    }

    setLoading(true);
    try {
      if (mode === "register") {
        await register({ full_name: fullName.trim(), email: email.trim(), password });
      }
      await login(email.trim(), password);
      const user = await getMe();
      onAuthSuccess(user);
      onClose();
    } catch (err) {
      setError(err.message || "Authentication failed. Please verify your details.");
    } finally {
      setLoading(false);
    }
  }

  function handleQuickLogin(targetEmail, targetPass) {
    setEmail(targetEmail);
    setPassword(targetPass);
    setMode("login");
    setError("");
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === "login" ? "Welcome Back" : "Create Account"}</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close dialog">
            &times;
          </button>
        </div>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Abebe Kebede"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="candidate@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password (min. 8 characters)</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "1rem" }} disabled={loading}>
            {loading ? <span className="spinner"></span> : mode === "login" ? "Sign In" : "Register"}
          </button>
        </form>

        <div style={{ marginTop: "1.25rem", textAlign: "center" }}>
          <button
            type="button"
            className="btn-outline"
            style={{ border: "none", background: "none", color: "var(--primary-light)", cursor: "pointer" }}
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Don't have an account? Sign up" : "Already registered? Sign in"}
          </button>
        </div>

        <div className="demo-account-box">
          <p style={{ color: "var(--text-subtle)", fontSize: "0.8rem", marginBottom: "0.25rem" }}>
            Quick Demo Fill:
          </p>
          <div className="demo-account-buttons">
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: "0.75rem", padding: "0.3rem 0.6rem" }}
              onClick={() => handleQuickLogin("admin@example.com", "Admin12345")}
            >
              Fill Admin (admin@example.com)
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: "0.75rem", padding: "0.3rem 0.6rem" }}
              onClick={() => handleQuickLogin("candidate@example.com", "Candidate123")}
            >
              Fill Candidate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
