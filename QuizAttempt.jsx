import React, { useEffect, useState, useCallback, useMemo } from "react";
import "../styles/QuizAttempt.css";

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const getTier = (score) => {
  if (score <= 3) return {
    label: "📖 Back to Basics",
    color: "#A32D2D", bg: "rgba(220,38,38,0.07)", border: "#F09595",
    promptIntent: "The student scored very low (1–3). Give 3 foundational study tips to help them understand the core concepts from scratch. Be encouraging and simple.",
  };
  if (score <= 6) return {
    label: "🔍 Bridge the Gaps",
    color: "#854F0B", bg: "rgba(217,119,6,0.07)", border: "#FAC775",
    promptIntent: "The student scored in the middle range (4–6). Give 3 targeted study tips to strengthen weak areas and move from average to good. Be specific and practical.",
  };
  return {
    label: "🚀 Level Up",
    color: "#0F6E56", bg: "rgba(29,158,117,0.08)", border: "#5DCAA5",
    promptIntent: "The student scored high (7–10). Give 3 advanced study tips to go from good to excellent. Focus on depth, application, and mastery.",
  };
};

const callClaude = async (prompt, useWebSearch = false) => {
  const body = {
    model: "claude-sonnet-4-20250514",
    max_tokens: 1000,
    messages: [{ role: "user", content: prompt }],
  };
  if (useWebSearch) {
    body.tools = [{ type: "web_search_20250305", name: "web_search" }];
  }
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  const text = data.content?.map((b) => b.text || "").join("") || "";
  return text.replace(/```json|```/g, "").trim();
};

const fetchStudyTips = async (quizTitle, wrongQuestions, tier) => {
  const wrongSummary = wrongQuestions.length > 0
    ? wrongQuestions.map((q, i) => `${i + 1}. ${q.questionText}`).join("\n")
    : "None — all answered correctly.";
  const prompt = `A student took a quiz titled "${quizTitle}". ${tier.promptIntent}\n\nWrong questions:\n${wrongSummary}\n\nRespond ONLY with a JSON array of 3 tip strings. Example: ["tip1","tip2","tip3"]`;
  const text = await callClaude(prompt, false);
  return JSON.parse(text);
};

const fetchTrending = async (quizTitle) => {
  const prompt = `Search the web for the latest information about "${quizTitle}" and return a JSON object with exactly these 3 keys:
- "news": array of 3 objects each with "title" (string) and "summary" (1 sentence string) about recent trends or news
- "resources": array of 3 objects each with "title" (string) and "description" (1 sentence string) recommending learning resources (courses, books, websites)
- "jobs": array of 3 objects each with "role" (string job title) and "demand" (1 sentence string about current job market demand for that role)

Respond ONLY with the raw JSON object. No markdown, no extra text.`;
  const text = await callClaude(prompt, true);
  return JSON.parse(text);
};

const Spinner = ({ color }) => (
  <>
    <style>{`@keyframes qs{to{transform:rotate(360deg)}}`}</style>
    <span style={{
      width: "13px", height: "13px", borderRadius: "50%",
      border: "2px solid rgba(0,0,0,0.08)", borderTopColor: color,
      display: "inline-block", animation: "qs 0.8s linear infinite", flexShrink: 0,
    }} />
  </>
);

