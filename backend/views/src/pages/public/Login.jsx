/* =========================================================
   LOGIN — port of login.html + login.js + login-role.js
   /login?role=invigilator opens the Invigilator tab.
   /login?expired=1&next=/admin/upload comes back after login.
========================================================= */

import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import { useAuth, homeFor } from "../../context/AuthContext";
import PasswordInput from "../../components/PasswordInput";
import Message from "../../components/Message";

const ROLES = {
  admin: {
    badge: "UNIVERSITY ADMIN",
    hero: "Log in to manage examinations & seating grids",
    label: "Admin email",
    placeholder: "admin@university.edu",
    autocomplete: "email"
  },
  invigilator: {
    badge: "INVIGILATOR",
    hero: "Log in to see your duties and mark attendance",
    label: "Invigilator ID",
    placeholder: "e.g. INV-0001-0007",
    autocomplete: "username"
  }
};

const EXPIRED_TEXT = "Your session ended (logins last 8 hours). Log in again with the same password.";

// only a page inside this app, e.g. "/invigilator/duty/EXM-0001-0001", never another website
function safeNext(next) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "";
  if (next.startsWith("/login")) return "";
  return next;
}

export default function Login() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading, login } = useAuth();
  const passwordRef = useRef(null);

  const role = ROLES[params.get("role")] ? params.get("role") : "admin";
  const r = ROLES[role];

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(params.get("expired") ? { ok: false, text: EXPIRED_TEXT } : null);

  // an email isn't an INV ID, so every tab switch starts clean
  useEffect(function () {
    setIdentifier("");
    setPassword("");
  }, [role]);

  function goTo(profile) {
    navigate(safeNext(params.get("next")) || homeFor(profile), { replace: true });
  }

  function switchRole(next) {
    if (next === role) return;   // clicking the open tab again keeps what you typed
    setMessage(null);
    let copy = new URLSearchParams(params);
    copy.set("role", next);
    copy.delete("expired");
    setParams(copy, { replace: true });
  }

  function handleTabKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    switchRole(role === "admin" ? "invigilator" : "admin");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;   // ignore double clicks

    let id = identifier.trim();
    if (role === "invigilator") { id = id.toUpperCase(); }   // inv-0001-0001 → INV-0001-0001

    if (!id || !password) {
      setMessage({ ok: false, text: role === "admin"
        ? "Please enter your email and password."
        : "Please enter your Invigilator ID and password." });
      return;
    }
    if (role === "admin" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(id)) {
      setMessage({ ok: false, text: "Enter a valid email." });
      return;
    }
    if (role === "invigilator" && !/^INV-\d{4}-\d{4}$/i.test(id)) {
      setMessage({ ok: false, text: "Invigilator IDs look like INV-0001-0007." });
      return;
    }

    setBusy(true);
    api("POST", "/auth/login", { role: role, identifier: id, password: password })
      .then(function (data) {
        setMessage({ ok: true, text: "✓ Logged in. Opening your dashboard..." });
        setTimeout(function () {
          login(data.token, data.user);
          goTo(data.user);
        }, 600);
      })
      .catch(function (err) {
        setMessage({ ok: false, text: err.message });
        setBusy(false);
        passwordRef.current?.select();
      });
  }

  // already logged in? skip the form
  if (!loading && user && !busy) {
    return <Navigate to={safeNext(params.get("next")) || homeFor(user)} replace />;
  }

  return (
    <main id="main">
      <div id="loginCard" className="authCard">

        <div id="cardHero">
          <div className="hero-top-row">
            <div className="logoMark">EM</div>
            <span className="authBadge font-mono" id="authBadge">{r.badge}</span>
          </div>
          <h2>Welcome back</h2>
          <p id="heroText">{r.hero}</p>
        </div>

        <div id="cardBody">
          {message && <Message id="message" type={message.ok ? "ok" : "error"}>{message.text}</Message>}

          <div className="roleTabs" role="tablist" aria-label="Who is logging in">
            {Object.keys(ROLES).map(function (key) {
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  className={"roleTab" + (role === key ? " active" : "")}
                  aria-selected={role === key}
                  onClick={function () { switchRole(key); }}
                  onKeyDown={handleTabKey}
                >
                  {key === "admin" ? "University admin" : "Invigilator"}
                </button>
              );
            })}
          </div>

          <form id="loginForm" noValidate onSubmit={handleSubmit}>
            <div className="formField">
              <label htmlFor="username">{r.label}</label>
              <input
                type="text"
                id="username"
                placeholder={r.placeholder}
                autoComplete={r.autocomplete}
                spellCheck="false"
                maxLength={254}
                required
                value={identifier}
                onChange={function (e) { setIdentifier(e.target.value); }}
              />
            </div>

            <div className="formField">
              <label htmlFor="password">Password</label>
              <PasswordInput
                key={role}
                ref={passwordRef}
                id="password"
                placeholder="Enter password"
                autoComplete="current-password"
                maxLength={128}
                required
                value={password}
                onChange={function (e) { setPassword(e.target.value); }}
              />
            </div>

            <div className="forgotRow">
              {role === "admin"
                ? <Link to="/forgot-password">Forgot password?</Link>
                : <span className="forgotNote">Forgot your password? Ask your exam admin.</span>}
            </div>

            <button type="submit" id="loginButton" className={"btnPrimary" + (busy ? " loading" : "")} disabled={busy}>
              <span className="btnText">{busy ? "Verifying..." : "Log in"}</span>
              <span className="btnSpinner" aria-hidden="true"></span>
            </button>
          </form>

          <div id="loginRedirect">
            {role === "admin" && (
              <span>New university? <Link to="/register">Register</Link><span className="separator">·</span></span>
            )}
            <Link to="/#lookup" className="studentLink">🎓 Student Seat Finder</Link>
          </div>
        </div>

      </div>
    </main>
  );
}
