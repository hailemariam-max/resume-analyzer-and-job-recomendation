import React, { useState } from "react";
import { login, register, getMe } from "../api";
import { useLanguage } from "../LanguageContext";

export default function AuthModal({ isOpen, onClose, onAuthSuccess, isRequired = false }) {
  const { t } = useLanguage();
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
    if (mode === "register" && fullName.trim().length < 2) return setError(t("Full name must be at least 2 characters."));
    if (!email.includes("@")) return setError(t("Please provide a valid email address."));
    if (password.length < 8) return setError(t("Password must be at least 8 characters long."));
    if (mode === "register" && password !== confirmPassword) return setError(t("Passwords do not match."));

    setLoading(true);
    try {
      if (mode === "register") await register({ full_name: fullName.trim(), email: email.trim(), password });
      await login(email.trim(), password);
      onAuthSuccess(await getMe());
      onClose();
    } catch (err) {
      setError(err.message || t("Authentication failed. Please verify your details."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`modal-backdrop${isRequired ? " auth-required-backdrop" : ""}`} onClick={isRequired ? undefined : onClose}>
      <div className="modal-content auth-card" onClick={(event) => event.stopPropagation()}>
        {!isRequired && <button className="close-btn auth-close" onClick={onClose} aria-label="Close dialog">&times;</button>}
        <div className="auth-avatar" aria-hidden="true">{mode === "login" ? "●" : "✦"}</div>
        <div className="auth-heading"><span className="auth-eyebrow">HAJOBEMA</span><h2>{mode === "login" ? t("Welcome back") : t("Create your account")}</h2><p>{mode === "login" ? t("Sign in to continue to your dashboard.") : t("Join us and find your next opportunity.")}</p></div>
        <div className="auth-mode-tabs" role="tablist" aria-label={t("Sign in or register")}>
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "selected" : ""} onClick={() => { setMode("login"); setError(""); }}>{t("Sign In")}</button>
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "selected" : ""} onClick={() => { setMode("register"); setError(""); }}>{t("Register")}</button>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          {mode === "register" && <div className="form-group"><label className="form-label" htmlFor="auth-full-name">{t("Full Name")}</label><input id="auth-full-name" type="text" className="form-input auth-input" placeholder={t("Your full name")} value={fullName} onChange={(event) => setFullName(event.target.value)} required /></div>}
          <div className="form-group"><label className="form-label" htmlFor="auth-email">{t("Email Address")}</label><input id="auth-email" type="email" className="form-input auth-input" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
          <div className="form-group"><label className="form-label" htmlFor="auth-password">{t("Password")}{mode === "register" ? t(" (min. 8 characters)") : ""}</label><div className="auth-password-wrap"><input id="auth-password" type={showPassword ? "text" : "password"} className="form-input auth-input" placeholder={t("Enter your password")} value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? t("Hide") : t("Show")}</button></div></div>
          {mode === "register" && <div className="form-group"><label className="form-label" htmlFor="auth-confirm-password">{t("Confirm Password")}</label><div className="auth-password-wrap"><input id="auth-confirm-password" type={showConfirmPassword ? "text" : "password"} className="form-input auth-input" placeholder={t("Re-enter your password")} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowConfirmPassword((shown) => !shown)}>{showConfirmPassword ? t("Hide") : t("Show")}</button></div></div>}
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>{loading ? <span className="spinner" /> : mode === "login" ? t("Sign In  →") : t("Create Account  →")}</button>
        </form>
        <p className="auth-switch-copy">{mode === "login" ? t("Don't have an account?") : t("Already have an account?")} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? t("Register") : t("Sign In")}</button></p>
      </div>
    </div>
  );
}
