import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { listUsers, createUser, updateUser, deleteUser } from "../../services/adminService";
import { listSkills } from "../../services/skillService";

export default function AdminFacultyPage() {
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("faculty");
  const [search, setSearch] = useState("");

  // Modal
  const [modal, setModal] = useState(null); // null | "add" | { user } (edit)
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "faculty", expertise: [] });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [uData, sData] = await Promise.all([listUsers(roleFilter), listSkills()]);
      setUsers(uData.users || []);
      setSkills(sData.skills || []);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [roleFilter]);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  function openAdd() {
    setForm({ name: "", email: "", password: "", role: roleFilter, expertise: [] });
    setModal("add");
  }

  function openEdit(user) {
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      expertise: (user.expertise || []).map((e) => e._id),
    });
    setModal({ user });
  }

  function toggleExpertise(skillId) {
    setForm((p) => ({
      ...p,
      expertise: p.expertise.includes(skillId)
        ? p.expertise.filter((id) => id !== skillId)
        : [...p.expertise, skillId],
    }));
  }

  async function handleSave() {
    if (!form.name.trim()) return toast.error("Name is required");
    if (!form.email.trim()) return toast.error("Email is required");
    if (modal === "add" && form.password.length < 6) return toast.error("Password must be at least 6 characters");

    try {
      setSaving(true);
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        expertise: form.expertise,
        ...(form.password && { password: form.password }),
      };
      if (modal === "add") {
        await createUser(payload);
        toast.success("User created successfully!");
      } else {
        await updateUser(modal.user._id, payload);
        toast.success("User updated!");
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      setDeleting(id);
      await deleteUser(id);
      toast.success("User deleted");
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    } finally {
      setDeleting(null);
    }
  }

  const getRoleBadge = (role) =>
    role === "faculty" ? "text-bg-primary" : role === "student" ? "text-bg-info" : "text-bg-warning";

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <div className="page-title-icon"><i className="bi bi-person-badge-fill text-white" /></div>
            Faculty & User Management
          </h1>
          <div className="page-subtitle">Create and manage faculty and student accounts</div>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-2" onClick={openAdd}>
          <i className="bi bi-person-plus-fill" /> Add User
        </button>
      </div>

      {/* Controls */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
        <div className="filter-tabs">
          {["faculty", "student", ""].map((r, i) => (
            <button
              key={i}
              className={`filter-tab${roleFilter === r ? " active" : ""}`}
              onClick={() => setRoleFilter(r)}
            >
              {r === "" ? "All Users" : r.charAt(0).toUpperCase() + r.slice(1) + "s"}
            </button>
          ))}
        </div>
        <div className="search-wrap ms-auto" style={{ minWidth: 220 }}>
          <i className="bi bi-search" />
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Search name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="slg-spinner"><div className="spinner-border" /><span>Loading users…</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <h6 style={{ color: "var(--text-2)" }}>No users found</h6>
          <p>{search ? "Try a different name or email." : "Click 'Add User' to create one."}</p>
        </div>
      ) : (
        <div className="card">
          <div className="card-body p-0">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Expertise</th>
                  <th>Added</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", background: u.role === "faculty" ? "var(--grad-purple)" : "var(--grad-cyan)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: "0.85rem", color: "var(--text-2)" }}>{u.email}</td>
                    <td>
                      <span className={`badge ${getRoleBadge(u.role)}`}>{u.role}</span>
                    </td>
                    <td>
                      {u.role === "faculty" && (u.expertise || []).length > 0 ? (
                        <div className="d-flex flex-wrap gap-1">
                          {u.expertise.map((e) => (
                            <span key={e._id} className="badge text-bg-secondary">{e.name}</span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: "var(--text-3)", fontSize: "0.8rem" }}>
                          {u.role === "faculty" ? "No expertise set" : "—"}
                        </span>
                      )}
                    </td>
                    <td style={{ color: "var(--text-3)", fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                      {new Date(u.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button className="btn btn-outline-primary btn-sm" onClick={() => openEdit(u)}>
                          <i className="bi bi-pencil-fill" />
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(u._id)}
                          disabled={deleting === u._id}
                        >
                          {deleting === u._id ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-trash-fill" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal d-block" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }} onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className={`bi ${modal === "add" ? "bi-person-plus-fill" : "bi-pencil-fill"} me-2`} style={{ color: "var(--c-purple)" }} />
                  {modal === "add" ? "Add New User" : `Edit — ${modal.user.name}`}
                </h5>
                <button className="btn-close" onClick={() => setModal(null)} />
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Full Name *</label>
                    <input className="form-control" placeholder="e.g., Dr. Sarah Johnson" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">Email Address *</label>
                    <input type="email" className="form-control" placeholder="user@college.edu" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">
                      Password {modal !== "add" && <span style={{ color: "var(--text-3)", fontWeight: 400 }}>(leave blank to keep current)</span>}
                      {modal === "add" && " *"}
                    </label>
                    <input
                      type="password" className="form-control"
                      placeholder={modal === "add" ? "Min 6 characters" : "New password (optional)"}
                      value={form.password}
                      onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label">Role *</label>
                    <select className="form-select" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value, expertise: [] }))}>
                      <option value="faculty">Faculty / Mentor</option>
                      <option value="student">Student</option>
                    </select>
                  </div>

                  {/* Expertise — only for faculty */}
                  {form.role === "faculty" && (
                    <div className="col-12">
                      <label className="form-label">Expertise / Skills</label>
                      {skills.length === 0 ? (
                        <div style={{ fontSize: "0.82rem", color: "var(--text-3)" }}>No skills created yet. Add skills first in Courses & Skills.</div>
                      ) : (
                        <div className="d-flex flex-wrap gap-2">
                          {skills.map((skill) => {
                            const isSelected = form.expertise.includes(skill._id);
                            return (
                              <button
                                key={skill._id}
                                type="button"
                                className={`btn btn-sm ${isSelected ? "btn-primary" : "btn-outline-secondary"}`}
                                onClick={() => toggleExpertise(skill._id)}
                              >
                                {isSelected && <i className="bi bi-check2 me-1" />}
                                {skill.name}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSave} disabled={saving}>
                  {saving ? <><span className="spinner-border spinner-border-sm" /> Saving…</> : <><i className="bi bi-check2-circle" /> {modal === "add" ? "Create User" : "Save Changes"}</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
