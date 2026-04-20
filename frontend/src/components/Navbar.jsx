import { Link, useNavigate } from "react-router-dom";
import { clearAuth } from "../utils/storage";

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  function handleLogout() {
    clearAuth();
    onLogout?.();
    navigate("/login");
  }

  return (
    <nav className="navbar navbar-expand-lg slg-navbar">
      <div className="container-fluid px-3">
        {/* Brand */}
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1rem"
          }}>
            <i className="bi bi-mortarboard-fill text-white" />
          </div>
          <span>SLOGIT</span>
        </Link>

        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#slgNav">
          <i className="bi bi-list text-white fs-4" />
        </button>

        <div className="collapse navbar-collapse" id="slgNav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-2">
            {user ? (
              <>
                {/* User pill */}
                <li className="nav-item">
                  <div className="d-flex align-items-center gap-2 px-3 py-1" style={{
                    background: "rgba(255,255,255,0.06)",
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.1)"
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.7rem", fontWeight: 700, color: "#fff"
                    }}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#f1f5f9", lineHeight: 1.2 }}>{user.name}</div>
                      <div style={{ fontSize: "0.68rem", color: "#94a3b8", textTransform: "capitalize" }}>{user.role}</div>
                    </div>
                  </div>
                </li>
                <li className="nav-item">
                  <button
                    className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                    onClick={handleLogout}
                    style={{ fontSize: "0.8rem" }}
                  >
                    <i className="bi bi-box-arrow-right" />
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <Link
                  className="btn btn-primary btn-sm"
                  to="/login"
                  style={{ fontSize: "0.8rem" }}
                >
                  <i className="bi bi-box-arrow-in-right me-1" />
                  Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
