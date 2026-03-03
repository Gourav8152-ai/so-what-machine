import React from "react";

function getScoreStyle(score) {
  if (score < 50) {
    return {
      ring: "ring-red-200",
      bg: "bg-red-50",
      text: "text-red-600",
      label: "Low confidence",
      bar: "bg-red-500",
    };
  }
  if (score <= 75) {
    return {
      ring: "ring-yellow-200",
      bg: "bg-yellow-50",
      text: "text-yellow-600",
      label: "Moderate confidence",
      bar: "bg-yellow-500",
    };
  }
  return {
    ring: "ring-green-200",
    bg: "bg-green-50",
    text: "text-green-600",
    label: "High confidence",
    bar: "bg-green-500",
  };
}

export default function ConfidenceScore({ score = 0, large = false }) {
  const style = getScoreStyle(score);

  if (large) {
    return (
      <div className="flex flex-col items-end gap-2">
        <div
          className={`flex items-center justify-center rounded-full ring-4 ${style.ring} ${style.bg} ${
            large ? "w-20 h-20" : "w-12 h-12"
          }`}
        >
          <span className={`font-bold font-mono ${style.text} ${large ? "text-2xl" : "text-base"}`}>
            {score}
          </span>
        </div>
        <span className={`text-xs font-mono ${style.text}`}>{style.label}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex items-center justify-center rounded-full ring-2 ${style.ring} ${style.bg} w-10 h-10`}
      >
        <span className={`font-bold font-mono ${style.text} text-sm`}>{score}</span>
      </div>
      <span className={`text-xs font-mono ${style.text} hidden sm:block`}>
        {style.label}
      </span>
    </div>
  );
}
