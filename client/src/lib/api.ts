// Signal Glass: data stays independent from the widgets so demo fixtures can be replaced by FastAPI responses without a visual rewrite.
export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

const STUDENT_TOKEN_KEY = "skilltrack_token";
const FACULTY_TOKEN_KEY = "skilltrack_faculty_token";

export function getFacultyToken() {
  return localStorage.getItem(FACULTY_TOKEN_KEY);
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(STUDENT_TOKEN_KEY);
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (response.status === 401 && token) {
    localStorage.removeItem(STUDENT_TOKEN_KEY);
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

export async function facultyRequest<T>(path: string, facultyKey?: string): Promise<T> {
  const facultyToken = localStorage.getItem(FACULTY_TOKEN_KEY);
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (facultyKey) {
    headers["X-Faculty-Key"] = facultyKey;
  } else if (facultyToken) {
    headers["Authorization"] = `Bearer ${facultyToken}`;
  }
  const response = await fetch(`${API_URL}${path}`, { headers });
  if (response.status === 401 || response.status === 403) {
    if (!facultyKey && facultyToken) localStorage.removeItem(FACULTY_TOKEN_KEY);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.detail === "string" ? body.detail : "Faculty request failed");
  }
  return response.json() as Promise<T>;
}

export type AuthResponse = { access_token: string; token_type: string };
export type FacultyProfile = { id: number; name: string; email: string; department?: string | null };
export type FacultyAuthResponse = { access_token: string; token_type: string; faculty: FacultyProfile };

export async function login(email: string, password: string) {
  const result = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
  localStorage.setItem(STUDENT_TOKEN_KEY, result.access_token);
  return result;
}

export async function demoStudentLogin() {
  const result = await apiRequest<AuthResponse>("/api/auth/demo-student", { method: "POST" });
  localStorage.setItem(STUDENT_TOKEN_KEY, result.access_token);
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
  localStorage.removeItem(STUDENT_TOKEN_KEY);
}

export async function facultyLogin(email: string, password: string) {
  const result = await apiRequest<FacultyAuthResponse>("/api/auth/faculty/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
  localStorage.setItem(FACULTY_TOKEN_KEY, result.access_token);
  return result;
}

export async function demoFacultyLogin() {
  const result = await apiRequest<FacultyAuthResponse>("/api/auth/demo-faculty", { method: "POST" });
  localStorage.setItem(FACULTY_TOKEN_KEY, result.access_token);
  return result;
}

export function facultyLogout() {
  localStorage.removeItem(FACULTY_TOKEN_KEY);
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
