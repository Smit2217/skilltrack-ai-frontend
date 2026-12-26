// Signal Glass: data stays independent from the widgets so demo fixtures can be replaced by FastAPI responses without a visual rewrite.
export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("skilltrack_token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (response.status === 401 && token) {
    localStorage.removeItem("skilltrack_token");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = Array.isArray(body?.detail)
      ? body.detail.map((item: { msg?: string }) => item.msg ?? "Invalid input").join(" · ")
      : body?.detail;
    throw new Error(typeof detail === "string" ? detail : `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function facultyRequest<T>(path: string, facultyKey: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", "X-Faculty-Key": facultyKey },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.detail === "string" ? body.detail : "Faculty request failed");
  }
  return response.json() as Promise<T>;
}

export type AuthResponse = { access_token: string; token_type: string };

export async function login(email: string, password: string) {
  const result = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
  localStorage.setItem("skilltrack_token", result.access_token);
  return result;
}

export async function registerStudent(payload: {
  name: string;
  email: string;
  password: string;
  college?: string;
  branch?: string;
  year?: number;
}) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ ...payload, email: payload.email.trim().toLowerCase() }),
  });
}

export function logout() {
  localStorage.removeItem("skilltrack_token");
}

export const skilltrackApi = {
  getProfile: () => apiRequest("/api/student/profile"),
  updateProfile: (payload: { name?: string; college?: string; branch?: string; year?: number | null }) =>
    apiRequest("/api/student/profile", { method: "PATCH", body: JSON.stringify(payload) }),
  getSkills: () => apiRequest("/api/student/skills"),
  getSkillCatalog: () => apiRequest("/api/skills"),
  upsertSkill: (payload: { skill_id: number; current_score: number; confidence_score: number }) =>
    apiRequest("/api/student/skills", { method: "PUT", body: JSON.stringify(payload) }),
  getCareers: () => apiRequest("/api/careers"),
  getCareerSkills: (careerId: number) => apiRequest(`/api/careers/${careerId}/skills`),
  setCareerGoal: (careerId: number) =>
    apiRequest("/api/student/career-goal", { method: "PUT", body: JSON.stringify({ career_id: careerId }) }),
  getSkillGaps: () => apiRequest("/api/student/skill-gaps"),
  getRoadmap: () => apiRequest("/api/student/roadmap"),
  getProjects: () => apiRequest("/api/student/projects"),
  addProject: (payload: { title: string; description?: string; technologies?: string; status?: string }) =>
    apiRequest("/api/student/projects", { method: "POST", body: JSON.stringify(payload) }),
  deleteProject: (id: number) => apiRequest(`/api/student/projects/${id}`, { method: "DELETE" }),
  getCertifications: () => apiRequest("/api/student/certifications"),
  addCertification: (payload: { name: string; issuing_organization?: string }) =>
    apiRequest("/api/student/certifications", { method: "POST", body: JSON.stringify(payload) }),
  deleteCertification: (id: number) => apiRequest(`/api/student/certifications/${id}`, { method: "DELETE" }),
  getAssessments: () => apiRequest("/api/student/assessments"),
  addAssessment: (payload: { skill_id: number; score: number }) =>
    apiRequest("/api/student/assessments", { method: "POST", body: JSON.stringify(payload) }),
};
