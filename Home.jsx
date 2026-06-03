import React, { useEffect, useState } from "react";
import QuizForm from "./QuizForm";
import { getQuizzes } from "../services/quizService";
import { useNavigate } from "react-router-dom";
import "../styles/Home.css";

const Home = () => {
  const [view, setView] = useState(""); // "" | "create" | "list"
  const [quizzes, setQuizzes] = useState([]);
  const navigate = useNavigate();
  const handleLogout = () => {
    navigate("/");
  };

  useEffect(() => {
    if (view === "list") {
      getQuizzes()
        .then((res) => setQuizzes(res.data))
        .catch((err) => console.error(err));
    }
  }, [view]);

  return (
    <>
      <div className="decorative-elements">
        <div className="blur-circle blur-circle-1"></div>
        <div className="blur-circle blur-circle-2"></div>
      </div>

      <div className="home-container">
        <div className="header-section">
          <button onClick={handleLogout} className="btn-logout">
            Sign out
          </button>
          <h1 className="title">Online Quiz Application</h1>
          <p className="subtitle">Master your knowledge with beautifully crafted interactive quizzes</p>
        </div>

        {/* 🔘 Top Buttons */}
        <div className="button-group">
          <button
            onClick={() => setView("create")}
            className={`btn ${view === "create" ? "btn-primary active-btn" : "btn-primary"}`}
          >
            Create Quiz
          </button>

          <button
            onClick={() => setView("list")}
            className={`btn ${view === "list" ? "btn-secondary active-btn" : "btn-secondary"}`}
          >
            Available Quizzes
          </button>
        </div>

        {/* 🧩 SAME PAGE CONTENT */}
        <div className="content-area">

          {/* ➕ Create Quiz */}
          {view === "create" && (
            <div className="fade-in">
              <QuizForm />
            </div>
          )}

          {/* 📚 Available Quizzes */}
          {view === "list" && (
            <div className="fade-in">
              <h3 className="section-title">Available Quizzes</h3>

              <div className="quizzes-grid">
                {quizzes.length > 0 ? (
                  quizzes.map((quiz, index) => (
                    <div key={index} className="quiz-card">
                      <div>
                        <span className="quiz-icon">📝</span>
                        <h4 className="quiz-title">{quiz.title}</h4>
                      </div>

                      <button
                        onClick={() => navigate("/attempt", { state: { quiz } })}
                        className="btn btn-attempt"
                      >
                        Attempt Quiz
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    No quizzes found. Be the first to create one!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 🏠 Default Message */}
          {!view && (
            <div className="default-message">
              Select an option above to embark on your learning journey.
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Home;
