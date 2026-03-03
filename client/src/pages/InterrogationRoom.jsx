import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/supabaseClient";

export default function InterrogationRoom() {
  const navigate = useNavigate();
  const [finding, setFinding] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleStart(e) {
    e.preventDefault();
    if (!finding.trim()) return;
    setError("");
    setLoading(true);

    try {
      const analysis = await apiFetch("/api/analyses", {
        method: "POST",
        body: JSON.stringify({ initial_finding: finding.trim() }),
      });
      navigate(`/analysis/${analysis.id}/rounds`, {
        state: { analysis, initialFinding: finding.trim() },
      });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Scanline overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, #000 0px, #000 1px, transparent 1px, transparent 2px)",
          backgroundSize: "100% 2px",
        }}
      />

      {/* Grid */}
      <div
        className="fixed inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(220,38,38,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.5) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Nav */}
      <nav className="relative border-b border-[#1a1a1a] px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-gray-600 hover:text-gray-400 font-mono text-xs uppercase tracking-wider transition-colors"
          >
            ← Back
          </button>
          <div className="text-red-700 font-mono text-xs uppercase tracking-widest animate-pulse">
            ● Recording
          </div>
        </div>
      </nav>

      {/* Main */}
      <div className="relative flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          {/* Room header */}
          <div className="text-center mb-10">
            <div className="inline-block border border-red-900/50 bg-red-900/10 px-4 py-1 rounded mb-4">
              <span className="text-red-500 font-mono text-xs uppercase tracking-widest">
                Interrogation Room
              </span>
            </div>
            <h1 className="text-4xl font-mono font-bold text-white leading-tight">
              What did your<br />
              <span className="text-red-500">data tell you?</span>
            </h1>
            <p className="text-gray-600 text-sm font-mono mt-4 max-w-md mx-auto">
              State your finding. In 5 rounds, we'll push you from observation to action.
              Don't come in with opinions. Come in with evidence.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleStart}>
            <div className="relative">
              <textarea
                value={finding}
                onChange={(e) => setFinding(e.target.value)}
                placeholder="e.g. Our conversion rate dropped from 3.2% to 2.1% in the past 30 days..."
                rows={6}
                className="w-full bg-[#0d0d0d] border border-[#2a2a2a] focus:border-red-800 rounded-lg px-5 py-4 text-gray-200 font-mono text-sm placeholder-gray-700 resize-none focus:outline-none transition-colors leading-relaxed"
              />
              <div className="absolute bottom-3 right-3 text-gray-700 font-mono text-xs">
                {finding.length} chars
              </div>
            </div>

            {error && (
              <div className="mt-3 p-3 bg-red-900/20 border border-red-800/50 rounded text-red-400 text-sm font-mono">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!finding.trim() || loading}
              className="mt-5 w-full bg-red-700 hover:bg-red-600 disabled:bg-[#1a1a1a] disabled:text-gray-700 disabled:cursor-not-allowed text-white font-mono font-semibold py-3.5 rounded-lg transition-all text-sm uppercase tracking-widest"
            >
              {loading ? "Entering the room..." : "Start Interrogation →"}
            </button>
          </form>

          {/* Warning */}
          <div className="mt-8 border-t border-[#1a1a1a] pt-6">
            <p className="text-gray-700 font-mono text-xs text-center leading-relaxed">
              WARNING: This machine will not accept vague observations.<br />
              You will be asked to defend every claim. 5 rounds. No mercy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
