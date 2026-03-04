// components/EarningsAnalyzer.jsx
// ─────────────────────────────────────────────────────────
//  Calls /api/analyze-earnings (server-side) — no API key
//  exposed in the browser.
// ─────────────────────────────────────────────────────────

import { useState } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;800&display=swap');

  .ea-root * { box-sizing: border-box; margin: 0; padding: 0; }

  .ea-root {
    background: #080C10;
    color: #E8F0FE;
    font-family: 'Syne', sans-serif;
    border-radius: 16px;
    overflow: hidden;
  }

  .ea-header {
    display: flex; align-items: center; gap: 12px;
    padding: 18px 24px;
    border-bottom: 1px solid rgba(0,255,135,0.12);
    background: rgba(255,255,255,0.02);
  }

  .ea-logo {
    width: 34px; height: 34px; border-radius: 8px;
    background: linear-gradient(135deg, #00FF87, #00C6FF);
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; font-weight: 900; color: #080C10;
    font-family: 'Space Mono', monospace; flex-shrink: 0;
  }

  .ea-title { font-size: 1rem; font-weight: 800; letter-spacing: 0.03em; }
  .ea-sub {
    font-size: 0.65rem; color: rgba(232,240,254,0.4);
    letter-spacing: 0.1em; text-transform: uppercase;
    margin-top: 1px; font-family: 'Space Mono', monospace;
  }

  .ea-badge {
    margin-left: auto;
    font-family: 'Space Mono', monospace; font-size: 0.6rem;
    color: #00FF87; background: rgba(0,255,135,0.1);
    border: 1px solid rgba(0,255,135,0.2); border-radius: 20px;
    padding: 3px 10px; letter-spacing: 0.08em;
  }

  .ea-body { padding: 22px 24px; }

  /* Input panel */
  .ea-input-panel {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px; padding: 20px;
    margin-bottom: 20px; transition: border-color 0.2s;
  }
  .ea-input-panel:focus-within { border-color: rgba(0,255,135,0.25); }

  .ea-section-label {
    font-family: 'Space Mono', monospace; font-size: 0.6rem;
    letter-spacing: 0.14em; text-transform: uppercase;
    color: #00FF87; margin-bottom: 12px;
    display: flex; align-items: center; gap: 8px;
  }
  .ea-section-label::after { content:''; flex:1; height:1px; background: rgba(0,255,135,0.15); }

  .ea-meta-row {
    display: grid; grid-template-columns: 1fr 1fr 1fr;
    gap: 12px; margin-bottom: 14px;
  }

  .ea-field { display: flex; flex-direction: column; gap: 5px; }
  .ea-field label {
    font-size: 0.62rem; color: rgba(232,240,254,0.4);
    font-family: 'Space Mono', monospace; letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .ea-field input {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1); border-radius: 7px;
    color: #E8F0FE; padding: 8px 11px;
    font-family: 'Syne', sans-serif; font-size: 0.85rem;
    outline: none; transition: border-color 0.2s; width: 100%;
  }
  .ea-field input:focus { border-color: rgba(0,255,135,0.45); }

  .ea-textarea {
    width: 100%; min-height: 200px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08); border-radius: 8px;
    color: #E8F0FE; padding: 14px;
    font-family: 'Space Mono', monospace; font-size: 0.72rem;
    line-height: 1.9; resize: vertical; outline: none;
    transition: border-color 0.2s;
  }
  .ea-textarea:focus { border-color: rgba(0,255,135,0.3); }
  .ea-textarea::placeholder { color: rgba(232,240,254,0.18); }

  .ea-char-count {
    font-family: 'Space Mono', monospace; font-size: 0.6rem;
    color: rgba(232,240,254,0.25); text-align: right; margin-top: 5px;
  }

  .ea-btn-row { display: flex; gap: 10px; margin-top: 16px; align-items: center; }

  .ea-btn-primary {
    background: linear-gradient(135deg, #00FF87, #00C6FF);
    color: #080C10; font-weight: 800; font-family: 'Syne', sans-serif;
    font-size: 0.85rem; border: none; border-radius: 8px;
    padding: 11px 24px; cursor: pointer;
    display: flex; align-items: center; gap: 7px;
    letter-spacing: 0.02em; transition: opacity 0.15s, transform 0.1s;
  }
  .ea-btn-primary:hover:not(:disabled) { opacity: 0.85; transform: translateY(-1px); }
  .ea-btn-primary:active:not(:disabled) { transform: translateY(0); }
  .ea-btn-primary:disabled { opacity: 0.35; cursor: not-allowed; }

  .ea-btn-secondary {
    background: transparent; color: rgba(232,240,254,0.45);
    font-weight: 600; font-family: 'Syne', sans-serif; font-size: 0.82rem;
    border: 1px solid rgba(255,255,255,0.1); border-radius: 8px;
    padding: 10px 18px; cursor: pointer; transition: all 0.15s;
  }
  .ea-btn-secondary:hover { border-color: rgba(255,255,255,0.22); color: #E8F0FE; }

  /* Loading */
  .ea-loading {
    text-align: center; padding: 44px 20px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 12px; margin-bottom: 20px;
  }
  .ea-spinner {
    width: 40px; height: 40px;
    border: 2px solid rgba(0,255,135,0.15);
    border-top-color: #00FF87; border-radius: 50%;
    animation: ea-spin 0.75s linear infinite;
    margin: 0 auto 16px;
  }
  @keyframes ea-spin { to { transform: rotate(360deg); } }
  .ea-loading-title { font-size: 0.92rem; font-weight: 700; margin-bottom: 4px; }
  .ea-loading-sub { font-family: 'Space Mono', monospace; font-size: 0.62rem; color: rgba(232,240,254,0.35); }
  .ea-steps { max-width: 260px; margin: 18px auto 0; display: flex; flex-direction: column; gap: 6px; }
  .ea-step {
    display: flex; align-items: center; gap: 8px;
    font-family: 'Space Mono', monospace; font-size: 0.65rem;
    color: rgba(232,240,254,0.28); padding: 6px 12px;
    border-radius: 6px; background: rgba(255,255,255,0.02); transition: all 0.35s;
  }
  .ea-step.active { color: #00FF87; background: rgba(0,255,135,0.06); }
  .ea-step.done { color: rgba(232,240,254,0.4); }
  .ea-step-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; flex-shrink: 0; }

  /* Error */
  .ea-error {
    background: rgba(255,77,109,0.07); border: 1px solid rgba(255,77,109,0.22);
    border-radius: 10px; padding: 14px 18px; color: #FF4D6D;
    font-size: 0.84rem; line-height: 1.6; margin-bottom: 18px;
  }

  /* Result cards */
  .ea-results { display: flex; flex-direction: column; gap: 14px; }

  @keyframes ea-up {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .ea-card {
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px; overflow: hidden;
    animation: ea-up 0.35s ease both;
  }

  .ea-card-head {
    padding: 13px 18px; border-bottom: 1px solid rgba(255,255,255,0.06);
    display: flex; align-items: center; gap: 9px;
  }
  .ea-card-icon {
    width: 28px; height: 28px; border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; flex-shrink: 0;
  }
  .ic-g { background: rgba(0,255,135,0.12); }
  .ic-b { background: rgba(0,198,255,0.12); }
  .ic-r { background: rgba(255,77,109,0.12); }
  .ic-a { background: rgba(255,180,0,0.12); }

  .ea-card-title { font-weight: 700; font-size: 0.9rem; }
  .ea-card-sub { font-family: 'Space Mono', monospace; font-size: 0.58rem; color: rgba(232,240,254,0.38); margin-top: 1px; }

  .ea-copy {
    margin-left: auto; background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.09); border-radius: 5px;
    color: rgba(232,240,254,0.45); font-family: 'Space Mono', monospace;
    font-size: 0.58rem; padding: 4px 9px; cursor: pointer; transition: all 0.15s;
    letter-spacing: 0.06em;
  }
  .ea-copy:hover { color: #E8F0FE; border-color: rgba(255,255,255,0.18); }
  .ea-copy.ok { color: #00FF87; border-color: rgba(0,255,135,0.35); }

  .ea-card-body { padding: 16px 18px; }

  /* Summary */
  .ea-summary { font-size: 0.88rem; line-height: 1.85; color: rgba(232,240,254,0.83); }
  .ea-chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 12px; }
  .ea-chip {
    font-family: 'Space Mono', monospace; font-size: 0.58rem;
    padding: 3px 9px; border-radius: 20px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09);
    color: rgba(232,240,254,0.45);
  }

  /* Sentiment */
  .ea-sent-row { display: flex; align-items: center; gap: 11px; margin-bottom: 10px; }
  .ea-sent-row:last-child { margin-bottom: 0; }
  .ea-sent-lbl { font-family: 'Space Mono', monospace; font-size: 0.6rem; color: rgba(232,240,254,0.4); width: 120px; flex-shrink: 0; }
  .ea-sent-bg { flex:1; height:5px; border-radius:999px; background: rgba(255,255,255,0.07); overflow:hidden; }
  .ea-sent-fill { height:100%; border-radius:999px; transition: width 0.9s cubic-bezier(0.22,1,0.36,1); }
  .ea-sent-score { font-family: 'Space Mono', monospace; font-size: 0.63rem; width: 52px; text-align: right; }

  /* KPIs */
  .ea-kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; }
  .ea-kpi {
    background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px; padding: 11px 13px;
  }
  .ea-kpi-l { font-family: 'Space Mono', monospace; font-size: 0.57rem; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(232,240,254,0.38); }
  .ea-kpi-v { font-family: 'Space Mono', monospace; font-size: 0.98rem; font-weight: 700; color: #00FF87; margin-top: 5px; }
  .ea-kpi-c { font-family: 'Space Mono', monospace; font-size: 0.6rem; margin-top: 3px; }
  .pos { color: #00FF87; } .neg { color: #FF4D6D; } .neu { color: rgba(232,240,254,0.35); }

  /* Questions */
  .ea-q-tabs { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 12px; }
  .ea-q-tab {
    font-family: 'Space Mono', monospace; font-size: 0.57rem;
    letter-spacing: 0.08em; text-transform: uppercase;
    padding: 4px 10px; border-radius: 20px;
    border: 1px solid rgba(255,255,255,0.09); background: transparent;
    color: rgba(232,240,254,0.4); cursor: pointer; transition: all 0.15s;
  }
  .ea-q-tab:hover { border-color: rgba(0,198,255,0.35); color: #00C6FF; }
  .ea-q-tab.on { background: rgba(0,198,255,0.1); border-color: rgba(0,198,255,0.35); color: #00C6FF; }

  .ea-q-list { display: flex; flex-direction: column; gap: 7px; }
  .ea-q-item {
    background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.07);
    border-left: 2px solid transparent; border-radius: 8px;
    padding: 10px 13px; display: flex; gap: 9px; align-items: flex-start;
    transition: all 0.15s;
  }
  .ea-q-item:hover { border-left-color: #00C6FF; background: rgba(255,255,255,0.04); }
  .ea-q-n { font-family: 'Space Mono', monospace; font-size: 0.57rem; color: #00C6FF; background: rgba(0,198,255,0.1); border-radius: 4px; padding: 2px 6px; flex-shrink: 0; margin-top: 1px; }
  .ea-q-cat { font-family: 'Space Mono', monospace; font-size: 0.54rem; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 3px; }
  .ea-q-txt { font-size: 0.84rem; color: rgba(232,240,254,0.82); line-height: 1.5; }

  /* Risks */
  .ea-risks { display: flex; flex-direction: column; gap: 7px; }
  .ea-risk {
    display: flex; align-items: flex-start; gap: 9px;
    background: rgba(255,77,109,0.05); border: 1px solid rgba(255,77,109,0.14);
    border-radius: 7px; padding: 10px 13px;
    font-size: 0.83rem; color: rgba(232,240,254,0.78); line-height: 1.5;
  }
  .ea-rdot { width: 6px; height: 6px; border-radius: 50%; background: #FF4D6D; flex-shrink: 0; margin-top: 5px; }

  @media (max-width: 600px) {
    .ea-meta-row { grid-template-columns: 1fr 1fr; }
    .ea-kpi-grid { grid-template-columns: repeat(2, 1fr); }
  }
`;

const SAMPLE = `Good morning. Welcome to our Q3 2024 earnings call. I'm Sarah Chen, CFO, joined by CEO Michael Torres.

Q3 was a record quarter. Total revenue reached $4.2 billion, up 23% year-over-year, driven by enterprise AI cloud adoption. Subscription revenue hit $3.1 billion — 74% of total, growing 31% YoY.

Operating income was $820 million, margin 19.5%, expanding 280bps YoY. Net income $680 million, or $1.42 diluted EPS vs $0.98 a year ago. Free cash flow $1.1 billion.

Active enterprise customers grew 42% to 18,400. Net revenue retention 128%. International revenue 38% of total, up from 29%.

Raising full-year guidance to $16.2–16.4 billion, operating margin 18.5–19.5%.

Risks include hyperscaler competition, macro headwinds on enterprise IT budgets, and geopolitical exposure in APAC and EMEA.`;

const Q_CATS = {
  Financial: "#00FF87",
  Strategic: "#00C6FF",
  Risk: "#FF4D6D",
  Operational: "#FFB400",
  "Forward-Looking": "#BB6BD9",
};

const sentColor = (v) => v >= 0.65 ? "#00FF87" : v >= 0.45 ? "#FFB400" : "#FF4D6D";
const sentLabel = (v) => v >= 0.75 ? "Bullish" : v >= 0.6 ? "Positive" : v >= 0.45 ? "Neutral" : v >= 0.3 ? "Cautious" : "Bearish";

const STEPS = ["Sending to server…", "Extracting KPIs…", "Scoring sentiment…", "Generating questions…"];

export default function EarningsAnalyzer() {
  const [transcript, setTranscript] = useState("");
  const [company, setCompany]       = useState("");
  const [ticker, setTicker]         = useState("");
  const [quarter, setQuarter]       = useState("Q3 2024");
  const [loading, setLoading]       = useState(false);
  const [step, setStep]             = useState(0);
  const [results, setResults]       = useState(null);
  const [error, setError]           = useState("");
  const [activeTab, setActiveTab]   = useState("All");
  const [copied, setCopied]         = useState({});

  const cp = (key, text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied((p) => ({ ...p, [key]: true }));
      setTimeout(() => setCopied((p) => ({ ...p, [key]: false })), 1800);
    });
  };

  const analyze = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setError("");
    setResults(null);
    setStep(1);

    try {
      setStep(2);

      // ── Calls your Next.js API route — key stays on server ──
      const res = await fetch("/api/analyze-earnings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, company, ticker, quarter }),
      });

      setStep(3);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error ${res.status}`);
      }

      setStep(4);
      await new Promise((r) => setTimeout(r, 350));
      setResults(data);
    } catch (e) {
      setError(`Analysis failed: ${e.message}`);
    } finally {
      setLoading(false);
      setStep(0);
    }
  };

  const filteredQ =
    results?.questions?.filter(
      (q) => activeTab === "All" || q.category === activeTab
    ) || [];

  return (
    <>
      <style>{styles}</style>
      <div className="ea-root">
        {/* Header */}
        <div className="ea-header">
          <div className="ea-logo">EC</div>
          <div>
            <div className="ea-title">Earnings Analyzer</div>
            <div className="ea-sub">Powered by Claude AI</div>
          </div>
          <div className="ea-badge">SERVER-SIDE KEY</div>
        </div>

        <div className="ea-body">
          {/* Input */}
          <div className="ea-input-panel">
            <div className="ea-section-label">Call Details</div>
            <div className="ea-meta-row">
              <div className="ea-field">
                <label>Company</label>
                <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Apple Inc." />
              </div>
              <div className="ea-field">
                <label>Ticker</label>
                <input value={ticker} onChange={(e) => setTicker(e.target.value)} placeholder="AAPL" />
              </div>
              <div className="ea-field">
                <label>Period</label>
                <input value={quarter} onChange={(e) => setQuarter(e.target.value)} placeholder="Q3 2024" />
              </div>
            </div>

            <div className="ea-section-label">Transcript</div>
            <textarea
              className="ea-textarea"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste the full earnings call transcript here — CEO/CFO remarks, guidance, Q&A…"
            />
            <div className="ea-char-count">{transcript.length.toLocaleString()} characters</div>

            <div className="ea-btn-row">
              <button
                className="ea-btn-primary"
                onClick={analyze}
                disabled={loading || !transcript.trim()}
              >
                {loading ? "Analyzing…" : "⚡ Analyze Call"}
              </button>
              <button
                className="ea-btn-secondary"
                onClick={() => {
                  setTranscript(SAMPLE);
                  setCompany("TechCorp Inc.");
                  setTicker("TCORP");
                  setQuarter("Q3 2024");
                }}
              >
                Load Sample
              </button>
              {results && (
                <button className="ea-btn-secondary" onClick={() => setResults(null)}>
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Error */}
          {error && <div className="ea-error">⚠ {error}</div>}

          {/* Loading */}
          {loading && (
            <div className="ea-loading">
              <div className="ea-spinner" />
              <div className="ea-loading-title">Analyzing your call</div>
              <div className="ea-loading-sub">Claude is running server-side</div>
              <div className="ea-steps">
                {STEPS.map((s, i) => (
                  <div
                    key={s}
                    className={`ea-step ${step === i + 1 ? "active" : step > i + 1 ? "done" : ""}`}
                  >
                    <div className="ea-step-dot" />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results */}
          {results && (
            <div className="ea-results">

              {/* Summary + Sentiment */}
              <div className="ea-card">
                <div className="ea-card-head">
                  <div className="ea-card-icon ic-g">📋</div>
                  <div>
                    <div className="ea-card-title">Executive Summary</div>
                    <div className="ea-card-sub">{company || "Company"} · {quarter}</div>
                  </div>
                  <button
                    className={`ea-copy ${copied.sum ? "ok" : ""}`}
                    onClick={() => cp("sum", results.summary)}
                  >
                    {copied.sum ? "✓ Copied" : "Copy"}
                  </button>
                </div>
                <div className="ea-card-body">
                  <p className="ea-summary">{results.summary}</p>
                  {results.key_themes?.length > 0 && (
                    <div className="ea-chips">
                      {results.key_themes.map((t) => (
                        <span key={t} className="ea-chip">{t}</span>
                      ))}
                    </div>
                  )}
                  {results.sentiment && (
                    <div style={{ marginTop: 16 }}>
                      {[
                        ["Overall Sentiment", results.sentiment.overall],
                        ["Management Tone", results.sentiment.management_tone],
                        ["Forward Guidance", results.sentiment.forward_guidance],
                      ].map(([label, val]) => (
                        <div key={label} className="ea-sent-row">
                          <div className="ea-sent-lbl">{label}</div>
                          <div className="ea-sent-bg">
                            <div
                              className="ea-sent-fill"
                              style={{
                                width: `${Math.round((val || 0) * 100)}%`,
                                background: sentColor(val),
                              }}
                            />
                          </div>
                          <div className="ea-sent-score" style={{ color: sentColor(val) }}>
                            {sentLabel(val)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* KPIs */}
              {results.kpis?.length > 0 && (
                <div className="ea-card">
                  <div className="ea-card-head">
                    <div className="ea-card-icon ic-g">📊</div>
                    <div>
                      <div className="ea-card-title">Key Metrics</div>
                      <div className="ea-card-sub">Extracted from transcript</div>
                    </div>
                  </div>
                  <div className="ea-card-body">
                    <div className="ea-kpi-grid">
                      {results.kpis.map((k) => (
                        <div key={k.label} className="ea-kpi">
                          <div className="ea-kpi-l">{k.label}</div>
                          <div className="ea-kpi-v">{k.value}</div>
                          {k.change && (
                            <div className={`ea-kpi-c ${k.positive ? "pos" : k.positive === false ? "neg" : "neu"}`}>
                              {k.change}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Questions */}
              {results.questions?.length > 0 && (
                <div className="ea-card">
                  <div className="ea-card-head">
                    <div className="ea-card-icon ic-b">❓</div>
                    <div>
                      <div className="ea-card-title">Analyst Questions</div>
                      <div className="ea-card-sub">{results.questions.length} generated</div>
                    </div>
                    <button
                      className={`ea-copy ${copied.q ? "ok" : ""}`}
                      onClick={() =>
                        cp("q", results.questions.map((q, i) => `${i + 1}. [${q.category}] ${q.text}`).join("\n"))
                      }
                    >
                      Copy All
                    </button>
                  </div>
                  <div className="ea-card-body">
                    <div className="ea-q-tabs">
                      {["All", ...Object.keys(Q_CATS)].map((tab) => (
                        <button
                          key={tab}
                          className={`ea-q-tab ${activeTab === tab ? "on" : ""}`}
                          onClick={() => setActiveTab(tab)}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                    <div className="ea-q-list">
                      {filteredQ.map((q, i) => (
                        <div key={i} className="ea-q-item">
                          <span className="ea-q-n">Q{i + 1}</span>
                          <div>
                            <div className="ea-q-cat" style={{ color: Q_CATS[q.category] || "#888" }}>
                              {q.category}
                            </div>
                            <div className="ea-q-txt">{q.text}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Risks */}
              {results.risks?.length > 0 && (
                <div className="ea-card">
                  <div className="ea-card-head">
                    <div className="ea-card-icon ic-r">⚠️</div>
                    <div>
                      <div className="ea-card-title">Risk Flags</div>
                      <div className="ea-card-sub">Identified disclosures</div>
                    </div>
                    <button
                      className={`ea-copy ${copied.r ? "ok" : ""}`}
                      onClick={() => cp("r", results.risks.join("\n"))}
                    >
                      {copied.r ? "✓" : "Copy"}
                    </button>
                  </div>
                  <div className="ea-card-body">
                    <div className="ea-risks">
                      {results.risks.map((r, i) => (
                        <div key={i} className="ea-risk">
                          <div className="ea-rdot" />
                          {r}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </>
  );
}
