import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Spinner from "../../components/Spinner";
import { listSkills } from "../../services/skillService";
import { createProgress } from "../../services/studentService";

export default function StudentAssessPage() {
  const navigate = useNavigate();
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ skillId: "", score: "" });

  const selectedSkill = useMemo(() => skills.find((s) => s._id === form.skillId) || null, [skills, form.skillId]);

  const preview = useMemo(() => {
    if (!selectedSkill) return null;
    const scoreNum = Number(form.score);
    if (!form.score || Number.isNaN(scoreNum)) return null;
    if (scoreNum < 0 || scoreNum > 100) return null;

    const gap = Math.max(0, Number((selectedSkill.targetPercentage - scoreNum).toFixed(2)));
    const recommendation = gap > 30 ? "mentor" : "self-learning";
    return { gap, recommendation };
  }, [selectedSkill, form.score]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await listSkills();
        if (!mounted) return;
        setSkills(data.skills || []);
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to load skills");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  function onChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.skillId) return toast.error("Please select a skill");
    const scoreNum = Number(form.score);
    if (Number.isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) return toast.error("Score must be between 0 and 100");

    try {
      setSaving(true);
      const data = await createProgress({ skillId: form.skillId, score: scoreNum });
      toast.success("Gap calculated");
      navigate("/student/result", { state: { progress: data.progress } });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to calculate gap");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-3">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">Skill Assessment</h4>
        <span className="badge text-bg-secondary">GAP = Target - Score</span>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm">
            <div className="card-body">
              {loading ? (
                <Spinner />
              ) : (
                <form onSubmit={onSubmit} className="row g-3">
                  <div className="col-12">
                    <label className="form-label">Skill</label>
                    <select className="form-select" name="skillId" value={form.skillId} onChange={onChange}>
                      <option value="">Select a skill</option>
                      {skills.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name} (target {s.targetPercentage}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label">Your current score (%)</label>
                    <input
                      className="form-control"
                      name="score"
                      value={form.score}
                      onChange={onChange}
                      placeholder="e.g., 55"
                      inputMode="numeric"
                    />
                    {selectedSkill && (
                      <div className="form-text">
                        Expected target for <b>{selectedSkill.name}</b>: {selectedSkill.targetPercentage}%
                      </div>
                    )}
                  </div>

                  <div className="col-12 d-grid d-md-flex gap-2">
                    <button
                      disabled={saving}
                      className="btn btn-primary"
                      type="submit"
                    >
                      {saving ? "Calculating..." : "Calculate Gap"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setForm({ skillId: "", score: "" })}
                      disabled={saving}
                    >
                      Reset
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="mb-2">Live Preview</h5>
              {!selectedSkill ? (
                <div className="alert alert-info mb-0">Select a skill to see your gap preview.</div>
              ) : !preview ? (
                <div className="alert alert-secondary mb-0">Enter a score between 0 and 100 to preview.</div>
              ) : (
                <>
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <div className="text-muted small">Computed Gap</div>
                      <div className="display-6 mb-0">{preview.gap}%</div>
                    </div>
                    <span className={`badge ${preview.recommendation === "mentor" ? "text-bg-danger" : "text-bg-success"}`}>
                      {preview.recommendation === "mentor" ? "Mentor Recommended" : "Self-Learning Recommended"}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="text-muted small mb-2">Gap intensity</div>
                    <div className="progress" role="progressbar" aria-valuenow={preview.gap} aria-valuemin={0} aria-valuemax={100}>
                      <div
                        className={`progress-bar ${preview.recommendation === "mentor" ? "bg-danger" : "bg-success"}`}
                        style={{ width: `${Math.max(0, Math.min(100, preview.gap))}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 text-muted small">
                    Rule: if gap is above <b>30%</b>, we recommend faculty help.
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

