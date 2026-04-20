import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { login } from "../services/authService";
import { setAuth } from "../utils/storage";

export default function LoginPage({ onAuth }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function onChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error("Email and password are required");
    try {
      setLoading(true);
      const data = await login(form);
      setAuth(data.token, data.user);
      onAuth?.(data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card w-100 mx-3">
        <div className="card-body p-4 p-md-5">
          {/* Logo */}
          <div className="text-center mb-4">
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 1rem", fontSize: "1.5rem",
              boxShadow: "0 8px 24px rgba(124,58,237,0.4)"
            }}>
              <i className="bi bi-mortarboard-fill text-white" />
            </div>
            <div className="auth-logo">SLOGIT</div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-3)", marginTop: "0.25rem" }}>
              Smart Learning Outcome Gap Identification Tool
            </div>
          </div>

          <h4 style={{ fontWeight: 800, marginBottom: "0.25rem", color: "var(--text-1)", textAlign: "center" }}>
            Welcome Back
          </h4>
          <p style={{ textAlign: "center", color: "var(--text-3)", fontSize: "0.85rem", marginBottom: "1.75rem" }}>
            Sign in with your credentials provided by your admin
          </p>

          <form onSubmit={onSubmit} className="d-grid gap-3">
            <div>
              <label className="form-label">Email Address</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-envelope-fill" /></span>
                <input
                  className="form-control"
                  name="email"
                  type="email"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={onChange}
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="form-label">Password</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-lock-fill" /></span>
                <input
                  className="form-control"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Your password"
                  value={form.password}
                  onChange={onChange}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                >
                  <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary py-2 mt-1 d-flex align-items-center justify-content-center gap-2"
              style={{ fontSize: "0.95rem" }}
            >
              {loading ? (
                <><span className="spinner-border spinner-border-sm" /> Signing in…</>
              ) : (
                <><i className="bi bi-box-arrow-in-right" /> Sign In</>
              )}
            </button>
          </form>

          <div className="alert alert-info mt-4 mb-0" style={{ fontSize: "0.8rem" }}>
            <i className="bi bi-info-circle-fill me-2" />
            <strong>Account Access:</strong> Contact your administrator to get login credentials. Student and faculty accounts are created by admin only.
          </div>
        </div>
      </div>
    </div>
  );
}
