import { useEffect, useState } from "react";

export default function Summary({ protocolReady, protocolId }) {
  const [summary, setSummary] = useState("");

  useEffect(() => {
    if (!protocolReady) return;

    fetch(`http://localhost:8000/summary/${protocolId}`)
      .then((r) => r.json())
      .then((d) => setSummary(d.summary));
  }, [protocolReady, protocolId]);

  if (!protocolReady) {
    return (
      <div className="card warning">
        Upload protocol first.
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="card">
        <h2>Final Approved Summary</h2>
        <p className="hint">
          No approved sections yet. Review AI extractions
          to generate a summary.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Final Approved Summary</h2>
      <div className="summary-block">
        {summary.split(". ").map((line, i) => (
          <p key={i}>{line}.</p>
        ))}
      </div>
    </div>
  );
}
