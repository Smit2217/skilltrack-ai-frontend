// Signal Glass: editorial widgets connected to FastAPI with explicit demo boundaries when signed out.
import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Award, Bell, BookOpen, BrainCircuit, BriefcaseBusiness,
  ChevronRight, CircleCheck, Clock3, Command, Compass, Download, FileText,
  Gauge, GitBranch, KeyRound, LayoutDashboard, LifeBuoy, LogOut, Menu, MoreHorizontal,
  Plus, Search, Settings2, ShieldCheck, Sparkles, Target, Trash2, TrendingUp,
  UserRound, UsersRound, X, Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  useSkillTrackData,
  type CareerItem,
  type CareerSkillItem,
  type LiveGap,
  type LiveSkill,
  type StudentProfile,
} from "@/hooks/useSkillTrackData";
import {
  demoFacultyLogin,
  demoStudentLogin,
  facultyLogin,
  facultyLogout,
  facultyRequest,
  getFacultyToken,
  login,
  logout,
  registerStudent,
  skilltrackApi,
  type FacultyProfile,
} from "@/lib/api";

const assets = {
  mark: "/assets/skilltrack-signal-mark.svg",
  orb: "/assets/skilltrack-evidence-orb.png",
  roadmap: "/assets/skilltrack-roadmap-object.png",
  mentor: "/assets/skilltrack-mentor-insight.png",
};

const demoSkills = [
  { name: "Python", category: "Technical", score: 82, required: 80, tone: "lime", icon: "Py" },
  { name: "Machine Learning", category: "Technical", score: 54, required: 85, tone: "apricot", icon: "ML" },
  { name: "Statistics", category: "Technical", score: 43, required: 75, tone: "apricot", icon: "Σ" },
  { name: "Git", category: "Technical", score: 76, required: 60, tone: "lime", icon: "⌘" },
  { name: "Communication", category: "Soft Skill", score: 68, required: 70, tone: "blue", icon: "C" },
];

const demoNavItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Profile", icon: UserRound },
  { label: "My skills", icon: Activity },
  { label: "Career path", icon: Compass },
  { label: "Roadmap", icon: GitBranch },
  { label: "Projects", icon: BriefcaseBusiness },
  { label: "Assessments", icon: Gauge },
];

type EvidenceTab = "skill" | "assessment" | "project" | "certification";

function getInitials(name?: string | null) {
  if (!name) return "RS";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "RS";
  return (parts[0][0] + (parts[1]?.[0] ?? parts[0][1] ?? "")).toUpperCase();
}

function formatToday() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Brand() {
  return (
    <div className="brand-lockup">
      <img src={assets.mark} alt="" className="brand-mark" />
      <div><strong>skilltrack</strong><span>AI</span></div>
    </div>
  );
}

function IconButton({ label, children, onClick }: { label: string; children: React.ReactNode; onClick?: () => void }) {
  return <button type="button" className="icon-btn" aria-label={label} onClick={onClick}>{children}</button>;
}

function SectionEyebrow({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return <div className="section-eyebrow"><span>{children}</span>{action}</div>;
}

function ProgressBar({ value, color = "lime" }: { value: number; color?: string }) {
  return <div className="progress-track"><div className={`progress-fill ${color}`} style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }} /></div>;
}

function ReadinessDial({ readiness }: { readiness: number }) {
  return (
    <div className="readiness-dial" aria-label={`Career readiness score ${readiness} percent`}>
      <svg viewBox="0 0 120 120" className="dial-svg">
        <circle className="dial-base" cx="60" cy="60" r="48" />
        <circle className="dial-progress" cx="60" cy="60" r="48" style={{ strokeDashoffset: 301.6 - (301.6 * Math.min(Math.max(readiness, 0), 100)) / 100 }} />
      </svg>
      <div className="dial-label"><strong>{readiness}</strong><span>/100</span></div>
    </div>
  );
}

function StatChip({ label, value, delta, icon: Icon, accent = "lime" }: { label: string; value: string; delta?: string; icon: React.ElementType; accent?: string }) {
  return <div className={`stat-chip ${accent}`}><div className="stat-icon"><Icon size={16} /></div><div><span>{label}</span><strong>{value}</strong>{delta && <small>{delta}</small>}</div></div>;
}

function SkillRow({ skill }: { skill: { name: string; category: string; score: number; required: number; tone: string; icon: string } }) {
  const gap = Math.max(skill.required - skill.score, 0);
  return (
    <div className="skill-row">
      <div className="skill-badge">{skill.icon}</div>
      <div className="skill-copy">
        <div><strong>{skill.name}</strong><small>{skill.category}</small></div>
        <div className="skill-numbers"><b>{skill.score}</b><span>/ {skill.required}</span></div>
        <ProgressBar value={skill.score} color={skill.tone === "apricot" ? "apricot" : skill.tone === "blue" ? "blue" : "lime"} />
      </div>
      <div className={`gap-pill ${gap === 0 ? "good" : gap > 25 ? "high" : "watch"}`}>{gap === 0 ? "Good" : `Gap ${gap}`}</div>
    </div>
  );
}

function Sidebar({ active, setActive, faculty, setFaculty, open, setOpen, skillCount, connected }: { active: string; setActive: (x: string) => void; faculty: boolean; setFaculty: (x: boolean) => void; open: boolean; setOpen: (x: boolean) => void; skillCount: number; connected: boolean }) {
  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="sidebar-top"><Brand /><IconButton label="Close menu" onClick={() => setOpen(false)}><X size={18} /></IconButton></div>
      <div className="workspace-switcher"><div className="workspace-dot">S</div><div><span>Workspace</span><strong>{faculty ? "Faculty lens" : connected ? "Live student" : "Student demo"}</strong></div><ChevronRight size={15} /></div>
      <nav className="main-nav" aria-label="Main navigation">
        <small className="nav-label">Workspace</small>
        {demoNavItems.map(({ label, icon: Icon }) => (
          <button type="button" key={label} className={`nav-item ${!faculty && active === label ? "active" : ""}`} onClick={() => { setFaculty(false); setActive(label); setOpen(false); }}>
            <Icon size={17} /><span>{label}</span>{label === "My skills" && <i>{skillCount}</i>}
          </button>
        ))}
        <small className="nav-label secondary">Mentor layer</small>
        <button type="button" className={`nav-item ${faculty ? "active" : ""}`} onClick={() => { setFaculty(!faculty); setActive("Overview"); setOpen(false); }}>
          <UsersRound size={17} /><span>Faculty view</span><span className="beta-tag">BETA</span>
        </button>
      </nav>
      <div className="sidebar-bottom">
        <div className="signal-card">
          <div className="signal-card-top"><span className="live-dot" /> <span>Signal sync</span><MoreHorizontal size={15} /></div>
          <strong>{connected ? "Connected to FastAPI" : "Demo layer active"}</strong>
          <small>{connected ? "Live PostgreSQL workspace" : "Sign in to save real evidence"}</small>
          <ProgressBar value={connected ? 100 : 48} color="lime" />
        </div>
        <button type="button" className="nav-item" onClick={() => { setFaculty(false); setActive("Profile"); setOpen(false); }}><Settings2 size={17} /><span>Settings</span></button>
        <button type="button" className="nav-item" onClick={() => toast("SkillTrack AI · FastAPI + React Signal Glass prototype.")}><LifeBuoy size={17} /><span>Help center</span></button>
      </div>
    </aside>
  );
}

