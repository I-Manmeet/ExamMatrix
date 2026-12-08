/* =========================================================
   PASSWORD RULES — same as backend/utils/validateUniversity.js
   Used by Register and Reset Password.
========================================================= */

const specialChar = /[!@#$%^&*(),.?":{}|<>_\-\\[\]/+=;'`~]/;

export const PASSWORD_RULES = [
  { key: "length", label: "6+ characters", test: function (p) { return p.length >= 6 && p.length <= 64; } },
  { key: "upper", label: "Capital letter", test: function (p) { return /[A-Z]/.test(p); } },
  { key: "lower", label: "Small letter", test: function (p) { return /[a-z]/.test(p); } },
  { key: "number", label: "Number", test: function (p) { return /[0-9]/.test(p); } },
  { key: "special", label: "Special character", test: function (p) { return specialChar.test(p); } }
];

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// "" when the password is fine, otherwise a sentence saying what's missing
export function getPasswordError(password) {
  if (!PASSWORD_RULES[0].test(password)) return "Password must be 6 to 64 characters.";

  let names = { upper: "capital letter", lower: "small letter", number: "number", special: "special character" };
  let missing = PASSWORD_RULES
    .filter(function (rule) { return rule.key !== "length" && !rule.test(password); })
    .map(function (rule) { return names[rule.key]; });

  if (missing.length === 0) return "";
  if (missing.length === 1) return "Add a " + missing[0] + ".";
  if (missing.length === 2) return "Add a " + missing[0] + " and " + missing[1] + ".";

  let last = missing.pop();
  return "Add a " + missing.join(", ") + ", and " + last + ".";
}

// the 64-character code from ?token=... or "" if missing/broken
export function cleanToken(token) {
  return /^[a-f0-9]{64}$/.test(token || "") ? token : "";
}
