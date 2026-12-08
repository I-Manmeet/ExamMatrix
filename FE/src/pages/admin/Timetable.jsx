/* =========================================================
   TIMETABLE — a month calendar of every exam
   Click a day to see its exams below the calendar.
   GET /exams → every exam of this university
========================================================= */

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import Message from "../../components/Message";
import Spinner from "../../components/Spinner";
import {
  asList, sortExams, groupBy, examDate, todayString, formatDate, card, cardLabel, buttonGhost, buttonPrimary
} from "../../components/admin/examHelpers";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function pad(n) { return String(n).padStart(2, "0"); }

// "2026-12-08" for a year, month (0-11) and day
function dayKey(year, month, day) {
  return year + "-" + pad(month + 1) + "-" + pad(day);
}

// every cell of the month grid: null for the blanks before the 1st, then each day
function monthCells(year, month) {
  let firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;   // Monday = 0
  let daysInMonth = new Date(year, month + 1, 0).getDate();
  let cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return cells;
}

// colour of an exam chip: past, today or upcoming
function chipClass(date, today) {
  if (date < today) return "bg-cream text-muted";
  if (date === today) return "bg-gold-soft text-gold";
  return "bg-brand-soft text-brand";
}

export default function Timetable() {
  const today = todayString();

  const [exams, setExams] = useState(null);
  const [error, setError] = useState("");
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [month, setMonth] = useState(Number(today.slice(5, 7)) - 1);
  const [selected, setSelected] = useState(today);

  useEffect(function () {
    let active = true;
    api("GET", "/exams")
      .then(function (reply) { if (active) setExams(sortExams(asList(reply))); })
      .catch(function (err) { if (active) setError(err.message); });
    return function () { active = false; };
  }, []);

  // exams by date: { "2026-12-08": [exam, ...] }
  let byDate = {};
  groupBy(exams || [], examDate).forEach(function ([date, list]) { byDate[date] = list; });

  let monthPrefix = year + "-" + pad(month + 1);
  let inMonth = (exams || []).filter(function (e) { return examDate(e).startsWith(monthPrefix); });
  let monthName = new Date(year, month, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  let selectedExams = byDate[selected] || [];

  function changeMonth(step) {
    let d = new Date(year, month + step, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  function goToday() {
    setYear(Number(today.slice(0, 4)));
    setMonth(Number(today.slice(5, 7)) - 1);
    setSelected(today);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-[28px] font-semibold">Timetable</h1>
          <p className="text-sm text-muted">
            {exams ? inMonth.length + " exam(s) in " + monthName : "Every exam on a calendar"}
          </p>
        </div>
        <Link to="/admin/exams/new" className={buttonPrimary}>+ Create exam</Link>
      </div>

      {error && <Message type="error">{error}</Message>}
      {!exams && !error && <Spinner text="Loading timetable..." />}

      {exams && (
        <>
          {/* calendar */}
          <section className={card + " mb-5"}>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h2 className="mr-auto font-serif text-xl font-semibold">{monthName}</h2>
              <button type="button" onClick={function () { changeMonth(-1); }} className={buttonGhost} aria-label="Previous month">←</button>
              <button type="button" onClick={goToday} className={buttonGhost}>Today</button>
              <button type="button" onClick={function () { changeMonth(1); }} className={buttonGhost} aria-label="Next month">→</button>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {WEEKDAYS.map(function (w) {
                return <p key={w} className="pb-1 text-center text-[11px] font-bold uppercase tracking-wide text-muted">{w}</p>;
              })}

              {monthCells(year, month).map(function (day, i) {
                if (!day) return <div key={"blank" + i} />;
                let key = dayKey(year, month, day);
                let list = byDate[key] || [];
                let isToday = key === today;
                let isSelected = key === selected;
                return (
                  <button type="button" key={key} onClick={function () { setSelected(key); }}
                    className={"flex min-h-16 flex-col rounded-lg border p-1.5 text-left transition sm:min-h-24 " +
                      (isSelected ? "border-brand bg-brand-tint " : "border-line hover:border-brand ") +
                      (key < today ? "opacity-70" : "")}>
                    <span className={"mb-1 inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold " +
                      (isToday ? "bg-brand text-white" : "text-ink")}>
                      {day}
                    </span>

                    {/* phones: just a count */}
                    {list.length > 0 && (
                      <span className={"rounded px-1 text-[10px] font-bold sm:hidden " + chipClass(key, today)}>{list.length}</span>
                    )}

                    {/* bigger screens: up to 2 exams, then "+ more" */}
                    <span className="hidden space-y-1 sm:block">
                      {list.slice(0, 2).map(function (exam) {
                        return (
                          <span key={exam.examId} title={exam.slot + " · " + exam.examName}
                            className={"block truncate rounded px-1.5 py-0.5 text-[11px] font-semibold " + chipClass(key, today)}>
                            <span className="font-mono">{String(exam.slot || "").slice(0, 5)}</span> {exam.examName}
                          </span>
                        );
                      })}
                      {list.length > 2 && <span className="block text-[11px] text-muted">+{list.length - 2} more</span>}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* legend */}
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
              <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-brand-soft" /> Upcoming</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-gold-soft" /> Today</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-cream" /> Past</span>
            </div>
          </section>

          {/* the selected day */}
          <section className={card}>
            <div className="mb-4 flex items-center gap-2">
              <h2 className="font-serif text-lg font-semibold">{formatDate(selected)}</h2>
              {selected === today && (
                <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-bold uppercase text-gold">Today</span>
              )}
              <span className="ml-auto text-xs text-muted">{selectedExams.length} exam(s)</span>
            </div>

            {selectedExams.length === 0 && (
              <p className="text-sm text-muted">
                No exams on this day.{" "}
                {selected >= today && (
                  <Link to="/admin/exams/new" className="font-semibold text-brand hover:underline">Create exam →</Link>
                )}
              </p>
            )}

            <div className="space-y-4">
              {groupBy(selectedExams, function (e) { return e.slot || "No time set"; }).map(function ([slot, slotExams]) {
                return (
                  <div key={slot} className="flex flex-col gap-2 sm:flex-row sm:gap-4">
                    <p className={cardLabel + " mb-0 font-mono sm:w-32 sm:shrink-0 sm:pt-3"}>{slot}</p>
                    <div className="grid flex-1 gap-2 md:grid-cols-2">
                      {slotExams.map(function (exam) {
                        let id = encodeURIComponent(exam.examId);
                        return (
                          <div key={exam.examId} className="rounded-lg border border-line p-3">
                            <p className="text-sm font-semibold">{exam.examName}</p>
                            <p className="mt-0.5 text-[13px] text-muted">{(exam.subjects || []).join(", ") || "No subjects"}</p>
                            <p className="text-[13px] text-muted">
                              {(exam.halls || []).join(", ") || "No halls"} · {exam.studentCount || 0} students
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <Link to={"/admin/exams/" + id + "/seating"} className={buttonGhost + " px-2.5 py-1 text-xs"}>Seating</Link>
                              <Link to={"/admin/exams/" + id + "/assign"} className={buttonGhost + " px-2.5 py-1 text-xs"}>Assign</Link>
                              <Link to={"/admin/exams/" + id + "/report"} className={buttonGhost + " px-2.5 py-1 text-xs"}>Report</Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
