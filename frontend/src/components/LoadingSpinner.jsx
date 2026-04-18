/**
 * LoadingSpinner.jsx
 * Animated spinner shown while the backend is processing the image.
 */
import React from "react";

export default function LoadingSpinner({ uploadProgress }) {
  return (
    <div className="flex flex-col items-center gap-4 py-4 animate-fade-up">
      {/* Spinner rings */}
      <div className="relative w-14 h-14">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-2 border-white/[0.06]" />
        {/* Spinning accent ring */}
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent animate-spin" />
        {/* Inner dot */}
        <div className="absolute inset-3 rounded-full bg-accent/10 animate-pulse" />
      </div>

      <div className="text-center">
        <p className="font-display text-sm font-semibold text-paper/80">
          {uploadProgress < 100 ? "Uploading…" : "Classifying…"}
        </p>
        <p className="text-xs text-muted mt-0.5">
          Running ANN inference on your image
        </p>
      </div>

      {/* Upload progress bar (only while uploading) */}
      {uploadProgress < 100 && (
        <div className="w-48 h-1 rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}
    </div>
  );
}