const TrendingPanel = ({ quizTitle }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState("news");

  useEffect(() => {
    fetchTrending(quizTitle)
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [quizTitle]);

  const tabs = [
    { key: "news", icon: "🔥", label: "Trending", color: "#185FA5", bg: "rgba(37,99,235,0.06)", border: "#85B7EB" },
    { key: "resources", icon: "📚", label: "Learn", color: "#0F6E56", bg: "rgba(29,158,117,0.07)", border: "#5DCAA5" },
    { key: "jobs", icon: "💼", label: "Jobs", color: "#854F0B", bg: "rgba(217,119,6,0.07)", border: "#FAC775" },
  ];
  const active = tabs.find(t => t.key === activeTab);

  return (
    <div style={{ margin: "1.5rem 0", borderRadius: "14px", border: "0.5px solid var(--color-border-tertiary)", overflow: "hidden" }}>
      <div style={{ display: "flex", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            flex: 1, padding: "10px 4px", fontSize: "13px", cursor: "pointer", border: "none",
            borderBottom: activeTab === t.key ? `2px solid ${t.color}` : "2px solid transparent",
            background: activeTab === t.key ? t.bg : "var(--color-background-primary)",
            color: activeTab === t.key ? t.color : "var(--color-text-secondary)",
            fontWeight: activeTab === t.key ? "500" : "400",
            transition: "all 0.15s ease",
          }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "14px 16px", background: "var(--color-background-primary)", minHeight: "90px" }}>
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13.5px", color: "var(--color-text-secondary)" }}>
            <Spinner color="#888" /> Searching the web for latest {quizTitle} info…
          </div>
        )}

        {/* Static notes always shown under each tab */}
        {!loading && activeTab === "news" && (
          <div style={{ marginBottom: "14px", padding: "10px 12px", borderRadius: "10px", background: "rgba(37,99,235,0.05)", border: "0.5px solid #85B7EB" }}>
            <p style={{ margin: 0, fontSize: "13px", color: "#185FA5", lineHeight: "1.6" }}>
              💡 <strong>Stay updated:</strong> Following the latest trends in <em>{quizTitle}</em> helps you stay ahead. Check sites like Dev.to, Medium, and official documentation regularly for new developments.
            </p>
          </div>
        )}
        {!loading && activeTab === "resources" && (
          <div style={{ marginBottom: "14px", padding: "10px 12px", borderRadius: "10px", background: "rgba(29,158,117,0.05)", border: "0.5px solid #5DCAA5" }}>
            <p style={{ margin: 0, fontSize: "13px", color: "#0F6E56", lineHeight: "1.6" }}>
              📌 <strong>Learning tip:</strong> Combine multiple resource types — videos for concepts, documentation for reference, and hands-on projects for practice. Consistency beats intensity.
            </p>
          </div>
        )}
        {!loading && activeTab === "jobs" && (
          <div style={{ marginBottom: "14px", padding: "10px 12px", borderRadius: "10px", background: "rgba(217,119,6,0.05)", border: "0.5px solid #FAC775" }}>
            <p style={{ margin: 0, fontSize: "13px", color: "#854F0B", lineHeight: "1.6" }}>
              🎯 <strong>Career tip:</strong> Strong knowledge in <em>{quizTitle}</em> opens doors to multiple roles. Build a portfolio project related to this topic to stand out to employers.
            </p>
          </div>
        )}

        {error && (
          <div>
            {activeTab === "news" && (
              <div>
                <p style={{ margin: "0 0 10px", fontSize: "13px", color: "var(--color-text-secondary)" }}>Here are some areas to explore while staying current:</p>
                {["Follow official release notes, changelogs, and community forums related to this topic.", "Subscribe to newsletters or podcasts in this field to catch trends without active searching.", "Bookmark reputable sites like MDN, Dev.to, or topic-specific subreddits for regular updates."].map((n, i) => (
                  <div key={i} style={{ marginBottom: i < 2 ? "10px" : 0 }}>
                    <p style={{ margin: "0 0 2px", fontSize: "13.5px", fontWeight: "500", color: "#185FA5" }}>Tip {i + 1}</p>
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--color-text-secondary)", lineHeight: "1.55" }}>{n}</p>
                  </div>
                ))}
              </div>
            )}
            {activeTab === "resources" && (
              <div>
                <p style={{ margin: "0 0 10px", fontSize: "13px", color: "var(--color-text-secondary)" }}>Some great places to learn this topic:</p>
                {[
                  { title: "Official Documentation", desc: "Always start with the official docs — they are the most accurate and up-to-date source." },
                  { title: "YouTube & Free Courses", desc: "Platforms like freeCodeCamp, Coursera, and YouTube have excellent beginner to advanced content." },
                  { title: "Practice Platforms", desc: "Sites like LeetCode, HackerRank, or topic-specific sandboxes help reinforce learning through doing." },
                ].map((r, i) => (
                  <div key={i} style={{ marginBottom: i < 2 ? "12px" : 0, display: "flex", gap: "10px" }}>
                    <span style={{ fontSize: "16px", marginTop: "1px", flexShrink: 0 }}>📘</span>
                    <div>
                      <p style={{ margin: "0 0 2px", fontSize: "13.5px", fontWeight: "500", color: "#0F6E56" }}>{r.title}</p>
                      <p style={{ margin: 0, fontSize: "13px", color: "var(--color-text-secondary)", lineHeight: "1.55" }}>{r.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {activeTab === "jobs" && (
              <div>
                <p style={{ margin: "0 0 10px", fontSize: "13px", color: "var(--color-text-secondary)" }}>Roles commonly linked to this knowledge area:</p>
                {[
                  { role: "Junior / Mid-level Developer", demand: "Strong foundational knowledge in this topic is expected for most entry-level tech roles." },
                  { role: "Specialist / Senior Engineer", demand: "Deep expertise opens doors to senior roles with higher pay and more responsibility." },
                  { role: "Freelancer / Consultant", demand: "Niche knowledge is highly valued in freelance markets — build a portfolio to attract clients." },
                ].map((j, i) => (
                  <div key={i} style={{ marginBottom: i < 2 ? "10px" : 0, padding: "10px 12px", borderRadius: "10px", background: "rgba(217,119,6,0.07)", border: "0.5px solid #FAC775" }}>
                    <p style={{ margin: "0 0 2px", fontSize: "13.5px", fontWeight: "500", color: "#854F0B" }}>{j.role}</p>
                    <p style={{ margin: 0, fontSize: "13px", color: "#854F0B", lineHeight: "1.5", opacity: 0.85 }}>{j.demand}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {data && activeTab === "news" && data.news?.map((item, i) => (
          <div key={i} style={{ marginBottom: i < data.news.length - 1 ? "12px" : 0 }}>
            <p style={{ margin: "0 0 2px", fontSize: "13.5px", fontWeight: "500", color: active.color }}>{item.title}</p>
            <p style={{ margin: 0, fontSize: "13px", color: "var(--color-text-secondary)", lineHeight: "1.55" }}>{item.summary}</p>
          </div>
        ))}

        {data && activeTab === "resources" && data.resources?.map((item, i) => (
          <div key={i} style={{ marginBottom: i < data.resources.length - 1 ? "12px" : 0, display: "flex", gap: "10px" }}>
            <span style={{ fontSize: "16px", marginTop: "1px", flexShrink: 0 }}>📘</span>
            <div>
              <p style={{ margin: "0 0 2px", fontSize: "13.5px", fontWeight: "500", color: active.color }}>{item.title}</p>
              <p style={{ margin: 0, fontSize: "13px", color: "var(--color-text-secondary)", lineHeight: "1.55" }}>{item.description}</p>
            </div>
          </div>
        ))}

        {data && activeTab === "jobs" && data.jobs?.map((item, i) => (
          <div key={i} style={{
            marginBottom: i < data.jobs.length - 1 ? "10px" : 0,
            padding: "10px 12px", borderRadius: "10px",
            background: active.bg, border: `0.5px solid ${active.border}`,
          }}>
            <p style={{ margin: "0 0 2px", fontSize: "13.5px", fontWeight: "500", color: active.color }}>{item.role}</p>
            <p style={{ margin: 0, fontSize: "13px", color: active.color, lineHeight: "1.5", opacity: 0.85 }}>{item.demand}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const QuizAttempt = ({ quiz }) => {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [timeLeft, setTimeLeft] = useState(quiz.questions.length * 30);
  const [studyTips, setStudyTips] = useState(null);
  const [tipsLoading, setTipsLoading] = useState(false);
  const [tipsError, setTipsError] = useState(false);

  const shuffledQuestions = useMemo(() => shuffle(quiz.questions), [quiz.questions]);
  const shuffledOptions = useMemo(() => shuffledQuestions.map(() => shuffle(["A", "B", "C", "D"])), [shuffledQuestions]);
  const total = quiz.questions.length;
  const question = quiz.questions[current];
  const answered = Object.keys(answers).length;

  const calculateScore = useCallback(() => {
    let count = 0;
    quiz.questions.forEach((q, i) => { if (answers[i] === q.correctAnswer) count++; });
    setScore(count);
  }, [answers, quiz.questions]);

  useEffect(() => {
    if (score === null) return;
    const tier = getTier(score);
    const wrongQuestions = quiz.questions.filter((q, i) => answers[i] !== q.correctAnswer);
    setTipsLoading(true);
    setTipsError(false);
    fetchStudyTips(quiz.title, wrongQuestions, tier)
      .then(setStudyTips)
      .catch(() => setTipsError(true))
      .finally(() => setTipsLoading(false));
  }, [score, quiz, answers]);

  useEffect(() => {
    if (timeLeft <= 0) { calculateScore(); return; }
    if (score !== null) return;
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, score, calculateScore]);

  const handleSelect = (opt) => {
    if (score !== null) return;
    setAnswers((prev) => ({ ...prev, [current]: opt }));
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const progressPct = (answered / total) * 100;

  if (score !== null) {
    const tier = getTier(score);
    return (
      <div>
        {/* Score */}
        <div className="score-display">
          <h3 className="score-text">Your Score: {score} / {total}</h3>
        </div>

        {/* Study Tips */}
        <div style={{ margin: "1.25rem 0", padding: "16px 20px", borderRadius: "14px", background: tier.bg, border: `1px solid ${tier.border}` }}>
          <p style={{ margin: "0 0 10px", fontWeight: "600", fontSize: "14px", color: tier.color }}>{tier.label}</p>
          {tipsLoading && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13.5px", color: tier.color }}>
              <Spinner color={tier.color} /> Generating personalised study tips…
            </div>
          )}
          {!tipsLoading && tipsError && (
            <div>
              <p style={{ margin: "0 0 8px", fontSize: "13px", color: tier.color, opacity: 0.75 }}>Here are some general tips to help you improve:</p>
              <ol style={{ margin: 0, paddingLeft: "18px" }}>
                {(score <= 3
                  ? ["Go back to the basics — re-read your notes or a beginner-friendly resource on this topic.", "Take one concept at a time and fully understand it before moving on.", "Try watching video explanations — a different format can make things click faster."]
                  : score <= 6
                    ? ["Identify the exact questions you got wrong and revisit only those specific concepts.", "Practice with similar questions until you feel confident — repetition builds understanding.", "Summarise each weak area in your own words to reinforce memory."]
                    : ["Explore advanced material — look for expert blogs or research articles on this topic.", "Teach what you know to someone else; it reveals hidden gaps quickly.", "Apply your knowledge in a real project to move from theory to mastery."]
                ).map((tip, i) => (
                  <li key={i} style={{ fontSize: "13.5px", color: tier.color, lineHeight: "1.65", marginBottom: i < 2 ? "6px" : 0 }}>{tip}</li>
                ))}
              </ol>
            </div>
          )}
          {!tipsLoading && studyTips && (
            <ol style={{ margin: 0, paddingLeft: "18px" }}>
              {studyTips.map((tip, i) => (
                <li key={i} style={{ fontSize: "13.5px", color: tier.color, lineHeight: "1.65", marginBottom: i < studyTips.length - 1 ? "6px" : 0 }}>{tip}</li>
              ))}
            </ol>
          )}
        </div>

        {/* Trending Panel */}
        <TrendingPanel quizTitle={quiz.title} />

        {/* Answer Review */}
        <p style={{ fontSize: "12px", color: "var(--color-text-tertiary, #aaa)", textTransform: "uppercase", letterSpacing: "0.04em", margin: "1.5rem 0 8px" }}>Answer review</p>
        <div>
          {shuffledQuestions.map((q, i) => {
            const chosen = answers[i];
            const correct = q.correctAnswer;
            const isRight = chosen === correct;
            return (
              <div key={i} className="attempt-question-card" style={{ borderLeft: `3px solid ${isRight ? "#3B6D11" : "#A32D2D"}`, marginBottom: "12px" }}>
                <h4 className="attempt-question-text">{i + 1}. {q.questionText}</h4>
                <div className="options-list">
                  {shuffledOptions[i].map((opt) => (
                    <label key={opt} className={`option-label disabled ${opt === correct ? "correct-answer" : opt === chosen && !isRight ? "wrong-answer" : ""}`}>
                      <input type="radio" readOnly checked={chosen === opt} className="option-radio" />
                      {q[`option${opt}`]}
                    </label>
                  ))}
                </div>
                {!chosen && (
                  <p style={{ fontSize: "13px", color: "#888", marginTop: "6px" }}>Not answered — correct answer was {correct}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="timer-container">
        <div className={`timer-box ${timeLeft <= 30 ? "timer-warning" : "timer-normal"}`}>
          ⏰ Time Left: {formatTime(timeLeft)}
        </div>
      </div>
      <div style={{ margin: "1rem 0 0.4rem", display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--text-muted, #888)" }}>
        <span>Question {current + 1} of {total}</span>
        <span>{answered} answered</span>
      </div>
      <div style={{ height: "6px", background: "#e5e7eb", borderRadius: "99px", marginBottom: "1.5rem" }}>
        <div style={{ height: "100%", borderRadius: "99px", background: "#1D9E75", width: `${progressPct}%`, transition: "width 0.3s ease" }} />
      </div>
      <div className="attempt-question-card">
        <h4 className="attempt-question-text">{current + 1}. {question.questionText}</h4>
        <div className="options-list">
          {shuffledOptions[current].map((opt) => (
            <label key={opt} className={`option-label ${answers[current] === opt ? "selected" : ""}`} onClick={() => handleSelect(opt)}>
              <input type="radio" name={`question-${current}`} value={opt} checked={answers[current] === opt} onChange={() => handleSelect(opt)} className="option-radio" />
              {question[`option${opt}`]}
            </label>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1.25rem" }}>
        <button onClick={() => setCurrent((c) => c - 1)} disabled={current === 0} className="btn-submit-quiz" style={{ opacity: current === 0 ? 0.4 : 1 }}>← Previous</button>
        {current < total - 1
          ? <button onClick={() => setCurrent((c) => c + 1)} className="btn-submit-quiz">Next →</button>
          : <button onClick={calculateScore} className="btn-submit-quiz">Submit Quiz</button>
        }
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "1.5rem", justifyContent: "center" }}>
        {shuffledQuestions.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} style={{
            width: "32px", height: "32px", borderRadius: "50%", border: "1.5px solid", fontSize: "12px", cursor: "pointer",
            background: i === current ? "#1D9E75" : answers[i] ? "#E1F5EE" : "transparent",
            color: i === current ? "#fff" : answers[i] ? "#085041" : "var(--text-muted, #888)",
            borderColor: i === current ? "#1D9E75" : answers[i] ? "#5DCAA5" : "#d1d5db",
            fontWeight: i === current ? "600" : "400",
          }}>{i + 1}</button>
        ))}
      </div>
    </div>
  );
};

export default QuizAttempt;
