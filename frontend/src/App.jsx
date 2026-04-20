import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";

import { getStoredUser } from "./utils/storage";
import StudentAssessPage from "./pages/student/StudentAssessPage";
import StudentGapResultPage from "./pages/student/StudentGapResultPage";
import StudentSuggestionsPage from "./pages/student/StudentSuggestionsPage";
import StudentMentorRequestsPage from "./pages/student/StudentMentorRequestsPage";
import StudentProgressPage from "./pages/student/StudentProgressPage";
import FacultyExpertisePage from "./pages/faculty/FacultyExpertisePage";
import FacultyRequestsPage from "./pages/faculty/FacultyRequestsPage";
import AdminSkillsPage from "./pages/admin/AdminSkillsPage";
import AdminAnalyticsPage from "./pages/admin/AdminAnalyticsPage";

function AppLayout() {
  const [user, setUser] = useState(() => getStoredUser());
  const location = useLocation();

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const role = useMemo(() => user?.role || null, [user]);
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <>
      <Navbar user={user} onLogout={() => setUser(null)} />

      <div className={`container-fluid slg-app-shell ${isAuthPage ? "auth-view" : ""}`}>
        <div className="row" style={{ minHeight: "calc(100vh - 64px)" }}>
          {!isAuthPage && (
            <div className="col-12 col-md-3 col-lg-2 p-0">
              <Sidebar role={role} />
            </div>
          )}
          <div className={`${isAuthPage ? "col-12" : "col-12 col-md-9 col-lg-10"} p-0 slg-content`}>
            <Routes>
              <Route path="/login" element={<LoginPage onAuth={setUser} />} />
              <Route path="/register" element={<RegisterPage onAuth={setUser} />} />

              <Route path="/" element={<DashboardPage user={user} />} />

              <Route element={<ProtectedRoute user={user} />}>
                <Route element={<RoleRoute user={user} allowed={["student"]} />}>
                  <Route path="/student/assess" element={<StudentAssessPage />} />
                  <Route path="/student/result" element={<StudentGapResultPage />} />
                  <Route path="/student/suggestions" element={<StudentSuggestionsPage />} />
                  <Route path="/student/progress" element={<StudentProgressPage />} />
                  <Route path="/student/mentor-requests" element={<StudentMentorRequestsPage />} />
                </Route>
                <Route element={<RoleRoute user={user} allowed={["faculty"]} />}>
                  <Route path="/faculty/expertise" element={<FacultyExpertisePage />} />
                  <Route path="/faculty/requests" element={<FacultyRequestsPage />} />
                </Route>
                <Route element={<RoleRoute user={user} allowed={["admin"]} />}>
                  <Route path="/admin/skills" element={<AdminSkillsPage />} />
                  <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<div className="p-3">Page not found</div>} />
            </Routes>
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={2500} />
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
