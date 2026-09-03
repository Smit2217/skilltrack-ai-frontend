// Signal Glass: this page favors asymmetric editorial widgets, a persistent rail, and explicit demo boundaries for future FastAPI data.
import { useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Award, Bell, BookOpen, BrainCircuit, BriefcaseBusiness,
  ChevronRight, CircleCheck, Clock3, Command, Compass, Download, FileText,
  Gauge, GitBranch, GraduationCap, LayoutDashboard, LifeBuoy, Menu, MoreHorizontal,
  Network, Plus, Search, Settings2, ShieldCheck, Sparkles, Target, TrendingUp,
  UserRound, UsersRound, X, Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useSkillTrackData, type LiveGap, type LiveSkill } from "@/hooks/useSkillTrackData";
import { login, logout } from "@/lib/api";

const assets = {
  mark: "/manus-storage/skilltrack-signal-mark_3f05a2ba.png",
  orb: "/manus-storage/skilltrack-evidence-orb_4f9c6957.png",
  roadmap: "/manus-storage/skilltrack-roadmap-object_fde052a6.png",
  mentor: "/manus-storage/skilltrack-mentor-insight_db45fdd5.png",
};

const skills = [
  { name: "Python", category: "Technical", score: 82, required: 80, tone: "lime", icon: "Py" },
  { name: "Machine Learning", category: "Technical", score: 54, required: 85, tone: "apricot", icon: "ML" },
  { name: "Statistics", category: "Technical", score: 43, required: 75, tone: "apricot", icon: "Σ" },
  { name: "Git", category: "Technical", score: 76, required: 60, tone: "lime", icon: "⌘" },
  { name: "Communication", category: "Soft skill", score: 68, required: 70, tone: "blue", icon: "C" },
];

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Profile", icon: UserRound },
  { label: "My skills", icon: Activity },
  { label: "Career path", icon: Compass },
  { label: "Roadmap", icon: GitBranch },
  { label: "Projects", icon: BriefcaseBusiness },
  { label: "Assessments", icon: Gauge },
];

function Brand() {
  return (
    <div className="brand-lockup">
      <img src={assets.mark} alt="" className="brand-mark" />
      <div><strong>skilltrack</strong><span>AI</span></div>
    </div>
  );
}

function IconButton({ label, children, onClick }: { label: string; children: React.ReactNode; onClick?: () => void }) {
  return <button className="icon-btn" aria-label={label} onClick={onClick}>{children}</button>;
}

