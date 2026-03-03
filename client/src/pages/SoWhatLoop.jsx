import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { apiFetch } from "../lib/supabaseClient";
import ProgressBar from "../components/ProgressBar";

const DEPTH_LEVELS = ["Surface", "Observation", "Insight", "Decision", "Action"];

const ROUND_INTENSITY = [
  { border: "border-[#2a2a2a]", accent: "text-red-500", bg: "bg-[#0d0d0d]" },
  { border: "border-red-900/40", accent: "text-red-400", bg: "bg-[#0d0a0a]" },
  { border: "border-red-800/50", accent: "text-red-400", bg: "bg-[#100808]" },
  { border: "border-red-700/60", accent: "text-red-300", bg: "bg-[#120606]" },
  { border: "border-red-600/70", accent: "text-red-300", bg: "bg-[#140404]" },
];

export default function SoWhatLoop() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const answerRef = useRef(null);

  const [analysis, setAnalysis] = useState(location.state?.analysis || null);
  const [rounds, setRounds] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(!location.state?.analysis);
  const [error, setError] = useState("");
  const [isLastRound, setIsLastRound] = useState(false);
  const [generatingVerdict, setGeneratingVerdict] = useState(false);

  const currentRound = rounds.length + 1;
  const style = ROUND_INTENSITY[Math.min(currentRound - 1, 4)];

  useEffect(() => {
    if (!location.state?.analysis) {
      loadAnalysis();
    } else {
      initFromState();
    }
  }, [id]);

  async function loadAnalysis() {
    try {
      const data = await apiFetch(`/api/analyses/${id}`);
      setAnalysis(data);
      setRounds(data.rounds || []);

      if (data.status === "completed") {
        navigate(`/analysis/${id}/verdict`, { replace: true });
        return;
      }

      if (data.rounds?.length > 0) {
        const lastRound = data.rounds[data.rounds.length - 1];
        setCurrentQuestion(lastRound.ai_question);
        setIsLastRound(data.rounds.length >= 5);
      } else {
        // First round — generate initial question
        await generateFirstQuestion(data.initial_finding);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setFetchLoading(false);
    }
  }

  function initFromState() {
    // Fresh analysis from InterrogationRoom — no rounds yet
    // Show the initial "so what?" prompt
    setCurrentQuestion(
      "So what? Your data showed something — but why does it matter to the business?"
    );
    setFetchLoading(false);
  }

  async function generateFirstQuestion(finding) {
    // We'll show a seed question before the first user answer
    setCurrentQuestion(
      "So what? You've stated your finding — but what does this actually mean for the business?"
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!answer.trim()) return;
    setError("");
    setLoading(true);

    try {
      const data = await apiFetch(`/api/analyses/${id}/rounds`, {
        method: "POST",
        body: JSON.stringify({ user_answer: answer.trim() }),
      });

      setRounds((prev) => [...prev, data.round]);
      setCurrentQuestion(data.round.ai_question);
      setAnswer("");
      setIsLastRound(data.isLastRound);

      if (data.isLastRound) {
        // Scroll to top to show verdict button
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateVerdict() {
    setGeneratingVerdict(true);
    setError("");
    try {
      await apiFetch(`/api/analyses/${id}/verdict`, { method: "POST" });
      navigate(`/analysis/${id}/verdict`);
    } catch (err) {
      setError(err.message);
      setGeneratingVerdict(false);
    }
  }

  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-gray-500 font-mono text-sm animate-pulse">
          Loading interrogation...
        </div>
      </div>
    );
  }

  // All 5 rounds answered — show verdict CTA
  if (isLastRound && rounds.length === 5) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
        <ScanlineOverlay />
        <IntensityGrid />

        <nav className="relative border-b border-red-900/30 px-6 py-4">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <button
              onClick={() => navigate("/dashboard")}
              className="text-gray-600 hover:text-gray-400 font-mono text-xs uppercase tracking-wider transition-colors"
            >
              ← Dashboard
            </button>
            <span className="text-red-400 font-mono text-xs uppercase tracking-widest">
              Round 5 / 5 — Complete
            </span>
          </div>
        </nav>

        <div className="relative flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-2xl text-center">
            <ProgressBar current={5} total={5} />

            <div className="mt-10 border border-red-700/50 bg-red-900/10 rounded-lg p-8">
              <div className="text-red-400 font-mono text-xs uppercase tracking-widest mb-2">
                Interrogation Complete
              </div>
              <h2 className="text-2xl font-mono font-bold text-white mb-4">
                Time for the verdict.
              </h2>
              <p className="text-gray-400 font-mono text-sm mb-8">
                5 rounds. You've been pushed. Now let's see what you've got.
              </p>

              {error && (
                <div className="mb-6 p-3 bg-red-900/20 border border-red-800/50 rounded text-red-400 text-sm font-mono">
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerateVerdict}
                disabled={generatingVerdict}
                className="w-full bg-red-700 hover:bg-red-600 disabled:bg-red-900/40 disabled:cursor-not-allowed text-white font-mono font-semibold py-4 rounded-lg transition-all text-sm uppercase tracking-widest"
              >
                {generatingVerdict ? "Generating verdict..." : "Generate Executive Summary →"}
              </button>
            </div>

            {/* Round recap */}
            <div className="mt-8 text-left space-y-3">
              {rounds.map((r, i) => (
                <div
                  key={r.id}
                  className="border border-[#1f1f1f] rounded p-4 bg-[#0d0d0d]"
                >
                  <div className="text-gray-600 font-mono text-xs mb-1">
                    Round {r.round_number} — {r.depth_level}
                  </div>
                  <div className="text-gray-400 text-xs font-mono italic mb-2">
                    "{r.ai_question}"
                  </div>
                  <div className="text-gray-300 text-sm">{r.user_answer}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${style.bg} flex flex-col transition-colors duration-1000`}>
      <ScanlineOverlay />
      <IntensityGrid round={currentRound} />

      {/* Nav */}
      <nav className="relative border-b border-[#1a1a1a] px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-gray-600 hover:text-gray-400 font-mono text-xs uppercase tracking-wider transition-colors"
          >
            ← Dashboard
          </button>
          <div className="flex items-center gap-3">
            <span className="text-gray-600 font-mono text-xs">
              {DEPTH_LEVELS[Math.min(currentRound - 1, 4)]}
            </span>
            <div className="text-red-700 font-mono text-xs uppercase tracking-widest animate-pulse">
              ● Live
            </div>
          </div>
        </div>
      </nav>

      <div className="relative flex-1 px-6 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 font-mono text-xs uppercase tracking-wider">
                Round {Math.min(currentRound, 5)} of 5
              </span>
              <span className={`font-mono text-xs uppercase tracking-wider ${style.accent}`}>
                {DEPTH_LEVELS[Math.min(currentRound - 1, 4)]}
              </span>
            </div>
            <ProgressBar current={Math.min(currentRound, 5)} total={5} />
          </div>

          {/* Previous rounds */}
          {rounds.length > 0 && (
            <div className="mb-6 space-y-3 max-h-64 overflow-y-auto scrollbar-hide">
              {rounds.map((r) => (
                <div
                  key={r.id}
                  className="border border-[#1f1f1f] rounded p-3 bg-[#0a0a0a] opacity-60"
                >
                  <div className="text-gray-600 font-mono text-xs mb-1">
                    Round {r.round_number}
                  </div>
                  <div className="text-gray-500 text-xs font-mono italic mb-1.5">
                    {r.ai_question}
                  </div>
                  <div className="text-gray-400 text-sm">{r.user_answer}</div>
                </div>
              ))}
            </div>
          )}

          {/* Initial finding context */}
          {rounds.length === 0 && analysis?.initial_finding && (
            <div className="mb-6 border border-[#1f1f1f] rounded p-4 bg-[#0d0d0d]">
              <div className="text-gray-600 font-mono text-xs mb-2">Your finding</div>
              <div className="text-gray-300 text-sm font-mono leading-relaxed">
                "{analysis.initial_finding}"
              </div>
            </div>
          )}

          {/* Current question */}
          <div
            className={`mb-6 border ${style.border} rounded-lg p-5 bg-[#0d0d0d] transition-all duration-1000`}
          >
            <div className={`font-mono text-xs uppercase tracking-widest mb-3 ${style.accent}`}>
              So What?
            </div>
            <p className="text-white font-mono text-base leading-relaxed">
              {currentQuestion}
            </p>
          </div>

          {/* Answer form */}
          <form onSubmit={handleSubmit}>
            <textarea
              ref={answerRef}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={5}
              placeholder="Your answer..."
              className={`w-full border ${style.border} focus:border-red-700 bg-[#0a0a0a] rounded-lg px-4 py-3 text-gray-200 font-mono text-sm placeholder-gray-700 resize-none focus:outline-none transition-all duration-500 leading-relaxed`}
            />

            {error && (
              <div className="mt-3 p-3 bg-red-900/20 border border-red-800/50 rounded text-red-400 text-sm font-mono">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!answer.trim() || loading}
              className="mt-4 w-full bg-red-800 hover:bg-red-700 disabled:bg-[#1a1a1a] disabled:text-gray-700 disabled:cursor-not-allowed text-white font-mono font-semibold py-3 rounded-lg transition-all text-sm uppercase tracking-widest"
            >
              {loading
                ? "Thinking..."
                : currentRound === 5
                ? "Submit Final Answer →"
                : `Submit Answer — Round ${currentRound} →`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ScanlineOverlay() {
  return (
    <div
      className="fixed inset-0 pointer-events-none opacity-[0.025]"
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, #000 0px, #000 1px, transparent 1px, transparent 2px)",
        backgroundSize: "100% 2px",
      }}
    />
  );
}

function IntensityGrid({ round = 1 }) {
  const opacity = 0.02 + (round - 1) * 0.015;
  return (
    <div
      className="fixed inset-0 pointer-events-none transition-opacity duration-1000"
      style={{
        opacity,
        backgroundImage:
          "linear-gradient(rgba(220,38,38,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.6) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }}
    />
  );
}
