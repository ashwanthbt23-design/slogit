import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { listSkills, createSkill, updateSkill, deleteSkill, addLevel, updateLevel, deleteLevel } from "../../services/skillService";

const LEVEL_COLORS = {
  beginner:     { color: "var(--c-emerald)", bg: "rgba(16,185,129,0.1)",  border: "rgba(16,185,129,0.25)" },
  intermediate: { color: "var(--c-amber)",   bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.25)" },
  advanced:     { color: "var(--c-rose)",    bg: "rgba(244,63,94,0.1)",   border: "rgba(244,63,94,0.25)" },
};

const LEVEL_ICONS = { beginner: "bi-circle", intermediate: "bi-circle-half", advanced: "bi-circle-fill" };
const LEVEL_NAMES = ["beginner", "intermediate", "advanced"];

export default function AdminCoursesPage() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedSkill, setExpandedSkill] = useState(null);
  const [search, setSearch] = useState("");

  // Skill modal
  const [skillModal, setSkillModal] = useState(null); // null | "add" | {skill}
  const [skillForm, setSkillForm] = useState({ name: "", description: "", targetPercentage: 70 });
  const [savingSkill, setSavingSkill] = useState(false);

  // Level modal
  const [levelModal, setLevelModal] = useState(null); // null | { skillId, level? }
  const [levelForm, setLevelForm] = useState({ name: "beginner", topics: "", targetPercentage: 70 });
  const [savingLevel, setSavingLevel] = useState(false);

  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await listSkills();
      setSkills(data.skills || []);
    } catch { toast.error("Failed to load skills"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = skills.filter((s) =>
    !search || s.name.toLowerCase().includes(search.toLowerCase())
  );

  /* ── Skill actions ── */
  function openAddSkill() {
    setSkillForm({ name: "", description: "", targetPercentage: 70 });
    setSkillModal("add");
  }
  function openEditSkill(skill) {
    setSkillForm({ name: skill.name, description: skill.description || "", targetPercentage: skill.targetPercentage });
    setSkillModal({ skill });
  }
  async function handleSaveSkill() {
    if (!skillForm.name.trim()) return toast.error("Skill name is required");
    const tp = Number(skillForm.targetPercentage);
    if (isNaN(tp) || tp < 0 || tp > 100) return toast.error("Target must be 0–100");
    try {
      setSavingSkill(true);
      if (skillModal === "add") {
        await createSkill({ name: skillForm.name.trim(), description: skillForm.description, targetPercentage: tp });
        toast.success("Skill created!");
      } else {
        await updateSkill(skillModal.skill._id, { name: skillForm.name.trim(), description: skillForm.description, targetPercentage: tp });
        toast.success("Skill updated!");
      }
      setSkillModal(null);
      load();
    } catch (err) { toast.error(err?.response?.data?.message || "Save failed"); }
    finally { setSavingSkill(false); }
  }
  async function handleDeleteSkill(id) {
    if (!window.confirm("Delete this skill? All student progress for this skill will still exist.")) return;
    try { setDeleting(id); await deleteSkill(id); toast.success("Skill deleted"); load(); }
    catch (err) { toast.error(err?.response?.data?.message || "Delete failed"); }
    finally { setDeleting(null); }
  }

  /* ── Level actions ── */
  function openAddLevel(skillId) {
    setLevelForm({ name: "beginner", topics: "", targetPercentage: 70 });
    setLevelModal({ skillId });
  }
  function openEditLevel(skillId, level) {
    setLevelForm({ name: level.name, topics: (level.topics || []).join(", "), targetPercentage: level.targetPercentage ?? 70 });
    setLevelModal({ skillId, level });
  }
  async function handleSaveLevel() {
    const tp = Number(levelForm.targetPercentage);
    if (isNaN(tp) || tp < 0 || tp > 100) return toast.error("Target must be 0–100");
    const topics = levelForm.topics.split(",").map((t) => t.trim()).filter(Boolean);
    const payload = { name: levelForm.name, topics, targetPercentage: tp };
    try {
      setSavingLevel(true);
      if (!levelModal.level) {
        await addLevel(levelModal.skillId, payload);
        toast.success("Level added!");
      } else {
        await updateLevel(levelModal.skillId, levelModal.level._id, payload);
        toast.success("Level updated!");
      }
      setLevelModal(null);
      load();
    } catch (err) { toast.error(err?.response?.data?.message || "Save failed"); }
    finally { setSavingLevel(false); }
  }
  async function handleDeleteLevel(skillId, levelId) {
    if (!window.confirm("Delete this level?")) return;
    try {
      setDeleting(`${skillId}-${levelId}`);
      await deleteLevel(skillId, levelId);
      toast.success("Level deleted");
      load();
    } catch (err) { toast.error(err?.response?.data?.message || "Delete failed"); }
    finally { setDeleting(null); }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <div className="page-title-icon"><i className="bi bi-journal-bookmark-fill text-white" /></div>
            Courses & Skills
          </h1>
          <div className="page-subtitle">Manage skills, levels, and topic portions for student assessments</div>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-2" onClick={openAddSkill}>
          <i className="bi bi-plus-circle-fill" /> Add Skill
        </button>
      </div>

      {/* Search */}
      <div className="search-wrap mb-4" style={{ maxWidth: 340 }}>
        <i className="bi bi-search" />
        <input type="text" className="form-control" placeholder="Search skills…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="slg-spinner"><div className="spinner-border" /><span>Loading skills…</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📚</div><h6 style={{ color: "var(--text-2)" }}>No skills found</h6><p>Click "Add Skill" to create the first one.</p></div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {filtered.map((skill) => {
            const isExpanded = expandedSkill === skill._id;
            const levelOrder = ["beginner", "intermediate", "advanced"];
            const sortedLevels = [...(skill.levels || [])].sort((a, b) => levelOrder.indexOf(a.name) - levelOrder.indexOf(b.name));

            return (
              <div key={skill._id} className="card">
                {/* Skill header */}
                <div
                  className="card-header d-flex align-items-center gap-3"
                  style={{ cursor: "pointer", userSelect: "none" }}
                  onClick={() => setExpandedSkill(isExpanded ? null : skill._id)}
                >
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>
                    <i className="bi bi-book-fill text-white" />
                  </div>
                  <div className="flex-grow-1">
                    <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-1)" }}>{skill.name}</div>
                    {skill.description && <div style={{ fontSize: "0.78rem", color: "var(--text-3)", marginTop: "0.15rem" }}>{skill.description}</div>}
                    <div style={{ fontSize: "0.72rem", color: "var(--text-3)", marginTop: "0.2rem" }}>
                      Target: <span style={{ color: "var(--c-cyan)", fontWeight: 600 }}>{skill.targetPercentage}%</span>
                      <span className="ms-3">{sortedLevels.length} level{sortedLevels.length !== 1 ? "s" : ""}</span>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <button className="btn btn-outline-primary btn-sm" onClick={() => openEditSkill(skill)}>
                      <i className="bi bi-pencil-fill" />
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteSkill(skill._id)} disabled={deleting === skill._id}>
                      {deleting === skill._id ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-trash-fill" />}
                    </button>
                    <i className={`bi bi-chevron-${isExpanded ? "up" : "down"}`} style={{ color: "var(--text-3)", marginLeft: "0.5rem" }} />
                  </div>
                </div>

                {/* Levels */}
                {isExpanded && (
                  <div className="card-body">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--text-2)" }}>
                        <i className="bi bi-layers-fill me-1" />Skill Levels
                      </span>
                      <button className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1" onClick={() => openAddLevel(skill._id)}>
                        <i className="bi bi-plus-lg" /> Add Level
                      </button>
                    </div>

                    {sortedLevels.length === 0 ? (
                      <div className="alert alert-info" style={{ fontSize: "0.82rem" }}>
                        <i className="bi bi-info-circle me-1" />No levels defined yet. Add beginner, intermediate, or advanced levels with topics.
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-3">
                        {sortedLevels.map((level) => {
                          const lStyle = LEVEL_COLORS[level.name] || LEVEL_COLORS.beginner;
                          return (
                            <div key={level._id} style={{ background: lStyle.bg, border: `1px solid ${lStyle.border}`, borderRadius: "var(--radius-md)", padding: "1rem 1.25rem" }}>
                              <div className="d-flex align-items-start justify-content-between mb-2">
                                <div className="d-flex align-items-center gap-2">
                                  <i className={`bi ${LEVEL_ICONS[level.name] || "bi-circle"}`} style={{ color: lStyle.color, fontSize: "0.85rem" }} />
                                  <span style={{ fontWeight: 700, color: lStyle.color, textTransform: "capitalize", fontSize: "0.88rem" }}>{level.name}</span>
                                  <span style={{ fontSize: "0.72rem", color: "var(--text-3)" }}>Target: <strong style={{ color: lStyle.color }}>{level.targetPercentage}%</strong></span>
                                </div>
                                <div className="d-flex gap-2">
                                  <button className="btn btn-outline-secondary btn-sm" onClick={() => openEditLevel(skill._id, level)} style={{ fontSize: "0.75rem", padding: "0.2rem 0.55rem" }}>
                                    <i className="bi bi-pencil-fill" />
                                  </button>
                                  <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => handleDeleteLevel(skill._id, level._id)}
                                    disabled={deleting === `${skill._id}-${level._id}`}
                                    style={{ fontSize: "0.75rem", padding: "0.2rem 0.55rem" }}
                                  >
                                    {deleting === `${skill._id}-${level._id}` ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-trash-fill" />}
                                  </button>
                                </div>
                              </div>
                              {/* Topics */}
                              {(level.topics || []).length > 0 ? (
                                <div className="d-flex flex-wrap gap-1 mt-2">
                                  {level.topics.map((topic, i) => (
                                    <span key={i} style={{ fontSize: "0.72rem", padding: "0.2rem 0.55rem", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "999px", color: "var(--text-2)", fontWeight: 500 }}>
                                      {topic}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <div style={{ fontSize: "0.75rem", color: "var(--text-3)", marginTop: "0.25rem" }}>No topics defined</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Skill Modal */}
      {skillModal && (
        <div className="modal d-block" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }} onClick={(e) => e.target === e.currentTarget && setSkillModal(null)}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className={`bi ${skillModal === "add" ? "bi-plus-circle-fill" : "bi-pencil-fill"} me-2`} style={{ color: "var(--c-purple)" }} />
                  {skillModal === "add" ? "Add New Skill" : `Edit — ${skillModal.skill.name}`}
                </h5>
                <button className="btn-close" onClick={() => setSkillModal(null)} />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Skill Name *</label>
                  <input className="form-control" placeholder="e.g., Data Structures, Web Development" value={skillForm.name} onChange={(e) => setSkillForm((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <input className="form-control" placeholder="Brief description of this skill" value={skillForm.description} onChange={(e) => setSkillForm((p) => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Overall Target Percentage *</label>
                  <div className="input-group">
                    <input type="number" min={0} max={100} className="form-control" placeholder="70" value={skillForm.targetPercentage} onChange={(e) => setSkillForm((p) => ({ ...p, targetPercentage: e.target.value }))} />
                    <span className="input-group-text">%</span>
                  </div>
                  <div className="form-text">Students must reach this score to be considered proficient</div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setSkillModal(null)}>Cancel</button>
                <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSaveSkill} disabled={savingSkill}>
                  {savingSkill ? <><span className="spinner-border spinner-border-sm" /> Saving…</> : <><i className="bi bi-check2-circle" /> {skillModal === "add" ? "Create Skill" : "Save Changes"}</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Level Modal */}
      {levelModal && (
        <div className="modal d-block" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }} onClick={(e) => e.target === e.currentTarget && setLevelModal(null)}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className={`bi bi-layers-fill me-2`} style={{ color: "var(--c-purple)" }} />
                  {!levelModal.level ? "Add Level" : `Edit Level — ${levelModal.level.name}`}
                </h5>
                <button className="btn-close" onClick={() => setLevelModal(null)} />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Level Name *</label>
                  <div className="d-flex gap-2">
                    {LEVEL_NAMES.map((name) => {
                      const lStyle = LEVEL_COLORS[name];
                      const isActive = levelForm.name === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          className="btn btn-sm flex-grow-1"
                          style={{
                            background: isActive ? lStyle.bg : "rgba(255,255,255,0.03)",
                            border: `1px solid ${isActive ? lStyle.border : "var(--border)"}`,
                            color: isActive ? lStyle.color : "var(--text-3)",
                            fontWeight: isActive ? 700 : 500,
                            textTransform: "capitalize",
                            fontSize: "0.8rem",
                          }}
                          onClick={() => setLevelForm((p) => ({ ...p, name }))}
                        >
                          <i className={`bi ${LEVEL_ICONS[name]} me-1`} />{name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Target Percentage for this Level *</label>
                  <div className="input-group">
                    <input type="number" min={0} max={100} className="form-control" value={levelForm.targetPercentage} onChange={(e) => setLevelForm((p) => ({ ...p, targetPercentage: e.target.value }))} />
                    <span className="input-group-text">%</span>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Topics / Portions</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Enter topics separated by commas, e.g.: Variables, Data Types, Loops, Functions, Arrays, OOP Concepts"
                    value={levelForm.topics}
                    onChange={(e) => setLevelForm((p) => ({ ...p, topics: e.target.value }))}
                  />
                  <div className="form-text">Separate topics with commas. These will be shown to students and used for AI gap analysis.</div>
                </div>
                {/* Preview topics */}
                {levelForm.topics.trim() && (
                  <div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-3)", marginBottom: "0.4rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Preview</div>
                    <div className="d-flex flex-wrap gap-1">
                      {levelForm.topics.split(",").map((t) => t.trim()).filter(Boolean).map((topic, i) => (
                        <span key={i} style={{ fontSize: "0.72rem", padding: "0.2rem 0.55rem", background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "999px", color: "var(--c-indigo)", fontWeight: 500 }}>
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setLevelModal(null)}>Cancel</button>
                <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSaveLevel} disabled={savingLevel}>
                  {savingLevel ? <><span className="spinner-border spinner-border-sm" /> Saving…</> : <><i className="bi bi-check2-circle" /> {!levelModal.level ? "Add Level" : "Save Level"}</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
