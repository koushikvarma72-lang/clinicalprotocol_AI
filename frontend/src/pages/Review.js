import { useEffect, useState } from "react";

export default function Review({ protocolReady, protocolId }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!protocolReady) return;

    fetch(`http://localhost:8000/extractions/${protocolId}`)
      .then((r) => r.json())
      .then(setItems);
  }, [protocolReady, protocolId]);

  const decide = async (id, decision) => {
    await fetch("http://localhost:8000/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        extraction_id: id,
        decision: decision
      })
    });

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: decision } : item
      )
    );
  };

  if (!protocolReady) {
    return (
      <div className="card warning">
        Upload and index a protocol first.
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Review AI Extractions</h2>

      {items.length === 0 && (
        <p className="hint">No extractions available.</p>
      )}

      {items.map((item) => (
        <div key={item.id} className="extraction">
          <strong>{item.section}</strong>

          <p>{item.text}</p>

          <div style={{ marginTop: "10px" }}>
            <button
              onClick={() => decide(item.id, "approved")}
              disabled={item.status === "approved"}
            >
              ✅ Approve
            </button>

            <button
              onClick={() => decide(item.id, "rejected")}
              disabled={item.status === "rejected"}
              style={{ marginLeft: "10px" }}
            >
              ❌ Reject
            </button>

            <span className="status">
              Status: {item.status || "pending"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
