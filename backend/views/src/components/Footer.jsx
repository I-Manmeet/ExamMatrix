import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-container">

        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/#top" className="brand-logo footer-logo">
              <span className="logo-mark">EM</span>
              <span className="logo-text">ExamMatrix</span>
            </Link>
            <p className="footer-tagline">Clash-free exam seating, invigilator duties and a friction-free student seat finder.</p>
            <div className="footer-status">
              <span className="status-dot"></span>
              <span className="font-mono text-sm">All systems active</span>
            </div>
          </div>

          <div className="footer-links-group">
            <div className="footer-col">
              <h4 className="footer-heading">Platform</h4>
              <ul className="footer-list">
                <li><Link to="/#hero">Overview</Link></li>
                <li><Link to="/#features">Features</Link></li>
                <li><Link to="/#workflow">How It Works</Link></li>
                <li><Link to="/#lookup">Student Seat Finder</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Accounts</h4>
              <ul className="footer-list">
                <li><Link to="/login?role=admin">Admin Login</Link></li>
                <li><Link to="/login?role=invigilator">Invigilator Login</Link></li>
                <li><Link to="/register">Register University</Link></li>
                <li><Link to="/forgot-password">Forgot Password</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Developers</h4>
              <ul className="footer-list">
                <li><Link to="/#developers">Team</Link></li>
                <li><Link to="/#developers">Platform &amp; Exams</Link></li>
                <li><Link to="/#developers">Data &amp; Uploads</Link></li>
                <li><Link to="/#developers">Invigilators</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-copy">© 2026 ExamMatrix · Academic exam seating and invigilation.</div>
          <div className="footer-credits font-mono text-sm">No two same-subject students seated adjacent.</div>
        </div>

      </div>
    </footer>
  );
}
