/* =========================================================
   DASHBOARD — port of dashboard.html + dashboard.js
   University name, upload status, every exam with
   Seating / Assign / Report buttons.
========================================================= */

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import Message from "../../components/Message";
import Spinner from "../../components/Spinner";
import {
  asList, sortExams, examStatus, formatDate,
  card, cardLabel, buttonPrimary, buttonGhost, STATUS_BADGE
} from "../../components/admin/examHelpers";

const DATASETS = [
  ["halls", "Halls"],
  ["subjects", "Subjects"],
  ["students", "Students"],
  ["invigilators", "Invigilators"]
];

function ExamCard({ exam, deleting, onDelete }) {
  const status = examStatus(exam);
  const id = encodeURIComponent(exam.examId);
  const subjects = exam.subjects || [];
  const halls = exam.halls || [];

  return (
    <article className={card + " flex flex-col"}>
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-serif text-lg font-semibold">{exam.examName || "Untitled exam"}</h3>
          <p className="font-mono text-xs text-muted">{exam.examId}</p>
        </div>
        <span className={"shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase " + STATUS_BADGE[status]}>
          {status}
        </span>
      </div>

      <p className="text-sm">{formatDate(exam.date)} · <span className="font-mono">{exam.slot || "No time set"}</span></p>
      {subjects.length > 0 && <p className="mt-1 text-[13px] text-muted">Subjects: {subjects.join(", ")}</p>}
      <p className="mt-1 text-[13px] text-muted">
        {exam.studentCount || 0} students · {halls.length} hall{halls.length === 1 ? "" : "s"}
      </p>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
        <Link to={"/admin/exams/" + id + "/seating"} className={buttonPrimary}>Seating</Link>
        <Link to={"/admin/exams/" + id + "/assign"} className={buttonGhost}>Assign</Link>
        <Link to={"/admin/exams/" + id + "/report"} className={buttonGhost}>Report</Link>
        <button type="button" disabled={deleting} onClick={function () { onDelete(exam); }}
          className="ml-auto text-[13px] font-semibold text-danger hover:underline disabled:opacity-60">
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </article>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [exams, setExams] = useState(null);       // null = still loading
  const [counts, setCounts] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("upcoming");
  const [deletingId, setDeletingId] = useState(null);
  const [refresh, setRefresh] = useState(0);

  // exams and upload counts together; ignore the reply if the page was left
  useEffect(function () {
    let active = true;
    Promise.all([api("GET", "/exams"), api("GET", "/uploads/status")])
      .then(function ([examReply, status]) {
        if (!active) return;
        setExams(sortExams(asList(examReply)));
        setCounts(status || {});
      })
      .catch(function (err) { if (active) setError(err.message); });
    return function () { active = false; };
  }, [refresh]);

  function handleRetry() {
    setError("");
    setExams(null);
    setRefresh(function (n) { return n + 1; });
  }

  function handleDelete(exam) {
    if (!window.confirm("Delete " + exam.examName + " (" + exam.examId + ")? Its seating and invigilator duties are removed too.")) return;
    setDeletingId(exam.examId);
    api("DELETE", "/exams/" + encodeURIComponent(exam.examId))
      .then(function () {
        setExams(function (prev) { return prev.filter(function (e) { return e.examId !== exam.examId; }); });
      })
      .catch(function (err) { setError(err.message); })
      .finally(function () { setDeletingId(null); });
  }

  const allUploaded = Boolean(counts) && DATASETS.every(function ([key]) { return counts[key] > 0; });
  const upcoming = exams ? exams.filter(function (e) { return examStatus(e) !== "previous"; }) : [];
  const previous = exams ? exams.filter(function (e) { return examStatus(e) === "previous"; }).reverse() : [];
  const shown = tab === "upcoming" ? upcoming : previous;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Dashboard</p>
          <h1 className="font-serif text-[28px] font-semibold">{user.university}</h1>
          <p className="text-sm text-muted">Welcome back, {user.name}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/timetable" className={buttonGhost}>Timetable</Link>
          <Link to="/admin/upload" className={buttonGhost}>Upload data</Link>
          {allUploaded && <Link to="/admin/exams/new" className={buttonPrimary}>+ Create exam</Link>}
        </div>
      </div>

      {error && (
        <div className="mb-4">
          <Message type="error">{error}</Message>
          {!exams && <button type="button" className={buttonGhost} onClick={handleRetry}>Try again</button>}
        </div>
      )}

      {!exams && !error && <Spinner text="Loading dashboard..." />}

      {exams && (
        <>
          {/* upload status */}
          <section className="mb-6">
            <p className={cardLabel}>Uploaded data</p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {DATASETS.map(function ([key, label]) {
                let n = counts[key] || 0;
                return (
                  <Link key={key} to="/admin/upload"
                    className="animate-rise rounded-xl border border-line bg-white p-4 transition hover:border-brand">
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
                    <p className="mt-1 font-serif text-[26px] font-semibold">{n}</p>
                    <p className={"text-xs " + (n ? "text-muted" : "font-semibold text-danger")}>
                      {n ? "saved" : "nothing uploaded"}
                    </p>
                  </Link>
                );
              })}
            </div>
            {!allUploaded && (
              <p className="mt-3 rounded-lg border-l-3 border-gold bg-gold-soft px-3.5 py-2.5 text-[13px]">
                Upload halls, subjects, students and invigilators before creating an exam.{" "}
                <Link to="/admin/upload" className="font-semibold text-brand hover:underline">Go to Upload →</Link>
              </p>
            )}
          </section>

          {/* exams */}
          <section>
            <div className="mb-4 flex flex-wrap gap-2" role="tablist">
              {[["upcoming", "Upcoming", upcoming.length], ["previous", "Previous", previous.length]].map(function ([key, label, n]) {
                let active = tab === key;
                return (
                  <button key={key} type="button" role="tab" aria-selected={active}
                    onClick={function () { setTab(key); }}
                    className={"rounded-full border px-3 py-1 text-[13px] font-semibold transition " +
                      (active ? "border-brand bg-brand text-white" : "border-line text-ink hover:border-brand")}>
                    {label} · {n}
                  </button>
                );
              })}
            </div>

            {shown.length === 0 ? (
              <div className={card + " text-center text-sm text-muted"}>
                {tab === "upcoming" ? "No upcoming exams." : "No previous exams yet."}
                {tab === "upcoming" && allUploaded && (
                  <> <Link to="/admin/exams/new" className="font-semibold text-brand hover:underline">Create one →</Link></>
                )}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map(function (exam) {
                  return (
                    <ExamCard key={exam.examId} exam={exam} deleting={deletingId === exam.examId} onDelete={handleDelete} />
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}