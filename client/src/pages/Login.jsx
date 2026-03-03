import React, { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage("Check your email to confirm your account.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // Auth state change will redirect via App.jsx
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      {/* Background grid pattern */}
      <div
        className="fixed inset-0 opacity-5"
        style={{
          backgroundImage:
            "linear-gradient(rgba(220,38,38,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.3) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-red-900/30 border border-red-800/50 mb-4">
            <span className="text-red-500 text-2xl font-mono font-bold">?</span>
          </div>
          <h1 className="text-3xl font-mono font-bold text-white tracking-tight">
            SO WHAT? MACHINE
          </h1>
          <p className="text-gray-500 text-sm mt-2 font-mono">
            Turn observations into decisions.
          </p>
        </div>

        {/* Form card */}
        <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg p-8">
          <h2 className="text-gray-300 font-mono text-sm font-semibold uppercase tracking-widest mb-6">
            {isSignUp ? "Create Account" : "Sign In"}
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-900/20 border border-red-800/50 rounded text-red-400 text-sm font-mono">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 p-3 bg-green-900/20 border border-green-800/50 rounded text-green-400 text-sm font-mono">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-500 text-xs font-mono uppercase tracking-wider mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded px-4 py-2.5 text-gray-200 font-mono text-sm placeholder-gray-600 focus:outline-none focus:border-red-800 transition-colors"
                placeholder="analyst@company.com"
              />
            </div>
            <div>
              <label className="block text-gray-500 text-xs font-mono uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded px-4 py-2.5 text-gray-200 font-mono text-sm placeholder-gray-600 focus:outline-none focus:border-red-800 transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-700 hover:bg-red-600 disabled:bg-red-900/50 disabled:cursor-not-allowed text-white font-mono font-semibold py-2.5 rounded transition-colors text-sm uppercase tracking-wider mt-2"
            >
              {loading ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError("");
                setMessage("");
              }}
              className="text-gray-500 hover:text-gray-300 text-sm font-mono transition-colors"
            >
              {isSignUp
                ? "Already have an account? Sign in"
                : "New here? Create an account"}
            </button>
          </div>
        </div>

        <p className="text-center text-gray-700 text-xs font-mono mt-6">
          Built for analysts who demand answers.
        </p>
      </div>
    </div>
  );
}
