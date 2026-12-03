
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

import "../styles/theme.css";
import "../styles/headerFooter.css";
import "../styles/seating.css";

import { api } from "../api/client";

function Seating() {
    const { examId } = useParams();

    const [seatingData, setSeatingData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchRoll, setSearchRoll] = useState("");

    // FETCH EXAM AND SEATING DATA
    useEffect(() => {
        const fetchSeating = async () => {
            try {
                setLoading(true);
                setError("");

                if (!examId) {
                    throw new Error("Exam ID is missing.");
                }

                // Actual endpoint from backend/routes/exams.js
                const result = await api(
                    "GET",
                    `/exams/${examId}`
                );

                console.log("Exam seating response:", result);

                setSeatingData(result);

            } catch (err) {
                console.error("Seating fetch error:", err);

                setError(
                    err.message || "Unable to load seating data."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchSeating();
    }, [examId]);

    // PRINT
    const handlePrint = () => {
        window.print();
    };

    // LOADING
    if (loading) {
        return (
            <main id="seatingMain" className="seatingContainer">
                Loading seating...
            </main>
        );
    }

    // ERROR
    if (error) {
        return (
            <main id="seatingMain" className="seatingContainer">
                <h2>Unable to load seating</h2>
                <p>{error}</p>
            </main>
        );
    }

    // NO DATA
    if (!seatingData) {
        return (
            <main id="seatingMain" className="seatingContainer">
                No seating data available.
            </main>
        );
    }

    // SEARCH IN RESPONSE FOR DEBUGGING
    const responseText = JSON.stringify(seatingData, null, 2);

    const exam = seatingData.exam || seatingData;

    const examName =
        exam.examName ||
        exam.name ||
        "Exam Seating";

    return (
        <main id="seatingMain" className="seatingContainer">

            <section className="pageHead">
                <div className="pageHeadContent">
                    <h1 className="pageTitle">
                        Seating result
                    </h1>

                    <p className="pageSub">
                        Exam ID: {examId}
                    </p>
                </div>
            </section>

            <section className="metaSection">
                <h2 className="examTitle">
                    {examName}
                </h2>
            </section>

            <section className="card controlsCard">
                <div className="actionButtons">
                    <button
                        type="button"
                        className="btnSecondary"
                        onClick={handlePrint}
                    >
                        🖨 Print
                    </button>
                </div>

                <div className="searchBox">
                    <input
                        type="search"
                        placeholder="Find seat by roll #"
                        value={searchRoll}
                        onChange={(e) =>
                            setSearchRoll(e.target.value)
                        }
                    />
                </div>
            </section>

            <section className="card">
                <h2>Backend response</h2>

                <p>
                    The exam API has returned successfully.
                    Check the response below to identify the
                    exact hall and student data structure.
                </p>

                <pre style={{
                    whiteSpace: "pre-wrap",
                    overflowX: "auto",
                    maxHeight: "500px",
                    padding: "15px"
                }}>
                    {responseText}
                </pre>
            </section>

        </main>
    );
}

export default Seating;
