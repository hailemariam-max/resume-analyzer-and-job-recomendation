import React, { useEffect, useRef, useState } from "react";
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

export default function App() {
  const [token, setTokenState] = useState(getToken());
  const [user, setUser] = useState(getCachedUser());
  const [activeTab, setActiveTab] = useState("analyzer"); // "analyzer" | "jobs" | "saved" | "admin"
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeResume, setActiveResume] = useState(null);
  const [userResumes, setUserResumes] = useState([]);
  const [savedCount, setSavedCount] = useState(0);

  const recommendationsRef = useRef(null);

  useEffect(() => {
    if (token) {
      getMe()
        .then((u) => {
          setUser(u);
          loadUserData();
        })
        .catch(() => {
          handleLogout();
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
  }

  function handleResumeDeleted(deletedId) {
    setUserResumes((prev) => prev.filter((r) => r.id !== deletedId));
    if (activeResume && activeResume.id === deletedId) {
      setActiveResume(userResumes.find((r) => r.id !== deletedId) || null);
    }
  }

  function scrollToRecommendations() {
    if (recommendationsRef.current) {
      recommendationsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div className="app-container">
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        savedCount={savedCount}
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

            {activeResume && (
              <>
                <AnalysisReport
                  resume={activeResume}
                  onGoToRecommendations={scrollToRecommendations}
                />

                <div ref={recommendationsRef}>
                  <Recommendations
                    resumeId={activeResume.id}
                    onSavedChange={loadUserData}
                  />
                </div>
              </>
            )}
          </>
        )}

        {activeTab === "jobs" && (
          <JobSearch
            authed={Boolean(user)}
            onPromptLogin={() => setIsAuthModalOpen(true)}
            onSavedChange={loadUserData}
          />
        )}

        {activeTab === "saved" && (
          <SavedJobs
            onSavedChange={loadUserData}
            onGoToAnalyzer={() => setActiveTab("analyzer")}
          />
        )}

        {activeTab === "admin" && user && user.role === "admin" && (
          <AdminJobs />
        )}
      </main>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <footer className="footer">
        <p style={{ fontWeight: 600, color: "var(--text-bright)", marginBottom: "0.4rem" }}>
          TalentPulse • Resume Analyzer &amp; Job Recommendation System
        </p>
        <p style={{ color: "var(--text-subtle)", fontSize: "0.8rem" }}>
          Department of Software Engineering, Mekdela Amba University • Hybrid Content-Based Filtering &amp; ATS Scoring
        </p>
      </footer>
    </div>
  );
}
