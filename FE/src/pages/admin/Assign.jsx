/* =========================================================
   ASSIGN INVIGILATORS — port of assign.html + assign.js
   /admin/exams/:examId/assign

   The server runs autoAssign.js and checks every rule. This
   page shows the board and sends the admin's choices back.
   Every change is saved straight away.

     GET    /exams                     → exams for the picker
     GET    /exams/:examId/duties      → the board
     POST   /exams/:examId/duties/auto → auto-assign, returns the board
     PUT    /exams/:examId/duties      → { hall, position, invId | null }
     DELETE /exams/:examId/duties      → clear all, returns the board
   Once attendance is marked the server locks duties (409).
========================================================= */

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../../api/client";
import Spinner from "../../components/Spinner";
import Message from "../../components/Message";
import { linkClass } from "../../utils/ui";
import { examPhase, PHASE_BADGE } from "../../utils/examTime";

function dutiesPath(examId) {
  return "/exams/" + encodeURIComponent(examId) + "/duties";
}

function formatDate(value) {
  let d = new Date(String(value || "") + "T00:00:00");
  return isNaN(d) ? String(value || "") : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const card = "rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6";
const button =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition " +
  "disabled:cursor-not-allowed disabled:opacity-50";

/* ---------- small pieces ---------- */

function StatCard({ label, value, tone }) {
  return (
    <div className={card + " animate-rise"}>
      <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</span>
      <div className={"mt-1 font-mono text-3xl font-bold " + (tone || "text-ink")}>{value}</div>
    </div>
  );
}

function Rules({ rules }) {
  let items = [
    "1 invigilator per " + rules.studentsPerInvigilator + " students, at least 1 per hall",
    "Nobody in two places in the same date and slot"
  ];
  if (rules.noOwnSubject) items.push("Teachers never invigilate a hall writing their own subject");
  items.push("At most " + rules.maxDutiesPerDay + " duties per person per day", "Unavailable dates are skipped");

  return (
    <div className={card}>
      <h3 className="font-serif text-lg font-semibold">Rules</h3>
      <p className="mb-3 text-[13px] text-muted">Checked by the server for every person and position.</p>
      <ul className="space-y-2 text-sm">
        {items.map(function (text) {
          return (
            <li key={text} className="flex gap-2">
              <span className="text-brand">✓</span><span>{text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    "Each hall needs ceil(students ÷ 30) invigilators, at least 1.",
    "After every pick, the position with the fewest eligible people is filled next.",
    "canInvigilate() checks: available that day, free in this slot, not teaching a subject in the hall, under the daily limit.",
    "From those who pass, the person with the fewest duties so far is chosen; ties are random.",
    "If nobody passes, the position is left unfilled with a reason. A rule is never broken to fill it."
  ];
  return (
    <div className="rounded-2xl bg-ink p-5 text-white sm:p-6">
      <h3 className="mb-3 font-serif text-lg font-semibold">How auto-assign works</h3>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-[#c1cfc9]">
        {steps.map(function (s) { return <li key={s}>{s}</li>; })}
      </ol>
    </div>
  );
}

// the dropdown for one position; people who break a rule are greyed out with the reason
function InvigilatorSelect({ position, invigilators, disabled, onChange }) {
  let known = invigilators.some(function (i) { return i.invId === position.assigned; });

  return (
    <select
      value={position.assigned || ""}
      disabled={disabled}
      onChange={function (e) { onChange(position, e.target.value || null); }}
      className={
        "w-full min-w-48 cursor-pointer rounded-lg border-[1.5px] bg-white px-3 py-2 text-sm transition focus:border-brand " +
        "focus:outline-none focus:ring-3 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60 " +
        (position.assigned ? "border-line" : "border-danger/50 bg-danger-soft")
      }
    >
      <option value="">— Unassigned —</option>

      {/* assigned person was deleted later: still show who is in the seat */}
      {position.assigned && !known && (
        <option value={position.assigned}>{position.assigned} (no longer in the invigilator list)</option>
      )}

      {invigilators.map(function (inv) {
        let check = position.options[inv.invId] || { ok: false, reason: "Not eligible" };
        let reason = check.ok ? "" : check.reason;
        let selected = position.assigned === inv.invId;
        return (
          <option key={inv.invId} value={inv.invId} disabled={Boolean(reason) && !selected}>
            {inv.name} · {inv.duties} {inv.duties === 1 ? "duty" : "duties"}{reason ? " — " + reason : ""}
          </option>
        );
      })}
    </select>
  );
}

function StatusBadge({ position }) {
  if (position.assigned) {
    return <span className="rounded-full bg-brand-soft px-2.5 py-1 font-mono text-xs font-semibold text-brand">✓ {position.assigned}</span>;
  }
  return (
    <div>
      <span className="rounded-full bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger">Unfilled</span>
      {position.unfilledReason && <p className="mt-1.5 text-xs text-danger">{position.unfilledReason}</p>}
    </div>
  );
}

// positions grouped by hall: one card per hall, one row per position
function HallList({ board, busy, onChange }) {
  let halls = [];
  board.positions.forEach(function (p) {
    let last = halls[halls.length - 1];
    if (last && last.hall === p.hall) last.positions.push(p);
    else halls.push({ hall: p.hall, students: p.students, codes: p.codes, positions: [p] });
  });

  return (
    <div className="space-y-4">
      {halls.map(function (h) {
        return (
          <div key={h.hall} className="overflow-hidden rounded-xl border border-line">
            <div className="flex flex-wrap items-baseline justify-between gap-2 bg-cream px-4 py-3">
              <strong className="font-serif text-base">{h.hall}</strong>
              <span className="text-xs text-muted">{h.students} students · {h.codes.join(", ")}</span>
            </div>
            {h.positions.map(function (p) {
              return (
                <div
                  key={p.hall + p.position}
                  className="grid items-center gap-3 border-t border-line px-4 py-3 sm:grid-cols-[3rem_1fr_auto]"
                >
                  <span className="font-mono text-sm font-semibold text-muted">#{p.position}</span>
                  <InvigilatorSelect position={p} invigilators={board.invigilators} disabled={busy} onChange={onChange} />
                  <StatusBadge position={p} />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- the page ---------- */

export default function Assign() {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exams, setExams] = useState([]);
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);       // a save is running → buttons and dropdowns are off
  const [message, setMessage] = useState(null);

  // the exam list for the picker, once
  useEffect(function () {
    api("GET", "/exams")
      .then(function (list) { setExams(Array.isArray(list) ? list : []); })
      .catch(function () { setExams([]); });
  }, []);

  // the board, every time the exam in the link changes
  useEffect(function () {
    let cancelled = false;   // a reply for an exam we've already left is ignored
    setLoading(true);
    setLoadError("");
    setMessage(null);
    setBoard(null);

    api("GET", dutiesPath(examId))
      .then(function (b) {
        if (cancelled) return;
        setBoard(b);
        if (!b.invigilators.length) {
          setMessage({ ok: false, text: "No invigilators uploaded yet. Add them on the Upload page first." });
        }
      })
      .catch(function (err) { if (!cancelled) setLoadError(err.message); })
      .finally(function () { if (!cancelled) setLoading(false); });

    return function () { cancelled = true; };
  }, [examId]);

  // run a save, put the new board on screen, show a message
  function save(request, successText) {
    setBusy(true);
    return request
      .then(function (b) {
        setBoard(b);
        let text = typeof successText === "function" ? successText(b) : successText;
        setMessage(text);
      })
      .catch(function (err) {
        setMessage({ ok: false, text: err.message });
        // someone else may have changed it, or it's locked → reload the real board
        return api("GET", dutiesPath(examId)).then(setBoard).catch(function () {});
      })
      .finally(function () { setBusy(false); });
  }

  function handleAuto() {
    let anyAssigned = board.positions.some(function (p) { return p.assigned; });
    if (anyAssigned && !window.confirm("Auto-assign replaces everyone already assigned to this exam. Continue?")) return;

    save(api("POST", dutiesPath(examId) + "/auto"), function (b) {
      let unfilled = b.positions.filter(function (p) { return !p.assigned; }).length;
      return unfilled
        ? { ok: false, text: unfilled + " position(s) could not be filled. See the reasons below." }
        : { ok: true, text: "All positions filled." };
    });
  }

  function handleClear() {
    if (!window.confirm("Remove every invigilator from this exam?")) return;
    save(api("DELETE", dutiesPath(examId)), { ok: true, text: "All positions cleared." });
  }

  function handleChange(position, invId) {
    let person = board.invigilators.find(function (i) { return i.invId === invId; });
    save(
      api("PUT", dutiesPath(examId), { hall: position.hall, position: position.position, invId: invId }),
      { ok: true, text: invId ? (person ? person.name : invId) + " assigned to " + position.hall + " #" + position.position + "." : "Position cleared." }
    );
  }

  // numbers for the stat cards
  let filled = board ? board.positions.filter(function (p) { return p.assigned; }).length : 0;
  let unfilled = board ? board.positions.length - filled : 0;
  let counts = board ? board.invigilators.map(function (i) { return i.duties; }) : [];
  let spread = counts.length ? Math.min.apply(null, counts) + "–" + Math.max.apply(null, counts) : "—";

  let hasSeats = Boolean(board && board.positions.length);
  let hasPeople = Boolean(board && board.invigilators.length);

  // once the exam has started the server refuses changes, so the page locks too
  let phase = board ? (board.phase || examPhase(board.exam)) : "upcoming";
  let locked = phase !== "upcoming";

  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-10">

      {/* header: title + exam picker + buttons */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Assign Invigilators</h1>
          <p className="mt-1 text-sm text-muted">
            {board
              ? board.exam.examName + " · " + formatDate(board.exam.date) + " · " + board.exam.slot
              : "Pick an exam, auto-assign, then swap anyone with the dropdowns."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={examId}
            disabled={!exams.length || busy}
            onChange={function (e) { navigate("/admin/exams/" + encodeURIComponent(e.target.value) + "/assign"); }}
            className="cursor-pointer rounded-lg border-[1.5px] border-line bg-white px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
          >
            {!exams.some(function (e) { return e.examId === examId; }) && <option value={examId}>{examId}</option>}
            {exams.map(function (e) {
              return <option key={e.examId} value={e.examId}>{e.examId} · {e.examName}</option>;
            })}
          </select>
          <button
            type="button"
            className={button + " border border-danger/30 bg-danger-soft text-danger hover:bg-danger/10"}
            disabled={busy || locked || !filled}
            onClick={handleClear}
          >
            Clear
          </button>
          <button
            type="button"
            className={button + " bg-brand text-white shadow-sm hover:bg-brand-dark"}
            disabled={busy || locked || !hasSeats || !hasPeople}
            onClick={handleAuto}
          >
            {busy ? <span className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"></span> : "⚡"}
            Auto-assign
          </button>
        </div>
      </div>

      {/* stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Positions needed" value={board ? board.positions.length : 0} />
        <StatCard label="Filled" value={filled} tone="text-brand" />
        <StatCard label="Unfilled" value={unfilled} tone={unfilled ? "text-danger" : "text-ink"} />
        <StatCard label="Duty spread (min–max)" value={spread} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">

        {/* halls and positions */}
        <div className={card}>
          <h3 className="font-serif text-lg font-semibold">Halls &amp; Positions</h3>
          <p className="mb-4 text-[13px] text-muted">People who break a rule are greyed out with the reason.</p>

          {locked && (
            <div className="mb-4 rounded-lg border border-line bg-cream px-4 py-3 text-sm">
              <span className={"mr-2 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase " + PHASE_BADGE[phase].className}>{PHASE_BADGE[phase].text}</span>
              {board.lockedReason || (phase === "live" ? "This exam has started, so its invigilators can't be changed." : "This exam is over, so its invigilators can't be changed.")}
            </div>
          )}

          {message && <Message type={message.ok ? "ok" : "error"}>{message.text}</Message>}

          {loading && <Spinner text="Fetching halls and invigilators..." />}

          {!loading && loadError && (
            <div className="py-10 text-center">
              <p className="mb-2 font-semibold">Could not load this exam</p>
              <p className="mb-4 text-sm text-muted">{loadError}</p>
              <Link to="/admin" className={linkClass}>Back to dashboard</Link>
            </div>
          )}

          {!loading && board && !hasSeats && (
            <div className="py-10 text-center">
              <p className="mb-2 font-semibold">No seated halls for this exam</p>
              <p className="text-sm text-muted">Generate seating first.</p>
            </div>
          )}

          {!loading && board && hasSeats && <HallList board={board} busy={busy || locked} onChange={handleChange} />}
        </div>

        {/* rules + explanation */}
        <div className="flex flex-col gap-6">
          {board && <Rules rules={board.rules} />}
          <HowItWorks />
        </div>
      </div>
    </main>
  );
}
