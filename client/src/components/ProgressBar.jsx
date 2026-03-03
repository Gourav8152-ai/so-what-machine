import React from "react";

const LABELS = ["Surface", "Observation", "Insight", "Decision", "Action"];

const COLORS = [
  "from-gray-500 to-gray-400",
  "from-yellow-600 to-yellow-500",
  "from-orange-600 to-orange-500",
  "from-red-700 to-red-600",
  "from-red-800 to-red-700",
];

export default function ProgressBar({ current, total = 5 }) {
  const pct = Math.round((current / total) * 100);
  const colorClass = COLORS[Math.min(current - 1, COLORS.length - 1)];

  return (
    <div>
      {/* Step dots */}
      <div className="flex items-center gap-1 mb-2">
        {LABELS.map((label, i) => {
          const stepNum = i + 1;
          const done = stepNum < current;
          const active = stepNum === current;
          return (
            <div key={label} className="flex-1 flex flex-col items-center gap-1">
              <div
                className={`w-2 h-2 rounded-full transition-all duration-500 ${
                  done
                    ? "bg-red-700"
                    : active
                    ? "bg-red-500 scale-125"
                    : "bg-[#2a2a2a]"
                }`}
              />
              <span
                className={`font-mono text-[9px] uppercase tracking-wider transition-colors hidden sm:block ${
                  done
                    ? "text-red-900"
                    : active
                    ? "text-red-500"
                    : "text-gray-700"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bar */}
      <div className="h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${colorClass} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
