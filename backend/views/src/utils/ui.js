/* =========================================================
   SHARED TAILWIND CLASS LISTS
   The same input and button look is used on many pages, so
   the classes live here once:  <input className={inputClass} />
========================================================= */

export const inputClass =
  "w-full rounded-lg border-[1.5px] border-line bg-[#fbfcfb] px-3.5 py-2.5 text-[15px] text-ink " +
  "transition hover:border-[#c9d1cc] focus:border-brand focus:bg-white focus:outline-none " +
  "focus:ring-3 focus:ring-brand/15";

export const primaryButton =
  "flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-[15px] font-semibold text-white " +
  "shadow-sm shadow-brand/25 transition hover:-translate-y-px hover:bg-brand-dark hover:shadow-md " +
  "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";

// smaller buttons for the dark navbar and the hero
export const navPrimaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white " +
  "shadow-sm transition hover:bg-brand-dark active:scale-[0.98]";

export const navGhostButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 px-4 py-2 text-sm font-medium " +
  "text-[#e5ede9] transition hover:bg-white/10 hover:text-white active:scale-[0.98]";

export const linkClass = "font-semibold text-brand hover:underline";

export const helpText = "mb-4 text-[13px] leading-relaxed text-ink/75";
