import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";

import StudentSkillsPage from "./pages/student/StudentSkillsPage";
import StudentMentorsPage from "./pages/student/StudentMentorsPage";
import StudentMentorRequestsPage from "./pages/student/StudentMentorRequestsPage";

import FacultyRequestsPage from "./pages/faculty/FacultyRequestsPage";

import AdminFacultyPage from "./pages/admin/AdminFacultyPage";
import AdminCoursesPage from "./pages/admin/AdminCoursesPage";
import AdminAnalyticsPage from "./pages/admin/AdminAnalyticsPage";

import { getStoredUser } from "./utils/storage";

function AppLayout() {
  const [user, setUser] = useState(() => getStoredUser());
  const location = useLocation();

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const role = user?.role || null;
  const isAuthPage = location.pathname === "/login";

  return (
    <>
      <Navbar user={user} onLogout={() => setUser(null)} />

      <div className={`container-fluid slg-app-shell px-0 pb-0 ${isAuthPage ? "" : ""}`}>
        <div className="row g-0" style={{ minHeight: "calc(100vh - var(--navbar-h))" }}>
          {!isAuthPage && user && (
            <div className="col-12 col-md-3 col-lg-2 p-0">
              <Sidebar role={role} />
            </div>
          )}
          <div className={`${isAuthPage || !user ? "col-12" : "col-12 col-md-9 col-lg-10"} p-0`}>
            <div className={isAuthPage ? "" : "slg-content"}>
              <Routes>
                <Route path="/login" element={<LoginPage onAuth={setUser} />} />
                {/* redirect /register → /login since only admin creates accounts */}
                <Route path="/register" element={<Navigate to="/login" replace />} />

                <Route path="/" element={<DashboardPage user={user} />} />

                <Route element={<ProtectedRoute user={user} />}>
                  {/* Student routes */}
                  <Route element={<RoleRoute user={user} allowed={["student"]} />}>
                    <Route path="/student/skills" element={<StudentSkillsPage />} />
                    <Route path="/student/mentors" element={<StudentMentorsPage />} />
                    <Route path="/student/mentor-requests" element={<StudentMentorRequestsPage />} />
                  </Route>

                  {/* Faculty routes */}
                  <Route element={<RoleRoute user={user} allowed={["faculty"]} />}>
                    <Route path="/faculty/requests" element={<FacultyRequestsPage />} />
                  </Route>

                  {/* Admin routes */}
                  <Route element={<RoleRoute user={user} allowed={["admin"]} />}>
                    <Route path="/admin/faculty" element={<AdminFacultyPage />} />
                    <Route path="/admin/courses" element={<AdminCoursesPage />} />
                    <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
                  </Route>
                </Route>

                <Route path="*" element={
                  <div className="empty-state" style={{ marginTop: "6rem" }}>
                    <div className="empty-icon">🔍</div>
                    <h4 style={{ color: "var(--text-2)" }}>Page not found</h4>
                  </div>
                } />
              </Routes>
            </div>
          </div>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="dark"
        toastStyle={{ background: "#111827", border: "1px solid rgba(148,163,184,0.1)", borderRadius: "0.75rem" }}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
