import { useState, useEffect } from "react";
import Header from "./layout/Header";
import Sidebar from "./layout/Sidebar";
import Upload from "./pages/Upload";
import Chat from "./pages/Chat";
import Review from "./pages/Review";
import Summary from "./pages/Summary";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("upload");
  const [protocolReady, setProtocolReady] = useState(
    localStorage.getItem("protocolReady") === "true"
  );
  const [hasChatted, setHasChatted] = useState(
    localStorage.getItem("hasChatted") === "true"
  );
  const [banner, setBanner] = useState(null);

  const [protocolId, setProtocolId] = useState(null);

  useEffect(() => {
    localStorage.setItem("protocolReady", protocolReady);
  }, [protocolReady]);

  useEffect(() => {
    localStorage.setItem("hasChatted", hasChatted);
  }, [hasChatted]);

  const step = !protocolReady
    ? 1
    : !hasChatted
    ? 2
    : page === "review"
    ? 3
    : page === "summary"
    ? 4
    : 2;

  const renderPage = () => {
    if (page === "upload") {
      return (
        <Upload
          onReady={(id) => {
            setProtocolId(id);
            setProtocolReady(true);
            setPage("chat");
          }}
        />

      );
    }

    if (page === "chat") {
      return (
        <Chat
          protocolReady={protocolReady}
          protocolId={protocolId}
          onFirstAnswer={() => setHasChatted(true)}
          onError={(msg) => setBanner(msg)}
        />
      );
    }

    if (page === "review") {
      return (
        <Review
          protocolReady={protocolReady}
          protocolId={protocolId}
        />
      );
    }

    if (page === "summary") {
      return (
        <Summary
          protocolReady={protocolReady}
          protocolId={protocolId}
        />
      );
    }
  };

  return (
    <div className="app-layout">
      <Sidebar setPage={setPage} protocolReady={protocolReady} />

      <div className="app-content">
        <Header />

        {/* Global banner */}
        {banner && (
          <div className="banner">
            {banner}
            <button onClick={() => setBanner(null)}>✕</button>
          </div>
        )}

        {/* Stepper */}
        <div className="stepper">
          <div className={step >= 1 ? "active" : ""}>1 Upload</div>
          <div className={step >= 2 ? "active" : ""}>2 Q&amp;A</div>
          <div className={step >= 3 ? "active" : ""}>3 Review</div>
          <div className={step >= 4 ? "active" : ""}>4 Summary</div>
        </div>

        <main className="app-main">{renderPage()}</main>
      </div>
    </div>
  );
}
