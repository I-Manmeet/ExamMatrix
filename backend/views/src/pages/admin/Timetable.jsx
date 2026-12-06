/* =========================================================
   TIMETABLE — every exam grouped by date, then by time slot
========================================================= */

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import Message from "../../components/Message";
import Spinner from "../../components/Spinner";
import {
  asList, sortExams, groupBy, examDate, todayString, formatDate, card, cardLabel, buttonGhost
} from "../../components/admin/examHelpers";

export default function Timetable() {
  const [exams, setExams] = useState(null);
  const [error, setError] = useState("");
  const [showPast, setShowPast] = useState(false);

  useEffect(function () {
    let active = true;
    api("GET", "/exams")
      .then(function (reply) { if (active) setExams(sortExams(asList(reply))); })
      .catch(function (err) { if (active) setError(err.message); });
    return function () { active = false; };
  }, []);

  const today = todayString();
  const visible = exams ? exams.filter(function (e) { return showPast || examDate(e) >= today; }) : [];
  const pastCount = exams ? exams.length - exams.filter(function (e) { return examDate(e) >= today; }).length : 0;
  const days = groupBy(visible, examDate);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-[28px] font-semibold">Timetable</h1>
          <p className="text-sm text-muted">
            {exams ? visible.length + " exam(s) on " + days.length + " day(s)" : "Every exam by date and time"}
          </p>
        </div>
        {pastCount > 0 && (
          <label className="flex items-center gap-2 text-[13px] font-semibold">
            <input type="checkbox" checked={showPast} onChange={function (e) { setShowPast(e.target.checked); }} />
            Show past exams ({pastCount})
          </label>
        )}
      </div>

      {error && <Message type="error">{error}</Message>}
      {!exams && !error && <Spinner text="Loading timetable..." />}

      {exams && days.length === 0 && (
        <div className={card + " text-center text-sm text-muted"}>
          {exams.length ? "No upcoming exams. Tick “Show past exams” to see earlier ones." : "No exams scheduled yet."}{" "}
          <Link to="/admin/exams/new" className="font-semibold text-brand hover:underline">Create exam →</Link>
        </div>
      )}

      <div className="space-y-5">
        {days.map(function ([date, dayExams]) {
          return (
            <section key={date} className={card + (date === today ? " border-brand" : "")}>
              <div className="mb-4 flex items-center gap-2">
                <h2 className="font-serif text-lg font-semibold">{formatDate(date)}</h2>
                {date === today && (
                  <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-bold uppercase text-gold">Today</span>
                )}
                <span className="ml-auto text-xs text-muted">{dayExams.length} exam(s)</span>
              </div>

              <div className="space-y-4">
                {groupBy(dayExams, function (e) { return e.slot || "No time set"; }).map(function ([slot, slotExams]) {
                  return (
                    <div key={slot} className="flex flex-col gap-2 sm:flex-row sm:gap-4">
                      <p className={cardLabel + " mb-0 font-mono sm:w-32 sm:shrink-0 sm:pt-3"}>{slot}</p>
                      <div className="grid flex-1 gap-2 md:grid-cols-2">
                        {slotExams.map(function (exam) {
                          return (
                            <div key={exam.examId} className="rounded-lg border border-line p-3">
                              <p className="text-sm font-semibold">{exam.examName}</p>
                              <p className="mt-0.5 text-[13px] text-muted">
                                {(exam.subjects || []).join(", ") || "No subjects"}
                              </p>
                              <p className="text-[13px] text-muted">
                                {(exam.halls || []).join(", ") || "No halls"} · {exam.studentCount || 0} students
                              </p>
                              <Link to={"/admin/exams/" + encodeURIComponent(exam.examId) + "/report"}
                                className={buttonGhost + " mt-2 px-2.5 py-1 text-xs"}>Report</Link>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}