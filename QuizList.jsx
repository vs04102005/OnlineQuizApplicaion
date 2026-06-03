import React, { useEffect, useState } from "react";
import { getQuizzes } from "../services/quizService";
import QuizAttempt from "./QuizAttempt";

const QuizList = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  useEffect(() => {
    getQuizzes().then(res => setQuizzes(res.data));
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h3>Available Quizzes</h3>

      {quizzes.length === 0 && <p>No quizzes available.</p>}

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "15px", marginTop: "20px" }}>
        {quizzes.map((quiz, idx) => (
          <div key={idx} style={{ border: "1px solid #ccc", padding: "15px 20px", borderRadius: "8px", width: "300px" }}>
            <h4>{quiz.title}</h4>
            <button 
              onClick={() => setSelectedQuiz(quiz)}
              style={{ marginTop: "10px", padding: "8px 16px", fontSize: "14px" }}
            >
              Attempt Quiz
            </button>
          </div>
        ))}
      </div>

      {selectedQuiz && (
        <div style={{ marginTop: "40px", display: "flex", justifyContent: "center" }}>
          <div style={{ width: "600px" }}>
            <h3>Attempt: {selectedQuiz.title}</h3>
            <QuizAttempt quiz={selectedQuiz} />
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizList;
