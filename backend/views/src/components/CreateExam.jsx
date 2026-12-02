
import React, { useState } from "react";

import "../styles/theme.css";
import "../styles/CreateExam.css";

function CreateExam() {

  const [examName, setExamName] = useState("Mid-Semester Exam");
  const [examDate, setExamDate] = useState("");
  const [examSlot, setExamSlot] = useState("09:00–11:00");

  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [selectedHalls, setSelectedHalls] = useState([]);
  const [matchedStudents, setMatchedStudents] = useState([]);

  const clearAllPicks = () => {
    setSelectedSubjects([]);
    setSelectedHalls([]);
    setMatchedStudents([]);
  };

  return (
    <main id="createMain">

      {/* Page Heading */}
      <div className="pageHead">
        <div>
          <h1 className="pageTitle">
            Create exam session
          </h1>

          <p className="pageSub">
            Loading data...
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

        <div className="card">
          <div className="cardLabel">
            2 · Subjects
          </div>

          <div id="subjectList" className="pickList">
            {/* Subjects will be loaded here */}
          </div>

          <div className="clashInfo clashInfo--idle">
            <span>
              Hover a locked subject to see which students clash.
            </span>
          </div>
        </div>

        <div className="card">
          <div className="cardLabel">
            3 · Halls
          </div>

          <div id="hallList" className="pickList">
            {/* Halls will be loaded here */}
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
          <span>Pick subjects and halls to begin.</span>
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
          disabled
        >
          Generate seating &amp; save →
        </button>

      </div>

    </main>
  );
}

export default CreateExam;
