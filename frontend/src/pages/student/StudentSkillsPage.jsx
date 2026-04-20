import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { listSkills } from "../../services/skillService";
import { analyzeGap } from "../../services/studentService";

const LEVEL_ORDER = ["beginner", "intermediate", "advanced"];

function GapDonut({ gap }) {
  const color = gap > 30 ? "var(--c-rose)" : gap > 15 ? "var(--c-amber)" : "var(--c-emerald)";
  const bg = gap > 30 ? "rgba(244,63,94,0.12)" : gap > 15 ? "rgba(245,158,11,0.12)" : "rgba(16,185,129,0.12)";
  return (
    <div className="gap-donut" style={{ background: `conic-gradient(${color} ${gap * 3.6}deg, rgba(255,255,255,0.05) 0deg)`, boxShadow: `0 0 0 4px ${bg}` }}>
      <div style={{ background: "var(--bg-surface)", borderRadius: "50%", width: 80, height: 80, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: "1.3rem", fontWeight: 800, color }}>{gap}%</span>
        <span style={{ fontSize: "0.55rem", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>gap</span>
      </div>
    </div>
  );
}

function ResourceSection({ title, icon, items, renderItem }) {
  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-2" style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-1)" }}>
        <i className={`bi ${icon}`} style={{ color: "var(--c-purple)" }} />{title}
      </div>
      <div className="d-flex flex-column gap-2">
        {items.map((item, i) => renderItem(item, i))}
      </div>
    </div>
  );
}

