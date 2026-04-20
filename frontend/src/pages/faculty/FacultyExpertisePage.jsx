import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "../../components/Spinner";
import { listSkills } from "../../services/skillService";
import { setExpertise } from "../../services/facultyService";

export default function FacultyExpertisePage() {
  const [loading, setLoading] = useState(true);
  const [skills, setSkills] = useState([]);
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);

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

  function toggle(id) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function save() {
    try {
      setSaving(true);
      await setExpertise({ expertise: selected });
      toast.success("Expertise updated");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update expertise");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-3">
      <h4 className="mb-3">My Expertise</h4>
      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <Spinner />
          ) : (
            <>
              <div className="row g-2">
                {skills.map((s) => (
                  <div key={s._id} className="col-12 col-md-6 col-lg-4">
                    <div className="form-check border rounded p-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={selected.includes(s._id)}
                        onChange={() => toggle(s._id)}
                        id={`skill_${s._id}`}
                      />
                      <label className="form-check-label" htmlFor={`skill_${s._id}`}>
                        {s.name} <span className="text-muted small">(target {s.targetPercentage}%)</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 d-grid d-md-flex gap-2">
                <button disabled={saving} className="btn btn-primary" onClick={save}>
                  {saving ? "Saving..." : "Save Expertise"}
                </button>
                <button className="btn btn-outline-secondary" onClick={() => setSelected([])} disabled={saving}>
                  Clear
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

