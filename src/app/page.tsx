"use client";

import { useState, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";

/* ─── Types ─────────────────────────────────────────────────────────────── */

interface Personal {
  name: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
}

interface EducationEntry {
  school: string;
  degree: string;
  year: string;
  summary: string;
}

interface ExperienceEntry {
  company: string;
  role: string;
  years: string;
  summary: string;
}

interface ProjectEntry {
  name: string;
  description: string;
}

/* ─── Step Config ────────────────────────────────────────────────────────── */

const STEPS = ["Info", "Skills", "Education", "Experience", "Projects", "Export"];

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */

export default function Home() {
  const [step, setStep] = useState(0);
  const resumeRef = useRef<HTMLDivElement>(null);

  const [personal, setPersonal] = useState<Personal>({
    name: "", email: "", phone: "", location: "", summary: "",
  });

  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  const [education, setEducation] = useState<EducationEntry[]>([]);
  const [eduInput, setEduInput] = useState<EducationEntry>({ school: "", degree: "", year: "", summary: "" });

  const [experience, setExperience] = useState<ExperienceEntry[]>([]);
  const [expInput, setExpInput] = useState<ExperienceEntry>({ company: "", role: "", years: "", summary: "" });

  const [projects, setProjects] = useState<ProjectEntry[]>([]);
  const [projInput, setProjInput] = useState<ProjectEntry>({ name: "", description: "" });

  /* ─── Add handlers ─────────────────────────────────────────────────────── */

  const addSkill = () => {
    if (!skillInput.trim()) return;
    setSkills([...skills, skillInput.trim()]);
    setSkillInput("");
  };

  const addEducation = () => {
    if (!eduInput.school.trim()) return;
    setEducation([...education, eduInput]);
    setEduInput({ school: "", degree: "", year: "", summary: "" });
  };

  const addExperience = () => {
    if (!expInput.company.trim()) return;
    setExperience([...experience, expInput]);
    setExpInput({ company: "", role: "", years: "", summary: "" });
  };

  const addProject = () => {
    if (!projInput.name.trim()) return;
    setProjects([...projects, projInput]);
    setProjInput({ name: "", description: "" });
  };

  /* ─── Delete handlers ──────────────────────────────────────────────────── */

  const deleteSkill = (i: number) => setSkills(skills.filter((_, idx) => idx !== i));
  const deleteEducation = (i: number) => setEducation(education.filter((_, idx) => idx !== i));
  const deleteExperience = (i: number) => setExperience(experience.filter((_, idx) => idx !== i));
  const deleteProject = (i: number) => setProjects(projects.filter((_, idx) => idx !== i));

  /* ─── Firebase save ────────────────────────────────────────────────────── */

   const saveResume = async () => {
  console.log("Button clicked");
  console.log("DB instance:", db);
  console.log("Data being saved:", { personal, skills, education, experience, projects });
  
  try {
    console.log("Attempting to save...");
    const docRef = await addDoc(collection(db, "resumes"), {
      personal, skills, education, experience, projects,
      createdAt: new Date(),
    });
    console.log("Saved! ID:", docRef.id);
    alert("Saved successfully 🚀 ID: " + docRef.id);
  } catch (err) {
    console.error("Firebase error:", err);
    alert("Save failed ❌ " + err);
  }
};

  /* ─── PDF download ─────────────────────────────────────────────────────── */

  const downloadPDF = async () => {
    if (!resumeRef.current) return;
    const canvas = await html2canvas(resumeRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${personal.name || "resume"}.pdf`);
  };

  /* ─── Navigation ───────────────────────────────────────────────────────── */

  const navigate = (dir: number) =>
    setStep((s) => Math.max(0, Math.min(STEPS.length - 1, s + dir)));

  /* ─── Step button style helper (avoids shorthand/longhand conflict) ────── */

  const stepBtnStyle = (i: number): React.CSSProperties => {
    const base = S.stepBtn;
    if (i === step) return { ...base, background: INDIGO, color: "#fff", borderWidth: 1, borderStyle: "solid", borderColor: INDIGO };
    if (i < step)   return { ...base, background: "#ECFDF5", color: "#059669", borderWidth: 1, borderStyle: "solid", borderColor: "#A7F3D0" };
    return base;
  };

  /* ════════════════════════════════════════════════════════════════════════
     RENDER
  ════════════════════════════════════════════════════════════════════════ */

  return (
    <div style={S.page}>
      <div style={S.card}>

        {/* ── SIDEBAR ──────────────────────────────────────────────────── */}
        <aside style={S.sidebar}>

          {/* Header */}
          <div style={S.sideHeader}>
            <span style={S.logo}>✦ ResumeKit</span>

            {/* Step bar */}
            <div style={S.stepBar}>
              {STEPS.map((label, i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  style={stepBtnStyle(i)}
                  title={label}
                >
                  {i < step ? "✓" : i + 1}
                </button>
              ))}
            </div>

            <p style={S.stepLabel}>{STEPS[step]}</p>
          </div>

          {/* Body */}
          <div style={S.sideBody}>

            {/* STEP 0 — Personal Info */}
            {step === 0 && (
              <div style={S.fieldGroup}>
                <Field label="Full name">
                  <input style={S.input} placeholder="Jane Smith"
                    value={personal.name}
                    onChange={(e) => setPersonal({ ...personal, name: e.target.value })} />
                </Field>
                <Field label="Email">
                  <input style={S.input} placeholder="jane@email.com"
                    value={personal.email}
                    onChange={(e) => setPersonal({ ...personal, email: e.target.value })} />
                </Field>
                <Field label="Phone">
                  <input style={S.input} placeholder="+1 555 000 0000"
                    value={personal.phone}
                    onChange={(e) => setPersonal({ ...personal, phone: e.target.value })} />
                </Field>
                <Field label="Location">
                  <input style={S.input} placeholder="New York, NY"
                    value={personal.location}
                    onChange={(e) => setPersonal({ ...personal, location: e.target.value })} />
                </Field>
                <Field label="Summary">
                  <textarea style={{ ...S.input, ...S.textarea }}
                    placeholder="A brief professional summary…"
                    value={personal.summary}
                    onChange={(e) => setPersonal({ ...personal, summary: e.target.value })} />
                </Field>
              </div>
            )}

            {/* STEP 1 — Skills */}
            {step === 1 && (
              <div style={S.fieldGroup}>
                <Field label="Add a skill">
                  <div style={S.inputRow}>
                    <input style={{ ...S.input, flex: 1 }}
                      placeholder="e.g. React, Python…"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") addSkill(); }} />
                    <button style={S.addBtn} onClick={addSkill}>+ Add</button>
                  </div>
                </Field>
                <div style={S.chipWrap}>
                  {skills.map((sk, i) => (
                    <div key={i} style={S.chip}>
                      {sk}
                      <button style={S.chipDel} onClick={() => deleteSkill(i)}>×</button>
                    </div>
                  ))}
                  {skills.length === 0 && <p style={S.hint}>No skills added yet.</p>}
                </div>
              </div>
            )}

            {/* STEP 2 — Education */}
            {step === 2 && (
              <div style={S.fieldGroup}>
                <Field label="School">
                  <input style={S.input} placeholder="MIT"
                    value={eduInput.school}
                    onChange={(e) => setEduInput({ ...eduInput, school: e.target.value })} />
                </Field>
                <Field label="Degree">
                  <input style={S.input} placeholder="B.Sc. Computer Science"
                    value={eduInput.degree}
                    onChange={(e) => setEduInput({ ...eduInput, degree: e.target.value })} />
                </Field>
                <Field label="Year">
                  <input style={S.input} placeholder="2018 – 2022"
                    value={eduInput.year}
                    onChange={(e) => setEduInput({ ...eduInput, year: e.target.value })} />
                </Field>
                <Field label="Summary">
                  <textarea style={{ ...S.input, ...S.textarea }}
                    placeholder="Relevant coursework, achievements, GPA…"
                    value={eduInput.summary}
                    onChange={(e) => setEduInput({ ...eduInput, summary: e.target.value })} />
                </Field>
                <button style={S.addFullBtn} onClick={addEducation}>+ Add education</button>
                {education.map((e, i) => (
                  <EntryCard key={i} title={e.school} sub={`${e.degree} · ${e.year}`}
                    desc={e.summary} onDelete={() => deleteEducation(i)} />
                ))}
              </div>
            )}

            {/* STEP 3 — Experience */}
            {step === 3 && (
              <div style={S.fieldGroup}>
                <Field label="Company">
                  <input style={S.input} placeholder="Acme Corp"
                    value={expInput.company}
                    onChange={(e) => setExpInput({ ...expInput, company: e.target.value })} />
                </Field>
                <Field label="Role">
                  <input style={S.input} placeholder="Software Engineer"
                    value={expInput.role}
                    onChange={(e) => setExpInput({ ...expInput, role: e.target.value })} />
                </Field>
                <Field label="Years">
                  <input style={S.input} placeholder="2020 – Present"
                    value={expInput.years}
                    onChange={(e) => setExpInput({ ...expInput, years: e.target.value })} />
                </Field>
                <Field label="Summary">
                  <textarea style={{ ...S.input, ...S.textarea }}
                    placeholder="Key achievements and responsibilities…"
                    value={expInput.summary}
                    onChange={(e) => setExpInput({ ...expInput, summary: e.target.value })} />
                </Field>
                <button style={S.addFullBtn} onClick={addExperience}>+ Add experience</button>
                {experience.map((e, i) => (
                  <EntryCard key={i} title={`${e.company} — ${e.role}`} sub={e.years}
                    desc={e.summary} onDelete={() => deleteExperience(i)} />
                ))}
              </div>
            )}

            {/* STEP 4 — Projects */}
            {step === 4 && (
              <div style={S.fieldGroup}>
                <Field label="Project name">
                  <input style={S.input} placeholder="Portfolio website"
                    value={projInput.name}
                    onChange={(e) => setProjInput({ ...projInput, name: e.target.value })} />
                </Field>
                <Field label="Description">
                  <textarea style={{ ...S.input, ...S.textarea }}
                    placeholder="What you built and the impact…"
                    value={projInput.description}
                    onChange={(e) => setProjInput({ ...projInput, description: e.target.value })} />
                </Field>
                <button style={S.addFullBtn} onClick={addProject}>+ Add project</button>
                {projects.map((p, i) => (
                  <EntryCard key={i} title={p.name} sub={p.description}
                    onDelete={() => deleteProject(i)} />
                ))}
              </div>
            )}

            {/* STEP 5 — Export */}
            {step === 5 && (
              <div style={S.fieldGroup}>
                <p style={S.exportHint}>
                  Your resume is ready. Download as PDF or save to the cloud.
                </p>
                <button style={S.exportBtn} onClick={downloadPDF}>
                  ↓ Download PDF
                </button>
                <button style={{ ...S.exportBtn, ...S.exportBtnSecondary }} onClick={saveResume}>
                  ☁ Save to Firebase
                </button>
              </div>
            )}
          </div>

          {/* Footer nav */}
          <div style={S.sideFooter}>
            {step > 0 && (
              <button style={S.navBtn} onClick={() => navigate(-1)}>← Back</button>
            )}
            {step < STEPS.length - 1 && (
              <button style={{ ...S.navBtn, ...S.navBtnPrimary }} onClick={() => navigate(1)}>
                Next →
              </button>
            )}
          </div>
        </aside>

        {/* ── PREVIEW ──────────────────────────────────────────────────── */}
        <div style={S.previewWrap}>
          <div style={S.previewInner} ref={resumeRef}>

            {/* Name & contact */}
            <div style={S.cvName}>{personal.name || <span style={S.cvPlaceholder}>Your Name</span>}</div>
            {(personal.email || personal.phone || personal.location) && (
              <div style={S.cvMeta}>
                {personal.email && <span>{personal.email}</span>}
                {personal.phone && <span>{personal.phone}</span>}
                {personal.location && <span>{personal.location}</span>}
              </div>
            )}
            <div style={S.cvRule} />

            {/* Summary */}
            {personal.summary && (
              <>
                <CvSection title="Summary">
                  <p style={S.cvBody}>{personal.summary}</p>
                </CvSection>
                <div style={S.cvSectionDivider} />
              </>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <>
                <CvSection title="Skills">
                  <div style={S.cvSkillWrap}>
                    {skills.map((sk, i) => <span key={i} style={S.cvSkill}>{sk}</span>)}
                  </div>
                </CvSection>
                <div style={S.cvSectionDivider} />
              </>
            )}

            {/* Education */}
            {education.length > 0 && (
              <>
                <CvSection title="Education">
                  {education.map((e, i) => (
                    <div key={i} style={S.cvEntry}>
                      <div style={S.cvEntryTitle}>{e.school}</div>
                      <div style={S.cvEntrySub}>{e.degree}{e.year ? ` · ${e.year}` : ""}</div>
                      {e.summary && <p style={S.cvBody}>{e.summary}</p>}
                    </div>
                  ))}
                </CvSection>
                <div style={S.cvSectionDivider} />
              </>
            )}

            {/* Experience */}
            {experience.length > 0 && (
              <>
                <CvSection title="Experience">
                  {experience.map((e, i) => (
                    <div key={i} style={S.cvEntry}>
                      <div style={S.cvEntryTitle}>{e.company}</div>
                      <div style={S.cvEntrySub}>{e.role}{e.years ? ` · ${e.years}` : ""}</div>
                      {e.summary && <p style={S.cvBody}>{e.summary}</p>}
                    </div>
                  ))}
                </CvSection>
                <div style={S.cvSectionDivider} />
              </>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <>
                <CvSection title="Projects">
                  {projects.map((p, i) => (
                    <div key={i} style={S.cvEntry}>
                      <div style={S.cvEntryTitle}>{p.name}</div>
                      <p style={S.cvBody}>{p.description}</p>
                    </div>
                  ))}
                </CvSection>
                <div style={S.cvSectionDivider} />
              </>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════════
   SUB-COMPONENTS
════════════════════════════════════════════════════════════════════════════ */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={S.fieldLabel}>{label}</label>
      {children}
    </div>
  );
}

function EntryCard({
  title, sub, desc, onDelete,
}: {
  title: string; sub?: string; desc?: string; onDelete: () => void;
}) {
  return (
    <div style={S.entryCard}>
      <div style={{ flex: 1 }}>
        <div style={S.entryTitle}>{title}</div>
        {sub && <div style={S.entrySub}>{sub}</div>}
        {desc && <div style={S.entryDesc}>{desc}</div>}
      </div>
      <button style={S.entryDel} onClick={onDelete}>×</button>
    </div>
  );
}

function CvSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={S.cvSection}>
      <div style={S.cvSectionHead}>{title}</div>
      {children}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════════
   STYLES
════════════════════════════════════════════════════════════════════════════ */

const INDIGO = "#4F46E5";
const INDIGO_DARK = "#3730A3";

const S: Record<string, React.CSSProperties> = {
  /* Layout */
  page: {
    minHeight: "100vh",
    background: "#F5F4F0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px 16px",
    fontFamily: "'DM Sans', 'Helvetica Neue', Arial, sans-serif",
  },
  card: {
    display: "flex",
    width: "100%",
    maxWidth: 980,
    minHeight: 680,
    background: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 4px 40px rgba(0,0,0,0.10)",
  },

  /* Sidebar */
  sidebar: {
    width: 320,
    minWidth: 320,
    background: "#FAFAF8",
    borderRight: "1px solid #E8E6E1",
    display: "flex",
    flexDirection: "column",
  },
  sideHeader: {
    padding: "24px 24px 16px",
    borderBottom: "1px solid #E8E6E1",
  },
  logo: {
    fontSize: 15,
    fontWeight: 700,
    letterSpacing: "-0.02em",
    color: INDIGO,
  },
  stepBar: {
    display: "flex",
    gap: 5,
    marginTop: 16,
  },
  /* Base step button — NO shorthand `border` here; use separate properties */
  stepBtn: {
    flex: 1,
    padding: "7px 0",
    fontSize: 12,
    fontWeight: 500,
    textAlign: "center",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0DDD7",
    borderRadius: 8,
    background: "#fff",
    color: "#9B9891",
    cursor: "pointer",
    transition: "all 0.15s",
    fontFamily: "inherit",
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: 600,
    textTransform: "uppercase" as const,
    letterSpacing: "0.08em",
    color: "#9B9891",
    marginTop: 10,
  },
  sideBody: {
    flex: 1,
    overflowY: "auto",
    padding: "20px 24px",
  },
  sideFooter: {
    padding: "16px 24px",
    borderTop: "1px solid #E8E6E1",
    display: "flex",
    gap: 8,
  },

  /* Form elements */
  fieldGroup: { display: "flex", flexDirection: "column" },
  fieldLabel: {
    display: "block",
    fontSize: 11,
    fontWeight: 600,
    textTransform: "uppercase" as const,
    letterSpacing: "0.07em",
    color: "#9B9891",
    marginBottom: 5,
  },
  input: {
    width: "100%",
    padding: "9px 11px",
    fontSize: 13,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0DDD7",
    borderRadius: 8,
    background: "#fff",
    color: "#1A1917",
    outline: "none",
    fontFamily: "inherit",
    boxSizing: "border-box" as const,
    transition: "border-color 0.15s",
  },
  textarea: {
    minHeight: 72,
    resize: "vertical" as const,
    lineHeight: 1.6,
  },
  inputRow: {
    display: "flex",
    gap: 8,
  },
  addBtn: {
    padding: "9px 14px",
    fontSize: 13,
    fontWeight: 500,
    background: INDIGO,
    color: "#fff",
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: 8,
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
    fontFamily: "inherit",
  },
  addFullBtn: {
    width: "100%",
    padding: "9px",
    fontSize: 13,
    fontWeight: 500,
    background: INDIGO,
    color: "#fff",
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: 8,
    cursor: "pointer",
    fontFamily: "inherit",
    marginBottom: 4,
  },
  hint: {
    fontSize: 12,
    color: "#C4C0B8",
    fontStyle: "italic",
    marginTop: 8,
  },

  /* Chips */
  chipWrap: { display: "flex", flexWrap: "wrap" as const, gap: 6, marginTop: 4 },
  chip: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    padding: "4px 10px",
    background: "#F0EEF8",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#DDD8F8",
    borderRadius: 20,
    fontSize: 12,
    color: INDIGO_DARK,
    fontWeight: 500,
  },
  chipDel: {
    background: "none",
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "transparent",
    cursor: "pointer",
    color: "#A09DC0",
    fontSize: 14,
    lineHeight: 1,
    padding: 0,
    fontFamily: "inherit",
  },

  /* Entry cards */
  entryCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: 8,
    background: "#fff",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E6E1",
    borderRadius: 10,
    padding: "10px 12px",
    marginTop: 8,
  },
  entryTitle: { fontSize: 13, fontWeight: 600, color: "#1A1917" },
  entrySub: { fontSize: 12, color: "#6B6860", marginTop: 2 },
  entryDesc: { fontSize: 11, color: "#9B9891", marginTop: 3, lineHeight: 1.5 },
  entryDel: {
    background: "none",
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "transparent",
    cursor: "pointer",
    color: "#C4C0B8",
    fontSize: 18,
    lineHeight: 1,
    padding: 0,
    flexShrink: 0,
    fontFamily: "inherit",
  },

  /* Navigation buttons */
  navBtn: {
    flex: 1,
    padding: "9px",
    fontSize: 13,
    fontWeight: 500,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0DDD7",
    borderRadius: 8,
    background: "#fff",
    color: "#1A1917",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  navBtnPrimary: {
    background: INDIGO,
    color: "#fff",
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "transparent",
  },

  /* Export */
  exportHint: { fontSize: 13, color: "#6B6860", lineHeight: 1.6, marginBottom: 16 },
  exportBtn: {
    width: "100%",
    padding: 12,
    fontSize: 14,
    fontWeight: 600,
    background: INDIGO,
    color: "#fff",
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: 10,
    cursor: "pointer",
    marginBottom: 10,
    fontFamily: "inherit",
  },
  exportBtnSecondary: {
    background: "#fff",
    color: INDIGO,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: INDIGO,
  },

  /* ── CV Preview ─────────────────────────────────────────────────────── */
  previewWrap: {
    flex: 1,
    background: "#F5F4F0",
    overflowY: "auto",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: "32px 24px",
  },
  previewInner: {
    width: "100%",
    maxWidth: 540,
    background: "#fff",
    borderRadius: 12,
    padding: "36px 40px",
    boxShadow: "0 2px 20px rgba(0,0,0,0.07)",
    minHeight: 620,
  },

  cvName: {
    fontSize: 28,
    fontWeight: 700,
    letterSpacing: "-0.03em",
    color: "#0F0E0D",
    marginBottom: 4,
    fontFamily: "'DM Serif Display', Georgia, serif",
  },
  cvPlaceholder: { color: "#D0CEC8", fontStyle: "italic" },
  cvMeta: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: 14,
    fontSize: 12,
    color: "#6B6860",
    marginBottom: 20,
  },
  cvRule: {
    borderWidth: 0,
    borderTopWidth: 1.5,
    borderStyle: "solid",
    borderColor: "#1A1917",
    marginBottom: 18,
  },

  cvSection: { marginBottom: 16 },
  cvSectionHead: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase" as const,
    color: "#9B9891",
    marginBottom: 8,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  /* Thin divider between CV sections */
  cvSectionDivider: {
    borderWidth: 0,
    borderTopWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E6E1",
    marginBottom: 16,
  },

  cvEntry: { marginBottom: 10 },
  cvEntryTitle: { fontSize: 13, fontWeight: 700, color: "#0F0E0D" },
  cvEntrySub: { fontSize: 11, color: "#6B6860", marginTop: 1 },
  cvBody: { fontSize: 12, color: "#3D3C38", lineHeight: 1.7, marginTop: 4 },

  cvSkillWrap: { display: "flex", flexWrap: "wrap" as const, gap: 5 },
  cvSkill: {
    background: "#F0EEF8",
    color: INDIGO_DARK,
    fontSize: 11,
    fontWeight: 500,
    padding: "3px 9px",
    borderRadius: 12,
  },
};
