import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Spinner from "../components/Spinner";
import { register } from "../services/authService";
import { setAuth } from "../utils/storage";

export default function RegisterPage({ onAuth }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function onChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error("All fields are required");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");

    try {
      setLoading(true);
      const data = await register(form);
      setAuth(data.token, data.user);
      onAuth?.(data.user);
      toast.success("Account created");
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page d-flex align-items-center justify-content-center p-3">
      <div className="card shadow auth-card w-100" style={{ maxWidth: 580 }}>
        <div className="card-body p-4 p-md-5">
          <h3 className="mb-1">Create Account</h3>
          <p className="text-muted mb-4">Register as Student or Faculty.</p>

          <form onSubmit={onSubmit} className="row g-3">
            <div className="col-12">
              <label className="form-label">Name</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-person" />
                </span>
                <input className="form-control" name="name" value={form.name} onChange={onChange} />
              </div>
            </div>
            <div className="col-12">
              <label className="form-label">Email</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-envelope" />
                </span>
                <input className="form-control" name="email" type="email" value={form.email} onChange={onChange} />
              </div>
            </div>
            <div className="col-12">
              <label className="form-label">Password</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-lock" />
                </span>
                <input
                  className="form-control"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={onChange}
                />
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPassword((s) => !s)}>
                  <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} />
                </button>
              </div>
            </div>
            <div className="col-12">
              <label className="form-label">Role</label>
              <select className="form-select" name="role" value={form.role} onChange={onChange}>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
              </select>
              <div className="form-text">Admin registration is disabled by default (backend setting).</div>
            </div>

            <div className="col-12 d-grid">
              <button disabled={loading} className="btn btn-success py-2">
                {loading ? "Creating..." : "Create account"}
              </button>
            </div>
          </form>

          {loading && <Spinner label="Creating account..." />}

          <div className="mt-4">
            <span className="text-muted">Already have an account? </span>
            <Link to="/login">Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

