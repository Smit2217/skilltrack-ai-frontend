// Signal Glass: keep live FastAPI data behind one hook so the visual widgets stay independent from transport details.
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export type StudentProfile = { id: number; name: string; email: string; college?: string; branch?: string; year?: number; career_goal?: string };
export type LiveSkill = { id: number; skill_id: number; current_score: number; confidence_score: number; skill_name?: string; category?: string };
export type LiveGap = { skill_id: number; skill_name: string; current_score: number; required_score: number; gap: number; importance: number; priority: string; status: string };

export function useSkillTrackData() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [skills, setSkills] = useState<LiveSkill[]>([]);
  const [gaps, setGaps] = useState<LiveGap[]>([]);
  const [roadmap, setRoadmap] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem("skilltrack_token")) return;
    setLoading(true); setError(null);
    try {
      const [nextProfile, nextSkills] = await Promise.all([
        apiRequest<StudentProfile>("/api/student/profile"),
        apiRequest<LiveSkill[]>("/api/student/skills"),
      ]);
      const [gapsResult, roadmapResult] = await Promise.allSettled([
        apiRequest<LiveGap[]>("/api/student/skill-gaps"),
        apiRequest<unknown[]>("/api/student/roadmap"),
      ]);
      setProfile(nextProfile);
      setSkills(nextSkills);
      setGaps(gapsResult.status === "fulfilled" ? gapsResult.value : []);
      setRoadmap(roadmapResult.status === "fulfilled" ? roadmapResult.value : []);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load live SkillTrack data");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  return { profile, skills, gaps, roadmap, loading, error, connected: Boolean(profile), refresh };
}
