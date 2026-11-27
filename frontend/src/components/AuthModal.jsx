import React, { useState } from "react";
import { login, register, getMe } from "../api";

export default function AuthModal({ isOpen, onClose, onAuthSuccess, isRequired = false }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (mode === "register" && fullName.trim().length < 2) return setError("Full name must be at least 2 characters.");
    if (!email.includes("@")) return setError("Please provide a valid email address.");
    if (password.length < 8) return setError("Password must be at least 8 characters long.");
    if (mode === "register" && password !== confirmPassword) return setError("Passwords do not match.");

    setLoading(true);
    try {
      if (mode === "register") await register({ full_name: fullName.trim(), email: email.trim(), password });
      await login(email.trim(), password);
      onAuthSuccess(await getMe());
      onClose();
    } catch (err) {
      setError(err.message || "Authentication failed. Please verify your details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`modal-backdrop${isRequired ? " auth-required-backdrop" : ""}`} onClick={isRequired ? undefined : onClose}>
      <div className="modal-content auth-card" onClick={(event) => event.stopPropagation()}>
        {!isRequired && <button className="close-btn auth-close" onClick={onClose} aria-label="Close dialog">&times;</button>}
        <div className="auth-avatar" aria-hidden="true">{mode === "login" ? "●" : "✦"}</div>
        <div className="auth-heading"><span className="auth-eyebrow">HAJOBEMA</span><h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2><p>{mode === "login" ? "Sign in to continue to your dashboard." : "Join us and find your next opportunity."}</p></div>
        <div className="auth-mode-tabs" role="tablist" aria-label="Sign in or register">
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "selected" : ""} onClick={() => { setMode("login"); setError(""); }}>Sign In</button>
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "selected" : ""} onClick={() => { setMode("register"); setError(""); }}>Register</button>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          {mode === "register" && <div className="form-group"><label className="form-label" htmlFor="auth-full-name">Full Name</label><input id="auth-full-name" type="text" className="form-input auth-input" placeholder="Your full name" value={fullName} onChange={(event) => setFullName(event.target.value)} required /></div>}
          <div className="form-group"><label className="form-label" htmlFor="auth-email">Email Address</label><input id="auth-email" type="email" className="form-input auth-input" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
          <div className="form-group"><label className="form-label" htmlFor="auth-password">Password{mode === "register" ? " (min. 8 characters)" : ""}</label><div className="auth-password-wrap"><input id="auth-password" type={showPassword ? "text" : "password"} className="form-input auth-input" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? "Hide" : "Show"}</button></div></div>
          {mode === "register" && <div className="form-group"><label className="form-label" htmlFor="auth-confirm-password">Confirm Password</label><div className="auth-password-wrap"><input id="auth-confirm-password" type={showConfirmPassword ? "text" : "password"} className="form-input auth-input" placeholder="Re-enter your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowConfirmPassword((shown) => !shown)}>{showConfirmPassword ? "Hide" : "Show"}</button></div></div>}
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>{loading ? <span className="spinner" /> : mode === "login" ? "Sign In  →" : "Create Account  →"}</button>
        </form>
        <p className="auth-switch-copy">{mode === "login" ? "Don't have an account?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Register" : "Sign In"}</button></p>
      </div>
    </div>
  );
}