function SectionEyebrow({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return <div className="section-eyebrow"><span>{children}</span>{action}</div>;
}

function ProgressBar({ value, color = "lime" }: { value: number; color?: string }) {
  return <div className="progress-track"><div className={`progress-fill ${color}`} style={{ width: `${Math.min(value, 100)}%` }} /></div>;
}

function ReadinessDial({ readiness }: { readiness: number }) {
  return (
    <div className="readiness-dial" aria-label={`Career readiness score ${readiness} percent`}>
      <svg viewBox="0 0 120 120" className="dial-svg">
        <circle className="dial-base" cx="60" cy="60" r="48" />
        <circle className="dial-progress" cx="60" cy="60" r="48" style={{ strokeDashoffset: 301.6 - (301.6 * readiness) / 100 }} />
      </svg>
      <div className="dial-label"><strong>{readiness}</strong><span>/100</span></div>
    </div>
  );
}

function StatChip({ label, value, delta, icon: Icon, accent = "lime" }: { label: string; value: string; delta?: string; icon: React.ElementType; accent?: string }) {
  return <div className={`stat-chip ${accent}`}><div className="stat-icon"><Icon size={16} /></div><div><span>{label}</span><strong>{value}</strong>{delta && <small>{delta}</small>}</div></div>;
}

function SkillRow({ skill }: { skill: typeof skills[number] }) {
  const gap = Math.max(skill.required - skill.score, 0);
  return (
    <div className="skill-row">
      <div className="skill-badge">{skill.icon}</div>
      <div className="skill-copy"><div><strong>{skill.name}</strong><small>{skill.category}</small></div><div className="skill-numbers"><b>{skill.score}</b><span>/ {skill.required}</span></div><ProgressBar value={skill.score} color={skill.tone === "apricot" ? "apricot" : skill.tone === "blue" ? "blue" : "lime"} /></div>
      <div className={`gap-pill ${gap === 0 ? "good" : gap > 25 ? "high" : "watch"}`}>{gap === 0 ? "Good" : `Gap ${gap}`}</div>
    </div>
  );
}

function Sidebar({ active, setActive, faculty, setFaculty, open, setOpen }: { active: string; setActive: (x: string) => void; faculty: boolean; setFaculty: (x: boolean) => void; open: boolean; setOpen: (x: boolean) => void }) {
  return <aside className={`sidebar ${open ? "open" : ""}`}>
    <div className="sidebar-top"><Brand /><IconButton label="Close menu" onClick={() => setOpen(false)}><X size={18} /></IconButton></div>
    <div className="workspace-switcher"><div className="workspace-dot">S</div><div><span>Workspace</span><strong>{faculty ? "Faculty lens" : "Student view"}</strong></div><ChevronRight size={15} /></div>
    <nav className="main-nav" aria-label="Main navigation">
      <small className="nav-label">Workspace</small>
      {navItems.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${active === label ? "active" : ""}`} onClick={() => { setActive(label); setOpen(false); }}><Icon size={17} /><span>{label}</span>{label === "My skills" && <i>5</i>}</button>)}
      <small className="nav-label secondary">Mentor layer</small>
      <button className={`nav-item ${faculty ? "active" : ""}`} onClick={() => { setFaculty(!faculty); setActive("Overview"); setOpen(false); }}><UsersRound size={17} /><span>Faculty view</span><span className="beta-tag">BETA</span></button>
    </nav>
    <div className="sidebar-bottom"><div className="signal-card"><div className="signal-card-top"><span className="live-dot" /> <span>Signal sync</span><MoreHorizontal size={15} /></div><strong>Evidence is current</strong><small>Last synced 4 min ago</small><ProgressBar value={88} color="lime" /></div><button className="nav-item"><Settings2 size={17} /><span>Settings</span></button><button className="nav-item"><LifeBuoy size={17} /><span>Help center</span></button></div>
  </aside>;
}

function AuthPanel({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { await login(email, password); toast("Connected to your SkillTrack workspace."); onSuccess(); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not sign in"); }
    finally { setBusy(false); }
  }
  return <div className="auth-backdrop" role="presentation" onMouseDown={onClose}><form className="auth-panel" onSubmit={submit} onMouseDown={event => event.stopPropagation()}><button type="button" className="auth-close" aria-label="Close sign in" onClick={onClose}><X size={16} /></button><div className="auth-brand"><img src={assets.mark} alt="" /><span>skilltrack AI</span></div><div className="demo-label">FASTAPI SESSION</div><h2>Connect your workspace</h2><p>Sign in with a student account to replace demo widgets with your live evidence signal.</p><label>Email<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@college.edu" required /></label><label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="••••••••" required /></label>{error && <div className="auth-error">{error}</div>}<button className="button primary full" disabled={busy}>{busy ? "Connecting…" : "Sign in to SkillTrack"}</button><small className="auth-footnote">Registration and password recovery can be added to the same auth boundary.</small></form></div>;
}

function Topbar({ setOpen, faculty, onOpenAuth }: { setOpen: (x: boolean) => void; faculty: boolean; onOpenAuth: () => void }) {
  return <header className="topbar"><div className="topbar-brand"><img src={assets.mark} alt="" /><strong>skilltrack</strong><span>AI</span></div><button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button><div className="crumb"><span>{faculty ? "Faculty lens" : "Student workspace"}</span><ChevronRight size={14} /><strong>{faculty ? "Mentoring pulse" : "Overview"}</strong></div><div className="topbar-actions"><button className="search-box"><Search size={16} /><span>Search anything</span><kbd><Command size={11} /> K</kbd></button><IconButton label="Notifications" onClick={() => toast("No new notifications — you're all caught up.")}><Bell size={18} /></IconButton><button className="avatar" aria-label="Open account connection" onClick={onOpenAuth}>RS<span className="status-dot" /></button></div></header>;
}

function StudentOverview({ setActive, live }: { setActive: (x: string) => void; live: ReturnType<typeof useSkillTrackData> }) {
  const displaySkills = live.skills.length ? live.skills.map((item: LiveSkill) => ({ name: item.skill_name ?? `Skill ${item.skill_id}`, category: item.category ?? "Technical", score: Math.round(item.current_score), required: Math.max(Math.round(item.current_score), 70), tone: item.current_score >= 70 ? "lime" : "apricot", icon: (item.skill_name ?? "SK").slice(0, 2) })) : skills;
  const displayGaps = live.gaps.length ? live.gaps : [];
  const readiness = displayGaps.length ? Math.round(displayGaps.reduce((sum: number, gap: LiveGap) => sum + Math.min(gap.current_score / Math.max(gap.required_score, 1), 1), 0) / displayGaps.length * 100) : 72;
  return <>
    <section className="welcome-row"><div><div className="eyebrow-live"><span className="live-dot" /> Wednesday, 18 September 2024</div><h1>Good morning, {live.profile?.name?.split(" ")[0] ?? "Rahul"}<span className="period">.</span></h1><p>Your evidence is building a stronger signal. Here is the clearest next move.</p></div><button className="button primary" onClick={() => toast("New evidence flow opened — connect your backend to save it.")}><Plus size={16} /> Add evidence</button></section>
    <section className="hero-grid">
      <div className="readiness-card glass-widget"><div className="widget-heading"><SectionEyebrow>Career readiness</SectionEyebrow><button className="quiet-button" onClick={() => setActive("Career path")}>View career path <ArrowUpRight size={14} /></button></div><div className="readiness-main"><ReadinessDial readiness={readiness} /><div className="readiness-copy"><span className="metric-kicker">Target role</span><h2>{live.profile?.career_goal ?? "AI / ML Engineer"}</h2><p>You're <strong>12 points</strong> from your next readiness milestone.</p><div className="milestone"><div><span>Next milestone</span><strong>80 / 100</strong></div><ProgressBar value={72 / 80 * 100} color="lime" /></div></div></div><div className="readiness-footer"><div><CircleCheck size={15} /><span>4 skills on target</span></div><div><TrendingUp size={15} /><span>+8 this month</span></div><div><Target size={15} /><span>3 priority gaps</span></div></div></div>
      <div className="orb-card glass-widget"><div className="orb-copy"><span className="metric-kicker">Evidence graph</span><strong>5 inputs</strong><p>Projects, assessments and credentials all feed your signal.</p><button className="text-button" onClick={() => setActive("Profile")}>Inspect evidence <ArrowUpRight size={14} /></button></div><div className="signal-node-stack"><span><b>01</b> evidence</span><span><b>02</b> skill signal</span><span><b>03</b> readiness</span></div><img src={assets.orb} alt="Abstract evidence graph" /></div>
    </section>
    <section className="stat-grid"><StatChip label="Skills tracked" value="05" delta="+2 this month" icon={Activity} /><StatChip label="Evidence items" value="12" delta="3 need review" icon={ShieldCheck} accent="blue" /><StatChip label="Roadmap progress" value="38%" delta="Next: ML fundamentals" icon={GitBranch} accent="apricot" /><StatChip label="Learning streak" value="09 days" delta="Best: 14 days" icon={Zap} accent="ink" /></section>
    <section className="content-grid">
      <div className="skills-card glass-widget"><div className="widget-heading"><div><SectionEyebrow>Signal health</SectionEyebrow><h3>Skill overview</h3></div><button className="quiet-button" onClick={() => setActive("My skills")}>See all skills <ArrowUpRight size={14} /></button></div><div className="skill-list">{displaySkills.slice(0, 4).map(skill => <SkillRow key={skill.name} skill={skill} />)}</div></div>
      <div className="gap-card glass-widget"><div className="widget-heading"><div><SectionEyebrow>Close the next gap</SectionEyebrow><h3>Priority gaps</h3></div><span className="count-badge">03</span></div><div className="gap-stack"><div className="gap-item"><div className="gap-line"><span className="priority-dot high" /><strong>Machine Learning</strong><b>31 pts</b></div><small>Required score 85 · current 54</small><ProgressBar value={64} color="apricot" /></div><div className="gap-item"><div className="gap-line"><span className="priority-dot high" /><strong>Statistics</strong><b>32 pts</b></div><small>Required score 75 · current 43</small><ProgressBar value={57} color="apricot" /></div><div className="gap-item"><div className="gap-line"><span className="priority-dot medium" /><strong>Communication</strong><b>02 pts</b></div><small>Required score 70 · current 68</small><ProgressBar value={97} color="blue" /></div></div><button className="button outline full" onClick={() => setActive("My skills")}>Open gap analysis <ChevronRight size={16} /></button></div>
    </section>
    <section className="bottom-grid"><div className="roadmap-card glass-widget"><div className="widget-heading"><div><SectionEyebrow>Route to ready</SectionEyebrow><h3>Current roadmap</h3></div><button className="quiet-button" onClick={() => setActive("Roadmap")}>Open roadmap <ArrowUpRight size={14} /></button></div><div className="roadmap-body"><div className="route-line"><span className="route-progress" /></div><div className="roadmap-steps"><div className="road-step complete"><span className="step-marker"><CircleCheck size={13} /></span><div><strong>Python fluency</strong><small>Completed · 12 Sep</small></div></div><div className="road-step current"><span className="step-marker"><span /></span><div><strong>Statistics fundamentals</strong><small>In progress · 64%</small></div><span className="step-score">64%</span></div><div className="road-step locked"><span className="step-marker"><span /></span><div><strong>ML fundamentals</strong><small>Unlocks after current stage</small></div><span className="lock-label">Locked</span></div></div></div></div><div className="activity-card glass-widget"><div className="widget-heading"><div><SectionEyebrow>Evidence log</SectionEyebrow><h3>Recent activity</h3></div><IconButton label="More activity"><MoreHorizontal size={17} /></IconButton></div><div className="activity-list"><div className="activity-item"><div className="activity-icon green"><ShieldCheck size={15} /></div><div><strong>Project verified</strong><small>Face recognition attendance · 2h ago</small></div></div><div className="activity-item"><div className="activity-icon blue"><Gauge size={15} /></div><div><strong>Assessment completed</strong><small>Python · scored 82 / 100</small></div></div><div className="activity-item"><div className="activity-icon apricot"><Award size={15} /></div><div><strong>Certificate added</strong><small>Google Cloud Essentials · 1d ago</small></div></div></div></div></section>
  </>;
}

function SkillsView({ setActive, live }: { setActive: (x: string) => void; live: ReturnType<typeof useSkillTrackData> }) {
  const displaySkills = live.skills.length ? live.skills.map((item: LiveSkill) => ({ name: item.skill_name ?? `Skill ${item.skill_id}`, category: item.category ?? "Technical", score: Math.round(item.current_score), required: Math.max(Math.round(item.current_score), 70), tone: item.current_score >= 70 ? "lime" : "apricot", icon: (item.skill_name ?? "SK").slice(0, 2) })) : skills;
  return <section className="page-section"><div className="page-intro"><div><div className="eyebrow-live"><span className="live-dot" /> Evidence-backed profile</div><h1>Your skill signal</h1><p>See how current ability maps against the role you want next.</p></div><button className="button primary" onClick={() => toast("Assessment flow opened — connect POST /api/student/assessments.")}><Gauge size={16} /> Take assessment</button></div><div className="filter-row"><button className="filter active">All skills <span>5</span></button><button className="filter">Technical <span>4</span></button><button className="filter">Soft skills <span>1</span></button><button className="filter">Professional <span>0</span></button></div><div className="skills-detail-grid"><div className="glass-widget large"><div className="widget-heading"><div><SectionEyebrow>Current vs. required</SectionEyebrow><h3>Every score has context</h3></div><span className="demo-label">DEMO DATA</span></div>{displaySkills.map(skill => <SkillRow key={skill.name} skill={skill} />)}</div><div className="glass-widget insight-panel"><div className="insight-art"><img src={assets.mentor} alt="Abstract mentoring insight" /></div><div className="demo-label">AI MENTORING · MOCK</div><h3>A clearer next move</h3><p>Statistics is the highest-leverage gap for your AI / ML Engineer goal. Build the base before adding more advanced courses.</p><button className="button outline" onClick={() => setActive("Roadmap")}>See recommended path <ArrowUpRight size={15} /></button></div></div></section>;
}

function RoadmapView() {
  const [selected, setSelected] = useState(1);
  const stages = ["Python", "Statistics", "Machine Learning", "Deep Learning", "ML Project", "Deployment", "Career ready"];
  return <section className="page-section"><div className="page-intro"><div><div className="eyebrow-live"><span className="live-dot" /> Personalized route</div><h1>Build toward ready</h1><p>A rule-based path for your AI / ML Engineer goal. AI recommendations will plug in later.</p></div><button className="button primary" onClick={() => toast("Roadmap checkpoint saved to your local demo state.")}><CircleCheck size={16} /> Mark progress</button></div><div className="roadmap-hero glass-widget"><div className="roadmap-hero-copy"><SectionEyebrow>Current roadmap <span className="demo-label">RULE-BASED</span></SectionEyebrow><h2>From foundations<br /><em>to momentum.</em></h2><p>One focused stage at a time. Your next unlock is built around the biggest career signal gap.</p><div className="roadmap-progress"><div><span>Overall progress</span><strong>38%</strong></div><ProgressBar value={38} color="lime" /></div></div><img src={assets.roadmap} alt="3D roadmap object" /></div><div className="stage-card glass-widget"><div className="stage-track">{stages.map((stage, index) => <button key={stage} className={`stage-node ${index < 1 ? "done" : index === selected ? "current" : "locked"}`} onClick={() => setSelected(index)}><span>{index < 1 ? <CircleCheck size={13} /> : index + 1}</span><strong>{stage}</strong><small>{index < 1 ? "Complete" : index === selected ? "In progress" : "Locked"}</small></button>)}</div><div className="stage-detail"><div><span className="metric-kicker">Stage {selected + 1} of 7</span><h3>{stages[selected]} fundamentals</h3><p>{selected === 1 ? "Close the statistics gap with short, applied practice sessions." : "This stage will unlock as you build evidence for the prior milestone."}</p></div><div className="activity-cards"><div><BookOpen size={15} /><span>Learning activity</span><strong>{selected === 1 ? "Probability in practice" : "Coming next"}</strong></div><div><FileText size={15} /><span>Evidence to add</span><strong>{selected === 1 ? "1 assessment" : "Locked"}</strong></div></div></div></div></section>;
}

function CareerView({ setActive, live }: { setActive: (x: string) => void; live: ReturnType<typeof useSkillTrackData> }) {
  const careers = ["AI / ML Engineer", "Software Developer", "Data Scientist", "Cybersecurity Engineer", "Cloud Engineer"];
  const [career, setCareer] = useState(careers[0]);
  const selectedCareer = live.profile?.career_goal?.replace("AI/ML", "AI / ML") ?? career;
  return <section className="page-section"><div className="page-intro"><div><div className="eyebrow-live"><span className="live-dot" /> Career compass</div><h1>Choose your next signal</h1><p>See the difference between where you are and where your target role asks you to be.</p></div><button className="button primary" onClick={() => setActive("Roadmap")}><GitBranch size={16} /> Generate roadmap</button></div><div className="career-layout"><div className="career-list glass-widget"><SectionEyebrow>Target roles</SectionEyebrow>{careers.map((item, index) => <button className={`career-option ${selectedCareer === item ? "selected" : ""}`} key={item} onClick={() => setCareer(item)}><span className="career-index">0{index + 1}</span><strong>{item}</strong><ChevronRight size={16} /></button>)}</div><div className="career-detail glass-widget"><div className="detail-top"><div><div className="demo-label">ACTIVE CAREER GOAL</div><h2>{selectedCareer}</h2><p>Design, train and ship intelligent systems that learn from data.</p></div><div className="mini-score"><strong>72%</strong><span>readiness</span></div></div><div className="career-rule"><span>Current signal</span><ProgressBar value={72} color="lime" /><span>Required signal</span><ProgressBar value={88} color="blue" /></div><div className="required-grid"><div><span className="metric-kicker">Required skills</span><ul><li><CircleCheck size={15} /> Python <b>80</b></li><li><AlertIcon /> Machine Learning <b>85</b></li><li><AlertIcon /> Statistics <b>75</b></li><li><CircleCheck size={15} /> Git <b>60</b></li></ul></div><div className="career-note"><Sparkles size={16} /><strong>Focus insight</strong><p>Two gaps account for 63% of your readiness distance. Start there to move faster.</p></div></div></div></div></section>;
}

function AlertIcon() { return <span className="tiny-alert">!</span>; }

function FacultyView() {
  const [selected, setSelected] = useState("Rahul Sharma");
  const facultyStudents = [{ name: "Rahul Sharma", initials: "RS", role: "AI / ML Engineer", readiness: 72, state: "On track", color: "lime" }, { name: "Ananya Desai", initials: "AD", role: "Data Scientist", readiness: 64, state: "Monitor", color: "apricot" }, { name: "Karan Mehta", initials: "KM", role: "Software Developer", readiness: 41, state: "Attention", color: "rose" }];
  return <section className="page-section"><div className="page-intro"><div><div className="eyebrow-live"><span className="live-dot" /> Faculty lens · 24 students</div><h1>Mentoring pulse</h1><p>Find the next student who needs a sharper signal, not more noise.</p></div><button className="button outline" onClick={() => toast("Export queued — connect faculty analytics endpoint.")}><Download size={16} /> Export snapshot</button></div><div className="faculty-stats"><StatChip label="Total students" value="24" delta="+3 this week" icon={UsersRound} /><StatChip label="On track" value="16" delta="67% of cohort" icon={CircleCheck} /><StatChip label="Needs monitoring" value="05" delta="-2 this week" icon={Clock3} accent="apricot" /><StatChip label="Requires attention" value="03" delta="Act this week" icon={Bell} accent="rose" /></div><div className="faculty-layout"><div className="student-table glass-widget"><div className="widget-heading"><div><SectionEyebrow>Cohort signal</SectionEyebrow><h3>Students to watch</h3></div><button className="quiet-button">Filter <ChevronRight size={14} /></button></div>{facultyStudents.map(student => <button key={student.name} className={`student-row ${selected === student.name ? "selected" : ""}`} onClick={() => setSelected(student.name)}><div className="avatar small">{student.initials}</div><div className="student-id"><strong>{student.name}</strong><small>{student.role}</small></div><div className="student-readiness"><ProgressBar value={student.readiness} color={student.color === "apricot" ? "apricot" : student.color === "rose" ? "rose" : "lime"} /><span>{student.readiness}%</span></div><span className={`state-pill ${student.color}`}>{student.state}</span><ChevronRight size={16} /></button>)}<button className="button outline full">View all 24 students <ArrowUpRight size={15} /></button></div><div className="student-detail glass-widget"><div className="detail-profile"><div className="avatar large">{facultyStudents.find(s => s.name === selected)?.initials}</div><div><div className="demo-label">STUDENT PROFILE · DEMO DATA</div><h2>{selected}</h2><p>Computer Science · 3rd year · AI / ML Engineer</p></div><IconButton label="More student actions"><MoreHorizontal size={17} /></IconButton></div><div className="mentor-callout"><div className="callout-icon"><BrainCircuit size={17} /></div><div><span className="demo-label">AI MENTORING INSIGHT · MOCK</span><p>Machine Learning progress has remained below 50% across the last three assessments.</p><strong>Suggested action: ML fundamentals workshop + 1:1 mentoring.</strong></div></div><div className="detail-metrics"><div><span>Readiness</span><strong>72%</strong><small className="up">+8 this month</small></div><div><span>Top gap</span><strong>31 pts</strong><small>Machine Learning</small></div><div><span>Last active</span><strong>2h ago</strong><small>Project verified</small></div></div></div></div></section>;
}

function PlaceholderView({ active, setActive }: { active: string; setActive: (x: string) => void }) {
  const configs: Record<string, { icon: React.ElementType; title: string; body: string }> = { Profile: { icon: UserRound, title: "Your evidence profile", body: "Connect projects, certifications, interests and achievements in one credible profile." }, Projects: { icon: BriefcaseBusiness, title: "Project evidence", body: "Add projects now. The future AI layer will analyze descriptions and extract skill signals." }, Assessments: { icon: Gauge, title: "Assessments", body: "Track scores, weak areas and assessment history against your career goal." } };
  const config = configs[active] ?? configs.Profile; const Icon = config.icon;
  return <section className="empty-state page-section"><div className="empty-icon"><Icon size={26} /></div><div className="eyebrow-live"><span className="live-dot" /> Prepared for backend integration</div><h1>{config.title}</h1><p>{config.body}</p><button className="button primary" onClick={() => { toast(`${active} flow is ready for FastAPI wiring.`); setActive("Overview"); }}><Plus size={16} /> Add first item</button><span className="demo-label">UI SHELL · CONNECT API TO ENABLE SAVING</span></section>;
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const live = useSkillTrackData();
  const [faculty, setFaculty] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const page = useMemo(() => { if (faculty) return <FacultyView />; if (active === "Overview") return <StudentOverview setActive={setActive} live={live} />; if (active === "My skills") return <SkillsView setActive={setActive} live={live} />; if (active === "Roadmap") return <RoadmapView />; if (active === "Career path") return <CareerView setActive={setActive} live={live} />; return <PlaceholderView active={active} setActive={setActive} />; }, [active, faculty]);
  return <div className="app-shell"><Sidebar active={active} setActive={setActive} faculty={faculty} setFaculty={setFaculty} open={menuOpen} setOpen={setMenuOpen} /><main className="main-shell"><Topbar setOpen={setMenuOpen} faculty={faculty} onOpenAuth={() => setAuthOpen(true)} /><div className="page-canvas">{page}</div><footer className="site-footer"><span><span className="live-dot" /> SkillTrack AI · Signal Glass system</span><span>{live.loading ? "Syncing FastAPI data…" : live.connected ? "Live FastAPI data" : "Demo layer · FastAPI ready"}</span></footer></main>{authOpen && <AuthPanel onClose={() => setAuthOpen(false)} onSuccess={() => { setAuthOpen(false); void live.refresh(); }} />}</div>;
}
