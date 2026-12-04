// Centralized API client for HAJOBEMA Resume Analyzer & Job Recommender

// In development, send API calls through Vite's proxy to avoid browser CORS and
// localhost/127.0.0.1 origin mismatches. Set VITE_API_URL for a separate API host.
const BASE = import.meta.env.VITE_API_URL ?? "";

export const getToken = () => localStorage.getItem("token");
export const setToken = (t) => {
  if (t) {
    localStorage.setItem("token", t);
  } else {
    localStorage.removeItem("token");
    localStorage.removeItem("user_cache");
  }
};

export const getCachedUser = () => {
  try {
    const raw = localStorage.getItem("user_cache");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setCachedUser = (u) => {
  if (u) {
    localStorage.setItem("user_cache", JSON.stringify(u));
  } else {
    localStorage.removeItem("user_cache");
  }
};

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Could not connect to the API. Make sure the backend is running and try again.");
    }
    throw error;
  }
  if (!res.ok) {
    let errDetail = `Request failed with status ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson && errJson.detail) {
        if (typeof errJson.detail === "string") {
          errDetail = errJson.detail;
        } else if (Array.isArray(errJson.detail)) {
          errDetail = errJson.detail.map((d) => d.msg || JSON.stringify(d)).join(", ");
        }
      }
    } catch {
      // Non-JSON error body
    }
    throw new Error(errDetail);
  }

  if (res.status === 204) return null;
  return res.json();
}

// Authentication
export async function register(body) {
  return request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function login(email, password) {
  const form = new URLSearchParams({ username: email, password });
  const data = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  setToken(data.access_token);
  if (data.user) {
    setCachedUser(data.user);
  }
  return data;
}

export async function getMe() {
  const user = await request("/api/auth/me");
  setCachedUser(user);
  return user;
}

// Resume Operations
export async function uploadResume(file, consentGiven = false) {
  const form = new FormData();
  form.append("file", file);
  form.append("consent_given", String(consentGiven));
  return request("/api/resumes/upload", {
    method: "POST",
    body: form,
  });
}

export async function listResumes() {
  return request("/api/resumes");
}

export async function getResume(resumeId) {
  return request(`/api/resumes/${resumeId}`);
}

export async function updateResumeProfile(resumeId, profile) {
  return request(`/api/resumes/${resumeId}/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
}

export async function deleteResume(resumeId) {
  return request(`/api/resumes/${resumeId}`, {
    method: "DELETE",
  });
}

// Job Recommendations & Search
export async function getRecommendations(resumeId, topN = 10) {
  return request(`/api/jobs/recommendations/${resumeId}?top_n=${topN}`);
}

export async function submitRecommendationFeedback(resumeId, jobId, relevant) {
  return request("/api/jobs/feedback/recommendation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_id: resumeId, job_id: jobId, relevant }),
  });
}

export async function getSkillTrends(limit = 12) {
  return request(`/api/jobs/skill-trends?limit=${limit}`);
}

export async function listJobs(q = "", skip = 0, limit = 50) {
  const params = new URLSearchParams();
  if (q) params.append("q", q);
  if (skip) params.append("skip", skip);
  if (limit) params.append("limit", limit);
  const qs = params.toString();
  return request(`/api/jobs${qs ? `?${qs}` : ""}`);
}

export async function getJobDetail(jobId) {
  return request(`/api/jobs/${jobId}`);
}

// Saved Jobs
export async function saveJob(jobId) {
  return request(`/api/jobs/${jobId}/save`, {
    method: "POST",
  });
}

export async function unsaveJob(jobId) {
  return request(`/api/jobs/${jobId}/save`, {
    method: "DELETE",
  });
}

export async function listSavedJobs() {
  return request("/api/jobs/saved/me");
}

// Admin Operations
export async function createJob(jobData) {
  return request("/api/jobs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(jobData),
  });
}

export async function updateJob(jobId, jobData) {
  return request(`/api/jobs/${jobId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(jobData),
  });
}

export async function deleteJob(jobId) {
  return request(`/api/jobs/${jobId}`, {
    method: "DELETE",
  });
}

export async function checkHealth() {
  return request("/api/health");
}
