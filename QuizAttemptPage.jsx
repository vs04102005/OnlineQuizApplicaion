import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import QuizAttempt from "./QuizAttempt";
import "../styles/QuizAttempt.css";

const QuizAttemptPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { quiz } = location.state || {};

  if (!quiz) return <div className="attempt-page-container"><p style={{ color: "var(--text-muted)", textAlign: "center" }}>No quiz data available.</p></div>;

  return (
    <>
      <div className="decorative-elements">
        <div className="blur-circle blur-circle-1"></div>
        <div className="blur-circle blur-circle-2"></div>
      </div>
      <div className="attempt-page-container">
        <div className="nav-header">
          <button onClick={() => navigate("/home")} className="btn-back">
            &larr; Back to Home
          </button>
        </div>
        <h2 className="quiz-title-attempt">{quiz.title}</h2>
        <QuizAttempt quiz={quiz} />
      </div>
    </>
  );
};

export default QuizAttemptPage;
