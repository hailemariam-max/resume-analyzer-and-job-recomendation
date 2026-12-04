import React, { useEffect, useState } from "react";
import { getToken, setToken, getMe, getCachedUser, listResumes, listSavedJobs } from "./api";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import AuthModal from "./components/AuthModal";
import UploadResume from "./components/UploadResume";
import AnalysisReport from "./components/AnalysisReport";
import Recommendations from "./components/Recommendations";
import JobSearch from "./components/JobSearch";
import SavedJobs from "./components/SavedJobs";
import AdminJobs from "./components/AdminJobs";
import ResumeHistory from "./components/ResumeHistory";
import { LanguageProvider, useLanguage } from "./LanguageContext";

export default function App() {
  return <LanguageProvider><AppShell /></LanguageProvider>;
}

function AppShell() {
  const { t, language, toggleLanguage } = useLanguage();
  const [token, setTokenState] = useState(getToken());
  const [user, setUser] = useState(getCachedUser());
  const [authReady, setAuthReady] = useState(!getToken());
  const [activeTab, setActiveTab] = useState("analyzer"); // "analyzer" | "jobs" | "saved" | "admin"
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSignOutConfirmOpen, setIsSignOutConfirmOpen] = useState(false);
  const [activeResume, setActiveResume] = useState(null);
  const [userResumes, setUserResumes] = useState([]);
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    if (token) {
      getMe()
        .then((u) => {
          setUser(u);
          loadUserData();
        })
        .catch(() => {
          handleLogout();
        })
        .finally(() => {
          setAuthReady(true);
        });
    } else {
      setUser(null);
      setUserResumes([]);
      setActiveResume(null);
    }
  }, [token]);

  async function loadUserData() {
    try {
      const [resumes, saved] = await Promise.all([listResumes(), listSavedJobs()]);
      setUserResumes(resumes);
      if (resumes.length > 0 && !activeResume) {
        setActiveResume(resumes[0]);
      }
      setSavedCount(saved.length);
    } catch {
      // ignore
    }
  }

  function handleLogout() {
    setToken(null);
    setTokenState(null);
    setUser(null);
    setUserResumes([]);
    setActiveResume(null);
    setSavedCount(0);
    setActiveTab("analyzer");
  }

  function handleAuthSuccess(loggedInUser) {
    setUser(loggedInUser);
    setTokenState(getToken());
  }

  function handleResumeAnalyzed(newResume) {
    setActiveResume(newResume);
    setUserResumes((prev) => [newResume, ...prev.filter((r) => r.id !== newResume.id)]);
    setActiveTab("analyzer");
  }

  function handleProfileSaved(updatedResume) {
    setActiveResume(updatedResume);
    setUserResumes((prev) => prev.map((item) => item.id === updatedResume.id ? updatedResume : item));
  }

  function handleResumeDeleted(deletedId) {
    setUserResumes((prev) => prev.filter((r) => r.id !== deletedId));
    if (activeResume && activeResume.id === deletedId) {
      setActiveResume(userResumes.find((r) => r.id !== deletedId) || null);
    }
  }

  if (!authReady) {
    return <div className="auth-loading" role="status">Checking your sign-in…</div>;
  }

  if (!user) {
    return (
      <div className="app-container auth-page">
        <header className="auth-brand"><span className="brand-text">HAJOBEMA</span><button className="language-toggle" onClick={toggleLanguage}>{language === "en" ? "አማርኛ" : "English"}</button></header>
        <AuthModal
          isOpen
          isRequired
          onClose={() => {}}
          onAuthSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={() => setIsSignOutConfirmOpen(true)}
        savedCount={savedCount}
        hasResume={Boolean(activeResume)}
        language={language}
        onToggleLanguage={toggleLanguage}
      />

      <main>
        {activeTab === "analyzer" && (
          <>
            <Hero />

            <UploadResume
              authed={Boolean(user)}
              onAnalyzed={handleResumeAnalyzed}
              onPromptLogin={() => setIsAuthModalOpen(true)}
            />

            {user && userResumes.length > 0 && (
              <ResumeHistory
                resumes={userResumes}
                activeResumeId={activeResume ? activeResume.id : null}
                onSelectResume={(r) => setActiveResume(r)}
                onResumeDeleted={handleResumeDeleted}
              />
            )}

            {activeResume && <AnalysisReport resume={activeResume} onGoToRecommendations={() => setActiveTab("recommendations")} onProfileSaved={handleProfileSaved} />}
          </>
        )}

        {activeTab === "recommendations" && activeResume && (
          <section className="recommendations-page">
            <div className="recommendations-page-header">
              <div>
                <h1>{t("Recommended Jobs")}</h1>
                <p>{t("Personalized matches based on ")}{activeResume.filename}.</p>
              </div>
              <button className="btn-outline" onClick={() => setActiveTab("analyzer")}>{t("← Back to Resume Report")}</button>
            </div>
            <Recommendations
              resumeId={activeResume.id}
              canApply={user?.role !== "admin"}
              onSavedChange={loadUserData}
            />
          </section>
        )}

        {activeTab === "jobs" && (
          <JobSearch
            authed={Boolean(user)}
            canApply={user?.role !== "admin"}
            onPromptLogin={() => setIsAuthModalOpen(true)}
            onSavedChange={loadUserData}
          />
        )}

        {activeTab === "saved" && (
          <SavedJobs
            canApply={user?.role !== "admin"}
            onSavedChange={loadUserData}
            onGoToAnalyzer={() => setActiveTab("analyzer")}
          />
        )}

        {activeTab === "admin" && user && user.role === "admin" && (
          <AdminJobs />
        )}
      </main>

      {user.role === "candidate" && <section className="card dashboard-contact" aria-labelledby="dashboard-contact-title">
        <div>
          <h2 id="dashboard-contact-title">{t("Contact the Admin")}</h2>
          <p>{t("Questions about a position or the platform? Get in touch.")}</p>
        </div>
        <div className="dashboard-contact-links">
          <a href="mailto:hailemariam488@gmail.com">✉ hailemariam488@gmail.com</a>
          <a href="tel:+251968847164">☎ +251 968 847 164</a>
          <a href="https://t.me/Raphmre" target="_blank" rel="noreferrer">Telegram: @Raphmre</a>
          <a href="https://github.com/hailemariam-max" target="_blank" rel="noreferrer">GitHub: hailemariam-max ↗</a>
        </div>
      </section>}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {isSignOutConfirmOpen && (
        <div className="modal-backdrop confirm-backdrop" role="presentation" onClick={() => setIsSignOutConfirmOpen(false)}>
          <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="signout-title" onClick={(event) => event.stopPropagation()}>
            <h2 id="signout-title">{t("Sign out?")}</h2>
            <p>{t("You’ll need to sign in again to access your dashboard.")}</p>
            <div className="confirm-actions">
              <button className="btn-outline" onClick={() => setIsSignOutConfirmOpen(false)}>{t("Cancel")}</button>
              <button className="btn-primary" onClick={() => { setIsSignOutConfirmOpen(false); handleLogout(); }}>{t("Sign Out")}</button>
            </div>
          </section>
        </div>
      )}

      <footer className="footer">
        <p style={{ fontWeight: 600, color: "var(--text-bright)", marginBottom: "0.4rem" }}>
          HAJOBEMA • {t("Resume Analyzer & Job Recommendation System")}
        </p>
        <p style={{ color: "var(--text-subtle)", fontSize: "0.8rem" }}>
          Department of Software Engineering, Mekdela Amba University • Hybrid Content-Based Filtering &amp; ATS Scoring
        </p>
      </footer>
    </div>
  );
}
