export default function Sidebar({ setPage, protocolReady }) {
  return (
    <div className="sidebar">
      <h3>Workflow</h3>

      <button onClick={() => setPage("upload")}>
        Upload Protocol
      </button>

      <button
        onClick={() => setPage("chat")}
        disabled={!protocolReady}
      >
        Chat Q&amp;A
      </button>

      <button
        onClick={() => setPage("review")}
        disabled={!protocolReady}
      >
        Review Extractions
      </button>

      <button
        onClick={() => setPage("summary")}
        disabled={!protocolReady}
      >
        Final Summary
      </button>
    </div>
  );
}
