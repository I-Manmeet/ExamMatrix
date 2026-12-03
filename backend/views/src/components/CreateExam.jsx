
import React, { useState, useEffect } from "react";

import "../styles/theme.css";
import "../styles/CreateExam.css";

import { api } from "../api/client";

function CreateExam() {

  const [examName, setExamName] = useState("Mid-Semester Exam");
  const [examDate, setExamDate] = useState("");
  const [examSlot, setExamSlot] = useState("09:00–11:00");

  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [selectedHalls, setSelectedHalls] = useState([]);
  const [matchedStudents, setMatchedStudents] = useState([]);

  // Backend data
  const [subjects, setSubjects] = useState([]);
  const [halls, setHalls] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // LOAD SUBJECTS AND HALLS FROM BACKEND
  useEffect(() => {

    const loadData = async () => {

      try {
        setLoading(true);
        setError("");

        const [subjectData, hallData] = await Promise.all([
          api("GET", "/subjects"),
          api("GET", "/halls")
        ]);

        setSubjects(Array.isArray(subjectData)
          ? subjectData
          : subjectData?.subjects || []
        );

        setHalls(Array.isArray(hallData)
          ? hallData
          : hallData?.halls || []
        );

      } catch (err) {
        console.error("Loading error:", err);
        setError(err.message || "Failed to load subjects and halls.");

      } finally {
        setLoading(false);
      }
    };

    loadData();

  }, []);

  // SELECT / DESELECT SUBJECTS
  const toggleSubject = (subject) => {

    setSelectedSubjects((prev) => {

      const exists = prev.some(
        (item) => item._id === subject._id
      );

      return exists
        ? prev.filter((item) => item._id !== subject._id)
        : [...prev, subject];

    });

  };

  // SELECT / DESELECT HALLS
  const toggleHall = (hall) => {

    setSelectedHalls((prev) => {

      const exists = prev.some(
        (item) => item._id === hall._id
      );

      return exists
        ? prev.filter((item) => item._id !== hall._id)
        : [...prev, hall];

    });

  };

  // PREVIEW MATCHED STUDENTS
  const loadMatchedStudents = async () => {

    try {

      const result = await api("POST", "/exams/preview", {
        subjects: selectedSubjects.map((s) => s._id),
        halls: selectedHalls.map((h) => h._id)
      });

      setMatchedStudents(
        Array.isArray(result)
          ? result
          : result?.students || []
      );

    } catch (err) {

      console.error("Preview error:", err);
      setError(err.message);

    }

  };

  // CLEAR ALL SELECTIONS
  const clearAllPicks = () => {

    setSelectedSubjects([]);
    setSelectedHalls([]);
    setMatchedStudents([]);
    setMessage("");
    setError("");

  };

  // CREATE EXAM AND GENERATE SEATING
  const handleCreateExam = async () => {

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

        subjects: selectedSubjects.map((s) => s._id),
        halls: selectedHalls.map((h) => h._id)

      });

      console.log("Exam created:", result);

      setMessage("Exam created successfully!");

    } catch (err) {

      console.error("Create exam error:", err);
      setError(err.message || "Failed to create exam.");

    } finally {

      setSaving(false);

    }

  };

  // Refresh student preview when selections change
  useEffect(() => {

    if (selectedSubjects.length > 0 && selectedHalls.length > 0) {
      loadMatchedStudents();
    } else {
      setMatchedStudents([]);
    }

  }, [selectedSubjects, selectedHalls]);

  return (
    <main id="createMain">

      {/* PAGE HEADING */}
      <div className="pageHead">
        <div>
          <h1 className="pageTitle">
            Create exam session
          </h1>

          <p className="pageSub">
            {loading
              ? "Loading data..."
              : `${subjects.length} subjects and ${halls.length} halls available`
            }
          </p>
        </div>
      </div>

      {/* STEP 1 */}
      <div className="card">

        <div className="cardLabel">
          1 · Exam details
        </div>

        <div className="detailRow">

          <div className="field big">
            <label htmlFor="examName">Exam name</label>

            <input
              id="examName"
              type="text"
              value={examName}
              maxLength={100}
              onChange={(e) => setExamName(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="examDate">Date</label>

            <input
              id="examDate"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="examSlot">Slot</label>

            <select
              id="examSlot"
              value={examSlot}
              onChange={(e) => setExamSlot(e.target.value)}
            >
              <option>09:00–11:00</option>
              <option>11:30–13:30</option>
              <option>14:00–16:00</option>
              <option>16:30–18:30</option>
            </select>
          </div>

        </div>
      </div>

      {/* STEP 2 + 3 */}
      <div className="pickerGrid">

        {/* SUBJECTS */}
        <div className="card">

          <div className="cardLabel">
            2 · Subjects
          </div>

          <div id="subjectList" className="pickList">

            {loading ? (
              <p>Loading subjects...</p>
            ) : subjects.length > 0 ? (

              subjects.map((subject) => (

                <label key={subject._id} className="pickItem">

                  <input
                    type="checkbox"
                    checked={selectedSubjects.some(
                      (s) => s._id === subject._id
                    )}
                    onChange={() => toggleSubject(subject)}
                  />

                  <span>
                    {subject.name || subject.subjectName || subject.code}
                  </span>

                </label>

              ))

            ) : (
              <p>No subjects found.</p>
            )}

          </div>

          <div className="clashInfo clashInfo--idle">
            <span>
              Hover a locked subject to see which students clash.
            </span>
          </div>

        </div>

        {/* HALLS */}
        <div className="card">

          <div className="cardLabel">
            3 · Halls
          </div>

          <div id="hallList" className="pickList">

            {loading ? (
              <p>Loading halls...</p>
            ) : halls.length > 0 ? (

              halls.map((hall) => (

                <label key={hall._id} className="pickItem">

                  <input
                    type="checkbox"
                    checked={selectedHalls.some(
                      (h) => h._id === hall._id
                    )}
                    onChange={() => toggleHall(hall)}
                  />

                  <span>
                    {hall.name || hall.hallName || hall.roomNumber}
                  </span>

                </label>

              ))

            ) : (
              <p>No halls found.</p>
            )}

          </div>

        </div>

      </div>

      {/* STEP 4 */}
      <div className="card">

        <div className="cardLabel">
          4 · Matched students

          <span className="cardLabelRight">
            {matchedStudents.length}
          </span>
        </div>

        <div className="previewWrap">

          <table>
            <thead>
              <tr>
                <th>Roll</th>
                <th>Name</th>
                <th>Subject</th>
              </tr>
            </thead>

            <tbody>

              {matchedStudents.length > 0 ? (

                matchedStudents.map((student, index) => (

                  <tr key={student.roll || index}>
                    <td>{student.roll}</td>
                    <td>{student.name}</td>
                    <td>{student.subject}</td>
                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="3" className="emptyHint">
                    Select subjects and halls to see matched students.
                  </td>
                </tr>

              )}

            </tbody>
          </table>

        </div>

      </div>

      {/* STATUS BAR */}
      <div className="statusBar">

        <div className="statusMsg neutral">

          <span className="dot"></span>

          <span>
            {error || message ||
              "Pick subjects and halls to begin."
            }
          </span>

        </div>

        <button
          type="button"
          className="btnGhostSmall"
          onClick={clearAllPicks}
        >
          Clear all
        </button>

        <button
          type="button"
          className="btnPrimary btnSmall"
          onClick={handleCreateExam}
          disabled={loading || saving}
        >
          {saving
            ? "Creating..."
            : "Generate seating & save →"
          }
        </button>

      </div>

    </main>
  );
}

export default CreateExam;
