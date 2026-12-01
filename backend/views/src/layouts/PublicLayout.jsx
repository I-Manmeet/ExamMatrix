/* public navbar + footer (port of header.html + footer.html) */

import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Footer from "../components/Footer";

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // links like /#lookup: scroll to that section once the page has rendered
  useEffect(function () {
    setMenuOpen(false);
    if (!location.hash) { window.scrollTo(0, 0); return; }
    let target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }, [location.pathname, location.hash]);

  return (
    <>
      <header className="site-header" id="top">
        <div className="header-inner container">
          <Link to="/#top" className="brand-logo" aria-label="ExamMatrix Home">
            <span className="logo-mark">EM</span>
            <span className="logo-text">ExamMatrix</span>
          </Link>

          <nav className={"main-nav" + (menuOpen ? " open" : "")} id="mainNav" aria-label="Primary Navigation">
            <ul className="nav-list">
              <li><Link to="/#hero" className="nav-link active">Home</Link></li>
              <li><Link to="/#lookup" className="nav-link">Find my seat</Link></li>
              <li><Link to="/#features" className="nav-link">Features</Link></li>
              <li><Link to="/#workflow" className="nav-link">How it works</Link></li>
              <li><Link to="/#developers" className="nav-link">Team</Link></li>
            </ul>
          </nav>

          <div className="header-actions">
            <Link to="/login" className="btn btn-ghost">Log in</Link>
            <Link to="/register" className="btn btn-primary">Get started</Link>
            <button
              className="mobile-toggle"
              id="mobileToggle"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={function () { setMenuOpen(!menuOpen); }}
            >
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>

      <Outlet />

      <Footer />
    </>
  );
}
