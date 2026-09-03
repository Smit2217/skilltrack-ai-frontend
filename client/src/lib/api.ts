// Signal Glass: data stays independent from the widgets so demo fixtures can be replaced by FastAPI responses without a visual rewrite.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("skilltrack_token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error((await response.json().catch(() => null))?.detail ?? "SkillTrack request failed");
  return response.json() as Promise<T>;
}

export type AuthResponse = { access_token: string; token_type: string };

export async function login(email: string, password: string) {
  const result = await apiRequest<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  localStorage.setItem("skilltrack_token", result.access_token);
  return result;
}

export async function registerStudent(payload: { name: string; email: string; password: string; college?: string; branch?: string; year?: number }) {
  return apiRequest("/api/auth/register", { method: "POST", body: JSON.stringify(payload) });
}

export function logout() {
  localStorage.removeItem("skilltrack_token");
}

export const skilltrackApi = {
  getProfile: () => apiRequest("/api/student/profile"),
  getSkills: () => apiRequest("/api/student/skills"),
  getCareers: () => apiRequest("/api/careers"),
  getSkillGaps: () => apiRequest("/api/student/skill-gaps"),
  getRoadmap: () => apiRequest("/api/student/roadmap"),
  getProjects: () => apiRequest("/api/student/projects"),
  getCertifications: () => apiRequest("/api/student/certifications"),
  getAssessments: () => apiRequest("/api/student/assessments"),
};
