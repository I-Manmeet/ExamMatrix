/* =========================================================
   RESET PASSWORD — port of reset-password.html + .js
   Same password rules as Register and the server.
========================================================= */

import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import { cleanToken, getPasswordError } from "../../utils/passwordRules";
import { primaryButton, linkClass, helpText } from "../../utils/ui";
import AuthCard, { CardFooter, SuccessIcon } from "../../components/AuthCard";
import Field from "../../components/Field";
import PasswordInput from "../../components/PasswordInput";
import PasswordRules from "../../components/PasswordRules";
import Message from "../../components/Message";

const BROKEN_LINK = { ok: false, text: "This reset link is missing or broken. Ask for a new one below." };

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = cleanToken(params.get("token"));

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState(token ? null : BROKEN_LINK);

  function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    if (getPasswordError(password)) {
      setMessage({ ok: false, text: "Your password doesn't meet all the rules yet." });
      return;
    }
    if (password !== confirm) {
      setMessage({ ok: false, text: "Passwords do not match." });
      return;
    }

    setBusy(true);
    api("POST", "/universities/reset-password", { token: token, password: password })
      .then(function () {
        setMessage(null);
        setDone(true);
      })
      .catch(function (err) { setMessage({ ok: false, text: err.message }); })
      .finally(function () { setBusy(false); });
  }

  return (
    <AuthCard title="Choose a new password" subtitle="For your ExamMatrix admin account">
      {message && <Message id="message" type={message.ok ? "ok" : "error"}>{message.text}</Message>}

      {done ? (
        <div className="animate-rise">
          <SuccessIcon>✓</SuccessIcon>
          <p className={helpText + " text-center"}>Your password is updated.</p>
          <Link to="/login" className={primaryButton}>Go to login</Link>
        </div>
      ) : (
        <>
          {token && (
            <form noValidate onSubmit={handleSubmit}>
              <Field id="password" label="New password">
                <PasswordInput id="password" placeholder="Choose a password" autoComplete="new-password" maxLength={64}
                  value={password} onChange={function (e) { setPassword(e.target.value); }} />
              </Field>

              <Field id="confirmPassword" label="Confirm new password">
                <PasswordInput id="confirmPassword" placeholder="Repeat it" autoComplete="new-password" maxLength={64}
                  value={confirm} onChange={function (e) { setConfirm(e.target.value); }} />
              </Field>

              <PasswordRules password={password} />

              <button type="submit" className={primaryButton} disabled={busy}>
                {busy ? "Updating..." : "Update password"}
              </button>
            </form>
          )}

          <CardFooter>Need a new link? <Link to="/forgot-password" className={linkClass}>Send another</Link></CardFooter>
        </>
      )}
    </AuthCard>
  );
}
