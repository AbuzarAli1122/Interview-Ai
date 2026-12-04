
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router";

import Loading from "../../../component/Loading.jsx";
import {
    downloadResumePdf,
    getInterviewReportById
} from "../services/ai.api.js";

import "../styles/Interview.scss";
import QuestionCard from "../../../component/QuestionCard.jsx";
import RoadMapDay from "../../../component/RoadMapDay.jsx";
import { toast } from "react-toastify";

// Navigation Items
const NAV_ITEMS = [
    {
        id: "technical",
        label: "Technical Questions",
        icon: (
            <svg viewBox="0 0 24 24">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        )
    },
    {
        id: "behavioral",
        label: "Behavioral Questions",
        icon: (
            <svg viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
        )
    },
    {
        id: "roadmap",
        label: "Road Map",
        icon: (
            <svg viewBox="0 0 24 24">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
        )
    }
];

const Interview = () => {

    const dispatch = useDispatch();
    const { interviewId } = useParams();

    const {
        report,
        isLoading,
        error,
        isDownloadingResume
    } = useSelector(state => state.interview);

    const [activeNav, setActiveNav] = useState("technical");
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleDownloadResume = async () => {
        try {
            const pdfBlob = await dispatch(
                downloadResumePdf(interviewId)
            ).unwrap();

            const fileUrl = window.URL.createObjectURL(pdfBlob);

            const link = document.createElement("a");
            link.href = fileUrl;
            link.download = `resume_${interviewId}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            // Clean up temporary URL
            window.setTimeout(() => {
                window.URL.revokeObjectURL(fileUrl);
            }, 1000);

            toast.success("Resume downloaded successfully!");

        } catch (error) {
            console.error("Error downloading resume:", error);
            toast.error(
                error?.message || "Failed to download resume. Please try again."
            );
        }
    };

    useEffect(() => {
        if (interviewId) {
            dispatch(getInterviewReportById(interviewId));
        }
    }, [dispatch, interviewId]);

    if (isLoading) {
        return <Loading />;
    }

    if (error) {
        return (
            <div className="interview-error">
                <h2>Something went wrong!</h2>
                <p>{error?.message || error}</p>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="interview-empty">
                <h2>No Interview Report Found</h2>
                <p>Please generate an interview report first.</p>
            </div>
        );
    }

    const scoreColor =
        report.matchScore >= 80
            ? "high"
            : report.matchScore >= 50
                ? "medium"
                : "low";

    const handleNavigation = (id) => {
        setActiveNav(id);
        setIsMenuOpen(false);
    };

    return (
        <div className="interview-page">

            {/* TABLET AND MOBILE MENU BUTTON */}
            <button
                type="button"
                className="interview-menu-toggle"
                onClick={() => setIsMenuOpen(prev => !prev)}
                aria-expanded={isMenuOpen}
                aria-controls="interview-navigation"
                aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            >
                <span>{isMenuOpen ? "✕" : "☰"}</span>
                <span>{isMenuOpen ? "Close Menu" : "Menu"}</span>
            </button>

            <div
                className={`interview-layout ${
                    isMenuOpen ? "interview-layout--menu-open" : ""
                }`}
            >

                {/* LEFT NAVIGATION */}
                <nav
                    className="interview-nav"
                    id="interview-navigation"
                >

                    <div className="nav-content">

                        <p className="interview-nav__label">
                            Sections
                        </p>

                        {NAV_ITEMS.map(item => (
                            <button
                                type="button"
                                key={item.id}
                                className={`interview-nav__item ${
                                    activeNav === item.id
                                        ? "interview-nav__item--active"
                                        : ""
                                }`}
                                onClick={() => handleNavigation(item.id)}
                            >
                                <span className="interview-nav__icon">
                                    {item.icon}
                                </span>

                                {item.label}
                            </button>
                        ))}

                    </div>

                    {/* DOWNLOAD RESUME */}
                    <button
                        type="button"
                        onClick={handleDownloadResume}
                        disabled={isDownloadingResume}
                        className="button primary-button interview-download-btn"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path d="M12 3v12m0 0 5-5m-5 5-5-5M4 19v2h16v-2" />
                        </svg>

                        {isDownloadingResume
                            ? "Generating Resume..."
                            : "Download Resume PDF"}
                    </button>

                </nav>

                <div className="interview-divider" />

                {/* CENTER CONTENT */}
                <main className="interview-content">

                    {/* TECHNICAL QUESTIONS */}
                    {activeNav === "technical" && (
                        <section>

                            <div className="content-header">
                                <h2>Technical Questions</h2>

                                <span className="content-header__count">
                                    {report.technicalQuestions?.length || 0} questions
                                </span>
                            </div>

                            <div className="q-list">

                                {report.technicalQuestions?.length > 0 ? (
                                    report.technicalQuestions.map((q, i) => (
                                        <QuestionCard
                                            key={i}
                                            item={q}
                                            index={i}
                                        />
                                    ))
                                ) : (
                                    <p>No technical questions available.</p>
                                )}

                            </div>

                        </section>
                    )}

                    {/* BEHAVIORAL QUESTIONS */}
                    {activeNav === "behavioral" && (
                        <section>

                            <div className="content-header">
                                <h2>Behavioral Questions</h2>

                                <span className="content-header__count">
                                    {report.behavioralQuestions?.length || 0} questions
                                </span>
                            </div>

                            <div className="q-list">

                                {report.behavioralQuestions?.length > 0 ? (
                                    report.behavioralQuestions.map((q, i) => (
                                        <QuestionCard
                                            key={i}
                                            item={q}
                                            index={i}
                                        />
                                    ))
                                ) : (
                                    <p>No behavioral questions available.</p>
                                )}

                            </div>

                        </section>
                    )}

                    {/* PREPARATION ROADMAP */}
                    {activeNav === "roadmap" && (
                        <section>

                            <div className="content-header">
                                <h2>Preparation Road Map</h2>

                                <span className="content-header__count">
                                    {report.preparationPlans?.length || 0} days plan
                                </span>
                            </div>

                            <div className="roadmap-list">

                                {report.preparationPlans?.length > 0 ? (
                                    report.preparationPlans.map(day => (
                                        <RoadMapDay
                                            key={day.day}
                                            day={day}
                                        />
                                    ))
                                ) : (
                                    <p>No preparation roadmap available.</p>
                                )}

                            </div>

                        </section>
                    )}

                </main>
                {/* RIGHT SIDEBAR */}
                <aside className="interview-sidebar">

                    {/* MATCH SCORE */}
                    <div className="match-score">

                        <p className="match-score__label">
                            Match Score
                        </p>

                        <div className={`match-score__ring score--${
                            scoreColor === "medium" ? "mid" : scoreColor
                        }`}>

                            <span className="match-score__value">
                                {report.matchScore ?? 0}
                            </span>

                            <span className="match-score__pct">
                                %
                            </span>

                        </div>

                        <p className="match-score__sub">
                            Strong match for this role
                        </p>

                    </div>

                    <div className="sidebar-divider" />

                    {/* SKILL GAPS */}
                    <div className="skill-gaps">

                        <p className="skill-gaps__label">
                            Skill Gaps
                        </p>

                        <div className="skill-gaps__list">

                            {report.skillGaps?.length > 0 ? (
                                report.skillGaps.map((gap, i) => (
                                    <span
                                        key={i}
                                        className={`skill-tag skill-tag--${gap.severity}`}
                                    >
                                        {gap.skill}
                                    </span>
                                ))
                            ) : (
                                <p>No skill gaps identified.</p>
                            )}

                        </div>

                    </div>

                </aside>
                <div className="interview-divider" />

               

            </div>

        </div>
    );
};

export default Interview;
