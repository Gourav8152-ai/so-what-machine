import React from "react";
import ConfidenceScore from "./ConfidenceScore";

function statusBadge(status) {
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 rounded-full px-2.5 py-0.5 text-xs font-mono font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
        Completed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full px-2.5 py-0.5 text-xs font-mono font-medium">
      <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block animate-pulse" />
      In Progress
    </span>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AnalysisCard({ analysis, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white border border-gray-100 hover:border-gray-200 hover:shadow-sm rounded-xl p-5 transition-all duration-150 group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            {statusBadge(analysis.status)}
            <span className="text-gray-400 text-xs font-mono">
              {formatDate(analysis.created_at)}
            </span>
          </div>
          <h3 className="text-gray-800 font-semibold text-sm leading-snug group-hover:text-gray-900 transition-colors truncate">
            {analysis.title || "Untitled analysis"}
          </h3>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {analysis.status === "completed" && analysis.confidence_score != null && (
            <ConfidenceScore score={analysis.confidence_score} />
          )}
          <span className="text-gray-300 group-hover:text-gray-500 transition-colors text-lg">
            →
          </span>
        </div>
      </div>
    </button>
  );
}
