
/* =========================================================
   SEATING PAGE — Tailwind CSS
   Exam details, search, print and backend response.
========================================================= */

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { api } from "../../api/client";

import Message from "../../components/Message";
import Spinner from "../../components/Spinner";

import {
  card,
  cardLabel,
  buttonPrimary,
  buttonGhost
} from "../../components/admin/examHelpers";


export default function Seating() {

  const { examId } = useParams();

  const [seatingData, setSeatingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchRoll, setSearchRoll] = useState("");


  // FETCH EXAM AND SEATING DATA
  useEffect(function () {

    let active = true;

    async function fetchSeating() {

      try {

        setLoading(true);
        setError("");

        if (!examId) {
          throw new Error("Exam ID is missing.");
        }

        const result = await api(
          "GET",
          "/exams/" + encodeURIComponent(examId)
        );

        console.log("Exam seating response:", result);

        if (active) {
          setSeatingData(result);
        }

      } catch (err) {

        console.error("Seating fetch error:", err);

        if (active) {
          setError(err.message || "Unable to load seating data.");
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }

    fetchSeating();

    return function () {
      active = false;
    };

  }, [examId]);


  // PRINT
  function handlePrint() {
    window.print();
  }


  // LOADING
  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Spinner text="Loading seating details..." />
      </div>
    );
  }


  // ERROR
  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">

        <Message type="error">{error}</Message>

        <button
          type="button"
          onClick={function () {
            window.location.reload();
          }}
          className={buttonGhost}
        >
          Try again
        </button>

      </div>
    );
  }


  // NO DATA
  if (!seatingData) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Message type="error">
          No seating data available.
        </Message>
      </div>
    );
  }


  // EXAM DETAILS
  const exam = seatingData.exam || seatingData;

  const examName =
    exam.examName ||
    exam.name ||
    "Exam Seating";

  const responseText = JSON.stringify(seatingData, null, 2);


  return (

    <main className="mx-auto max-w-6xl px-4 py-8">

      {/* PAGE HEADER */}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

        <div>

          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
            Examination Management
          </p>

          <h1 className="font-serif text-[28px] font-semibold">
            Seating Result
          </h1>

          <p className="text-sm text-muted">
            Exam ID: {examId}
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            onClick={handlePrint}
            className={buttonPrimary}
          >
            Print Seating
          </button>

        </div>

      </div>


      {/* EXAM INFORMATION */}

      <section className="mb-6">

        <div className={card}>

          <p className={cardLabel}>
            Examination Details
          </p>

          <h2 className="mb-4 font-serif text-xl font-semibold">
            {examName}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted">
                Exam ID
              </p>

              <p className="font-mono text-sm">
                {examId}
              </p>
            </div>

            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted">
                Exam Date
              </p>

              <p className="text-sm">
                {exam.date || "Not available"}
              </p>
            </div>

            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted">
                Time Slot
              </p>

              <p className="text-sm">
                {exam.slot || "Not available"}
              </p>
            </div>

          </div>

        </div>

      </section>


      {/* SEARCH AND ACTIONS */}

      <section className="mb-6">

        <div className={card}>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="font-semibold">
                Find Student
              </h2>

              <p className="mt-1 text-xs text-muted">
                Search by student roll number.
              </p>
            </div>

            <div className="w-full sm:max-w-sm">

              <input
                type="search"
                placeholder="Search roll number..."
                value={searchRoll}
                onChange={function (e) {
                  setSearchRoll(e.target.value);
                }}
                className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none transition focus:border-brand"
              />

            </div>

          </div>

        </div>

      </section>


      {/* SEATING INFORMATION */}

      <section>

        <div className={card}>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

            <div>
              <p className={cardLabel}>
                Seating Arrangement
              </p>

              <h2 className="font-serif text-xl font-semibold">
                Backend Response
              </h2>
            </div>

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              API Response Received
            </span>

          </div>

          <p className="mb-4 text-sm text-muted">
            The exam API has returned successfully. Review the
            response below to identify the exact student and
            hall seating structure.
          </p>

          <div className="overflow-hidden rounded-xl border border-line">

            <div className="flex items-center justify-between border-b border-line bg-gray-50 px-4 py-3">

              <span className="text-xs font-bold uppercase tracking-wide text-muted">
                JSON Response
              </span>

              <span className="font-mono text-xs text-muted">
                {examId}
              </span>

            </div>

            <pre className="max-h-[500px] overflow-auto bg-gray-50 p-4 text-xs leading-relaxed text-gray-700">
              {responseText}
            </pre>

          </div>

        </div>

      </section>

    </main>

  );

}
