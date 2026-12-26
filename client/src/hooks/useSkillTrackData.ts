// Signal Glass: keep live FastAPI data behind one hook so the visual widgets stay independent from transport details.
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export type StudentProfile = {
  id: number;
  name: string;
  email: string;
  college?: string | null;
  branch?: string | null;
  year?: number | null;
  career_goal?: string | null;
};
export type SkillCatalogItem = { id: number; name: string; category: string; description?: string | null };
export type CareerItem = { id: number; name: string; description?: string | null };
export type CareerSkillItem = { skill_id: number; skill_name: string; required_score: number; importance: number };
export type LiveSkill = {
  id: number;
  skill_id: number;
  current_score: number;
  confidence_score: number;
  skill_name?: string | null;
  category?: string | null;
};
export type LiveGap = {
  skill_id: number;
  skill_name: string;
  current_score: number;
  required_score: number;
  gap: number;
  importance: number;
  priority: string;
  status: string;
};
export type LiveRoadmapStep = { skill_name: string; priority: string; steps: string[] };
export type LiveProject = {
  id: number;
  title: string;
  description?: string | null;
  technologies?: string | null;
  date?: string | null;
  status: string;
};
export type LiveCertification = {
  id: number;
  name: string;
  issuing_organization?: string | null;
  date?: string | null;
  verification_status: string;
};
export type LiveAssessment = { id: number; skill_id: number; score: number; date: string };

export function useSkillTrackData() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [skillCatalog, setSkillCatalog] = useState<SkillCatalogItem[]>([]);
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [skills, setSkills] = useState<LiveSkill[]>([]);
  const [gaps, setGaps] = useState<LiveGap[]>([]);
  const [roadmap, setRoadmap] = useState<LiveRoadmapStep[]>([]);
  const [projects, setProjects] = useState<LiveProject[]>([]);
  const [certifications, setCertifications] = useState<LiveCertification[]>([]);
  const [assessments, setAssessments] = useState<LiveAssessment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    const [catalogRes, careersRes] = await Promise.allSettled([
      apiRequest<SkillCatalogItem[]>("/api/skills"),
      apiRequest<CareerItem[]>("/api/careers"),
    ]);
    if (catalogRes.status === "fulfilled") setSkillCatalog(catalogRes.value);
    if (careersRes.status === "fulfilled") setCareers(careersRes.value);
  }, []);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem("skilltrack_token")) return;
    setLoading(true);
    setError(null);
    try {
      const [nextProfile, nextSkills, nextProjects, nextCerts, nextAssessments] = await Promise.all([
        apiRequest<StudentProfile>("/api/student/profile"),
        apiRequest<LiveSkill[]>("/api/student/skills"),
        apiRequest<LiveProject[]>("/api/student/projects"),
        apiRequest<LiveCertification[]>("/api/student/certifications"),
        apiRequest<LiveAssessment[]>("/api/student/assessments"),
      ]);
      const [gapsResult, roadmapResult] = await Promise.allSettled([
        apiRequest<LiveGap[]>("/api/student/skill-gaps"),
        apiRequest<LiveRoadmapStep[]>("/api/student/roadmap"),
      ]);
      setProfile(nextProfile);
      setSkills(nextSkills);
      setProjects(nextProjects);
      setCertifications(nextCerts);
      setAssessments(nextAssessments);
      setGaps(gapsResult.status === "fulfilled" ? gapsResult.value : []);
      setRoadmap(roadmapResult.status === "fulfilled" ? roadmapResult.value : []);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load live SkillTrack data");
      if (!localStorage.getItem("skilltrack_token")) {
        setProfile(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setProfile(null);
    setSkills([]);
    setGaps([]);
    setRoadmap([]);
    setProjects([]);
    setCertifications([]);
    setAssessments([]);
    setError(null);
  }, []);

  useEffect(() => {
    void loadCatalog();
    void refresh();
  }, [loadCatalog, refresh]);

  return {
    profile,
    skillCatalog,
    careers,
    skills,
    gaps,
    roadmap,
    projects,
    certifications,
    assessments,
    loading,
    error,
    connected: Boolean(profile),
    refresh,
    clear,
  };
}
