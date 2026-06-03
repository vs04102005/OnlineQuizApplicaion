import React, { useState } from "react";
import { createQuiz } from "../services/quizService";
import "../styles/QuizForm.css";

const QuizForm = () => {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([
    { questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", correctAnswer: "A" }
  ]);
  const [toast, setToast] = useState(null);

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    setQuestions(newQuestions);
  };

  const addQuestion = () => {
    setQuestions([...questions, { questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", correctAnswer: "A" }]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createQuiz({ title, questions })
      .then(() => {
        setToast("success");
        setTimeout(() => setToast(null), 3000);
        setTitle("");
        setQuestions([{ questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", correctAnswer: "A" }]);
      })
      .catch((err) => {
        console.error(err);
        setToast("error");
        setTimeout(() => setToast(null), 3000);
      });
  };
  return (
    <div className="quiz-form-container">
      <h3 className="form-title">Create a New Quiz</h3>
      <form onSubmit={handleSubmit}>

        <div className="form-group">
          <label className="form-label">Quiz Title</label>
          <input
            type="text"
            className="form-input"
            placeholder="E.g., Intro to JavaScript"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="section-divider"></div>
        <h4 className="questions-header">Questions</h4>

        {questions.map((q, idx) => (
          <div key={idx} className="question-card">
            <div className="question-header">
              <span className="question-number">Question {idx + 1}</span>
            </div>

            <div className="form-group">
              <input
                type="text"
                className="form-input"
                placeholder="Enter your question here"
                value={q.questionText}
                onChange={(e) => handleQuestionChange(idx, "questionText", e.target.value)}
                required
              />
            </div>

            <div className="options-grid">
              {["A", "B", "C", "D"].map((opt) => (
                <input
                  key={opt}
                  type="text"
                  className="form-input"
                  placeholder={`Option ${opt}`}
                  value={q[`option${opt}`]}
                  onChange={(e) => handleQuestionChange(idx, `option${opt}`, e.target.value)}
                  required
                />
              ))}
            </div>

            <div className="correct-answer-select">
              <label className="form-label" style={{ marginBottom: 0 }}>Correct Answer:</label>
              <select
                className="form-select"
                value={q.correctAnswer}
                onChange={(e) => handleQuestionChange(idx, "correctAnswer", e.target.value)}
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>
          </div>
        ))}

        <div className="form-actions">
          <button type="button" className="btn-add" onClick={addQuestion}>
            + Add Another Question
          </button>
          <button type="submit" className="btn-submit">
            Create Quiz
          </button>
        </div>
      </form>

      {toast && (
        <div style={{
          position: "fixed", bottom: "30px", right: "30px",
          padding: "14px 24px", borderRadius: "12px", fontWeight: "500",
          fontSize: "15px", zIndex: 1000,
          background: toast === "success" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)",
          border: `1px solid ${toast === "success" ? "#34d399" : "#ef4444"}`,
          color: toast === "success" ? "#34d399" : "#ef4444",
          backdropFilter: "blur(10px)",
          animation: "slideUp 0.3s ease-out"
        }}>
          {toast === "success" ? "✓ Quiz created successfully!" : "✗ Failed to create quiz. Try again."}
        </div>
      )}

    </div>
  );
};

export default QuizForm;
