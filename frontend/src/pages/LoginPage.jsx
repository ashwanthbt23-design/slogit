import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Spinner from "../components/Spinner";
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
      toast.success("Logged in");
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page d-flex align-items-center justify-content-center p-3">
      <div className="card shadow auth-card w-100" style={{ maxWidth: 520 }}>
        <div className="card-body p-4 p-md-5">
          <h3 className="mb-1">Welcome Back</h3>
          <p className="text-muted mb-4">Login to continue to your dashboard.</p>

          <form onSubmit={onSubmit} className="d-grid gap-3">
            <div>
              <label className="form-label">Email</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-envelope" />
                </span>
                <input className="form-control" name="email" type="email" value={form.email} onChange={onChange} />
              </div>
            </div>
            <div>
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

            <button disabled={loading} className="btn btn-primary py-2">
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          {loading && <Spinner label="Authenticating..." />}

          <div className="mt-4">
            <span className="text-muted">New user? </span>
            <Link to="/register">Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

