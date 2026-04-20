import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "../../components/Spinner";
import { createSkill, deleteSkill, listSkills, updateSkill } from "../../services/skillService";

export default function AdminSkillsPage() {
  const [loading, setLoading] = useState(true);
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({ name: "", targetPercentage: "" });
  const [saving, setSaving] = useState(false);
  const [editModal, setEditModal] = useState({ open: false, id: null, name: "", targetPercentage: "" });

  async function load() {
    try {
      setLoading(true);
      const data = await listSkills();
      setSkills(data.skills || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load skills");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function onChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function addSkill(e) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Skill name is required");
    const target = Number(form.targetPercentage);
    if (Number.isNaN(target) || target < 0 || target > 100) return toast.error("Target must be 0-100");

    try {
      setSaving(true);
      await createSkill({ name: form.name.trim(), targetPercentage: target });
      toast.success("Skill added");
      setForm({ name: "", targetPercentage: "" });
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add skill");
    } finally {
      setSaving(false);
    }
  }

  async function submitEdit() {
    if (!editModal.id) return;
    const target = Number(editModal.targetPercentage);
    if (Number.isNaN(target) || target < 0 || target > 100) return toast.error("Target must be 0-100");

    try {
      setSaving(true);
      await updateSkill(editModal.id, { targetPercentage: target });
      toast.success("Skill updated");
      setEditModal({ open: false, id: null, name: "", targetPercentage: "" });
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update skill");
    } finally {
      setSaving(false);
    }
  }

  async function removeSkill(s) {
    if (!confirm(`Delete skill "${s.name}"?`)) return;
    try {
      await deleteSkill(s._id);
      toast.success("Skill deleted");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete skill");
    }
  }

  return (
    <div className="p-3">
      <h4 className="mb-3">Skill Management</h4>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <form onSubmit={addSkill} className="row g-2 align-items-end">
            <div className="col-12 col-md-6">
              <label className="form-label">Skill name</label>
              <input className="form-control" name="name" value={form.name} onChange={onChange} />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label">Target (%)</label>
              <input className="form-control" name="targetPercentage" value={form.targetPercentage} onChange={onChange} />
            </div>
            <div className="col-12 col-md-2 d-grid">
              <button disabled={saving} className="btn btn-primary">
                {saving ? "Adding..." : "Add"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <Spinner />
          ) : skills.length === 0 ? (
            <div className="alert alert-info mb-0">No skills yet. Add one above.</div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Target (%)</th>
                    <th style={{ width: 220 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {skills.map((s) => (
                    <tr key={s._id}>
                      <td>{s.name}</td>
                      <td>{s.targetPercentage}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => setEditModal({ open: true, id: s._id, name: s.name, targetPercentage: String(s.targetPercentage) })}
                          >
                            Edit
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => removeSkill(s)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {editModal.open && (
        <div className="modal show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Skill Target</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditModal({ open: false, id: null, name: "", targetPercentage: "" })}
                />
              </div>
              <div className="modal-body">
                <div className="text-muted small mb-2">
                  Skill: <b>{editModal.name}</b>
                </div>
                <label className="form-label">Target percentage (0-100)</label>
                <input
                  className="form-control"
                  inputMode="numeric"
                  value={editModal.targetPercentage}
                  onChange={(e) => setEditModal((p) => ({ ...p, targetPercentage: e.target.value }))}
                />
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setEditModal({ open: false, id: null, name: "", targetPercentage: "" })}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={submitEdit} disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {editModal.open && <div className="modal-backdrop show" />}
    </div>
  );
}

