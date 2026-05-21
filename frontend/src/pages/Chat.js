import { useEffect, useRef, useState } from "react";

const API_URL = "http://localhost:8000";

export default function Chat({
  protocolReady,
  protocolId,
  onFirstAnswer,
  onError
}) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const bottomRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Confidence derived strictly from evidence count
  const getConfidence = (count) => {
    if (count >= 4) return "High";
    if (count >= 2) return "Medium";
    return "Low";
  };

  const askQuestion = async () => {
    if (!question.trim() || loading) return;

    const userText = question.trim();

    // Add user message
    setMessages((prev) => [
      ...prev,
      { role: "user", text: userText }
    ]);

    setQuestion("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/query`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          protocol_id: protocolId,
          question: userText
        })
      });

      if (!res.ok) {
        throw new Error(`Backend error ${res.status}`);
      }

      const data = await res.json();

      if (!data.answer || !data.sources || data.sources.length === 0) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text:
              "I could not find a citation-backed answer in the protocol.",
            sources: []
          }
        ]);
        onError?.("No citation-backed answer found.");
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: data.answer,
            sources: data.sources
          }
        ]);
        onFirstAnswer?.();
      }
    } catch (err) {
      console.error(err);
      setError("Cannot connect to backend.");
      onError?.("Backend unreachable or timed out.");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            "An error occurred while querying the protocol. Please try again.",
          sources: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!protocolReady) {
    return (
      <div className="card warning">
        Upload and index a protocol before asking questions.
      </div>
    );
  }

  return (
    <div className="chat-container">
      {/* Chat history */}
      <div className="chat-window">
        {messages.length === 0 && (
          <div className="chat-empty">
            <div className="assistant-avatar" />
            <h3>Hello</h3>
            <p>How can I assist you today?</p>

            <div className="suggestions">
              <button
                onClick={() =>
                  setQuestion("What is the study phase?")
                }
              >
                Study phase
              </button>
              <button
                onClick={() =>
                  setQuestion(
                    "What are the inclusion criteria?"
                  )
                }
              >
                Inclusion criteria
              </button>
              <button
                onClick={() =>
                  setQuestion("What is the primary endpoint?")
                }
              >
                Primary endpoint
              </button>
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`chat-bubble ${msg.role}`}
          >
            <div className="bubble-content">
              {msg.text}
            </div>

            {msg.role === "assistant" &&
              msg.sources &&
              msg.sources.length > 0 && (
                <div className="bubble-meta">
                  <div className="confidence">
                    Confidence:{" "}
                    {getConfidence(msg.sources.length)}
                  </div>

                  <div className="sources">
                    {msg.sources.map((s, i) => (
                      <a
                        key={i}
                        className="source-chip"
                        href={`http://127.0.0.1:8000/dataset/uploaded_protocol.pdf#page=${s.page}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Page {s.page}
                        {s.section
                          ? ` · ${s.section}`
                          : ""}
                      </a>
                    ))}
                  </div>
                </div>
              )}
          </div>
        ))}

        {loading && (
          <div className="chat-bubble assistant">
            <div className="bubble-content thinking">
              Analyzing protocol…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="chat-input">
        <input
          type="text"
          placeholder="Ask a protocol question…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && askQuestion()
          }
          disabled={loading}
        />
        <button
          onClick={askQuestion}
          disabled={loading || !question.trim()}
        >
          →
        </button>
      </div>

      {error && (
        <p className="error" style={{ marginTop: 8 }}>
          {error}
        </p>
      )}
    </div>
  );
}
