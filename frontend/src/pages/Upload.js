import { useState } from "react";

export default function Upload({ onReady }) {
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState("");

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setStatus("uploading");
    setProgress(10);
    setStage("Uploading file");

    const formData = new FormData();
    formData.append("file", file);

    try {
      setProgress(30);
      setStage("Parsing PDF");

      const res = await fetch("http://localhost:8000/upload", {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      // ✅ ONLY HTTP STATUS MATTERS
      if (!res.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setProgress(70);
      setStage("Indexing protocol");

      // protocol_id MUST exist
      if (!data.protocol_id) {
        throw new Error("Missing protocol_id");
      }


      setProgress(100);
      setStage("Indexing complete");
      setStatus("done");

      onReady(data.protocol_id);

    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <div className="card">
      <h2>Upload Clinical Trial Protocol</h2>

      <input
        type="file"
        accept="application/pdf"
        onChange={handleUpload}
        disabled={status === "uploading"}
      />

      {status === "idle" && (
        <p className="hint">
          Uploading triggers protocol indexing.
        </p>
      )}

      {status === "uploading" && (
        <div className="progress-container">
          <div className="progress-label">Indexing Progress</div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="progress-stage">
            {stage}…
          </div>
        </div>
      )}

      {status === "done" && (
        <p className="success">
          Protocol indexed successfully.
        </p>
      )}

      {status === "error" && (
        <p className="error">
          Upload failed. Please check backend logs.
        </p>
      )}
    </div>
  );
}
