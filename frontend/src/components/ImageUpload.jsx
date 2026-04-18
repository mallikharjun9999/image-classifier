/**
 * ImageUpload.jsx
 * Drag-and-drop (+ click-to-browse) image uploader.
 * Uses react-dropzone under the hood.
 */
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

const ACCEPTED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png":  [".png"],
  "image/gif":  [".gif"],
  "image/webp": [".webp"],
  "image/bmp":  [".bmp"],
};

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

/* ── Class-emoji map for the preview label ──────────────────────────────────── */
const CLASS_EMOJI = {
  airplane:   "✈️",
  automobile: "🚗",
  bird:       "🐦",
  cat:        "🐱",
  deer:       "🦌",
  dog:        "🐶",
  frog:       "🐸",
  horse:      "🐴",
  ship:       "🚢",
  truck:      "🚛",
};

export default function ImageUpload({ onFileSelect, loading, preview, onReset }) {
  const [dragError, setDragError] = useState(null);

  const onDrop = useCallback(
    (acceptedFiles, rejections) => {
      setDragError(null);

      if (rejections.length > 0) {
        const err = rejections[0].errors[0];
        if (err.code === "file-too-large") {
          setDragError("File exceeds 10 MB limit.");
        } else if (err.code === "file-invalid-type") {
          setDragError("Unsupported format. Use JPEG, PNG, GIF, WEBP, or BMP.");
        } else {
          setDragError(err.message);
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept:   ACCEPTED_TYPES,
    maxSize:  MAX_SIZE,
    multiple: false,
    disabled: loading,
  });

  return (
    <div className="w-full">
      {/* ── Drop zone ── */}
      <div
        {...getRootProps()}
        className={[
          "relative w-full rounded-2xl cursor-pointer transition-all duration-300 select-none",
          "border border-white/10 bg-white/[0.03]",
          isDragActive
            ? "drop-zone-active bg-accent/5 border-transparent"
            : "hover:bg-white/[0.06] hover:border-white/20",
          loading ? "opacity-50 cursor-not-allowed" : "",
          preview ? "p-3" : "p-10",
        ].join(" ")}
      >
        <input {...getInputProps()} />

        {preview ? (
          /* ── Preview mode ── */
          <div className="relative group">
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-72 object-contain rounded-xl"
            />
            {/* Overlay on hover */}
            {!loading && (
              <div className="absolute inset-0 rounded-xl bg-ink/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
                <span className="font-display text-sm text-accent font-semibold tracking-widest uppercase">
                  Change Image
                </span>
                {onReset && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onReset(); }}
                    className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-xs text-white/80 hover:bg-white/20 transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          /* ── Empty state ── */
          <div className="flex flex-col items-center gap-4 text-center pointer-events-none">
            {/* Icon */}
            <div
              className={[
                "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300",
                isDragActive
                  ? "bg-accent/20 scale-110"
                  : "bg-white/[0.06]",
              ].join(" ")}
            >
              {isDragActive ? (
                <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              ) : (
                <svg className="w-8 h-8 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
              )}
            </div>

            <div>
              <p className="font-display text-base font-semibold text-paper/90">
                {isDragActive ? "Release to upload" : "Drop your image here"}
              </p>
              <p className="text-sm text-muted mt-1">
                or{" "}
                <span className="text-accent underline underline-offset-2 cursor-pointer">
                  browse files
                </span>
              </p>
            </div>

            <p className="text-xs text-muted/70 mt-1">
              JPEG · PNG · GIF · WEBP · BMP &nbsp;·&nbsp; Max 10 MB
            </p>

            {/* Sample class pills */}
            <div className="flex flex-wrap gap-1.5 justify-center mt-2">
              {Object.entries(CLASS_EMOJI).map(([name, emoji]) => (
                <span
                  key={name}
                  className="text-xs px-2.5 py-1 rounded-full bg-white/[0.05] text-muted/80 border border-white/[0.07]"
                >
                  {emoji} {name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Error message ── */}
      {dragError && (
        <p className="mt-2 text-sm text-red-400 flex items-center gap-1.5 animate-fade-up">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
          </svg>
          {dragError}
        </p>
      )}
    </div>
  );
}