function AuthPanel({
  onClose,
  onStudentSuccess,
  onFacultySuccess,
  connected,
  profileName,
  onSignOut,
}: {
  onClose: () => void;
  onStudentSuccess: () => void;
  onFacultySuccess: (profile: FacultyProfile) => void;
  connected: boolean;
  profileName?: string | null;
  onSignOut: () => void;
}) {
  const [role, setRole] = useState<"student" | "faculty">("student");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (role === "faculty") {
        const res = await facultyLogin(email, password);
        toast(`Signed in as ${res.faculty.name}.`);
        onFacultySuccess(res.faculty);
        return;
      }
      if (mode === "register") {
        await registerStudent({
          name: name.trim(),
          email,
          password,
          ...(college.trim() ? { college: college.trim() } : {}),
          ...(branch.trim() ? { branch: branch.trim() } : {}),
          ...(year ? { year: Number(year) } : {}),
        });
      }
      await login(email, password);
      toast(mode === "register" ? "Account created and connected." : "Connected to your SkillTrack workspace.");
      onStudentSuccess();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not authenticate");
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoStudent() {
    setBusy(true);
    setError("");
    try {
      await demoStudentLogin();
      toast("Loaded demo student workspace (Aarav Sharma).");
      onStudentSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login unavailable");
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoFaculty() {
    setBusy(true);
    setError("");
    try {
      const res = await demoFacultyLogin();
      toast(`Loaded faculty demo (${res.faculty.name}).`);
      onFacultySuccess(res.faculty);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Faculty demo unavailable");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="auth-panel" onMouseDown={event => event.stopPropagation()}>
        <button type="button" className="auth-close" aria-label="Close sign in" onClick={onClose}><X size={16} /></button>
        <div className="auth-brand"><img src={assets.mark} alt="" /><span>skilltrack AI</span></div>
        {connected ? (
          <>
            <div className="demo-label">ACTIVE STUDENT SESSION</div>
            <h2>Signed in</h2>
            <p>Connected as <strong>{profileName}</strong>. Your skills, assessments, projects, and roadmap sync live with PostgreSQL.</p>
            <button type="button" className="button outline full" onClick={onSignOut}><LogOut size={15} /> Sign out</button>
          </>
        ) : (
          <form onSubmit={submit}>
            <div className="auth-tabs" role="tablist">
              <button type="button" className={role === "student" ? "active" : ""} onClick={() => { setRole("student"); setError(""); }}>Student</button>
              <button type="button" className={role === "faculty" ? "active" : ""} onClick={() => { setRole("faculty"); setError(""); }}>Faculty</button>
            </div>

            {role === "student" ? (
              <>
                <button type="button" className="button primary full" style={{ marginTop: 0, marginBottom: 14 }} disabled={busy} onClick={() => void handleDemoStudent()}>
                  <Sparkles size={15} /> {busy ? "Loading…" : "Try Student Demo (pre-loaded data)"}
                </button>
                <div className="auth-tabs" role="tablist">
                  <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Sign in</button>
                  <button type="button" className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Create account</button>
                </div>
                <h2>{mode === "login" ? "Student sign in" : "Create student account"}</h2>
                <p>{mode === "login" ? "Sign in with your own account or use the one-click demo above." : "Register once to save your own skills, projects, and roadmap."}</p>
                {mode === "register" && (
                  <label>Full name<input type="text" value={name} onChange={event => setName(event.target.value)} placeholder="Aarav Patel" required maxLength={120} /></label>
                )}
                <label>Email<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@college.edu" required /></label>
                <label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 6 characters" minLength={6} maxLength={128} required /></label>
                {mode === "register" && (
                  <>
                    <div className="auth-row">
                      <label>College<input type="text" value={college} onChange={event => setCollege(event.target.value)} placeholder="Optional" maxLength={180} /></label>
                      <label>Year<input type="number" min={1} max={10} value={year} onChange={event => setYear(event.target.value)} placeholder="3" /></label>
                    </div>
                    <label>Branch<input type="text" value={branch} onChange={event => setBranch(event.target.value)} placeholder="Computer Science (optional)" maxLength={120} /></label>
                  </>
                )}
              </>
            ) : (
              <>
                <button type="button" className="button primary full" style={{ marginTop: 0, marginBottom: 14 }} disabled={busy} onClick={() => void handleDemoFaculty()}>
                  <UsersRound size={15} /> {busy ? "Loading…" : "Try Faculty Demo (Dr. Meera Nair)"}
                </button>
                <h2>Faculty sign in</h2>
                <p>Separate mentor portal to review cohort skill gaps, progress, and students needing attention.</p>
                <label>Faculty email<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="mentor@college.edu" required /></label>
                <label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="••••••••" maxLength={128} required /></label>
              </>
            )}

            {error && <div className="auth-error">{error}</div>}
            <button className="button outline full" disabled={busy}>
              {busy ? "Connecting…" : role === "faculty" ? "Sign in to Faculty view" : mode === "login" ? "Sign in to SkillTrack" : "Create account & sign in"}
            </button>
            <small className="auth-footnote">Passwords hashed with PBKDF2-SHA256 · Separate role-scoped HS256 JWT tokens.</small>
          </form>
        )}
      </div>
    </div>
  );
}

function AddEvidenceModal({ initialTab, live, onClose, onSaved }: { initialTab: EvidenceTab; live: ReturnType<typeof useSkillTrackData>; onClose: () => void; onSaved: () => void }) {
  const [tab, setTab] = useState<EvidenceTab>(initialTab);
  const [skillId, setSkillId] = useState<string>(String(live.skillCatalog[0]?.id ?? ""));
  const [score, setScore] = useState("75");
  const [confidence, setConfidence] = useState("70");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [issuer, setIssuer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!skillId && live.skillCatalog.length) setSkillId(String(live.skillCatalog[0].id));
  }, [live.skillCatalog, skillId]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (tab === "skill") {
        await skilltrackApi.upsertSkill({ skill_id: Number(skillId), current_score: Number(score), confidence_score: Number(confidence) });
        toast("Skill score updated.");
      } else if (tab === "assessment") {
        await skilltrackApi.addAssessment({ skill_id: Number(skillId), score: Number(score) });
        toast("Assessment logged and skill score updated.");
      } else if (tab === "project") {
        await skilltrackApi.addProject({ title: title.trim(), description: description.trim() || undefined, technologies: technologies.trim() || undefined, status: "completed" });
        toast("Project added to your evidence graph.");
      } else {
        await skilltrackApi.addCertification({ name: title.trim(), issuing_organization: issuer.trim() || undefined });
        toast("Certification added.");
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save evidence");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="auth-panel" onSubmit={submit} onMouseDown={event => event.stopPropagation()}>
        <button type="button" className="auth-close" aria-label="Close evidence dialog" onClick={onClose}><X size={16} /></button>
        <div className="demo-label">ADD LIVE EVIDENCE</div>
        <h2>Build your signal</h2>
        <div className="auth-tabs four" style={{ marginTop: 14 }}>
          <button type="button" className={tab === "skill" ? "active" : ""} onClick={() => { setTab("skill"); setError(""); }}>Skill</button>
          <button type="button" className={tab === "assessment" ? "active" : ""} onClick={() => { setTab("assessment"); setError(""); }}>Test</button>
          <button type="button" className={tab === "project" ? "active" : ""} onClick={() => { setTab("project"); setError(""); }}>Project</button>
          <button type="button" className={tab === "certification" ? "active" : ""} onClick={() => { setTab("certification"); setError(""); }}>Cert</button>
        </div>

        {(tab === "skill" || tab === "assessment") && (
          <>
            <label>
              Skill
              <select value={skillId} onChange={event => setSkillId(event.target.value)} required>
                {live.skillCatalog.map(item => <option key={item.id} value={item.id}>{item.name} ({item.category})</option>)}
              </select>
            </label>
            <div className="auth-row">
              <label>Score (0–100)<input type="number" min={0} max={100} value={score} onChange={event => setScore(event.target.value)} required /></label>
              {tab === "skill" && (
                <label>Confidence<input type="number" min={0} max={100} value={confidence} onChange={event => setConfidence(event.target.value)} required /></label>
              )}
            </div>
          </>
        )}

        {tab === "project" && (
          <>
            <label>Project title<input type="text" value={title} onChange={event => setTitle(event.target.value)} placeholder="Face recognition attendance" required maxLength={180} /></label>
            <label>Technologies<input type="text" value={technologies} onChange={event => setTechnologies(event.target.value)} placeholder="Python, OpenCV, FastAPI" maxLength={500} /></label>
            <label>Description<textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="What did you build and measure?" maxLength={2000} /></label>
          </>
        )}

        {tab === "certification" && (
          <>
            <label>Certificate name<input type="text" value={title} onChange={event => setTitle(event.target.value)} placeholder="Google Cloud Associate" required maxLength={180} /></label>
            <label>Issuing organization<input type="text" value={issuer} onChange={event => setIssuer(event.target.value)} placeholder="Google Cloud" maxLength={180} /></label>
          </>
        )}

        {error && <div className="auth-error">{error}</div>}
        <button className="button primary full" disabled={busy || ((tab === "skill" || tab === "assessment") && !live.skillCatalog.length)}>
          {busy ? "Saving…" : "Save to SkillTrack"}
        </button>
      </form>
    </div>
  );
}

function Topbar({ setOpen, faculty, active, onOpenAuth, initials }: { setOpen: (x: boolean) => void; faculty: boolean; active: string; onOpenAuth: () => void; initials: string }) {
  return (
    <header className="topbar">
      <div className="topbar-brand"><img src={assets.mark} alt="" /><strong>skilltrack</strong><span>AI</span></div>
      <button type="button" className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
      <div className="crumb"><span>{faculty ? "Faculty lens" : "Student workspace"}</span><ChevronRight size={14} /><strong>{faculty ? "Mentoring pulse" : active}</strong></div>
      <div className="topbar-actions">
        <button type="button" className="search-box" onClick={() => toast("Use the sidebar to jump across Skills, Career path, Roadmap, Projects, and Assessments.")}><Search size={16} /><span>Search anything</span><kbd><Command size={11} /> K</kbd></button>
        <IconButton label="Notifications" onClick={() => toast("No new notifications — you're all caught up.")}><Bell size={18} /></IconButton>
        <button type="button" className="avatar" aria-label="Open account connection" onClick={onOpenAuth}>{initials}<span className="status-dot" /></button>
      </div>
    </header>
  );
}

function StudentOverview({
  setActive,
  live,
  openEvidence,
  onTryDemo,
}: {
  setActive: (x: string) => void;
  live: ReturnType<typeof useSkillTrackData>;
  openEvidence: (tab: EvidenceTab) => void;
  onTryDemo: () => void;
}) {
  const connected = live.connected;
  const gapMap = new Map(live.gaps.map(g => [g.skill_id, g.required_score]));
  const displaySkills = connected
    ? live.skills.map((item: LiveSkill) => ({
        name: item.skill_name ?? `Skill ${item.skill_id}`,
        category: item.category ?? "Technical",
        score: Math.round(item.current_score),
        required: Math.round(gapMap.get(item.skill_id) ?? Math.max(item.current_score, 70)),
        tone: item.current_score >= (gapMap.get(item.skill_id) ?? 70) ? "lime" : item.category === "Soft Skill" ? "blue" : "apricot",
        icon: (item.skill_name ?? "SK").slice(0, 2),
      }))
    : demoSkills;

  const readiness = connected
    ? live.gaps.length
      ? Math.round(live.gaps.reduce((sum: number, gap: LiveGap) => sum + Math.min(gap.current_score / Math.max(gap.required_score, 1), 1), 0) / live.gaps.length * 100)
      : live.skills.length
        ? Math.round(live.skills.reduce((sum, s) => sum + s.current_score, 0) / live.skills.length)
        : 0
    : 72;

  const onTargetCount = connected ? live.gaps.filter(g => g.gap === 0).length : 4;
  const priorityGaps = connected ? live.gaps.filter(g => g.gap > 0) : [];
  const evidenceCount = connected ? live.projects.length + live.certifications.length + live.assessments.length : 12;
  const nextMilestone = Math.min(Math.ceil((readiness + 1) / 10) * 10, 100);
  const pointsToNext = Math.max(nextMilestone - readiness, 0);

  return (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow-live"><span className="live-dot" /> {formatToday()}</div>
          <h1>Good morning, {live.profile?.name?.split(" ")[0] ?? "Rahul"}<span className="period">.</span></h1>
          <p>{connected ? "Live signal pulled from PostgreSQL. Add evidence to raise your readiness score." : "Your evidence is building a stronger signal. Sign in to connect your live backend."}</p>
        </div>
        <div className="header-actions">
          {!connected && (
            <button type="button" className="button outline" onClick={onTryDemo}><Sparkles size={15} /> Try live demo</button>
          )}
          <button type="button" className="button primary" onClick={() => openEvidence("skill")}><Plus size={16} /> Add evidence</button>
        </div>
      </section>

      <section className="hero-grid">
        <div className="readiness-card glass-widget">
          <div className="widget-heading"><SectionEyebrow>Career readiness</SectionEyebrow><button type="button" className="quiet-button" onClick={() => setActive("Career path")}>View career path <ArrowUpRight size={14} /></button></div>
          <div className="readiness-main">
            <ReadinessDial readiness={readiness} />
            <div className="readiness-copy">
              <span className="metric-kicker">Target role</span>
              <h2>{live.profile?.career_goal ?? (connected ? "Set a career goal" : "AI / ML Engineer")}</h2>
              <p>{connected && !live.profile?.career_goal ? "Pick a target role to calculate exact skill gaps and generate your roadmap." : <>You're <strong>{pointsToNext} points</strong> from your next readiness milestone.</>}</p>
              <div className="milestone"><div><span>Next milestone</span><strong>{nextMilestone} / 100</strong></div><ProgressBar value={(readiness / Math.max(nextMilestone, 1)) * 100} color="lime" /></div>
            </div>
          </div>
          <div className="readiness-footer">
            <div><CircleCheck size={15} /><span>{onTargetCount} skills on target</span></div>
            <div><TrendingUp size={15} /><span>{connected ? `${live.assessments.length} assessments` : "+8 this month"}</span></div>
            <div><Target size={15} /><span>{connected ? `${priorityGaps.length} priority gaps` : "3 priority gaps"}</span></div>
          </div>
        </div>
        <div className="orb-card glass-widget">
          <div className="orb-copy">
            <span className="metric-kicker">Evidence graph</span>
            <strong>{evidenceCount} inputs</strong>
            <p>Projects, assessments and credentials all feed your signal.</p>
            <button type="button" className="text-button" onClick={() => setActive("Projects")}>Inspect evidence <ArrowUpRight size={14} /></button>
          </div>
          <div className="signal-node-stack"><span><b>01</b> evidence</span><span><b>02</b> skill signal</span><span><b>03</b> readiness</span></div>
          <img src={assets.orb} alt="Abstract evidence graph" />
        </div>
      </section>

      <section className="stat-grid">
        <StatChip label="Skills tracked" value={String(connected ? live.skills.length : 5).padStart(2, "0")} delta={connected ? "Live PostgreSQL" : "+2 this month"} icon={Activity} />
        <StatChip label="Evidence items" value={String(evidenceCount).padStart(2, "0")} delta={connected ? `${live.projects.length} projects · ${live.certifications.length} certs` : "3 need review"} icon={ShieldCheck} accent="blue" />
        <StatChip label="Roadmap steps" value={connected ? String(live.roadmap.length).padStart(2, "0") : "38%"} delta={connected ? (live.roadmap[0] ? `Next: ${live.roadmap[0].skill_name}` : "Set goal to generate") : "Next: ML fundamentals"} icon={GitBranch} accent="apricot" />
        <StatChip label="Assessments" value={connected ? String(live.assessments.length).padStart(2, "0") : "09 days"} delta={connected ? "Latest scores synced" : "Best: 14 days"} icon={Zap} accent="ink" />
      </section>

      <section className="content-grid">
        <div className="skills-card glass-widget">
          <div className="widget-heading"><div><SectionEyebrow>{connected ? "Live signal health" : "Signal health"}</SectionEyebrow><h3>Skill overview</h3></div><button type="button" className="quiet-button" onClick={() => setActive("My skills")}>See all skills <ArrowUpRight size={14} /></button></div>
          <div className="skill-list">
            {displaySkills.length ? displaySkills.slice(0, 4).map(skill => <SkillRow key={skill.name} skill={skill} />) : (
              <div className="data-card"><div><strong>No skills added yet</strong><small>Click “Add evidence” to log your first skill score and light up the dashboard.</small></div><button type="button" className="button primary" onClick={() => openEvidence("skill")}><Plus size={14} /> Add</button></div>
            )}
          </div>
        </div>
        <div className="gap-card glass-widget">
          <div className="widget-heading"><div><SectionEyebrow>Close the next gap</SectionEyebrow><h3>Priority gaps</h3></div><span className="count-badge">{String(connected ? priorityGaps.length : 3).padStart(2, "0")}</span></div>
          <div className="gap-stack">
            {connected ? (
              priorityGaps.length ? priorityGaps.slice(0, 3).map(gap => (
                <div key={gap.skill_id} className="gap-item">
                  <div className="gap-line"><span className={`priority-dot ${gap.priority}`} /><strong>{gap.skill_name}</strong><b>{Math.round(gap.gap)} pts</b></div>
                  <small>Required score {Math.round(gap.required_score)} · current {Math.round(gap.current_score)}</small>
                  <ProgressBar value={(gap.current_score / Math.max(gap.required_score, 1)) * 100} color={gap.priority === "high" ? "apricot" : "blue"} />
                </div>
              )) : (
                <div className="gap-item"><strong>{live.profile?.career_goal ? "All required skills met!" : "No career goal selected"}</strong><small>{live.profile?.career_goal ? "You're hitting every target for this role." : "Go to Career path to select a target role."}</small></div>
              )
            ) : (
              <>
                <div className="gap-item"><div className="gap-line"><span className="priority-dot high" /><strong>Machine Learning</strong><b>31 pts</b></div><small>Required score 85 · current 54</small><ProgressBar value={64} color="apricot" /></div>
                <div className="gap-item"><div className="gap-line"><span className="priority-dot high" /><strong>Statistics</strong><b>32 pts</b></div><small>Required score 75 · current 43</small><ProgressBar value={57} color="apricot" /></div>
                <div className="gap-item"><div className="gap-line"><span className="priority-dot medium" /><strong>Communication</strong><b>02 pts</b></div><small>Required score 70 · current 68</small><ProgressBar value={97} color="blue" /></div>
              </>
            )}
          </div>
          <button type="button" className="button outline full" onClick={() => setActive(connected && !live.profile?.career_goal ? "Career path" : "My skills")}>
            {connected && !live.profile?.career_goal ? "Choose career goal" : "Open gap analysis"} <ChevronRight size={16} />
          </button>
        </div>
      </section>

      <section className="bottom-grid">
        <div className="roadmap-card glass-widget">
          <div className="widget-heading"><div><SectionEyebrow>Route to ready</SectionEyebrow><h3>Current roadmap</h3></div><button type="button" className="quiet-button" onClick={() => setActive("Roadmap")}>Open roadmap <ArrowUpRight size={14} /></button></div>
          <div className="roadmap-body">
            <div className="route-line"><span className="route-progress" /></div>
            <div className="roadmap-steps">
              {connected && live.roadmap.length ? live.roadmap.slice(0, 3).map((item, idx) => (
                <div key={item.skill_name} className={`road-step ${idx === 0 ? "current" : "locked"}`}>
                  <span className="step-marker"><span /></span>
                  <div><strong>{item.skill_name}</strong><small>{item.steps[0] ?? "Start fundamentals"}</small></div>
                  <span className="step-score">{item.priority.toUpperCase()}</span>
                </div>
              )) : (
                <>
                  <div className="road-step complete"><span className="step-marker"><CircleCheck size={13} /></span><div><strong>Python fluency</strong><small>{connected ? "Add a goal for custom steps" : "Completed · 12 Sep"}</small></div></div>
                  <div className="road-step current"><span className="step-marker"><span /></span><div><strong>Statistics fundamentals</strong><small>In progress · 64%</small></div><span className="step-score">64%</span></div>
                  <div className="road-step locked"><span className="step-marker"><span /></span><div><strong>ML fundamentals</strong><small>Unlocks after current stage</small></div><span className="lock-label">Locked</span></div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="activity-card glass-widget">
          <div className="widget-heading"><div><SectionEyebrow>Evidence log</SectionEyebrow><h3>Recent activity</h3></div><IconButton label="Add evidence" onClick={() => openEvidence("project")}><Plus size={17} /></IconButton></div>
          <div className="activity-list">
            {connected && (live.projects.length || live.assessments.length || live.certifications.length) ? (
              <>
                {live.projects.slice(0, 1).map(p => <div key={`p-${p.id}`} className="activity-item"><div className="activity-icon green"><ShieldCheck size={15} /></div><div><strong>{p.title}</strong><small>{p.technologies ?? "Project added"}{p.date ? ` · ${p.date}` : ""}</small></div></div>)}
                {live.assessments.slice(0, 1).map(a => <div key={`a-${a.id}`} className="activity-item"><div className="activity-icon blue"><Gauge size={15} /></div><div><strong>Assessment completed</strong><small>Scored {Math.round(a.score)} / 100 · {a.date}</small></div></div>)}
                {live.certifications.slice(0, 1).map(c => <div key={`c-${c.id}`} className="activity-item"><div className="activity-icon apricot"><Award size={15} /></div><div><strong>{c.name}</strong><small>{c.issuing_organization ?? "Certificate added"}{c.date ? ` · ${c.date}` : ""}</small></div></div>)}
              </>
            ) : (
              <>
                <div className="activity-item"><div className="activity-icon green"><ShieldCheck size={15} /></div><div><strong>Project verified</strong><small>Face recognition attendance · 2h ago</small></div></div>
                <div className="activity-item"><div className="activity-icon blue"><Gauge size={15} /></div><div><strong>Assessment completed</strong><small>Python · scored 82 / 100</small></div></div>
                <div className="activity-item"><div className="activity-icon apricot"><Award size={15} /></div><div><strong>Certificate added</strong><small>Google Cloud Essentials · 1d ago</small></div></div>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function SkillsView({ setActive, live, openEvidence }: { setActive: (x: string) => void; live: ReturnType<typeof useSkillTrackData>; openEvidence: (tab: EvidenceTab) => void }) {
  const [filter, setFilter] = useState("All");
  const gapMap = new Map(live.gaps.map(g => [g.skill_id, g.required_score]));
  const baseSkills = live.connected
    ? live.skills.map((item: LiveSkill) => ({
        name: item.skill_name ?? `Skill ${item.skill_id}`,
        category: item.category ?? "Technical",
        score: Math.round(item.current_score),
        required: Math.round(gapMap.get(item.skill_id) ?? Math.max(item.current_score, 70)),
        tone: item.current_score >= (gapMap.get(item.skill_id) ?? 70) ? "lime" : item.category === "Soft Skill" ? "blue" : "apricot",
        icon: (item.skill_name ?? "SK").slice(0, 2),
      }))
    : demoSkills;

  const visibleSkills = filter === "All" ? baseSkills : baseSkills.filter(s => s.category.toLowerCase() === filter.toLowerCase());
  const topGap = live.gaps.find(g => g.gap > 0);

  return (
    <section className="page-section">
      <div className="page-intro">
        <div><div className="eyebrow-live"><span className="live-dot" /> Evidence-backed profile</div><h1>Your skill signal</h1><p>See how current ability maps against the role you want next.</p></div>
        <button type="button" className="button primary" onClick={() => openEvidence("assessment")}><Gauge size={16} /> Take assessment</button>
      </div>
      <div className="filter-row">
        {[["All", "All skills"], ["Technical", "Technical"], ["Soft Skill", "Soft skills"]].map(([key, label]) => (
          <button type="button" key={key} className={`filter ${filter === key ? "active" : ""}`} onClick={() => setFilter(key)}>
            {label} <span>{key === "All" ? baseSkills.length : baseSkills.filter(s => s.category.toLowerCase() === key.toLowerCase()).length}</span>
          </button>
        ))}
      </div>
      <div className="skills-detail-grid">
        <div className="glass-widget large">
          <div className="widget-heading"><div><SectionEyebrow>Current vs. required</SectionEyebrow><h3>Every score has context</h3></div><span className="demo-label">{live.connected ? "LIVE DATA" : "DEMO DATA"}</span></div>
          {visibleSkills.length ? visibleSkills.map(skill => <SkillRow key={skill.name} skill={skill} />) : (
            <div className="data-card" style={{ marginTop: 20 }}><div><strong>No skills in this view</strong><small>Log a skill score or assessment to see it tracked here.</small></div><button type="button" className="button outline" onClick={() => openEvidence("skill")}>Add skill</button></div>
          )}
        </div>
        <div className="glass-widget insight-panel">
          <div className="insight-art"><img src={assets.mentor} alt="Abstract mentoring insight" /></div>
          <div className="demo-label">{topGap ? "RULE-BASED INSIGHT · LIVE" : "AI MENTORING · MOCK"}</div>
          <h3>{topGap ? `Focus on ${topGap.skill_name}` : "A clearer next move"}</h3>
          <p>{topGap ? `${topGap.skill_name} has a ${Math.round(topGap.gap)}-point gap for ${live.profile?.career_goal ?? "your target role"} (priority: ${topGap.priority}).` : "Statistics is the highest-leverage gap for your AI / ML Engineer goal. Build the base before adding more advanced courses."}</p>
          <button type="button" className="button outline" onClick={() => setActive("Roadmap")}>See recommended path <ArrowUpRight size={15} /></button>
        </div>
      </div>
    </section>
  );
}

function RoadmapView({ live, openEvidence }: { live: ReturnType<typeof useSkillTrackData>; openEvidence: (tab: EvidenceTab) => void }) {
  const [selected, setSelected] = useState(0);
  const liveSteps = live.connected ? live.roadmap : [];
  const demoStages = ["Python", "Statistics", "Machine Learning", "Deep Learning", "ML Project", "Deployment", "Career ready"];
  const stages = liveSteps.length ? liveSteps.map(s => s.skill_name) : demoStages;
  const activeIdx = Math.min(selected, stages.length - 1);
  const activeLive = liveSteps[activeIdx];

  return (
    <section className="page-section">
      <div className="page-intro">
        <div><div className="eyebrow-live"><span className="live-dot" /> Personalized route</div><h1>Build toward ready</h1><p>{liveSteps.length ? `Rule-based path generated for ${live.profile?.career_goal}.` : "A rule-based path for your AI / ML Engineer goal."}</p></div>
        <button type="button" className="button primary" onClick={() => openEvidence("assessment")}><CircleCheck size={16} /> Log progress</button>
      </div>
      <div className="roadmap-hero glass-widget">
        <div className="roadmap-hero-copy">
          <SectionEyebrow>Current roadmap <span className="demo-label">{liveSteps.length ? "LIVE" : "RULE-BASED"}</span></SectionEyebrow>
          <h2>From foundations<br /><em>to momentum.</em></h2>
          <p>One focused stage at a time. Your next unlock is built around the biggest career signal gap.</p>
          <div className="roadmap-progress"><div><span>{liveSteps.length ? "Priority gaps" : "Overall progress"}</span><strong>{liveSteps.length ? liveSteps.length : "38%"}</strong></div><ProgressBar value={liveSteps.length ? Math.max(100 - liveSteps.length * 18, 20) : 38} color="lime" /></div>
        </div>
        <img src={assets.roadmap} alt="3D roadmap object" />
      </div>
      <div className="stage-card glass-widget">
        <div className="stage-track">
          {stages.map((stage, index) => (
            <button type="button" key={stage} className={`stage-node ${index === activeIdx ? "current" : !liveSteps.length && index < 1 ? "done" : "locked"}`} onClick={() => setSelected(index)}>
              <span>{!liveSteps.length && index < 1 ? <CircleCheck size={13} /> : index + 1}</span>
              <strong>{stage}</strong>
              <small>{liveSteps[index] ? `${liveSteps[index].priority} priority` : index < 1 ? "Complete" : index === activeIdx ? "In progress" : "Locked"}</small>
            </button>
          ))}
        </div>
        <div className="stage-detail">
          <div>
            <span className="metric-kicker">Stage {activeIdx + 1} of {stages.length}</span>
            <h3>{stages[activeIdx]} {activeLive ? "path" : "fundamentals"}</h3>
            <p>{activeLive ? activeLive.steps.join(" → ") : "Close the statistics gap with short, applied practice sessions."}</p>
          </div>
          <div className="activity-cards">
            <div><BookOpen size={15} /><span>First step</span><strong>{activeLive ? activeLive.steps[0] : "Probability in practice"}</strong></div>
            <div><FileText size={15} /><span>Evidence to add</span><strong>{activeLive ? `${activeLive.priority} priority` : "1 assessment"}</strong></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CareerView({ setActive, live, onRequireAuth }: { setActive: (x: string) => void; live: ReturnType<typeof useSkillTrackData>; onRequireAuth: () => void }) {
  const fallbackCareers: CareerItem[] = [
    { id: 0, name: "AI/ML Engineer", description: "Design, train and ship intelligent systems that learn from data." },
    { id: 0, name: "Software Developer", description: "Build reliable web applications, APIs, and distributed software." },
    { id: 0, name: "Data Scientist", description: "Turn noisy datasets into predictions and clear decisions." },
  ];
  const careers = live.careers.length ? live.careers : fallbackCareers;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [reqSkills, setReqSkills] = useState<CareerSkillItem[]>([]);
  const [saving, setSaving] = useState(false);

  const activeCareer = careers.find(c => c.id === selectedId) ?? careers.find(c => c.name === live.profile?.career_goal) ?? careers[0];

  useEffect(() => {
    if (!activeCareer?.id) { setReqSkills([]); return; }
    let cancelled = false;
    void skilltrackApi.getCareerSkills(activeCareer.id).then(data => {
      if (!cancelled) setReqSkills(data as CareerSkillItem[]);
    }).catch(() => { if (!cancelled) setReqSkills([]); });
    return () => { cancelled = true; };
  }, [activeCareer?.id]);

  async function saveGoal() {
    if (!live.connected) { onRequireAuth(); return; }
    if (!activeCareer?.id) return;
    setSaving(true);
    try {
      await skilltrackApi.setCareerGoal(activeCareer.id);
      await live.refresh();
      toast(`Career goal set to ${activeCareer.name}.`);
      setActive("Roadmap");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update career goal");
    } finally {
      setSaving(false);
    }
  }

  const readiness = live.connected && live.gaps.length && activeCareer?.name === live.profile?.career_goal
    ? Math.round(live.gaps.reduce((sum, g) => sum + Math.min(g.current_score / Math.max(g.required_score, 1), 1), 0) / live.gaps.length * 100)
    : 72;

  return (
    <section className="page-section">
      <div className="page-intro">
        <div><div className="eyebrow-live"><span className="live-dot" /> Career compass</div><h1>Choose your next signal</h1><p>Compare your current skill scores with real role requirements.</p></div>
        <button type="button" className="button primary" disabled={saving} onClick={() => void saveGoal()}>
          <GitBranch size={16} /> {saving ? "Saving…" : live.profile?.career_goal === activeCareer?.name && live.connected ? "View roadmap" : "Set goal & roadmap"}
        </button>
      </div>
      <div className="career-layout">
        <div className="career-list glass-widget">
          <SectionEyebrow>Target roles</SectionEyebrow>
          {careers.map((item, index) => (
            <button type="button" className={`career-option ${activeCareer?.name === item.name ? "selected" : ""}`} key={item.name} onClick={() => setSelectedId(item.id)}>
              <span className="career-index">0{index + 1}</span>
              <strong>{item.name}</strong>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
        <div className="career-detail glass-widget">
          <div className="detail-top">
            <div><div className="demo-label">{live.profile?.career_goal === activeCareer?.name && live.connected ? "ACTIVE CAREER GOAL" : "CAREER TARGET"}</div><h2>{activeCareer?.name}</h2><p>{activeCareer?.description}</p></div>
            <div className="mini-score"><strong>{readiness}%</strong><span>readiness</span></div>
          </div>
          <div className="career-rule"><span>Current signal</span><ProgressBar value={readiness} color="lime" /><span>Required signal</span><ProgressBar value={88} color="blue" /></div>
          <div className="required-grid">
            <div>
              <span className="metric-kicker">Required skills</span>
              <ul>
                {reqSkills.length ? reqSkills.map(rs => (
                  <li key={rs.skill_id}><CircleCheck size={15} /> {rs.skill_name} <b>{Math.round(rs.required_score)}</b></li>
                )) : (
                  <>
                    <li><CircleCheck size={15} /> Python <b>80</b></li>
                    <li><AlertIcon /> Machine Learning <b>85</b></li>
                    <li><AlertIcon /> Statistics <b>75</b></li>
                  </>
                )}
              </ul>
            </div>
            <div className="career-note"><Sparkles size={16} /><strong>Focus insight</strong><p>Click “Set goal & roadmap” to compute personalized priority gaps against PostgreSQL.</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AlertIcon() { return <span className="tiny-alert">!</span>; }

function ProfileView({ live, openEvidence, onRequireAuth }: { live: ReturnType<typeof useSkillTrackData>; openEvidence: (tab: EvidenceTab) => void; onRequireAuth: () => void }) {
  const [name, setName] = useState(live.profile?.name ?? "");
  const [college, setCollege] = useState(live.profile?.college ?? "");
  const [branch, setBranch] = useState(live.profile?.branch ?? "");
  const [year, setYear] = useState(live.profile?.year ? String(live.profile.year) : "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(live.profile?.name ?? "");
    setCollege(live.profile?.college ?? "");
    setBranch(live.profile?.branch ?? "");
    setYear(live.profile?.year ? String(live.profile.year) : "");
  }, [live.profile]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!live.connected) { onRequireAuth(); return; }
    setSaving(true);
    try {
      await skilltrackApi.updateProfile({ name: name.trim(), college: college.trim() || undefined, branch: branch.trim() || undefined, year: year ? Number(year) : null });
      await live.refresh();
      toast("Profile updated.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update profile");
    } finally { setSaving(false); }
  }

  async function removeCert(id: number) {
    try {
      await skilltrackApi.deleteCertification(id);
      await live.refresh();
      toast("Certification removed.");
    } catch (err) { toast(err instanceof Error ? err.message : "Could not remove"); }
  }

  return (
    <section className="page-section">
      <div className="page-intro">
        <div><div className="eyebrow-live"><span className="live-dot" /> Student profile</div><h1>Your evidence profile</h1><p>Manage your academic profile and verified credentials.</p></div>
        <button type="button" className="button primary" onClick={() => openEvidence("certification")}><Plus size={16} /> Add certification</button>
      </div>
      <div className="content-grid">
        <form className="glass-widget skills-card" onSubmit={save}>
          <div className="widget-heading"><div><SectionEyebrow>Account details</SectionEyebrow><h3>{live.connected ? live.profile?.email : "Sign in to edit"}</h3></div><span className="demo-label">{live.connected ? "LIVE" : "DEMO"}</span></div>
          <div className="profile-form">
            <label>Full name<input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required maxLength={120} /></label>
            <label>College<input value={college} onChange={e => setCollege(e.target.value)} placeholder="University" maxLength={180} /></label>
            <label>Branch<input value={branch} onChange={e => setBranch(e.target.value)} placeholder="Computer Science" maxLength={120} /></label>
            <label>Year<input type="number" min={1} max={10} value={year} onChange={e => setYear(e.target.value)} placeholder="3" /></label>
          </div>
          <button className="button primary" style={{ marginTop: 18 }} disabled={saving}>{saving ? "Saving…" : live.connected ? "Save profile" : "Sign in to save"}</button>
        </form>
        <div className="glass-widget gap-card">
          <div className="widget-heading"><div><SectionEyebrow>Credentials</SectionEyebrow><h3>Certifications</h3></div><span className="count-badge">{String(live.certifications.length).padStart(2, "0")}</span></div>
          <div className="data-card-list">
            {live.certifications.length ? live.certifications.map(cert => (
              <div className="data-card" key={cert.id}>
                <div><strong>{cert.name}</strong><small>{cert.issuing_organization ?? "Issued credential"}{cert.date ? ` · ${cert.date}` : ""}</small><div className="data-card-meta"><span className="tag-chip live">{cert.verification_status}</span></div></div>
                <button type="button" className="danger-btn" aria-label="Delete certification" onClick={() => void removeCert(cert.id)}><Trash2 size={14} /></button>
              </div>
            )) : <div className="data-card"><div><strong>No certifications yet</strong><small>Add a certificate to strengthen your evidence profile.</small></div></div>}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectsView({ live, openEvidence }: { live: ReturnType<typeof useSkillTrackData>; openEvidence: (tab: EvidenceTab) => void }) {
  async function remove(id: number) {
    try {
      await skilltrackApi.deleteProject(id);
      await live.refresh();
      toast("Project removed.");
    } catch (err) { toast(err instanceof Error ? err.message : "Could not delete project"); }
  }
  return (
    <section className="page-section">
      <div className="page-intro">
        <div><div className="eyebrow-live"><span className="live-dot" /> Portfolio evidence</div><h1>Project evidence</h1><p>Showcase real work that proves your skills against your target role.</p></div>
        <button type="button" className="button primary" onClick={() => openEvidence("project")}><Plus size={16} /> Add project</button>
      </div>
      <div className="glass-widget skills-card">
        <div className="widget-heading"><div><SectionEyebrow>Saved projects</SectionEyebrow><h3>{live.projects.length} {live.projects.length === 1 ? "project" : "projects"}</h3></div><span className="demo-label">{live.connected ? "LIVE DATA" : "SIGN IN TO SAVE"}</span></div>
        <div className="data-card-list">
          {live.projects.length ? live.projects.map(p => (
            <div className="data-card" key={p.id}>
              <div>
                <strong>{p.title}</strong>
                {p.description && <small>{p.description}</small>}
                <div className="data-card-meta">
                  <span className="tag-chip live">{p.status.replace(/_/g, " ")}</span>
                  {p.technologies?.split(",").map(t => t.trim()).filter(Boolean).map(t => <span key={t} className="tag-chip">{t}</span>)}
                </div>
              </div>
              <button type="button" className="danger-btn" aria-label="Delete project" onClick={() => void remove(p.id)}><Trash2 size={14} /></button>
            </div>
          )) : <div className="data-card"><div><strong>No projects added yet</strong><small>Click “Add project” to record your first build.</small></div></div>}
        </div>
      </div>
    </section>
  );
}

function AssessmentsView({ live, openEvidence }: { live: ReturnType<typeof useSkillTrackData>; openEvidence: (tab: EvidenceTab) => void }) {
  const skillNames = new Map(live.skillCatalog.map(s => [s.id, s.name]));
  return (
    <section className="page-section">
      <div className="page-intro">
        <div><div className="eyebrow-live"><span className="live-dot" /> Score history</div><h1>Assessments</h1><p>Every logged assessment automatically updates your current skill score and progress history.</p></div>
        <button type="button" className="button primary" onClick={() => openEvidence("assessment")}><Plus size={16} /> Log assessment</button>
      </div>
      <div className="glass-widget skills-card">
        <div className="widget-heading"><div><SectionEyebrow>History</SectionEyebrow><h3>{live.assessments.length} logged</h3></div><span className="demo-label">{live.connected ? "LIVE DATA" : "SIGN IN TO SAVE"}</span></div>
        <div className="data-card-list">
          {live.assessments.length ? live.assessments.map(a => (
            <div className="data-card" key={a.id}>
              <div><strong>{skillNames.get(a.skill_id) ?? `Skill #${a.skill_id}`}</strong><small>Logged on {a.date}</small></div>
              <span className="gap-pill good">{Math.round(a.score)} / 100</span>
            </div>
          )) : <div className="data-card"><div><strong>No assessments logged yet</strong><small>Click “Log assessment” to record a score and track progress.</small></div></div>}
        </div>
      </div>
    </section>
  );
}

type ProgressItem = {
  skill_id: number;
  skill_name: string;
  latest_score: number;
  previous_score: number | null;
  change: number | null;
  last_updated: string | null;
  stagnant: boolean;
};

function FacultyView({ facultyProfile, setFacultyProfile }: { facultyProfile: FacultyProfile | null; setFacultyProfile: (p: FacultyProfile | null) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showKeyMode, setShowKeyMode] = useState(false);
  const [facultyKey, setFacultyKey] = useState("");
  const [liveStudents, setLiveStudents] = useState<StudentProfile[] | null>(null);
  const [lowProgressIds, setLowProgressIds] = useState<Set<number>>(new Set());
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [studentGaps, setStudentGaps] = useState<LiveGap[]>([]);
  const [studentProgress, setStudentProgress] = useState<ProgressItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const activeKey = facultyKey.trim() || undefined;
  const isAuthed = Boolean(facultyProfile || (liveStudents && activeKey));

  async function fetchCohort(keyOverride?: string) {
    setBusy(true);
    setError("");
    try {
      const [students, low] = await Promise.all([
        facultyRequest<StudentProfile[]>("/api/faculty/students", keyOverride),
        facultyRequest<StudentProfile[]>("/api/faculty/students/low-progress", keyOverride).catch(() => []),
      ]);
      setLiveStudents(students);
      setLowProgressIds(new Set(low.map(s => s.id)));
      if (students[0]) setSelectedId(students[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load faculty cohort");
      setLiveStudents(null);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (getFacultyToken() && !liveStudents) {
      void fetchCohort();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facultyProfile]);

  useEffect(() => {
    if (!selectedId || !liveStudents) return;
    let cancelled = false;
    void Promise.allSettled([
      facultyRequest<LiveGap[]>(`/api/faculty/students/${selectedId}/skill-gaps`, activeKey),
      facultyRequest<ProgressItem[]>(`/api/faculty/students/${selectedId}/progress`, activeKey),
    ]).then(([gapsRes, progRes]) => {
      if (cancelled) return;
      setStudentGaps(gapsRes.status === "fulfilled" ? gapsRes.value : []);
      setStudentProgress(progRes.status === "fulfilled" ? progRes.value : []);
    });
    return () => { cancelled = true; };
  }, [selectedId, liveStudents, activeKey]);

  async function handleFacultyLogin(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await facultyLogin(email, password);
      setFacultyProfile(res.faculty);
      toast(`Welcome, ${res.faculty.name}.`);
      await fetchCohort();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Incorrect faculty email or password");
      setBusy(false);
    }
  }

  async function handleDemoFaculty() {
    setBusy(true);
    setError("");
    try {
      const res = await demoFacultyLogin();
      setFacultyProfile(res.faculty);
      toast(`Loaded faculty demo (${res.faculty.name}).`);
      await fetchCohort();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Faculty demo unavailable");
      setBusy(false);
    }
  }

  async function handleKeySubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!facultyKey.trim()) return;
    await fetchCohort(facultyKey.trim());
  }

  function handleFacultySignOut() {
    facultyLogout();
    setFacultyProfile(null);
    setLiveStudents(null);
    setFacultyKey("");
    setSelectedId(null);
    setStudentGaps([]);
    setStudentProgress([]);
    toast("Signed out of Faculty view.");
  }

  if (!isAuthed && !getFacultyToken()) {
    return (
      <section className="page-section">
        <div className="page-intro">
          <div><div className="eyebrow-live"><span className="live-dot" /> Separate faculty portal</div><h1>Faculty sign in</h1><p>Dedicated mentor authentication to inspect student progress, stagnant scores, and priority skill gaps.</p></div>
        </div>
        <div className="glass-widget skills-card" style={{ maxWidth: 460 }}>
          <div className="demo-label">FACULTY AUTHENTICATION</div>
          <h3 style={{ marginTop: 8 }}>Mentor workspace</h3>
          <p style={{ marginTop: 8, color: "#7f8d80", fontSize: 12, lineHeight: 1.6 }}>Sign in with your faculty credentials or launch the pre-seeded mentor demo to inspect a live cohort.</p>
          <button type="button" className="button primary full" style={{ marginTop: 18 }} disabled={busy} onClick={() => void handleDemoFaculty()}>
            <Sparkles size={15} /> {busy ? "Loading cohort…" : "Try Faculty Demo (Dr. Meera Nair)"}
          </button>
          <form onSubmit={handleFacultyLogin} style={{ marginTop: 18 }}>
            <div className="profile-form" style={{ gridTemplateColumns: "1fr" }}>
              <label>Faculty email<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="mentor@college.edu" required /></label>
              <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" maxLength={128} required /></label>
            </div>
            {error && <div className="auth-error">{error}</div>}
            <button className="button outline full" style={{ marginTop: 14 }} disabled={busy}>{busy ? "Signing in…" : "Sign in as Faculty"}</button>
          </form>
          <button type="button" className="quiet-button" style={{ marginTop: 14 }} onClick={() => setShowKeyMode(!showKeyMode)}>
            <KeyRound size={13} /> {showKeyMode ? "Hide admin API key login" : "Use admin X-Faculty-Key instead"}
          </button>
          {showKeyMode && (
            <form className="faculty-key-bar" style={{ marginTop: 10, marginBottom: 0 }} onSubmit={handleKeySubmit}>
              <input type="password" value={facultyKey} onChange={e => setFacultyKey(e.target.value)} placeholder="FACULTY_API_KEY (in-memory only)" />
              <button className="button primary" disabled={busy}>Unlock</button>
            </form>
          )}
        </div>
      </section>
    );
  }

  const rows = (liveStudents ?? []).map(s => {
    const isLow = lowProgressIds.has(s.id);
    return {
      id: s.id,
      name: s.name,
      initials: getInitials(s.name),
      role: s.career_goal ?? "No goal set",
      branch: s.branch ?? "Student",
      college: s.college ?? "",
      year: s.year,
      state: isLow ? "Attention" : s.career_goal ? "On track" : "Monitor",
      color: isLow ? "rose" : s.career_goal ? "lime" : "apricot",
    };
  });
  const activeStudent = rows.find(s => s.id === selectedId) ?? rows[0];
  const activeReadiness = studentGaps.length
    ? Math.round(studentGaps.reduce((sum, g) => sum + Math.min(g.current_score / Math.max(g.required_score, 1), 1), 0) / studentGaps.length * 100)
    : 0;
  const topGap = studentGaps.find(g => g.gap > 0);
  const stagnantItem = studentProgress.find(p => p.stagnant);

  return (
    <section className="page-section">
      <div className="page-intro">
        <div>
          <div className="eyebrow-live"><span className="live-dot" /> {facultyProfile ? `${facultyProfile.name}${facultyProfile.department ? ` · ${facultyProfile.department}` : ""}` : "Faculty admin session"}</div>
          <h1>Mentoring pulse</h1>
          <p>Live student cohort pulled from PostgreSQL with real skill gaps and score progression.</p>
        </div>
        <div className="header-actions">
          <button type="button" className="button outline" onClick={() => void fetchCohort(activeKey)} disabled={busy}>{busy ? "Refreshing…" : "Refresh"}</button>
          <button type="button" className="button outline" onClick={handleFacultySignOut}><LogOut size={15} /> Sign out</button>
        </div>
      </div>
      {error && <div className="auth-error" style={{ marginBottom: 12 }}>{error}</div>}
      <div className="faculty-stats">
        <StatChip label="Total students" value={String(rows.length).padStart(2, "0")} delta="Live PostgreSQL" icon={UsersRound} />
        <StatChip label="On track" value={String(rows.filter(r => r.color === "lime").length).padStart(2, "0")} delta="Active goals" icon={CircleCheck} />
        <StatChip label="Needs goal" value={String(rows.filter(r => r.color === "apricot").length).padStart(2, "0")} delta="Check in" icon={Clock3} accent="apricot" />
        <StatChip label="Low progress" value={String(lowProgressIds.size).padStart(2, "0")} delta="Stagnant scores" icon={Bell} accent="rose" />
      </div>
      <div className="faculty-layout">
        <div className="student-table glass-widget">
          <div className="widget-heading"><div><SectionEyebrow>Cohort signal</SectionEyebrow><h3>Students to watch</h3></div><span className="demo-label">LIVE</span></div>
          {rows.map(student => (
            <button type="button" key={student.id} className={`student-row ${activeStudent?.id === student.id ? "selected" : ""}`} onClick={() => setSelectedId(student.id)}>
              <div className="avatar small">{student.initials}</div>
              <div className="student-id"><strong>{student.name}</strong><small>{student.role}</small></div>
              <div className="student-readiness"><ProgressBar value={student.color === "rose" ? 42 : student.color === "lime" ? 72 : 30} color={student.color} /><span>{student.year ? `Y${student.year}` : "—"}</span></div>
              <span className={`state-pill ${student.color}`}>{student.state}</span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
        <div className="student-detail glass-widget">
          {activeStudent ? (
            <>
              <div className="detail-profile">
                <div className="avatar large">{activeStudent.initials}</div>
                <div><div className="demo-label">STUDENT PROFILE · LIVE</div><h2>{activeStudent.name}</h2><p>{activeStudent.branch}{activeStudent.year ? ` · Year ${activeStudent.year}` : ""} · {activeStudent.role}</p></div>
              </div>
              <div className="mentor-callout">
                <div className="callout-icon"><BrainCircuit size={17} /></div>
                <div>
                  <span className="demo-label">MENTORING SIGNAL · LIVE</span>
                  <p>{stagnantItem
                    ? `${stagnantItem.skill_name} score moved from ${Math.round(stagnantItem.previous_score ?? 0)} to ${Math.round(stagnantItem.latest_score)} — stagnant or declining.`
                    : topGap
                      ? `Highest-priority gap is ${topGap.skill_name} (${Math.round(topGap.gap)} pts remaining for ${activeStudent.role}).`
                      : "Student is tracking well against their career requirements."}</p>
                  <strong>{stagnantItem ? "Suggested action: schedule a 1:1 check-in this week." : topGap ? `Suggested action: recommend ${topGap.skill_name} fundamentals.` : "Keep encouraging project evidence."}</strong>
                </div>
              </div>
              <div className="detail-metrics">
                <div><span>Readiness</span><strong>{studentGaps.length ? `${activeReadiness}%` : "—"}</strong><small className="up">{activeStudent.role}</small></div>
                <div><span>Top gap</span><strong>{topGap ? `${Math.round(topGap.gap)} pts` : "0 pts"}</strong><small>{topGap ? topGap.skill_name : "All met"}</small></div>
                <div><span>Tracked</span><strong>{studentProgress.length}</strong><small>Skills logged</small></div>
              </div>
            </>
          ) : (
            <p style={{ color: "#7f8d80", fontSize: 12 }}>Select a student from the list to inspect their live progress.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const live = useSkillTrackData();
  const [faculty, setFaculty] = useState(false);
  const [facultyProfile, setFacultyProfile] = useState<FacultyProfile | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [evidenceTab, setEvidenceTab] = useState<EvidenceTab | null>(null);

  useEffect(() => {
    if (getFacultyToken() && !facultyProfile) {
      void facultyRequest<FacultyProfile>("/api/auth/faculty/me").then(setFacultyProfile).catch(() => facultyLogout());
    }
  }, [facultyProfile]);

  function openEvidence(tab: EvidenceTab) {
    if (!live.connected) {
      toast("Sign in or click Try live demo to save real evidence.");
      setAuthOpen(true);
      return;
    }
    setEvidenceTab(tab);
  }

  async function handleTryDemo() {
    try {
      await demoStudentLogin();
      await live.refresh();
      toast("Loaded live demo student workspace (Aarav Sharma).");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not load demo account");
    }
  }

  function handleSignOut() {
    logout();
    live.clear();
    setAuthOpen(false);
    toast("Signed out. Switched back to demo preview.");
  }

  const page = useMemo(() => {
    if (faculty) return <FacultyView facultyProfile={facultyProfile} setFacultyProfile={setFacultyProfile} />;
    if (active === "Overview") return <StudentOverview setActive={setActive} live={live} openEvidence={openEvidence} onTryDemo={() => void handleTryDemo()} />;
    if (active === "My skills") return <SkillsView setActive={setActive} live={live} openEvidence={openEvidence} />;
    if (active === "Roadmap") return <RoadmapView live={live} openEvidence={openEvidence} />;
    if (active === "Career path") return <CareerView setActive={setActive} live={live} onRequireAuth={() => setAuthOpen(true)} />;
    if (active === "Profile") return <ProfileView live={live} openEvidence={openEvidence} onRequireAuth={() => setAuthOpen(true)} />;
    if (active === "Projects") return <ProjectsView live={live} openEvidence={openEvidence} />;
    if (active === "Assessments") return <AssessmentsView live={live} openEvidence={openEvidence} />;
    return <StudentOverview setActive={setActive} live={live} openEvidence={openEvidence} onTryDemo={() => void handleTryDemo()} />;
  }, [active, faculty, facultyProfile, live]);

  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={setActive} faculty={faculty} setFaculty={setFaculty} open={menuOpen} setOpen={setMenuOpen} skillCount={live.connected ? live.skills.length : demoSkills.length} connected={live.connected} />
      <main className="main-shell">
        <Topbar setOpen={setMenuOpen} faculty={faculty} active={active} onOpenAuth={() => setAuthOpen(true)} initials={faculty && facultyProfile ? getInitials(facultyProfile.name) : getInitials(live.profile?.name)} />
        <div className="page-canvas">{page}</div>
        <footer className="site-footer">
          <span><span className="live-dot" /> SkillTrack AI · Signal Glass system</span>
          <span>{live.loading ? "Syncing FastAPI data…" : faculty && facultyProfile ? `Faculty live · ${facultyProfile.name}` : live.connected ? "Live FastAPI data" : "Demo preview · FastAPI ready"}</span>
        </footer>
      </main>
      {authOpen && (
        <AuthPanel
          onClose={() => setAuthOpen(false)}
          onStudentSuccess={() => { setAuthOpen(false); setFaculty(false); void live.refresh(); }}
          onFacultySuccess={(profile) => { setFacultyProfile(profile); setAuthOpen(false); setFaculty(true); }}
          connected={live.connected}
          profileName={live.profile?.name}
          onSignOut={handleSignOut}
        />
      )}
      {evidenceTab && <AddEvidenceModal initialTab={evidenceTab} live={live} onClose={() => setEvidenceTab(null)} onSaved={() => { setEvidenceTab(null); void live.refresh(); }} />}
    </div>
  );
}
