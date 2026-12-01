/* invigilator navbar + footer (port of inv-header.html + inv-shell.js) */

import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";

export default function InvigilatorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login?role=invigilator");
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <NavLink to="/invigilator" className="brand-logo">
            <span className="logo-mark">EM</span>
            <span className="logo-text">ExamMatrix</span>
          </NavLink>

          <nav className="main-nav">
            <ul className="nav-list">
              <li><NavLink to="/invigilator" end className="nav-link">My Duties</NavLink></li>
            </ul>
          </nav>

          <div className="header-actions">
            <span className="font-mono text-sm" style={{ color: "#b5c2bd" }}>
              {user.name} · {user.invId}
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
