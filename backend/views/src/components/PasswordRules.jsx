/* the five rule chips under a new-password field; each turns green when met
   <PasswordRules password={password} /> */

import { PASSWORD_RULES } from "../utils/passwordRules";

export default function PasswordRules({ password }) {
  return (
    <ul className="-mt-1.5 mb-5 flex flex-wrap gap-1.5">
      {PASSWORD_RULES.map(function (rule) {
        let ok = rule.test(password);
        return (
          <li
            key={rule.key}
            className={
              "rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition " +
              (ok ? "border-transparent bg-brand-soft text-brand" : "border-line bg-cream text-muted")
            }
          >
            {ok ? "✓ " : ""}{rule.label}
          </li>
        );
      })}
    </ul>
  );
}
