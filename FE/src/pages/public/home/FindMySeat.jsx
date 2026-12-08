/* =========================================================
   FIND MY SEAT — asks the server, no login needed
   GET /public/seat?uni=UNI-0001&roll=24AI1001
========================================================= */

import { useState } from "react";
import { api } from "../../../api/client";

const UNI_KEY = "em_lookupUni";

const lookupInput =
  "w-full flex-1 rounded-lg border border-line bg-cream px-3.5 py-3 font-mono text-base text-ink transition " +
  "focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15";

function formatDate(d) {
  let date = new Date(d);
  return isNaN(date) ? d : date.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}

// finished? the slot's end time has passed
function isPast(seat) {
  let end = String(seat.slot || "").split("-")[1];
  let endAt = new Date(seat.date + "T" + end + ":00");
  return !isNaN(endAt.getTime()) && Date.now() > endAt.getTime();
}

function ResultLine({ label, value, mono }) {
  return (
    <p className="flex flex-col gap-0.5 border-b border-dashed border-line py-2 text-[15px] last:border-b-0 sm:flex-row sm:items-baseline sm:gap-3">
      <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted sm:w-24 sm:shrink-0">{label}</span>
      <span className={"font-medium" + (mono ? " font-mono" : "")}>{value}</span>
    </p>
  );
}

export default function FindMySeat() {
  // remember the university ID so students only type it once
  const [uni, setUni] = useState(function () { return localStorage.getItem(UNI_KEY) || ""; });
  const [roll, setRoll] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);     // { roll, seats }
  const [notice, setNotice] = useState("");       // yellow box: empty input, not seated, server error

  function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    let uniId = uni.trim().toUpperCase();
    let rollNo = roll.trim().toUpperCase();
    setResult(null);
    setNotice("");

    if (!uniId || !rollNo) { setNotice("Enter both your university ID and roll number."); return; }

    setLoading(true);
    api("GET", "/public/seat?uni=" + encodeURIComponent(uniId) + "&roll=" + encodeURIComponent(rollNo))
      .then(function (data) {
        localStorage.setItem(UNI_KEY, uniId);
        if (!data.seats.length) { setNotice("Roll " + data.roll + " is not seated in any exam yet."); return; }
        setResult(data);
      })
      .catch(function (err) { setNotice(err.message); })
      .finally(function () { setLoading(false); });
  }

  return (
    <div className="mx-auto w-full max-w-3xl rounded-2xl border border-line bg-white p-6 shadow-md sm:p-9">
      {/* a form, so Enter in either box searches */}
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
        <input type="text" className={lookupInput} placeholder="UNI-0001" autoComplete="off" aria-label="University ID"
          value={uni} onChange={function (e) { setUni(e.target.value); }} />
        <input type="search" className={lookupInput} placeholder="Roll no., e.g. 24AI1001" autoComplete="off" aria-label="Roll number"
          value={roll} onChange={function (e) { setRoll(e.target.value); }} />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 font-medium whitespace-nowrap text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-70"
        >
          {loading && <span className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true"></span>}
          {loading ? "Searching" : "Find Seat"}
        </button>
      </form>

      <p className="mt-3 text-[13px] text-muted">Your university ID starts with UNI-. Ask your exam office if you don't know it.</p>

      {result && (
        <div className="mt-6 animate-rise border-t border-line pt-5">
          <ResultLine label="Roll no." value={result.roll} />
          {/* one card per exam; two side by side on wider screens */}
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {result.seats.map(function (seat, i) {
              let past = isPast(seat);
              return (
                <div
                  key={seat.subject + seat.date + seat.slot}
                  className={"animate-rise rounded-xl border border-line bg-cream p-4" + (past ? " opacity-60" : "")}
                  style={{ animationDelay: (i * 70) + "ms" }}   // exams slide in one after another
                >
                  <p className="mb-1 font-serif text-base font-semibold">{seat.subject}{past ? " (finished)" : ""}</p>
                  <ResultLine label="Date & slot" value={formatDate(seat.date) + " · " + seat.slot} />
                  <ResultLine label="Hall" value={seat.hall} />
                  <ResultLine label="Desk" value={"Row " + seat.row + ", Seat " + seat.seat} mono />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {notice && (
        <div key={notice} className="mt-5 animate-rise rounded-lg border border-[#ecd9b3] bg-gold-soft px-4 py-3.5 text-center text-sm text-[#9a6a12]">
          {notice}
        </div>
      )}
    </div>
  );
}
