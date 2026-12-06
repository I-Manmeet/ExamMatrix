/* =========================================================
   REGISTER — port of register.html + register.js
   Starts a university registration. The server emails a
   verification link; the UNI- ID is given after it's opened.
========================================================= */

import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { getPasswordError, EMAIL_PATTERN } from "../../utils/passwordRules";
import { inputClass, primaryButton, linkClass, helpText } from "../../utils/ui";
import AuthCard, { CardFooter, SuccessIcon } from "../../components/AuthCard";
import Field from "../../components/Field";
import PasswordInput from "../../components/PasswordInput";
import PasswordRules from "../../components/PasswordRules";
import Message from "../../components/Message";
import useCooldown from "../../hooks/useCooldown";

const EMPTY_FORM = { name: "", city: "", contact: "", email: "", password: "", confirmPassword: "" };

const ROLE_LINKS = [
  { to: "/#lookup", icon: "🎓", title: "Student?", text: "Find your exam seat. No account needed." },
  { to: "/login?role=invigilator", icon: "🧑‍🏫", title: "Invigilator?", text: "Your admin creates your account. Log in here." }
];

const sectionHeading = "mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-muted";

// same rules as backend/utils/validateUniversity.js
function validate(form) {
  if (Object.values(form).some(function (v) { return v.trim() === ""; })) return "Please fill in all fields.";
  if (form.name.trim().length < 3) return "University name must be at least 3 characters.";
  if (form.city.trim().length < 2) return "Enter a valid city.";
  if (!/^\+?[0-9]{10,15}$/.test(form.contact.replace(/[\s-]/g, ""))) return "Contact number must be 10 to 15 digits.";
  if (!EMAIL_PATTERN.test(form.email.trim())) return "Enter a valid email.";
  let passwordError = getPasswordError(form.password);
  if (passwordError) return passwordError;
  if (form.password !== form.confirmPassword) return "Passwords do not match.";
  return "";
}

export default function Register() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [sentTo, setSentTo] = useState("");
  const [resending, setResending] = useState(false);
  const [coolingDown, startCooldown] = useCooldown(60000);

  // one handler for every field, keyed by the input's name
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;   // ignore double clicks

    let error = validate(form);
    if (error) { setMessage({ ok: false, text: error }); return; }

    setBusy(true);
    api("POST", "/universities", {
      name: form.name.trim(),
      city: form.city.trim(),
      contact: form.contact.trim(),
      email: form.email.trim(),
      password: form.password
    })
      .then(function (data) {
        setMessage(null);
        setSentTo(data.email);
      })
      .catch(function (err) { setMessage({ ok: false, text: err.message }); })
      .finally(function () { setBusy(false); });
  }

  // "Send the link again": one try per minute, matching the server
  function handleResend() {
    if (resending || coolingDown) return;
    setResending(true);
    api("POST", "/universities/resend-verification", { email: sentTo })
      .then(function (data) {
        setMessage({ ok: true, text: data.message });
        startCooldown();
      })
      .catch(function (err) { setMessage({ ok: false, text: err.message }); })
      .finally(function () { setResending(false); });
  }

  function startAgain() {
    setSentTo("");
    setForm(EMPTY_FORM);
    setMessage(null);
  }

  return (
    <AuthCard title="Register your university" subtitle="Set up your ExamMatrix admin account" wide>
      {message && <Message id="message" type={message.ok ? "ok" : "error"}>{message.text}</Message>}

      {sentTo ? (
        <div className="animate-rise text-center">
          <SuccessIcon>✉</SuccessIcon>
          <h3 className="mb-4 font-serif text-[21px] font-semibold">Check your inbox</h3>
          <p className="mb-5 text-[13px] leading-relaxed text-ink/75">
            We've sent a verification link to <strong>{sentTo}</strong>.
            Open it within 24 hours to finish registering. Your University ID appears after that.
          </p>
          <p className={helpText}>Didn't get it? Check spam, or</p>
          <button type="button" className={primaryButton} disabled={resending || coolingDown} onClick={handleResend}>
            {resending ? "Sending..." : coolingDown ? "Sent. Try again in a minute" : "Send the link again"}
          </button>
          <p className="mt-3 text-[13px] text-ink/75">
            Wrong email? <button type="button" className={linkClass + " cursor-pointer"} onClick={startAgain}>Start again</button>
          </p>
        </div>
      ) : (
        <>
          <form noValidate onSubmit={handleSubmit}>
            <p className={sectionHeading}>University details</p>

            <Field id="name" label="University name">
              <input type="text" id="name" name="name" className={inputClass} placeholder="e.g. Chitkara University" maxLength={100}
                value={form.name} onChange={handleChange} />
            </Field>

            {/* two fields side by side, stacked on phones */}
            <div className="grid gap-x-3.5 sm:grid-cols-2">
              <Field id="city" label="City">
                <input type="text" id="city" name="city" className={inputClass} placeholder="e.g. Chandigarh" maxLength={60}
                  value={form.city} onChange={handleChange} />
              </Field>
              <Field id="contact" label="Contact number">
                <input type="tel" id="contact" name="contact" className={inputClass} placeholder="e.g. 9876543210" maxLength={16} inputMode="tel"
                  value={form.contact} onChange={handleChange} />
              </Field>
            </div>

            <p className={sectionHeading + " mt-1.5 border-t border-line pt-4"}>Admin login</p>

            <Field id="email" label="Admin email">
              <input type="email" id="email" name="email" className={inputClass} placeholder="admin@university.edu" autoComplete="email" maxLength={254}
                value={form.email} onChange={handleChange} />
            </Field>

            <div className="grid gap-x-3.5 sm:grid-cols-2">
              <Field id="password" label="Password">
                <PasswordInput id="password" name="password" placeholder="Choose a password" autoComplete="new-password" maxLength={64}
                  value={form.password} onChange={handleChange} />
              </Field>
              <Field id="confirmPassword" label="Confirm password">
                <PasswordInput id="confirmPassword" name="confirmPassword" placeholder="Repeat it" autoComplete="new-password" maxLength={64}
                  value={form.confirmPassword} onChange={handleChange} />
              </Field>
            </div>

            <PasswordRules password={form.password} />

            <button type="submit" className={primaryButton} disabled={busy}>
              {busy ? "Sending link..." : "Register university"}
            </button>
          </form>

          <CardFooter>Already have an account? <Link to="/login" className={linkClass}>Log in</Link></CardFooter>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {ROLE_LINKS.map(function (link) {
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-start gap-2.5 rounded-[10px] border border-line bg-white p-3 transition hover:-translate-y-px hover:border-brand hover:shadow-md"
                >
                  <span className="text-lg leading-tight">{link.icon}</span>
                  <span>
                    <strong className="mb-0.5 block text-[13px]">{link.title}</strong>
                    <small className="block text-[11.5px] leading-snug text-muted">{link.text}</small>
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </AuthCard>
  );
}
