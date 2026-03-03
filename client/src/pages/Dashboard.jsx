import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { apiFetch } from "../lib/supabaseClient";
import AnalysisCard from "../components/AnalysisCard";

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalyses();
  }, []);

  async function fetchAnalyses() {
    try {
      const data = await apiFetch("/api/analyses");
      setAnalyses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  const filtered = analyses.filter((a) =>
    a.title?.toLowerCase().includes(search.toLowerCase())
  );

  const completedCount = analyses.filter((a) => a.status === "completed").length;
  const inProgressCount = analyses.filter((a) => a.status === "in_progress").length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
              <span className="text-red-600 font-mono font-bold text-sm">?</span>
            </div>
            <span className="font-mono font-semibold text-gray-900 text-lg">
              So What? Machine
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm hidden sm:block">
              {user?.email}
            </span>
            <button
              onClick={handleSignOut}
              className="text-gray-500 hover:text-gray-800 text-sm font-mono transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your Analyses</h1>
            <p className="text-gray-500 text-sm mt-1">
              {completedCount} completed &middot; {inProgressCount} in progress
            </p>
          </div>
          <button
            onClick={() => navigate("/interrogation")}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm whitespace-nowrap"
          >
            + Start New Analysis
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your analyses..."
            className="w-full max-w-md bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-gray-700 text-sm placeholder-gray-400 focus:outline-none focus:border-gray-400 transition-colors"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-gray-400 text-sm animate-pulse">Loading analyses...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            {analyses.length === 0 ? (
              <>
                <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                  <span className="text-red-400 text-3xl font-mono">?</span>
                </div>
                <p className="text-gray-500 text-sm mb-4">
                  No analyses yet. Start interrogating your data.
                </p>
                <button
                  onClick={() => navigate("/interrogation")}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
                >
                  Start First Analysis
                </button>
              </>
            ) : (
              <p className="text-gray-400 text-sm">No results for "{search}"</p>
            )}
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map((analysis) => (
              <AnalysisCard
                key={analysis.id}
                analysis={analysis}
                onClick={() => {
                  if (analysis.status === "completed") {
                    navigate(`/analysis/${analysis.id}/verdict`);
                  } else {
                    navigate(`/analysis/${analysis.id}/rounds`);
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
