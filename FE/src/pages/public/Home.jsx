/* =========================================================
   HOME — port of index.html + index.js
   The repeated parts (features, steps, rules, team) are data
   lists rendered with map(); <Reveal> fades each card in.
========================================================= */

import { Link } from "react-router-dom";
import Reveal from "../../components/Reveal";
import HeroSeatPreview from "./home/HeroSeatPreview";
import FindMySeat from "./home/FindMySeat";
import { navPrimaryButton } from "../../utils/ui";

const FEATURES = [
  { icon: "🧩", tone: "bg-brand-tint border-brand-soft", title: "Smart Anti-Clash Seating", chip: "Zero Adjacent Pairs",
    text: "A constraint-satisfaction algorithm guarantees no two students taking the same exam sit next to each other, overflowing across halls when a room fills up." },
  { icon: "📅", tone: "bg-[#eaedea] border-line", title: "Clash-Free Scheduling", chip: "Real-time Validation",
    text: "Blocks an exam when a student already has another one at the same time, or when its halls are already full, before anything is published." },
  { icon: "🔍", tone: "bg-gold-soft border-[#ecd9b3]", title: "Instant Roll Lookup", chip: "Public · No Login",
    text: "Students enter their university ID and roll number to see their hall and desk, ending morning crowding around paper notice boards." },
  { icon: "🖨", tone: "bg-brand-tint border-brand-soft", title: "Printable Door Rosters", chip: "Print Ready",
    text: "One-click export of clean, paper-optimized seating charts and CSV reports for the invigilator." },
  { icon: "👥", tone: "bg-[#eaedea] border-line", title: "Invigilator Auto-Assign", chip: "1 : 30 Ratio",
    text: "Puts invigilators in every hall at one per 30 students, never on a subject they teach, and never more than two duties in a day." },
  { icon: "📋", tone: "bg-gold-soft border-[#ecd9b3]", title: "Invigilator Portal", chip: "Attendance & Incidents",
    text: "Invigilators log in with their INV- ID, see their duties, mark attendance and report incidents. A duty locks once attendance starts." },
  { icon: "📤", tone: "bg-brand-tint border-brand-soft", title: "Bulk Data Upload", chip: "4 Uploads",
    text: "Upload students, subjects, halls and invigilators from files instead of typing them in one by one." },
  { icon: "🏛", tone: "bg-[#eaedea] border-line", title: "University Accounts", chip: "Email Verified",
    text: "Each university registers with a verified email, gets its own UNI- ID, and only ever sees its own students, halls and exams." }
];

const STEPS = [
  { title: "Register Your University", text: "Sign up, open the link in your email, and get your UNI- ID." },
  { title: "Upload Your Data", text: "Add students, subjects, halls and invigilators. Invigilators get their own INV- logins." },
  { title: "Create Exams", text: "Pick a date, slot, subjects and halls. Clashes are blocked and every student is seated away from same-subject neighbours." },
  { title: "Assign and Publish", text: "Auto-assign invigilators. Students look up their desk, and invigilators see their duties." }
];

const METRICS = [
  { value: "0", label: "Adjacent Clashes" },
  { value: "100%", label: "Anti-Copy Grid" },
  { value: "<1s", label: "Solver Speed" }
];

const RULES = [
  { number: "4", label: "Neighbours Checked Per Seat" },
  { number: "1:30", label: "Invigilators to Students" },
  { number: "2", label: "Max Duties Per Day" },
  { number: "0", label: "Same-Subject Neighbours", success: true }
];

const TEAM = [
  { initial: "J", name: "Jiya", avatar: "bg-brand", role: "PLATFORM & EXAMS",
    bio: "The Express and MongoDB server, university registration and login, exam creation, clash checks and seating.",
    skills: ["Auth & JWT", "Seating Engine", "Clash Checks"] },
  { initial: "A", name: "Anupam", avatar: "bg-subject-b", role: "DATA & UPLOADS",
    bio: "Hall, subject and student data, file uploads with preview, the admin dashboard, timetable and Find My Seat.",
    skills: ["File Uploads", "Timetable", "Seat Lookup"] },
  { initial: "M", name: "Manmeet", avatar: "bg-gold", role: "INVIGILATORS & REPORTS",
    bio: "Invigilator accounts, the auto-assign algorithm, duties, attendance, incidents and admin reports.",
    skills: ["Auto-Assign", "Attendance", "Reports"] }
];

const heroGhostButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-base font-medium " +
  "text-white transition hover:bg-white/20 active:scale-[0.98]";

// one page section: same padding and width everywhere, with an optional heading
function Section({ id, className = "", tag, title, subtitle, children }) {
  return (
    <section id={id} className={"py-16 sm:py-18 " + className}>
      <div className="mx-auto max-w-6xl px-6">
        {title && (
          <Reveal className="mb-12 text-center sm:mb-13">
            <div className="mb-3 text-xs font-bold uppercase tracking-[0.1em] text-brand">{tag}</div>
            <h2 className="mb-4 font-serif text-3xl font-semibold tracking-tight sm:text-[2.35rem]">{title}</h2>
            <p className="mx-auto max-w-2xl text-[1.05rem] leading-relaxed text-muted">{subtitle}</p>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main>

      {/* ===================== HERO ===================== */}
      <section id="hero" className="relative overflow-hidden bg-ink pb-22 pt-18 text-white">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(15,122,92,0.18),transparent_40%),radial-gradient(circle_at_90%_80%,rgba(183,138,60,0.08),transparent_35%)]"
          aria-hidden="true"
        ></div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="animate-rise">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm font-bold tracking-[0.08em] text-[#d1ded8]">
              <span className="size-1.5 rounded-full bg-gold shadow-[0_0_8px_rgba(183,138,60,0.8)]"></span>
              Smart Seating. Zero Conflicts
            </div>

            <h1 className="mb-5 font-serif text-4xl leading-[1.12] font-semibold tracking-tight sm:text-[2.6rem] lg:text-[3.25rem]">
              Fair seating.<br />Clear schedules.<br /><em className="font-normal text-[#62d8b3]">Zero confusion.</em>
            </h1>

            <p className="mb-8 max-w-lg text-lg leading-relaxed text-[#c1cfc9]">
              Upload your students, subjects, halls and invigilators. ExamMatrix schedules exams without clashes,
              seats every student away from same-subject neighbours, puts invigilators in every hall, and shows
              each student their desk in seconds.
            </p>

            <div className="mb-10 flex flex-wrap items-center gap-4">
              <Link to="/register" className={navPrimaryButton + " px-6 py-3 text-base"}>Get started</Link>
              <Link to="/#lookup" className={heroGhostButton}>🎓 Find my seat</Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 border-t border-white/10 pt-6">
              {METRICS.map(function (m, i) {
                return (
                  <div key={m.label} className="flex items-center gap-5">
                    {i > 0 && <span className="hidden h-7 w-px bg-white/15 sm:block"></span>}
                    <div className="flex flex-col">
                      <span className="font-mono text-[1.35rem] font-bold">{m.value}</span>
                      <span className="text-xs text-[#9cb0a8]">{m.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <HeroSeatPreview />
        </div>
      </section>

      {/* ===================== FIND MY SEAT ===================== */}
      <Section id="lookup" className="border-b border-line bg-cream" tag="Student lookup"
        title="Find your exam seat instantly"
        subtitle="Enter your university ID and roll number to see your exams, dates, halls and desks. No login needed.">
        <Reveal><FindMySeat /></Reveal>
      </Section>

      {/* ===================== FEATURES ===================== */}
      <Section id="features" className="border-b border-line bg-white" tag="Core capabilities"
        title="Built for academic rigor, crafted for ease"
        subtitle="Every feature reduces exam admin workload while guaranteeing academic integrity.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(function (f, i) {
            return (
              <Reveal key={f.title} delay={(i % 4) * 80} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-line bg-cream p-7 transition duration-300 hover:-translate-y-1 hover:border-[#ccd5d0] hover:bg-white hover:shadow-lg">
                  <div className={"mb-5 grid size-11.5 place-items-center rounded-[10px] border text-[1.35rem] shadow-sm " + f.tone}>{f.icon}</div>
                  <h3 className="mb-3 font-serif text-xl font-semibold tracking-tight">{f.title}</h3>
                  <p className="mb-5 flex-grow text-[0.9125rem] leading-relaxed text-muted">{f.text}</p>
                  <span className="w-fit rounded-md border border-line bg-white px-2 py-1 font-mono text-[0.725rem] font-semibold">{f.chip}</span>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* ===================== HOW IT WORKS ===================== */}
      <Section id="workflow" className="border-b border-line bg-cream" tag="How it works"
        title="From sign-up to exam day"
        subtitle="Four steps take you from a new account to seated students and staffed halls.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(function (step, i) {
            return (
              <Reveal key={step.title} delay={i * 80} className="h-full">
                <div className="h-full rounded-2xl border border-line bg-white px-5.5 py-7 transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <span className="mb-3 block font-mono text-2xl font-extrabold text-brand">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mb-3.5 block size-2 rounded-full bg-gold"></span>
                  <h4 className="mb-2.5 font-serif text-lg font-semibold">{step.title}</h4>
                  <p className="text-sm leading-relaxed text-muted">{step.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* ===================== SHOWCASE ===================== */}
      <Section id="showcase" className="bg-cream">
        <Reveal>
          <div className="grid items-center gap-10 rounded-3xl bg-ink p-8 text-white sm:p-12 lg:grid-cols-2">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-[#9cb0a8]">
                <span className="size-1.5 rounded-full bg-brand"></span>ONE SYSTEM, THREE VIEWS
              </div>
              <h2 className="mb-4 font-serif text-3xl font-semibold tracking-tight">Designed for administrators, invigilators and students</h2>
              <p className="mb-7 leading-relaxed text-[#c1cfc9]">
                Admins plan exams and read reports, invigilators run their halls, and students find their seats.
                Everyone sees only what they need.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/login" className={navPrimaryButton + " px-5 py-2.5"}>Log in</Link>
                <Link to="/#lookup" className={heroGhostButton + " px-5 py-2.5 text-sm"}>Try Student Lookup</Link>
              </div>
            </div>

            {/* the rules the system enforces */}
            <div className="grid grid-cols-2 gap-4">
              {RULES.map(function (rule) {
                return (
                  <div
                    key={rule.label}
                    className={"rounded-xl border p-5 " + (rule.success ? "border-brand/40 bg-brand/15" : "border-white/10 bg-white/5")}
                  >
                    <span className="block font-mono text-3xl font-bold">{rule.number}</span>
                    <span className="text-xs text-[#9cb0a8]">{rule.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ===================== TEAM ===================== */}
      <Section id="developers" className="border-t border-line bg-white" tag="Engineering team"
        title="Built by our team"
        subtitle="Three of us built ExamMatrix together, from the seating engine to the backend and invigilator portal.">
        <div className="grid gap-6 md:grid-cols-3">
          {TEAM.map(function (dev, i) {
            return (
              <Reveal key={dev.name} delay={i * 80} className="h-full">
                <div className="h-full rounded-2xl border border-line bg-cream p-7 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <div className={"mx-auto mb-4 grid size-16 place-items-center rounded-full font-serif text-2xl font-semibold text-white " + dev.avatar}>{dev.initial}</div>
                  <h3 className="font-serif text-xl font-semibold">{dev.name}</h3>
                  <div className="mb-3 mt-1 text-[11px] font-bold tracking-[0.1em] text-brand">{dev.role}</div>
                  <p className="mb-4 text-sm leading-relaxed text-muted">{dev.bio}</p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {dev.skills.map(function (skill) {
                      return <span key={skill} className="rounded-full border border-line bg-white px-2.5 py-1 text-xs font-medium">{skill}</span>;
                    })}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* ===================== CTA ===================== */}
      <Section id="demo" className="bg-cream">
        <Reveal>
          <div className="rounded-3xl bg-brand px-8 py-14 text-center text-white">
            <h2 className="mb-3 font-serif text-3xl font-semibold tracking-tight">Calm, clash-free examinations.</h2>
            <p className="mx-auto mb-7 max-w-xl text-white/85">
              ExamMatrix handles seating, invigilation and scheduling for mid-semester and final examinations.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/register" className="rounded-lg bg-white px-5 py-2.5 font-medium text-brand transition hover:bg-brand-tint">Get started</Link>
              <Link to="/#lookup" className="rounded-lg border border-white/40 px-5 py-2.5 font-medium transition hover:bg-white/10">Try Student Lookup</Link>
            </div>
          </div>
        </Reveal>
      </Section>

    </main>
  );
}
