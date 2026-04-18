/**
 * ResultDisplay.jsx
 * Shows prediction class, emoji, confidence percentage, and an animated bar.
 */
import React, { useEffect, useRef } from "react";

const CLASS_META = {
  airplane:   { emoji: "✈️",  color: "#60a5fa", label: "Airplane"   },
  automobile: { emoji: "🚗",  color: "#f97316", label: "Automobile" },
  bird:       { emoji: "🐦",  color: "#34d399", label: "Bird"       },
  cat:        { emoji: "🐱",  color: "#a78bfa", label: "Cat"        },
  deer:       { emoji: "🦌",  color: "#fbbf24", label: "Deer"       },
  dog:        { emoji: "🐶",  color: "#fb923c", label: "Dog"        },
  frog:       { emoji: "🐸",  color: "#4ade80", label: "Frog"       },
  horse:      { emoji: "🐴",  color: "#e879f9", label: "Horse"      },
  ship:       { emoji: "🚢",  color: "#38bdf8", label: "Ship"       },
  truck:      { emoji: "🚛",  color: "#f43f5e", label: "Truck"      },
};

const DEFAULT_META = { emoji: "🔮", color: "#e8ff47", label: "" };

function ConfidenceBar({ value, color }) {
  const barRef = useRef(null);

  useEffect(() => {
    if (barRef.current) {
      // Force reflow so animation replays on each new result
      barRef.current.style.width = "0%";
      void barRef.current.offsetWidth;
      barRef.current.style.transition = "width 1s cubic-bezier(0.22, 1, 0.36, 1)";
      barRef.current.style.width = `${value}%`;
    }
  }, [value]);

  const tier =
    value >= 80 ? "High" :
    value >= 50 ? "Medium" : "Low";

  const tierColor =
    value >= 80 ? "text-green-400" :
    value >= 50 ? "text-yellow-400" : "text-red-400";

  return (
    <div className="w-full">
      {/* Labels */}
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-mono text-muted uppercase tracking-widest">
          Confidence
        </span>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold ${tierColor}`}>{tier}</span>
          <span className="text-sm font-mono font-medium text-paper">
            {value.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Track */}
      <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
        <div
          ref={barRef}
          className="h-full rounded-full"
          style={{
            width: "0%",
            background: `linear-gradient(90deg, ${color}99, ${color})`,
            boxShadow: `0 0 12px ${color}66`,
          }}
        />
      </div>

      {/* Tick marks */}
      <div className="flex justify-between mt-1.5 px-0.5">
        {[0, 25, 50, 75, 100].map((tick) => (
          <span key={tick} className="text-[10px] text-muted/40 font-mono">
            {tick}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ResultDisplay({ result, error }) {
  if (error) {
    return (
      <div className="animate-fade-up w-full rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg className="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-red-400">
              Prediction Failed
            </p>
            <p className="text-sm text-muted mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const meta = CLASS_META[result.class?.toLowerCase()] ?? DEFAULT_META;
  const pct  = result.confidence_pct ?? result.confidence * 100;

  return (
    <div className="animate-fade-up w-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 result-glow">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <span className="text-xs font-mono text-muted uppercase tracking-[0.15em]">
          Classification Result
        </span>
        <span className="text-xs px-2.5 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20 font-mono">
          ✓ Success
        </span>
      </div>

      {/* Main result */}
      <div className="flex items-center gap-5 mb-6">
        {/* Emoji badge */}
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 float-badge"
          style={{
            background: `${meta.color}14`,
            border: `1px solid ${meta.color}30`,
          }}
        >
          {meta.emoji}
        </div>

        <div>
          <p className="text-xs text-muted uppercase tracking-widest font-mono mb-1">
            Detected Class
          </p>
          <p
            className="font-display text-3xl font-bold capitalize leading-none"
            style={{ color: meta.color }}
          >
            {meta.label || result.class}
          </p>
        </div>
      </div>

      {/* Confidence bar */}
      <ConfidenceBar value={pct} color={meta.color} />

      {/* Raw JSON preview */}
      <details className="mt-5 group">
        <summary className="text-xs text-muted cursor-pointer select-none hover:text-paper/60 transition-colors flex items-center gap-1.5">
          <svg
            className="w-3 h-3 transition-transform group-open:rotate-90"
            fill="currentColor" viewBox="0 0 20 20"
          >
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
          </svg>
          Raw API response
        </summary>
        <pre className="mt-3 rounded-xl bg-ink/60 border border-white/[0.06] p-4 text-xs font-mono text-muted overflow-x-auto">
          {JSON.stringify(result, null, 2)}
        </pre>
      </details>
    </div>
  );
}
