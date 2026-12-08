/* =========================================================
   AUTH CARD — the centred card used by every login page
   <AuthCard title="Welcome back" subtitle="..." badge="INVIGILATOR" wide>
     ...form...
     <CardFooter>Already have an account? ...</CardFooter>
   </AuthCard>
========================================================= */

import Logo from "./Logo";

export default function AuthCard({ title, subtitle, badge, wide, children }) {
  return (
    <main
      className={
        "flex min-h-[calc(100vh-136px)] items-center justify-center bg-cream px-4 py-12 sm:px-5 " +
        "bg-[radial-gradient(circle_at_50%_10%,rgba(15,122,92,0.08),transparent_60%)]"
      }
    >
      <div
        className={
          "w-full animate-rise overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-ink/10 " +
          (wide ? "max-w-[520px]" : "max-w-[420px]")
        }
      >
        <div className="bg-ink px-6 py-6 text-white sm:px-8 sm:py-7">
          <div className="mb-3.5 flex items-center justify-between">
            <Logo markOnly />
            {badge && (
              <span className="rounded border border-white/10 bg-white/10 px-2 py-0.5 font-mono text-[11px] tracking-wider text-[#d2ded9]">
                {badge}
              </span>
            )}
          </div>
          <h2 className="mb-1 font-serif text-[23px] font-semibold tracking-tight">{title}</h2>
          <p className="text-[13.5px] text-[#b7c7c1]">{subtitle}</p>
        </div>

        <div className="px-6 pb-8 pt-7 sm:px-8">{children}</div>
      </div>
    </main>
  );
}

// the line under the form, e.g. "Already have an account? Log in"
export function CardFooter({ children }) {
  return (
    <div className="mt-5 border-t border-line pt-4 text-center text-[13px] text-muted">{children}</div>
  );
}

// the round ✓ / ✉ above a success message
export function SuccessIcon({ children }) {
  return (
    <div className="mx-auto mb-3.5 grid size-13 animate-pop place-items-center rounded-full bg-brand-soft text-2xl font-extrabold text-brand">
      {children}
    </div>
  );
}