export default function StudentSkillsPage() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [score, setScore] = useState("");
  const [studiedTopics, setStudiedTopics] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    listSkills()
      .then((d) => setSkills(d.skills || []))
      .catch(() => toast.error("Failed to load skills"))
      .finally(() => setLoading(false));
  }, []);

  function selectSkill(skill) {
    if (selectedSkill?._id === skill._id) {
      setSelectedSkill(null);
      setSelectedLevel(null);
      setResult(null);
    } else {
      setSelectedSkill(skill);
      setSelectedLevel(null);
      setResult(null);
      setScore("");
      setStudiedTopics("");
    }
  }

  function selectLevel(level) {
    setSelectedLevel(level);
    setResult(null);
  }

  async function handleAnalyze() {
    if (!selectedSkill) return toast.error("Please select a skill");
    const scoreNum = Number(score);
    if (!score || isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) return toast.error("Enter a valid score (0–100)");

    try {
      setAnalyzing(true);
      setResult(null);
      const data = await analyzeGap({
        skillId: selectedSkill._id,
        levelName: selectedLevel?.name || "",
        lastTestScore: scoreNum,
        studiedTopics,
      });
      setResult(data);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Analysis failed. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) return <div className="slg-spinner"><div className="spinner-border" /><span>Loading skills…</span></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <div className="page-title-icon"><i className="bi bi-lightning-charge-fill text-white" /></div>
            Skill Gap Analysis
          </h1>
          <div className="page-subtitle">Select a skill, choose your level, and get AI-powered gap analysis</div>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="mb-4">
        <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "0.75rem" }}>
          Available Skills
        </div>
        {skills.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📚</div><p>No skills configured yet. Ask your admin to add skills.</p></div>
        ) : (
          <div className="row g-3">
            {skills.map((skill) => {
              const isSelected = selectedSkill?._id === skill._id;
              return (
                <div key={skill._id} className="col-12 col-md-6 col-lg-4">
                  <div className={`skill-card${isSelected ? " selected" : ""}`} onClick={() => selectSkill(skill)}>
                    <div className="skill-card-header d-flex align-items-center gap-3">
                      <div className="skill-icon">
                        <i className="bi bi-book-fill text-white" />
                      </div>
                      <div className="flex-grow-1">
                        <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>{skill.name}</div>
                        {skill.description && <div style={{ fontSize: "0.78rem", color: "var(--text-3)", marginTop: "0.15rem" }}>{skill.description}</div>}
                        <div style={{ fontSize: "0.72rem", color: "var(--text-3)", marginTop: "0.25rem" }}>
                          Target: <span style={{ color: "var(--c-cyan)", fontWeight: 600 }}>{skill.targetPercentage}%</span>
                          {skill.levels?.length > 0 && <span className="ms-2">· {skill.levels.length} level{skill.levels.length > 1 ? "s" : ""}</span>}
                        </div>
                      </div>
                      <i className={`bi bi-chevron-${isSelected ? "up" : "down"}`} style={{ color: "var(--text-3)", fontSize: "0.8rem" }} />
                    </div>

                    {/* Expanded: Level selector + form */}
                    {isSelected && (
                      <div className="skill-body" onClick={(e) => e.stopPropagation()}>
                        {/* Level selection */}
                        {skill.levels?.length > 0 && (
                          <div className="mt-3">
                            <div className="form-label">Select Level</div>
                            <div className="d-flex flex-wrap gap-2 mb-3">
                              {skill.levels
                                .slice()
                                .sort((a, b) => LEVEL_ORDER.indexOf(a.name) - LEVEL_ORDER.indexOf(b.name))
                                .map((lvl) => (
                                  <span
                                    key={lvl._id}
                                    className={`level-badge ${lvl.name.toLowerCase()}${selectedLevel?._id === lvl._id ? " selected" : ""}`}
                                    onClick={() => selectLevel(lvl)}
                                  >
                                    <i className={`bi ${lvl.name === "beginner" ? "bi-circle" : lvl.name === "intermediate" ? "bi-circle-half" : "bi-circle-fill"}`} />
                                    {lvl.name}
                                  </span>
                                ))}
                            </div>

                            {/* Show topics for selected level */}
                            {selectedLevel && selectedLevel.topics?.length > 0 && (
                              <div className="mb-3" style={{ background: "rgba(255,255,255,0.03)", borderRadius: "0.5rem", padding: "0.75rem 1rem", border: "1px solid var(--border)" }}>
                                <div style={{ fontSize: "0.72rem", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "0.4rem", fontWeight: 600 }}>
                                  Expected Topics
                                </div>
                                <div className="d-flex flex-wrap gap-1">
                                  {selectedLevel.topics.map((topic, i) => (
                                    <span key={i} style={{
                                      fontSize: "0.72rem", padding: "0.2rem 0.55rem",
                                      background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)",
                                      borderRadius: "999px", color: "var(--c-indigo)", fontWeight: 500
                                    }}>{topic}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Score input */}
                        <div className="mb-3">
                          <label className="form-label">Your Last Test Score (%)</label>
                          <div className="input-group">
                            <input
                              type="number" min={0} max={100}
                              className="form-control"
                              placeholder="e.g., 62"
                              value={score}
                              onChange={(e) => setScore(e.target.value)}
                            />
                            <span className="input-group-text">/ 100</span>
                          </div>
                          <div className="form-text">
                            Target: <strong style={{ color: "var(--c-cyan)" }}>
                              {selectedLevel?.targetPercentage ?? skill.targetPercentage}%
                            </strong>
                          </div>
                        </div>

                        {/* Studied topics */}
                        <div className="mb-3">
                          <label className="form-label">What Have You Studied So Far?</label>
                          <textarea
                            className="form-control"
                            rows={3}
                            placeholder="e.g., I have studied variables, loops, functions, and arrays. I'm weak on recursion and OOP..."
                            value={studiedTopics}
                            onChange={(e) => setStudiedTopics(e.target.value)}
                          />
                        </div>

                        <button
                          className="btn btn-analyze w-100 d-flex align-items-center justify-content-center gap-2"
                          onClick={handleAnalyze}
                          disabled={analyzing}
                        >
                          {analyzing ? (
                            <><span className="spinner-border spinner-border-sm" /> Analyzing with AI…</>
                          ) : (
                            <><i className="bi bi-stars" /> Analyze My Gap</>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Analysis Results */}
      {result && (
        <div className="analysis-panel mt-2">
          {/* Header */}
          <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid rgba(139,92,246,0.15)" }}>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <GapDonut gap={result.gap} />
              <div className="flex-grow-1">
                <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "var(--text-1)", marginBottom: "0.25rem" }}>
                  AI Gap Analysis — {selectedSkill.name}
                  {result.progress?.levelName && <span className={`level-badge ${result.progress.levelName.toLowerCase()} selected ms-2`}>{result.progress.levelName}</span>}
                </div>
                <div style={{ color: "var(--text-2)", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
                  {result.aiAnalysis?.summary}
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <span className="badge text-bg-secondary">Score: {result.score}%</span>
                  <span className="badge text-bg-secondary">Target: {result.targetPct}%</span>
                  <span className={`badge ${result.recommendation === "mentor" ? "text-bg-danger" : "text-bg-success"}`}>
                    {result.recommendation === "mentor" ? "🎓 Mentor Recommended" : "📚 Self-Study Recommended"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-0">
            {/* Left: Gap topics */}
            <div className="col-12 col-lg-4" style={{ padding: "1.25rem 1.5rem", borderRight: "1px solid rgba(139,92,246,0.1)" }}>
              <ResourceSection title="Gap Topics to Focus On" icon="bi-bullseye" items={result.aiAnalysis?.gapTopics || []} renderItem={(topic, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.5rem 0.75rem", background: "rgba(244,63,94,0.06)", borderRadius: "0.5rem", border: "1px solid rgba(244,63,94,0.15)" }}>
                  <i className="bi bi-exclamation-circle-fill" style={{ color: "var(--c-rose)", fontSize: "0.8rem", flexShrink: 0 }} />
                  <span style={{ fontSize: "0.82rem", color: "var(--text-1)", fontWeight: 500 }}>{topic}</span>
                </div>
              )} />
            </div>

            {/* Right: Resources */}
            <div className="col-12 col-lg-8" style={{ padding: "1.25rem 1.5rem" }}>
              <div className="d-flex flex-column gap-4">
                {/* Websites */}
                <ResourceSection title="Learning Websites" icon="bi-globe2" items={result.aiAnalysis?.websiteResources || []} renderItem={(res, i) => (
                  <a key={i} href={res.url} target="_blank" rel="noopener noreferrer" className="resource-link-card">
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <i className="bi bi-link-45deg text-white" style={{ fontSize: "1rem" }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{res.title}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>{res.description}</div>
                    </div>
                    <i className="bi bi-box-arrow-up-right ms-auto" style={{ color: "var(--text-3)", fontSize: "0.8rem" }} />
                  </a>
                )} />

                {/* YouTube */}
                <ResourceSection title="YouTube Videos" icon="bi-youtube" items={result.aiAnalysis?.youtubeSearches || []} renderItem={(yt, i) => (
                  <a key={i} href={yt.url} target="_blank" rel="noopener noreferrer" className="resource-link-card">
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg,#ff0000,#cc0000)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <i className="bi bi-play-circle-fill text-white" style={{ fontSize: "1rem" }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{yt.query}</div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>Search on YouTube</div>
                    </div>
                    <i className="bi bi-box-arrow-up-right ms-auto" style={{ color: "var(--text-3)", fontSize: "0.8rem" }} />
                  </a>
                )} />

                {/* Practice Platforms */}
                <ResourceSection title="Practice Platforms" icon="bi-code-slash" items={result.aiAnalysis?.practicePlatforms || []} renderItem={(plat, i) => (
                  <a key={i} href={plat.url} target="_blank" rel="noopener noreferrer" className="resource-link-card">
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: "var(--grad-cyan)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <i className="bi bi-terminal-fill text-white" style={{ fontSize: "1rem" }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{plat.name}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>{plat.description}</div>
                    </div>
                    <i className="bi bi-box-arrow-up-right ms-auto" style={{ color: "var(--text-3)", fontSize: "0.8rem" }} />
                  </a>
                )} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
