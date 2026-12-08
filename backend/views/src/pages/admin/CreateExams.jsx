
/* =========================================================
   CREATE EXAM PAGE — Tailwind CSS
   Exam details, subject/hall selection, student preview
   and seating generation.
========================================================= */

import { useState, useEffect } from "react";
import { api } from "../../api/client";

export default function CreateExam() {

  const [examName, setExamName] = useState("Mid-Semester Exam");
  const [examDate, setExamDate] = useState("");
  const [examSlot, setExamSlot] = useState("09:00–11:00");

  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [selectedHalls, setSelectedHalls] = useState([]);
  const [matchedStudents, setMatchedStudents] = useState([]);

  const [subjects, setSubjects] = useState([]);
  const [halls, setHalls] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");


  // LOAD SUBJECTS AND HALLS
  useEffect(() => {

    let active = true;

    async function loadData() {

      try {

        setLoading(true);
        setError("");

        const [subjectData, hallData] = await Promise.all([
          api("GET", "/exams"),
          api("GET", "/halls")
        ]);

        if (!active) return;

        setSubjects(
          Array.isArray(subjectData)
            ? subjectData
            : subjectData?.subjects || []
        );

        setHalls(
          Array.isArray(hallData)
            ? hallData
            : hallData?.halls || []
        );

      } catch (err) {

        if (active) {
          setError(err.message || "Failed to load subjects and halls.");
        }

      } finally {

        if (active) setLoading(false);

      }

    }

    loadData();

    return () => {
      active = false;
    };

  }, []);


  // SELECT / DESELECT SUBJECTS
  function toggleSubject(subject) {

    setSelectedSubjects(prev => {

      const exists = prev.some(item => item._id === subject._id);

      return exists
        ? prev.filter(item => item._id !== subject._id)
        : [...prev, subject];

    });

  }


  // SELECT / DESELECT HALLS
  function toggleHall(hall) {

    setSelectedHalls(prev => {

      const exists = prev.some(item => item._id === hall._id);

      return exists
        ? prev.filter(item => item._id !== hall._id)
        : [...prev, hall];

    });

  }


  // PREVIEW MATCHED STUDENTS
  async function loadMatchedStudents() {

    try {

      setError("");

      const result = await api("POST", "/exams/preview", {
        subjects: selectedSubjects.map(s => s._id),
        halls: selectedHalls.map(h => h._id)
      });

      setMatchedStudents(
        Array.isArray(result)
          ? result
          : result?.students || []
      );

    } catch (err) {

      setError(err.message || "Unable to preview students.");

    }

  }


  // REFRESH STUDENT PREVIEW
  useEffect(() => {

    if (selectedSubjects.length > 0 && selectedHalls.length > 0) {
      loadMatchedStudents();
    } else {
      setMatchedStudents([]);
    }

  }, [selectedSubjects, selectedHalls]);


  // CLEAR ALL
  function clearAllPicks() {

    setSelectedSubjects([]);
    setSelectedHalls([]);
    setMatchedStudents([]);
    setMessage("");
    setError("");

  }


  // CREATE EXAM
  async function handleCreateExam() {

    if (!examName.trim() || !examDate) {
      setError("Please enter exam name and date.");
      return;
    }

    if (selectedSubjects.length === 0) {
      setError("Please select at least one subject.");
      return;
    }

    if (selectedHalls.length === 0) {
      setError("Please select at least one hall.");
      return;
    }

    try {

      setSaving(true);
      setError("");
      setMessage("");

      const result = await api("POST", "/exams", {

        examName,
        examDate,
        examSlot,

        subjects: selectedSubjects.map(s => s._id),
        halls: selectedHalls.map(h => h._id)

      });

      console.log("Exam created:", result);

      setMessage("Exam created successfully!");

    } catch (err) {

      setError(err.message || "Failed to create exam.");

    } finally {

      setSaving(false);

    }

  }


  const inputClass =
    "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-muted";

  const panelClass =
    "rounded-xl border border-line bg-white p-5";


  return (

    <main className="mx-auto max-w-6xl px-4 py-8">

      {/* PAGE HEADER */}

      <div className="mb-6">

        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
          Examination Management
        </p>

        <h1 className="font-serif text-[28px] font-semibold">
          Create Exam Session
        </h1>

        <p className="text-sm text-muted">
          {loading
            ? "Loading data..."
            : `${subjects.length} subjects and ${halls.length} halls available`
          }
        </p>

      </div>


      {/* ERROR AND SUCCESS */}

      {error && (
        <div className="mb-4 rounded-lg border-l-4 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-4 rounded-lg border-l-4 border-emerald-600 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}


      {/* STEP 1: EXAM DETAILS */}

      <section className={`${panelClass} mb-5`}>

        <p className="mb-4 text-xs font-bold uppercase tracking-wide text-muted">
          1 · Exam Details
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">

          <div className="md:col-span-2">

            <label className={labelClass} htmlFor="examName">
              Exam Name
            </label>

            <input
              id="examName"
              type="text"
              maxLength={100}
              value={examName}
              onChange={e => setExamName(e.target.value)}
              className={inputClass}
            />

          </div>

          <div>

            <label className={labelClass} htmlFor="examDate">
              Exam Date
            </label>

            <input
              id="examDate"
              type="date"
              value={examDate}
              onChange={e => setExamDate(e.target.value)}
              className={inputClass}
            />

          </div>

          <div>

            <label className={labelClass} htmlFor="examSlot">
              Time Slot
            </label>

            <select
              id="examSlot"
              value={examSlot}
              onChange={e => setExamSlot(e.target.value)}
              className={inputClass}
            >
              <option>09:00–11:00</option>
              <option>11:30–13:30</option>
              <option>14:00–16:00</option>
              <option>16:30–18:30</option>
            </select>

          </div>

        </div>

      </section>


      {/* STEP 2 AND 3 */}

      <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2">


        {/* SUBJECTS */}

        <section className={panelClass}>

          <div className="mb-4 flex items-center justify-between">

            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              2 · Subjects
            </p>

            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {selectedSubjects.length} Selected
            </span>

          </div>

          <div className="max-h-[260px] overflow-y-auto rounded-lg border border-line">

            {loading ? (

              <p className="p-4 text-sm text-muted">
                Loading subjects...
              </p>

            ) : subjects.length > 0 ? (

              subjects.map(subject => {

                const checked = selectedSubjects.some(
                  s => s._id === subject._id
                );

                return (

                  <label
                    key={subject._id}
                    className="flex cursor-pointer items-center gap-3 border-b border-line p-3 last:border-0 hover:bg-emerald-50"
                  >

                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSubject(subject)}
                      className="h-4 w-4 accent-emerald-600"
                    />

                    <span className="text-sm font-semibold">
                      {subject.name || subject.subjectName || subject.code}
                    </span>

                    <span className="ml-auto text-xs text-muted">
                      {subject.code || ""}
                    </span>

                  </label>

                );

              })

            ) : (

              <p className="p-5 text-center text-sm text-muted">
                No subjects found.
              </p>

            )}

          </div>

          <div className="mt-3 rounded-lg border border-line bg-gray-50 p-3 text-xs text-muted">
            Hover a locked subject to see which students clash.
          </div>

        </section>


        {/* HALLS */}

        <section className={panelClass}>

          <div className="mb-4 flex items-center justify-between">

            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              3 · Examination Halls
            </p>

            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {selectedHalls.length} Selected
            </span>

          </div>

          <div className="max-h-[260px] overflow-y-auto rounded-lg border border-line">

            {loading ? (

              <p className="p-4 text-sm text-muted">
                Loading halls...
              </p>

            ) : halls.length > 0 ? (

              halls.map(hall => {

                const checked = selectedHalls.some(
                  h => h._id === hall._id
                );

                return (

                  <label
                    key={hall._id}
                    className="flex cursor-pointer items-center gap-3 border-b border-line p-3 last:border-0 hover:bg-emerald-50"
                  >

                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleHall(hall)}
                      className="h-4 w-4 accent-emerald-600"
                    />

                    <span className="text-sm font-semibold">
                      {hall.name || hall.hallName || hall.roomNumber}
                    </span>

                  </label>

                );

              })

            ) : (

              <p className="p-5 text-center text-sm text-muted">
                No halls found.
              </p>

            )}

          </div>

        </section>

      </div>


      {/* STEP 4: MATCHED STUDENTS */}

      <section className={`${panelClass} mb-5`}>

        <div className="mb-4 flex items-center justify-between">

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              4 · Matched Students
            </p>

            <h2 className="mt-1 font-serif text-xl font-semibold">
              Student Preview
            </h2>
          </div>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-bold">
            {matchedStudents.length}
          </span>

        </div>

        <div className="max-h-[260px] overflow-auto rounded-lg border border-line">

          <table className="w-full border-collapse text-left text-sm">

            <thead className="sticky top-0 bg-gray-100">

              <tr className="text-[11px] uppercase tracking-wide text-muted">

                <th className="px-4 py-3">Roll Number</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Subject</th>

              </tr>

            </thead>

            <tbody>

              {matchedStudents.length > 0 ? (

                matchedStudents.map((student, index) => (

                  <tr
                    key={student.roll || index}
                    className="border-t border-line hover:bg-gray-50"
                  >

                    <td className="px-4 py-3 font-mono text-xs">
                      {student.roll}
                    </td>

                    <td className="px-4 py-3">
                      {student.name}
                    </td>

                    <td className="px-4 py-3">
                      {student.subject}
                    </td>

                  </tr>

                ))

              ) : (

                <tr>

                  <td
                    colSpan="3"
                    className="px-4 py-8 text-center text-sm text-muted"
                  >
                    Select subjects and halls to see matched students.

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </section>


      {/* BOTTOM STATUS BAR */}

      <section className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-lg sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-2 text-sm font-semibold">

          <span className={`h-2.5 w-2.5 rounded-full ${
            error ? "bg-red-500" :
            message ? "bg-emerald-500" :
            "bg-gray-400"
          }`} />

          <span className={error ? "text-red-600" : message ? "text-emerald-700" : "text-muted"}>
            {error || message || "Pick subjects and halls to begin."}
          </span>

        </div>

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            onClick={clearAllPicks}
            className="rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-gray-50"
          >
            Clear All
          </button>

          <button
            type="button"
            onClick={handleCreateExam}
            disabled={loading || saving}
            className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Creating..." : "Generate Seating & Save →"}
          </button>

        </div>

      </section>

    </main>

  );

}
