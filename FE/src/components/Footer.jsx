import { Link } from "react-router-dom";
import Logo from "./Logo";

const COLUMNS = [
  { heading: "Platform", links: [
    { to: "/#hero", label: "Overview" },
    { to: "/#features", label: "Features" },
    { to: "/#workflow", label: "How It Works" },
    { to: "/#lookup", label: "Student Seat Finder" }
  ] },
  { heading: "Accounts", links: [
    { to: "/login?role=admin", label: "Admin Login" },
    { to: "/login?role=invigilator", label: "Invigilator Login" },
    { to: "/register", label: "Register University" },
    { to: "/forgot-password", label: "Forgot Password" }
  ] },
  { heading: "Developers", links: [
    { to: "/#developers", label: "Team" },
    { to: "/#developers", label: "Platform & Exams" },
    { to: "/#developers", label: "Data & Uploads" },
    { to: "/#developers", label: "Invigilators" }
  ] }
];

export default function Footer() {
  return (
    <footer className="bg-ink text-[#b5c2bd]">
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-14">
        <div className="grid gap-10 md:grid-cols-[1.3fr_2fr]">
          <div>
            <Link to="/#top"><Logo /></Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">
              Clash-free exam seating, invigilator duties and a friction-free student seat finder.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 font-mono text-xs">
              <span className="size-2 animate-pulse rounded-full bg-brand"></span>
              All systems active
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map(function (col) {
              return (
                <div key={col.heading}>
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.1em] text-white">{col.heading}</h4>
                  <ul className="space-y-2 text-sm">
                    {col.links.map(function (link) {
                      return (
                        <li key={col.heading + link.label}>
                          <Link to={link.to} className="transition hover:text-white">{link.label}</Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs sm:flex-row sm:justify-between">
          <span>© 2026 ExamMatrix · Academic exam seating and invigilation.</span>
          <span className="font-mono">No two same-subject students seated adjacent.</span>
        </div>
      </div>
    </footer>
  );
}
