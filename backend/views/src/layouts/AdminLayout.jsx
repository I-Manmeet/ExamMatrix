/* logged-in admin navbar + footer (port of app-header.html + app-shell.js)
   ProtectedRoute has already checked the login, so user is always set here.
   Seating, Assign and Report need an exam, so they're opened from the
   dashboard's exam rows instead of the navbar. */

import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";

const LINKS = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/upload", label: "Upload" },
  { to: "/admin/exams/new", label: "Create" },
  { to: "/admin/timetable", label: "Timetable" }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <NavLink to="/admin" className="brand-logo">
            <span className="logo-mark">EM</span>
            <span className="logo-text">ExamMatrix</span>
          </NavLink>

          <nav className="main-nav">
            <ul className="nav-list">
              {LINKS.map(function (link) {
                return (
                  <li key={link.to}>
                    <NavLink to={link.to} end={link.end} className="nav-link">{link.label}</NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="header-actions">
            <span className="font-mono text-sm" style={{ color: "#b5c2bd" }}>
              {user.name} · {user.university}
            </span>
            <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
          </div>
        </div>
      </header>

      <Outlet />

      <Footer />
    </>
  );
}
