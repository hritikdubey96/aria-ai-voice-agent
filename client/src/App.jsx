
import { useState, useEffect, useRef } from "react";
import VapiModule from "@vapi-ai/web";

import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Bot,
  Activity,
  Settings,
  RotateCcw,
  Save,
  ArrowLeft,
  Volume2,
  History,
  RefreshCw,
  Clock,
  MessageSquare,
  User,
  Calendar,
} from "lucide-react";

import "./App.css";

const Vapi = VapiModule.default;
const vapi = new Vapi(import.meta.env.VITE_VAPI_PUBLIC_KEY);

const API_URL = "https://aria-ai-backend-xtkm.onrender.com/api";

// Change this PIN before publishing your frontend.
const ACCESS_PIN = "2468";

const DEFAULT_SETTINGS = {
  speed: 1,
  tone: "Friendly",
  voice: "Naina",
  language: "Auto",
  replyLength: "Short",
  customInstructions: "",
};

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDuration(seconds = 0) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(total / 60);
  const remainingSeconds = total % 60;

  return `${minutes}m ${remainingSeconds}s`;
}

function App() {
  const [currentPage, setCurrentPage] = useState("home");

  const [callActive, setCallActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [status, setStatus] = useState("Ready to help");
  const [showPinModal, setShowPinModal] = useState(false);
  const [enteredPin, setEnteredPin] = useState("");
  const [pinError, setPinError] = useState("");

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("ariaSettings");

      return saved
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
        : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [savedMessage, setSavedMessage] = useState("");

  // CALL HISTORY STATES
  const [calls, setCalls] = useState([]);
  const [selectedCall, setSelectedCall] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // LIVE TRANSCRIPT STATES
  const [liveMessages, setLiveMessages] = useState([]);
  const [liveTranscript, setLiveTranscript] = useState("");
  const transcriptEndRef = useRef(null);

  // VAPI EVENT LISTENERS
  useEffect(() => {
    const handleCallStart = () => {
      setCallActive(true);
      setMuted(false);
      setStatus("Listening");

      // Clear previous conversation for the new call
      setLiveMessages([]);
      setLiveTranscript("");
    };

    const handleCallEnd = () => {
      setCallActive(false);
      setMuted(false);
      setStatus("Call ended");
      setLiveTranscript("");
    };

    const handleSpeechStart = () => {
      setStatus("Aria is speaking");
    };

    const handleSpeechEnd = () => {
      setStatus("Listening");
    };

    const handleMessage = (message) => {
      if (message.type !== "transcript") return;

      const role =
        message.role === "assistant" ? "assistant" : "user";

      // Live partial transcript
      if (message.transcriptType === "partial") {
        setLiveTranscript(
          role === "user" ? message.transcript : ""
        );

        return;
      }

      // Final transcript
      if (message.transcriptType === "final") {
        const transcriptText = message.transcript?.trim();

        if (!transcriptText) return;

        setLiveMessages((previous) => [
          ...previous,
          {
            id: `${Date.now()}-${Math.random()}`,
            role,
            message: transcriptText,
            timestamp: new Date(),
          },
        ]);

        if (role === "user") {
          setLiveTranscript("");
          setStatus("Thinking");
        }
      }
    };

    const handleError = (error) => {
      console.error("Vapi error:", error);
      setStatus("Something went wrong");
    };

    vapi.on("call-start", handleCallStart);
    vapi.on("call-end", handleCallEnd);
    vapi.on("speech-start", handleSpeechStart);
    vapi.on("speech-end", handleSpeechEnd);
    vapi.on("message", handleMessage);
    vapi.on("error", handleError);

    return () => {
      vapi.removeListener("call-start", handleCallStart);
      vapi.removeListener("call-end", handleCallEnd);
      vapi.removeListener("speech-start", handleSpeechStart);
      vapi.removeListener("speech-end", handleSpeechEnd);
      vapi.removeListener("message", handleMessage);
      vapi.removeListener("error", handleError);
    };
  }, []);

  // AUTO SCROLL LIVE TRANSCRIPT
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [liveMessages, liveTranscript]);

  // FETCH CALL HISTORY
  const fetchCallHistory = async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await fetch(`${API_URL}/calls`);

      if (!response.ok) {
        throw new Error("Unable to fetch call history.");
      }

      const data = await response.json();

      const records = Array.isArray(data)
        ? data
        : data.calls ||
          data.records ||
          data.data?.calls ||
          data.data?.records ||
          [];

      if (!Array.isArray(records)) {
        throw new Error("Invalid call history response.");
      }

      const sortedRecords = [...records].sort(
        (a, b) =>
          new Date(b.createdAt || b.updatedAt || 0) -
          new Date(a.createdAt || a.updatedAt || 0)
      );

      setCalls(sortedRecords);
    } catch (error) {
      console.error("Call history error:", error);
      setHistoryError(error.message || "Something went wrong.");
    } finally {
      setHistoryLoading(false);
    }
  };

  // LOAD HISTORY WHEN OPENING THE PAGE
  useEffect(() => {
    if (currentPage === "history") {
      fetchCallHistory();
    }
  }, [currentPage]);

  // UPDATE SETTINGS
  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // SAVE SETTINGS
  const saveSettings = () => {
    localStorage.setItem("ariaSettings", JSON.stringify(settings));
    setSavedMessage("Settings saved successfully!");

    setTimeout(() => {
      setSavedMessage("");
    }, 2500);
  };

  // RESET SETTINGS
  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);

    localStorage.setItem(
      "ariaSettings",
      JSON.stringify(DEFAULT_SETTINGS)
    );

    setSavedMessage("Settings restored to default.");

    setTimeout(() => {
      setSavedMessage("");
    }, 2500);
  };

  // VERIFY PIN AND START CALL
  const verifyPinAndStartCall = (event) => {
    event.preventDefault();

    if (enteredPin === ACCESS_PIN) {
      setShowPinModal(false);
      setEnteredPin("");
      setPinError("");
      startCall();
      return;
    }

    setPinError("Incorrect access code. Please try again.");
    setEnteredPin("");
  };

  // START CALL
  const startCall = async () => {
    try {
      setLiveMessages([]);
      setLiveTranscript("");
      setStatus("Connecting...");

      await vapi.start(
        import.meta.env.VITE_VAPI_ASSISTANT_ID,
        {
          variableValues: {
            tone: settings.tone,
            language: settings.language,
            replyLength: settings.replyLength,
            customInstructions:
              settings.customInstructions || "None",
          },
        }
      );
    } catch (error) {
      console.error("Call error:", error);
      setStatus("Connection failed");
    }
  };

  // END CALL
  const endCall = () => {
    vapi.stop();
  };

  // MUTE / UNMUTE
  const toggleMute = () => {
    const nextMuted = !muted;
    vapi.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  // OPEN CALL DETAILS
  const openCallDetails = (call) => {
    setSelectedCall(call);
  };

  const closeCallDetails = () => {
    setSelectedCall(null);
  };

  // HIDE SYSTEM PROMPT FROM SAVED TRANSCRIPT
  const visibleTranscript = (selectedCall?.transcript || []).filter(
    (item) => item.role !== "system"
  );

  return (
    <main className="app">

      {/* NAVBAR */}

      <header className="navbar">

        <div
          className="brand"
          onClick={() => setCurrentPage("home")}
        >
          <Bot size={28} />
          <span>ARIA</span>
        </div>

        <div className="navbar-right">

          <span className="brand-subtitle">
            AURA SKINCARE SUPPORT
          </span>

          {currentPage === "home" && (
            <button
              className="manager-nav-button"
              onClick={() => setCurrentPage("manager")}
            >
              <Settings size={17} />
              Manager
            </button>
          )}

        </div>
      </header>

      {/* HOME PAGE */}

      {currentPage === "home" && (
        <section className="home-page">

          <div className="assistant-card">

            <div className="assistant-icon">
              <Bot size={65} />
            </div>

            <h1>Hi, I'm Aria!</h1>

            <p className="description">
              Your personal Aura Skincare support assistant.
              I'm here to help with your orders and queries.
            </p>

            <div className="status">
              <Activity size={18} />
              <span>{status}</span>
            </div>

            <div className="controls">

              {!callActive ? (
                <button
                  className="call-button"
                  onClick={() => {
                    setEnteredPin("");
                    setPinError("");
                    setShowPinModal(true);
                  }}
                >
                  <Phone size={20} />
                  Start Conversation
                </button>
              ) : (
                <>
                  <button
                    className="mute-button"
                    onClick={toggleMute}
                  >
                    {muted ? (
                      <MicOff size={20} />
                    ) : (
                      <Mic size={20} />
                    )}

                    {muted ? "Unmute" : "Mute"}
                  </button>

                  <button
                    className="end-button"
                    onClick={endCall}
                  >
                    <PhoneOff size={20} />
                    End Call
                  </button>
                </>
              )}

            </div>

            <p className="language-note">
              English • हिंदी • Hinglish
            </p>

          </div>

          {/* LIVE CONVERSATION PANEL */}

          {(callActive || liveMessages.length > 0) && (
            <div className="live-transcript-panel">

              <div className="live-transcript-heading">

                <div>
                  <h2>
                    <MessageSquare size={20} />
                    Live Conversation
                  </h2>

                  <p>Your conversation with Aria</p>
                </div>

                <span className="live-indicator">
                  <span />
                  {callActive ? "LIVE" : "ENDED"}
                </span>

              </div>

              <div className="live-transcript-messages">

                {liveMessages.length === 0 && !liveTranscript && (
                  <p className="live-empty">
                    Your conversation will appear here...
                  </p>
                )}

                {liveMessages.map((item) => (
                  <div
                    key={item.id}
                    className={`live-message ${
                      item.role === "assistant"
                        ? "live-assistant"
                        : "live-user"
                    }`}
                  >

                    <strong>
                      {item.role === "assistant" ? "Aria" : "You"}
                    </strong>

                    <p>{item.message}</p>

                    <small>
                      {item.timestamp.toLocaleTimeString("en-IN")}
                    </small>

                  </div>
                ))}

                {liveTranscript && (
                  <div className="live-message live-user live-partial">

                    <strong>You (speaking...)</strong>

                    <p>{liveTranscript}</p>

                  </div>
                )}

                <div ref={transcriptEndRef} />

              </div>

            </div>
          )}

          <div className="home-info">

            <div className="info-item">
              <Volume2 size={20} />
              <span>Natural Voice Support</span>
            </div>

            <div className="info-item">
              <Activity size={20} />
              <span>AI Powered Assistance</span>
            </div>

          </div>

        </section>
      )}

      {/* MANAGER DASHBOARD */}

      {currentPage === "manager" && (
        <section className="manager-page">

          <div className="manager-header">

            <div>
              <p className="manager-eyebrow">
                ARIA ADMINISTRATION
              </p>

              <h1>Manager Dashboard</h1>

              <p className="manager-description">
                Configure and personalize your AI voice assistant.
              </p>
            </div>

            <button
              className="back-button"
              onClick={() => setCurrentPage("home")}
            >
              <ArrowLeft size={18} />
              Back to Assistant
            </button>

          </div>

          {/* CALL HISTORY NAVIGATION */}

          <button
            className="history-navigation-card"
            onClick={() => {
              setSelectedCall(null);
              setCurrentPage("history");
            }}
          >

            <div className="history-navigation-icon">
              <History size={25} />
            </div>

            <div className="history-navigation-text">
              <h3>Call History</h3>
              <p>View previous conversations and transcripts.</p>
            </div>

            <ArrowLeft className="history-arrow" size={20} />

          </button>

          {/* VOICE CONTROL PANEL */}

          <section className="settings-panel">

            <div className="settings-heading">

              <div>
                <span className="settings-eyebrow">
                  PERSONALIZE YOUR EXPERIENCE
                </span>

                <h2>
                  <Settings size={22} />
                  Voice Control Panel
                </h2>
              </div>

              <span className="settings-indicator">
                <span className="indicator-dot" />
                Manager Settings
              </span>

            </div>

            {/* VOICE SPEED */}

            <div className="setting-group">

              <label>
                Voice Speed
                <strong>{settings.speed.toFixed(1)}x</strong>
              </label>

              <input
                type="range"
                min="0.7"
                max="1.3"
                step="0.1"
                value={settings.speed}
                onChange={(e) =>
                  updateSetting("speed", Number(e.target.value))
                }
              />

              <div className="range-labels">
                <span>0.7x Slower</span>
                <span>1.3x Faster</span>
              </div>

              <small>
                Applies from next call.
              </small>

            </div>

            {/* SETTINGS GRID */}

            <div className="setting-grid">

              <div className="setting-group">

                <label>Conversation Tone</label>

                <select
                  value={settings.tone}
                  onChange={(e) =>
                    updateSetting("tone", e.target.value)
                  }
                >
                  <option>Friendly</option>
                  <option>Formal</option>
                  <option>Empathetic</option>
                </select>

              </div>

              <div className="setting-group">

                <label>Language</label>

                <select
                  value={settings.language}
                  onChange={(e) =>
                    updateSetting("language", e.target.value)
                  }
                >
                  <option>Auto</option>
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Hinglish</option>
                </select>

              </div>

              <div className="setting-group">

                <label>Voice</label>

                <select
                  value={settings.voice}
                  onChange={(e) =>
                    updateSetting("voice", e.target.value)
                  }
                >
                  <option>Naina</option>
                  <option>Savannah</option>
                </select>

                <small>
                  Applies from next call.
                </small>

              </div>

              <div className="setting-group">

                <label>Reply Length</label>

                <select
                  value={settings.replyLength}
                  onChange={(e) =>
                    updateSetting("replyLength", e.target.value)
                  }
                >
                  <option>Short</option>
                  <option>Detailed</option>
                </select>

              </div>

            </div>

            {/* CUSTOM INSTRUCTIONS */}

            <div className="setting-group custom-instructions">

              <label>Custom Instructions</label>

              <textarea
                rows="4"
                maxLength="500"
                placeholder="Example: Keep your tone extra reassuring and explain delivery policies clearly."
                value={settings.customInstructions}
                onChange={(e) =>
                  updateSetting(
                    "customInstructions",
                    e.target.value
                  )
                }
              />

              <small>
                Business policies and security rules always take priority.
              </small>

            </div>

            {/* SETTINGS ACTIONS */}

            <div className="settings-actions">

              <button
                className="reset-button"
                onClick={resetSettings}
              >
                <RotateCcw size={17} />
                Reset Default
              </button>

              <button
                className="save-button"
                onClick={saveSettings}
              >
                <Save size={17} />
                Save Settings
              </button>

            </div>

            {savedMessage && (
              <p className="save-message">
                {savedMessage}
              </p>
            )}

          </section>

        </section>
      )}

      {/* CALL HISTORY PAGE */}

      {currentPage === "history" && (
        <section className="manager-page">

          <div className="manager-header">

            <div>
              <p className="manager-eyebrow">
                ARIA ADMINISTRATION
              </p>

              <h1>Call History</h1>

              <p className="manager-description">
                Review previous customer conversations and transcripts.
              </p>
            </div>

            <button
              className="back-button"
              onClick={() => {
                setSelectedCall(null);
                setCurrentPage("manager");
              }}
            >
              <ArrowLeft size={18} />
              Back to Manager
            </button>

          </div>

          {/* HISTORY SUMMARY */}

          <div className="history-summary">

            <div className="history-stat-card">
              <History size={23} />

              <div>
                <span>Total Calls</span>
                <h2>{calls.length}</h2>
              </div>
            </div>

            <div className="history-stat-card">
              <MessageSquare size={23} />

              <div>
                <span>Transcripts Available</span>

                <h2>
                  {
                    calls.filter(
                      (call) =>
                        Array.isArray(call.transcript) &&
                        call.transcript.length > 0
                    ).length
                  }
                </h2>
              </div>
            </div>

          </div>

          {/* HISTORY CONTENT */}

          <section className="history-panel">

            <div className="history-panel-heading">

              <div>
                <h2>
                  <History size={22} />
                  Recent Conversations
                </h2>

                <p>Call records saved in your database.</p>
              </div>

              <button
                className="refresh-history-button"
                onClick={fetchCallHistory}
                disabled={historyLoading}
              >
                <RefreshCw
                  size={16}
                  className={historyLoading ? "refresh-spinning" : ""}
                />
                Refresh
              </button>

            </div>

            {historyLoading && (
              <div className="history-message">
                <RefreshCw size={22} className="refresh-spinning" />
                <p>Loading call history...</p>
              </div>
            )}

            {!historyLoading && historyError && (
              <div className="history-message history-error">
                <p>{historyError}</p>

                <button
                  className="refresh-history-button"
                  onClick={fetchCallHistory}
                >
                  Try Again
                </button>
              </div>
            )}

            {!historyLoading &&
              !historyError &&
              calls.length === 0 && (
                <div className="history-message">
                  <MessageSquare size={30} />
                  <h3>No calls found</h3>
                  <p>
                    Completed conversations will appear here.
                  </p>
                </div>
              )}

            {!historyLoading &&
              !historyError &&
              calls.length > 0 && (
                <div className="call-list">

                  {calls.map((call) => (
                    <div
                      className="call-history-item"
                      key={call._id || call.callId}
                    >

                      <div className="call-history-main">

                        <div className="call-history-icon">
                          <Phone size={20} />
                        </div>

                        <div className="call-history-info">

                          <h3>
                            {call.customerIntent || "Customer Support Call"}
                          </h3>

                          <p>
                            Call ID: {call.callId || "Unavailable"}
                          </p>

                          <div className="call-history-meta">

                            <span>
                              <Calendar size={14} />
                              {formatDate(call.createdAt)}
                            </span>

                            <span>
                              <Clock size={14} />
                              {formatDuration(call.duration)}
                            </span>

                          </div>

                        </div>

                      </div>

                      <button
                        className="view-transcript-button"
                        onClick={() => openCallDetails(call)}
                      >
                        View Transcript
                      </button>

                    </div>
                  ))}

                </div>
              )}

          </section>

          {/* SELECTED CALL TRANSCRIPT */}

          {selectedCall && (
            <section className="transcript-panel">

              <div className="transcript-heading">

                <div>
                  <span className="settings-eyebrow">
                    CONVERSATION DETAILS
                  </span>

                  <h2>
                    <MessageSquare size={22} />
                    Call Transcript
                  </h2>

                  <p>
                    Call ID: {selectedCall.callId || "Unavailable"}
                  </p>
                </div>

                <button
                  className="back-button"
                  onClick={closeCallDetails}
                >
                  Close
                </button>

              </div>

              <div className="transcript-details">

                <span>
                  <Calendar size={15} />
                  {formatDate(selectedCall.createdAt)}
                </span>

                <span>
                  <Clock size={15} />
                  {formatDuration(selectedCall.duration)}
                </span>

                <span>
                  Status: {selectedCall.resolutionStatus || "Pending"}
                </span>

              </div>

              <div className="transcript-messages">

                {visibleTranscript.length === 0 ? (
                  <div className="history-message">
                    <p>No transcript messages available.</p>
                  </div>
                ) : (
                  visibleTranscript.map((message, index) => {
                    const isAssistant =
                      message.role === "assistant" ||
                      message.role === "bot";

                    const isTool = message.role === "tool";

                    return (
                      <div
                        className={`transcript-message ${
                          isAssistant
                            ? "assistant-message"
                            : isTool
                              ? "tool-message"
                              : "user-message"
                        }`}
                        key={`${selectedCall.callId}-${index}`}
                      >

                        <div className="transcript-avatar">
                          {isAssistant ? (
                            <Bot size={18} />
                          ) : (
                            <User size={18} />
                          )}
                        </div>

                        <div className="transcript-bubble">

                          <div className="transcript-message-top">

                            <strong>
                              {isAssistant
                                ? "Aria"
                                : isTool
                                  ? "Tool"
                                  : "Customer"}
                            </strong>

                            <span>
                              {message.timestamp
                                ? new Date(
                                    message.timestamp
                                  ).toLocaleTimeString("en-IN", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit",
                                  })
                                : "Time unavailable"}
                            </span>

                          </div>

                          <p>
                            {message.message || "No message content"}
                          </p>

                        </div>

                      </div>
                    );
                  })
                )}

              </div>

            </section>
          )}

        </section>
      )}

      {/* ACCESS PIN MODAL */}
      {showPinModal && (
        <div
          role="presentation"
          onClick={() => setShowPinModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            background: "rgba(0, 0, 0, 0.65)",
          }}
        >
          <form
            onSubmit={verifyPinAndStartCall}
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "360px",
              padding: "28px",
              borderRadius: "18px",
              background: "#fff",
              color: "#222",
              boxShadow: "0 18px 50px rgba(0,0,0,.25)",
              textAlign: "center",
            }}
          >
            <div style={{ marginBottom: "12px" }}>
              <Phone size={30} />
            </div>
            <h2 style={{ margin: "0 0 8px" }}>Enter Access Code</h2>
            <p style={{ margin: "0 0 10px", color: "#666" }}>
              Access is restricted to prevent unauthorized usage and conserve limited AI voice-call credits.
            </p>
            <p style={{ margin: "0 0 20px", color: "#666" }}>
              Enter the code to start a conversation with Aria.
            </p>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              value={enteredPin}
              onChange={(event) => {
                setEnteredPin(event.target.value);
                setPinError("");
              }}
              placeholder="Access code"
              aria-label="Access code"
              style={{
                boxSizing: "border-box",
                width: "100%",
                padding: "13px 14px",
                border: "1px solid #ccc",
                borderRadius: "9px",
                fontSize: "16px",
                outlineOffset: "2px",
              }}
            />
            {pinError && (
              <p role="alert" style={{ color: "#d32f2f", margin: "10px 0 0" }}>
                {pinError}
              </p>
            )}
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                style={{
                  flex: 1,
                  padding: "12px",
                  border: "1px solid #ccc",
                  borderRadius: "9px",
                  background: "#f5f5f5",
                  color: "#222",
                  fontSize: "16px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: "12px",
                  border: "none",
                  borderRadius: "9px",
                  background: "#222",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                Continue
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FOOTER */}

      <footer>
        © 2026 Aura Skincare | Powered by Aria AI
      </footer>

    </main>
  );
}

export default App;
